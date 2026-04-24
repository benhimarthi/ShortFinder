import React, { useState, FC } from 'react';
import { Trash2, Download, Scissors, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { ClipMetadata } from '../services/geminiService';
import { ffmpegService } from '../services/ffmpegService';
import { cn } from '../lib/utils';

interface ClipCardProps {
  clip: ClipMetadata;
  videoFile: File | null;
  aspectRatio: string;
  onDelete: () => void;
  onUpdate: (updated: ClipMetadata) => void;
}

export const ClipCard: FC<ClipCardProps> = ({ clip, videoFile, aspectRatio, onDelete, onUpdate }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const handleProcess = async () => {
    if (!videoFile) {
      alert("Please upload the source video file to process this clip.");
      return;
    }
    setIsProcessing(true);
    setProgress(0);
    try {
      const url = await ffmpegService.processClip(
        videoFile, 
        clip.start, 
        clip.end - clip.start,
        aspectRatio,
        (p) => setProgress(p)
      );
      setProcessedUrl(url);
    } catch (err) {
      console.error(err);
      alert("Failed to cut video.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!processedUrl) return;
    const a = document.createElement('a');
    a.href = processedUrl;
    a.download = `${clip.title.replace(/\s+/g, '_')}.mp4`;
    a.click();
  };

  const getPreviewLabel = () => {
    if (aspectRatio === 'None') return 'Original Preview Ready';
    return `${aspectRatio} Preview Ready`;
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative rounded-xl border border-gray-100 bg-white p-4 hover:border-indigo-100 hover:shadow-md transition-all flex flex-col"
    >
      <div className="flex gap-4 items-start mb-4">
        <div className={cn(
          "w-20 bg-gray-900 rounded-lg shrink-0 relative overflow-hidden flex items-center justify-center border border-gray-100",
          aspectRatio === '9:16' ? 'aspect-9-16' : aspectRatio === '1:1' ? 'aspect-square' : 'aspect-video'
        )}>
           {processedUrl ? (
             <video src={processedUrl} className="w-full h-full object-cover" autoPlay muted loop />
           ) : (
             <div className="text-[8px] text-gray-500 uppercase font-bold text-center p-1">{getPreviewLabel()} after cut</div>
           )}
           <div className="absolute top-1 right-1 bg-black/60 text-white text-[8px] px-1 rounded uppercase font-bold">
             {Math.round(clip.end - clip.start)}s
           </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-xs font-bold text-gray-900 line-clamp-1 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{clip.title}</h3>
              <div className="flex items-center gap-1.5 mt-0.5 overflow-hidden">
                 <div className="flex items-center gap-0.5 shrink-0">
                   <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                   <span className="text-[8px] font-black text-green-600 uppercase tracking-tighter whitespace-nowrap">{clip.score}% Viral</span>
                 </div>
                 <span className="text-[8px] text-gray-300 shrink-0">|</span>
                 <span className="text-[8px] text-gray-400 font-medium truncate uppercase tracking-tighter block">{clip.reason}</span>
              </div>
            </div>
            <button onClick={onDelete} className="text-gray-300 hover:text-red-400 transition-colors shrink-0">
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
          <p className="text-[10px] text-gray-400 mt-2 line-clamp-2 italic leading-relaxed">"{clip.hook}"</p>
          
          <div className="flex gap-2 mt-auto pt-3">
             <div className="bg-gray-50 rounded-md px-1.5 py-0.5 border border-gray-100 flex-1">
               <span className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter block">Start</span>
               <input 
                 type="number" 
                 value={clip.start}
                 onChange={(e) => onUpdate({ ...clip, start: Number(e.target.value) })}
                 className="block w-full text-[10px] font-mono text-gray-700 bg-transparent outline-none p-0"
               />
             </div>
             <div className="bg-gray-50 rounded-md px-1.5 py-0.5 border border-gray-100 flex-1">
               <span className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter block">End</span>
               <input 
                 type="number" 
                 value={clip.end}
                 onChange={(e) => onUpdate({ ...clip, end: Number(e.target.value) })}
                 className="block w-full text-[10px] font-mono text-gray-700 bg-transparent outline-none p-0"
               />
             </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {!processedUrl ? (
          <button 
            onClick={handleProcess}
            disabled={isProcessing}
            className="flex-1 bg-gray-50 text-indigo-600 h-9 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-indigo-50 border border-indigo-50 transition-all disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                Processing {Math.round(progress)}%
              </>
            ) : (
              <>
                <Scissors className="w-3 h-3" />
                {aspectRatio === 'None' ? 'Cut Original' : `Cut ${aspectRatio}`}
              </>
            )}
          </button>
        ) : (
          <>
            <button 
              onClick={() => setProcessedUrl(null)}
              className="px-3 bg-gray-50 text-gray-400 rounded-lg hover:bg-gray-100 transition-all border border-gray-100"
            >
              <Trash2 className="w-3 h-3" />
            </button>
            <button 
              onClick={handleDownload}
              className="flex-1 bg-indigo-600 text-white h-9 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-sm"
            >
              <Download className="w-3 h-3" />
              Download
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};
