import React, { useState, useCallback, DragEvent } from 'react';
import { Upload, Youtube, Link as LinkIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface VideoUploadProps {
  onUpload: (file: File) => void;
  onYoutubeLink: (link: string) => void;
}

export function VideoUpload({ onUpload, onYoutubeLink }: VideoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [ytLink, setYtLink] = useState('');
  const [mode, setMode] = useState<'upload' | 'youtube'>('upload');

  const onDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('video/')) {
      onUpload(file);
    }
  }, [onUpload]);

  return (
    <div className="bg-white rounded-[2rem] p-10 shadow-sm border border-gray-100 overflow-hidden text-center">
      <div className="flex justify-center gap-8 mb-12">
        <button 
          onClick={() => setMode('upload')}
          className={cn(
            "pb-3 px-2 text-xs font-bold uppercase tracking-widest transition-all relative",
            mode === 'upload' ? "text-indigo-600" : "text-gray-300 hover:text-gray-400"
          )}
        >
          Local Upload
          {mode === 'upload' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
        </button>
        <button 
          onClick={() => setMode('youtube')}
          className={cn(
            "pb-3 px-2 text-xs font-bold uppercase tracking-widest transition-all relative",
            mode === 'youtube' ? "text-indigo-600" : "text-gray-300 hover:text-gray-400"
          )}
        >
          YouTube Import
          {mode === 'youtube' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'upload' ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={cn(
              "border-2 border-dashed rounded-3xl p-16 flex flex-col items-center justify-center gap-6 transition-all duration-300",
              isDragging ? "border-indigo-600 bg-indigo-50/50" : "border-gray-100"
            )}
          >
            <div className="w-16 h-16 bg-white shadow-md rounded-2xl flex items-center justify-center border border-gray-100 text-indigo-600">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-xl tracking-tight">Drop your video here</p>
              <p className="text-gray-400 text-xs mt-2 uppercase tracking-wide font-bold">Max 500MB • MP4, MOV, WEBM</p>
            </div>
            <input 
              type="file" 
              className="hidden" 
              id="video-input" 
              accept="video/*"
              onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
            />
            <label 
              htmlFor="video-input"
              className="mt-4 px-10 py-4 bg-gray-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-all cursor-pointer shadow-xl shadow-black/10 active:scale-95"
            >
              Select Material
            </label>
          </motion.div>
        ) : (
          <motion.div
            key="youtube"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="py-16 flex flex-col items-center gap-8"
          >
            <div className="w-full max-w-lg relative group">
              <LinkIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
              <input 
                type="text" 
                placeholder="Paste link to import..."
                value={ytLink}
                onChange={(e) => setYtLink(e.target.value)}
                className="w-full pl-14 pr-6 py-5 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-200 transition-all text-sm"
              />
            </div>
            <div className="max-w-sm">
               <button 
                onClick={() => onYoutubeLink(ytLink)}
                disabled={!ytLink}
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20"
              >
                Fetch Video Bytes
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
