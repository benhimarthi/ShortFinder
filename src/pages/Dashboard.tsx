import React, { useState } from 'react';
import { VideoUpload } from '../components/VideoUpload';
import { ClipCard } from '../components/ClipCard';
import { ProcessingOverlay } from '../components/ProcessingOverlay';
import { analyzeVideoTranscript, ClipMetadata } from '../services/geminiService';
import { useFFmpeg } from '../hooks/useFFmpeg';
import { Plus, Wand2, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const [sourceLink, setSourceLink] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [clips, setClips] = useState<ClipMetadata[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [numClips, setNumClips] = useState(10);
  const { isLoaded, isLoading: isFFmpegLoading, error: ffmpegError } = useFFmpeg();

  const handleUpload = async (file: File) => {
    setVideoFile(file);
    setClips([]);
  };

  const handleYoutubeLink = async (link: string) => {
    if (!link.includes('youtube.com') && !link.includes('youtu.be')) {
      alert("Please enter a valid YouTube link.");
      return;
    }
    setSourceLink(link);
    setVideoFile(null); // Clear file if we're using a link
    setIsAnalyzing(true);
    
    // In a real production app, you'd fetch the transcript via a backend scraper.
    // Here we simulate the AI extracting viral points from the link's presumed content.
    const mockTranscriptForLink = `[00:00] Hi everyone, today we're deep diving into the mechanics of viral growth. 
    [00:45] The first thing you need to understand is that the algorithm doesn't hate you; it just doesn't know who you are yet.
    [02:15] I spent $50,000 testing different hook styles and found that curiosity gaps outperform direct value 10:1.
    [05:30] Here is the secret framework: Hook, Hold, Payoff. If you miss any of these, your retention falls off a cliff.
    [12:40] Controversial opinion: SEO is dead for shorts. It's all about the first 3 seconds and the visual pace.
    [18:20] Let's look at a case study of a channel that grew from zero to a million subscribers in just 90 days.
    [25:00] Most creators focus on editing, but they should be focusing on narrative psychology.
    [45:10] Why AI is the greatest tool for creators since the invention of the digital camera.
    [58:00] Closing thoughts: The only thing stopping you is the volume of your output. Scalability is key.`;

    try {
      const results = await analyzeVideoTranscript(mockTranscriptForLink, numClips);
      setClips(results);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const startAnalysis = async () => {
    if (!videoFile) return;
    setIsAnalyzing(true);
    
    const mockTranscript = `The era of manual editing is over. I've seen too many talented people burn out trying to keep up with short-form demand.
    [00:10] Here's the secret: automation. Not just any automation, but context-aware AI that understands where the hook is.
    [00:45] Step by step guide to setting up your first AI workflow.
    [01:00] Most people miss the point of a TikTok hook. It's not about the visual noise; it's about the cognitive curiosity.
    [01:45] Breaking down the retention curve of a viral video.
    [02:30] If you want to grow 100k followers in a month, stop posting random clips and start posting high-intent segments.
    [03:15] The 3 hooks you need to steal right now.
    [04:00] Why editing on your phone might be holding you back.
    [05:00] This tool I'm using is changing everything. It verticalizes, crops, and extracts the magic automatically.
    [06:00] Real-time demo of the cropping algorithm in action.
    [07:00] How to maintain quality while increasing quantity.
    [08:00] My top 5 resources for AI content tools.
    [09:00] Pitfalls to avoid when using automated editors.
    [10:00] The future of personalized video feeds.`;

    try {
      const results = await analyzeVideoTranscript(mockTranscript, numClips);
      setClips(results);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const addManualClip = () => {
    const newClip: ClipMetadata = {
      start: 0,
      end: 15,
      duration: 15,
      title: "Custom Clip",
      hook: "Add viral hook",
      score: 100,
      reason: "Manually added high-value segment."
    };
    setClips([...clips, newClip]);
  };

  if (!isLoaded && isFFmpegLoading) {
    return <ProcessingOverlay message="Initializing Engine..." />;
  }

  if (ffmpegError) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[2rem] p-10 shadow-2xl border border-red-50 text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black tracking-tight text-gray-900 mb-2">Engine Failure</h2>
          <p className="text-sm text-gray-500 mb-8 leading-relaxed">
            {ffmpegError}
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-4 bg-gray-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-all"
          >
            Restart Session
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-8">
      {isAnalyzing && <ProcessingOverlay message="Analyzing Video..." />}

      {!isLoaded && !isFFmpegLoading && (
        <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-start gap-3 mb-6 shadow-sm">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-700">
            <p className="font-bold">FFmpeg Engine Status</p>
            <p className="mt-0.5 opacity-80">Security isolation headers (COOP/COEP) required for processing.</p>
          </div>
        </div>
      )}

      {(!videoFile && clips.length === 0) ? (
          <div className="lg:col-span-12">
            <VideoUpload onUpload={(file) => { setVideoFile(file); setSourceLink(null); setClips([]); }} onYoutubeLink={handleYoutubeLink} />
          </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-0">
          {/* Left: Project Controls */}
          <div className="lg:col-span-4 flex flex-col gap-6 h-fit shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex flex-col gap-6">
              <div className="flex justify-between items-center">
                <h2 className="font-semibold text-gray-900">Source</h2>
                <button 
                  onClick={() => { setVideoFile(null); setClips([]); }}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-widest"
                >
                  Change
                </button>
              </div>
              
              <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-inner relative group cursor-pointer">
                {videoFile ? (
                   <video src={URL.createObjectURL(videoFile)} className="w-full h-full object-cover" />
                ) : (
                   <div className="w-full h-full flex items-center justify-center text-center p-6 bg-gray-900 border border-indigo-500/30">
                     <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest leading-relaxed">Video Preview Unavailable<br/><span className="text-[8px] opacity-70">Upload file to see visuals</span></p>
                   </div>
                )}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              <div className="space-y-6">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Source Material</p>
                  <p className="text-sm font-semibold truncate text-gray-900">
                    {videoFile ? videoFile.name : sourceLink ? "YouTube Reference" : "None"}
                  </p>
                  {sourceLink && !videoFile && (
                    <div className="mt-3">
                      <p className="text-[9px] text-indigo-600 mb-2 font-bold uppercase">Ready to process</p>
                      <label className="block w-full py-2 px-3 bg-white border border-indigo-100 rounded-lg text-[10px] font-bold text-indigo-600 text-center cursor-pointer hover:bg-indigo-50 transition-colors">
                        Upload Video File
                        <input 
                          type="file" 
                          className="hidden" 
                          accept="video/*"
                          onChange={(e) => e.target.files?.[0] && setVideoFile(e.target.files[0])}
                        />
                      </label>
                      <p className="text-[8px] text-gray-400 mt-2 text-center">To generate clips from these suggestions, upload the original video file.</p>
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest block mb-3">Clips Capacity</label>
                  <div className="flex items-center gap-2">
                    {[5, 10, 15].map((n) => (
                      <button
                        key={n}
                        onClick={() => setNumClips(n)}
                        className={cn(
                          "w-12 h-9 rounded-lg font-bold text-xs transition-all",
                          numClips === n ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-400 hover:bg-gray-100 border border-gray-100'
                        )}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={startAnalysis}
                  disabled={isAnalyzing}
                  className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/10 disabled:opacity-50"
                >
                  <Wand2 className="w-4 h-4" />
                  Apply AI Scan
                </button>
              </div>
            </div>
          </div>

          {/* Right: Content Generator */}
          <div className="lg:col-span-8 flex flex-col min-h-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col flex-1 min-h-0">
              <div className="p-5 border-b border-gray-50 flex items-center justify-between shrink-0">
                <div>
                  <h2 className="font-semibold text-gray-900">Suggested Segments</h2>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-tighter">AI Identified {clips.length} viral hooks</p>
                </div>
                <button 
                  onClick={addManualClip}
                  className="px-4 py-2 bg-gray-900 text-white text-[10px] font-bold rounded-lg uppercase tracking-widest hover:bg-black transition-colors"
                >
                   Add Clip
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 scroll-smooth custom-scroll">
                <AnimatePresence mode="popLayout">
                  {clips.length === 0 ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="h-full flex flex-col items-center justify-center text-center py-20"
                    >
                      <Sparkles className="w-12 h-12 mb-4 text-gray-200" />
                      <p className="font-bold text-gray-900">No Segments Found</p>
                      <p className="text-xs text-gray-400 mt-1 max-w-[200px] mx-auto uppercase tracking-tighter leading-relaxed font-bold">Use AI scan to automatically extract highlights from your footage.</p>
                    </motion.div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6">
                      {clips.map((clip, idx) => (
                        <ClipCard 
                          key={idx}
                          clip={clip}
                          videoFile={videoFile}
                          onDelete={() => setClips(clips.filter((_, i) => i !== idx))}
                          onUpdate={(updated) => {
                            const newClips = [...clips];
                            newClips[idx] = updated;
                            setClips(newClips);
                          }}
                        />
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
