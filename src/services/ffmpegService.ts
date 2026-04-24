import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

export class FFmpegService {
  private ffmpeg: FFmpeg;
  private loaded = false;

  constructor() {
    this.ffmpeg = new FFmpeg();
  }

  async load(onLog?: (message: string) => void) {
    if (this.loaded) return;

    try {
      if (onLog) {
        this.ffmpeg.on('log', ({ message }) => onLog(message));
      }

      console.log("Loading FFmpeg Core...");
      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
      await this.ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });
      this.loaded = true;
      console.log("FFmpeg loaded successfully");
    } catch (error) {
      console.error("FFmpeg load failed:", error);
      throw error;
    }
  }

  async processClip(
    inputFile: File,
    startTime: number,
    duration: number,
    aspectRatio: string = "9:16",
    onProgress?: (progress: number) => void
  ): Promise<string> {
    if (!this.loaded) throw new Error("FFmpeg not loaded");

    if (onProgress) {
      this.ffmpeg.on('progress', ({ progress }) => onProgress(progress * 100));
    }

    const inputName = 'input.mp4';
    const outputName = 'output.mp4';

    await this.ffmpeg.writeFile(inputName, await fetchFile(inputFile));

    // Determine filter based on aspect ratio
    const filters: string[] = [];
    
    if (aspectRatio === '9:16') {
      filters.push('crop=ih*9/16:ih:(iw-ih*9/16)/2:0');
    } else if (aspectRatio === '1:1') {
      filters.push('crop=ih:ih:(iw-ih)/2:0');
    } else if (aspectRatio === '16:9') {
      // Assuming input is non-16:9, otherwise we could skip. 
      // But let's force the crop if needed or just skip if it's original.
      // If we don't know input size, we just skip or provide a "best effort" wide crop.
    }

    const args = [
      '-ss', startTime.toString(),
      '-t', duration.toString(),
      '-i', inputName
    ];

    if (filters.length > 0 && aspectRatio !== 'None') {
      args.push('-vf', filters.join(','));
    }

    args.push(
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '28',
      '-c:a', 'copy',
      outputName
    );

    await this.ffmpeg.exec(args);

    const data = await this.ffmpeg.readFile(outputName);
    return URL.createObjectURL(new Blob([(data as Uint8Array).buffer], { type: 'video/mp4' }));
  }
}

export const ffmpegService = new FFmpegService();
