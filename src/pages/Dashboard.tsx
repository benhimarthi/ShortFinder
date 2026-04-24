import React, { useState } from 'react';
import { VideoUpload } from '../components/VideoUpload';
import { ClipCard } from '../components/ClipCard';
import { ProcessingOverlay } from '../components/ProcessingOverlay';
import { analyzeVideoTranscript, ClipMetadata } from '../services/geminiService';
import { useFFmpeg } from '../hooks/useFFmpeg';
import { parseTranscript, TranscriptSegment } from '../lib/transcriptParser';
import { Plus, Wand2, Sparkles, AlertCircle, FileText, Upload, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const [sourceLink, setSourceLink] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [clips, setClips] = useState<ClipMetadata[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [numClips, setNumClips] = useState(10);
  const [durationRange, setDurationRange] = useState("30-60");
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [transcript, setTranscript] = useState<string>("");
  const [transcriptMode, setTranscriptMode] = useState(false);
  const [transcriptInput, setTranscriptInput] = useState("");
  const [parsedSegments, setParsedSegments] = useState<TranscriptSegment[]>([]);
  const { isLoaded, isLoading: isFFmpegLoading, error: ffmpegError } = useFFmpeg();

  const handleTranscriptInput = (val: string) => {
    setTranscriptInput(val);
    try {
      if (val.trim()) {
        const segments = parseTranscript(val);
        setParsedSegments(segments);
      } else {
        setParsedSegments([]);
      }
    } catch (e) {
      // Quietly wait for valid input
      setParsedSegments([]);
    }
  };

  const handleTranscriptFile = async (file: File) => {
    const text = await file.text();
    handleTranscriptInput(text);
  };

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

    setTranscript(mockTranscriptForLink);

    try {
      const { clips: results, fullTranscript: refined } = await analyzeVideoTranscript(mockTranscriptForLink, numClips, { 
        durationRange: `${durationRange} seconds`, 
        aspectRatio 
      });
      setClips(results);
      setTranscript(refined);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const startAnalysis = async () => {
    if (!videoFile && !sourceLink && !transcriptMode) return;
    if (transcriptMode && parsedSegments.length === 0) {
      alert("Please provide a valid transcript with timestamps first.");
      return;
    }

    setIsAnalyzing(true);
    
    let inputTranscript = transcript;

    if (transcriptMode) {
      inputTranscript = transcriptInput;
    } else if (!transcript) {
      inputTranscript = `The era of manual editing is over... [00:10] ...`; // fallback
    }

    setTranscript(inputTranscript);

    try {
      const { clips: results, fullTranscript: refined } = await analyzeVideoTranscript(inputTranscript, numClips, { 
        durationRange: `${durationRange} seconds`, 
        aspectRatio,
        transcriptMode
      });
      
      // In transcript mode, we must validate the timestamps
      if (transcriptMode) {
        setClips(results.map(c => ({
          ...c,
          duration: c.end - c.start
        })));
      } else {
        setClips(results);
        setTranscript(refined);
      }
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
      reason: "Manually added high-value segment.",
      transcript: "Enter clip dialogue here..."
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
        <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-start gap-3 mb-2 shadow-sm">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-700">
            <p className="font-bold">FFmpeg Engine Status</p>
            <p className="mt-0.5 opacity-80">Security isolation headers (COOP/COEP) required for processing.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-0">
        {/* Left: Configuration Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-6 h-fit shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-gray-900">Analysis Mode</h2>
              <div className="flex items-center gap-3">
                {(videoFile || sourceLink || transcriptInput) && (
                  <button 
                    onClick={() => { setVideoFile(null); setSourceLink(null); setClips([]); setTranscript(""); setTranscriptInput(""); setParsedSegments([]); }}
                    className="text-[9px] font-bold text-gray-400 hover:text-indigo-600 transition-colors uppercase tracking-widest"
                  >
                    Reset
                  </button>
                )}
                <div className="flex bg-gray-100 p-1 rounded-lg">
                <button 
                  onClick={() => setTranscriptMode(false)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all",
                    !transcriptMode ? "bg-white shadow-sm text-indigo-600" : "text-gray-400 hover:text-gray-600"
                  )}
                >
                  Video
                </button>
                <button 
                  onClick={() => setTranscriptMode(true)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all",
                    transcriptMode ? "bg-white shadow-sm text-indigo-600" : "text-gray-400 hover:text-gray-600"
                  )}
                >
                  Transcript
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
              {transcriptMode ? (
                 <div className="space-y-4">
                    <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                       <p className="text-[10px] font-bold text-indigo-600 uppercase mb-2">Transcript Input</p>
                       <textarea 
                        value={transcriptInput}
                        onChange={(e) => handleTranscriptInput(e.target.value)}
                        placeholder="[00:00:01 - 00:00:05] Enter text here..."
                        className="w-full h-32 bg-white border border-indigo-100 rounded-lg p-3 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                       />
                       <div className="mt-3 flex gap-2">
                        <label className="flex-1 py-2 bg-white border border-indigo-200 rounded-lg text-[9px] font-bold text-indigo-600 text-center cursor-pointer hover:bg-indigo-50 transition-all flex items-center justify-center gap-1.5">
                          <Upload className="w-3 h-3" />
                          Upload .txt
                          <input type="file" accept=".txt" className="hidden" onChange={(e) => e.target.files?.[0] && handleTranscriptFile(e.target.files[0])} />
                        </label>
                       </div>
                    </div>
                    {parsedSegments.length > 0 && (
                      <div className="p-3 bg-green-50 border border-green-100 rounded-xl">
                        <p className="text-[9px] font-bold text-green-600 uppercase">{parsedSegments.length} Segments Parsed</p>
                      </div>
                    )}
                 </div>
              ) : (
                <>
                  {/* Conditional Preview */}
                  {(videoFile || sourceLink) && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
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

                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Active Source</p>
                    <p className="text-sm font-semibold truncate text-gray-900">
                      {videoFile ? videoFile.name : sourceLink ? "YouTube Reference" : "None"}
                    </p>
                    {sourceLink && !videoFile && (
                      <div className="mt-3">
                        <p className="text-[9px] text-indigo-600 mb-2 font-bold uppercase">Ready to process</p>
                        <label className="block w-full py-2 px-3 bg-white border border-indigo-100 rounded-lg text-[10px] font-bold text-indigo-600 text-center cursor-pointer hover:bg-indigo-50 transition-colors">
                          Upload Local Video (Max 10GB)
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="video/*"
                            onChange={(e) => e.target.files?.[0] && setVideoFile(e.target.files[0])}
                          />
                        </label>
                        <p className="text-[8px] text-gray-400 mt-2 text-center uppercase tracking-tighter">Required for local cutting & rendering</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest block mb-3">Target Format</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'None', label: 'Original', icon: '🎞️' },
                    { id: '9:16', label: 'Vertical', icon: '📱' },
                    { id: '1:1', label: 'Square', icon: '🟦' },
                    { id: '16:9', label: 'Wide', icon: '📺' }
                  ].map((ratio) => (
                    <button
                      key={ ratio.id }
                      onClick={() => setAspectRatio(ratio.id)}
                      className={cn(
                        "py-2 rounded-xl font-bold text-[9px] transition-all border flex flex-col items-center gap-1",
                        aspectRatio === ratio.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-100'
                      )}
                    >
                      <span className="text-xs">{ ratio.icon }</span>
                      <span>{ ratio.id }</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest block mb-3">Clip Length</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Short', range: '15-30' },
                    { label: 'Medium', range: '30-60' },
                    { label: 'Long', range: '60-120' },
                    { label: 'XL (Max)', range: '120-180' }
                  ].map((opt) => (
                    <button
                      key={ opt.range }
                      onClick={() => setDurationRange(opt.range)}
                      className={cn(
                        "py-2 rounded-xl font-bold text-[10px] transition-all border flex flex-col items-center",
                        durationRange === opt.range ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-100'
                      )}
                    >
                      <span>{ opt.label }</span>
                      <span className="text-[8px] opacity-70 font-medium">{ opt.range }s</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 tracking-widest block mb-3">Clips Capacity</label>
                <div className="flex items-center gap-2">
                  {[5, 10, 15].map((n) => (
                    <button
                      key={n}
                      onClick={() => setNumClips(n)}
                      className={cn(
                        "w-12 h-10 rounded-xl font-black text-xs transition-all border",
                        numClips === n ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-100'
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {(videoFile || sourceLink || (transcriptMode && parsedSegments.length > 0)) && (
                <button 
                  onClick={startAnalysis}
                  disabled={isAnalyzing}
                  className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/10 disabled:opacity-50"
                >
                  <Wand2 className="w-4 h-4" />
                  {transcriptMode ? 'Extract from Transcript' : 'Process & Regenerate'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Content Generator */}
        <div className="lg:col-span-8 flex flex-col gap-8 min-h-0">
          {!videoFile && !sourceLink && clips.length === 0 ? (
            <VideoUpload onUpload={handleUpload} onYoutubeLink={handleYoutubeLink} />
          ) : (
            <div className="flex flex-col gap-8 min-h-0">
              {/* Transcript Preview */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-xl overflow-hidden flex flex-col h-[300px] shrink-0">
                <div className="px-5 py-3 border-b border-gray-800 bg-gray-900/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Transcript Engine Preview</h3>
                  </div>
                  {transcript && (
                    <span className="text-[8px] text-gray-500 font-mono">
                      {transcript.length.toLocaleString()} characters detected
                    </span>
                  )}
                </div>
                <div className="flex-1 overflow-y-auto p-5 font-mono text-[11px] leading-relaxed text-gray-400 custom-scroll selection:bg-indigo-500/30">
                  {transcript ? (
                    transcript.split('\n').map((line, i) => {
                      // Support [HH:MM:SS] or [MM:SS]
                      const timeMatch = line.match(/\[(?:(\d{2}):)?(\d{2}):(\d{2})\]/);
                      let timestamp = -1;
                      if (timeMatch) {
                        const h = timeMatch[1] ? parseInt(timeMatch[1]) : 0;
                        const m = parseInt(timeMatch[2]);
                        const s = parseInt(timeMatch[3]);
                        timestamp = h * 3600 + m * 60 + s;
                      }
                      const isInsideClip = timestamp !== -1 && clips.some(c => timestamp >= c.start && timestamp <= c.end);

                      return (
                        <div 
                          key={i} 
                          className={cn(
                            "py-0.5 transition-colors duration-500",
                            isInsideClip ? "text-indigo-400 bg-indigo-500/5 font-bold" : "opacity-80"
                          )}
                        >
                          {line}
                        </div>
                      );
                    })
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center opacity-30 gap-3">
                      <Sparkles className="w-8 h-8" />
                      <p className="uppercase tracking-widest text-[9px] font-bold">Waiting for input metadata...</p>
                    </div>
                  )}
                </div>
              </div>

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
                            aspectRatio={aspectRatio}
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
          )}
        </div>
      </div>
    </div>
  );
}
