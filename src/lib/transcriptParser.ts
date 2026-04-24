
export interface TranscriptSegment {
  start: string;
  end: string;
  startSeconds: number;
  endSeconds: number;
  text: string;
}

export function parseTimestampToSeconds(timestamp: string): number {
  const [hh, mm, ss] = timestamp.split(':').map(Number);
  return hh * 3600 + mm * 60 + ss;
}

export function parseTranscript(text: string): TranscriptSegment[] {
  // Regex for [HH:MM:SS - HH:MM:SS] text
  const regex = /\[(\d{2}:\d{2}:\d{2})\s*-\s*(\d{2}:\d{2}:\d{2})\]\s*(.*)/g;
  const segments: TranscriptSegment[] = [];
  let match;

  while ((match = regex.exec(text)) !== null) {
    const start = match[1];
    const end = match[2];
    const segmentText = match[3].trim();
    
    const startSec = parseTimestampToSeconds(start);
    const endSec = parseTimestampToSeconds(end);

    if (endSec <= startSec) {
      throw new Error(`Inconsistent timestamps detected: ${start} to ${end}. End time must be after start time.`);
    }

    segments.push({
      start,
      end,
      startSeconds: startSec,
      endSeconds: endSec,
      text: segmentText
    });
  }

  if (segments.length === 0) {
    throw new Error("No valid timestamps detected. Use format: [HH:MM:SS - HH:MM:SS] sentence");
  }

  // Check for overlaps (optional but recommended in request)
  for (let i = 1; i < segments.length; i++) {
    if (segments[i].startSeconds < segments[i-1].endSeconds) {
       console.warn(`Overlapping segments detected at ${segments[i].start}`);
    }
  }

  return segments;
}
