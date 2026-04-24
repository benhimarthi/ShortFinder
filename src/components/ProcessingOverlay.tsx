import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface ProcessingOverlayProps {
  message: string;
}

export function ProcessingOverlay({ message }: ProcessingOverlayProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-50/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-12 rounded-[2.5rem] shadow-2xl shadow-indigo-600/10 border border-indigo-100 flex flex-col items-center gap-8"
      >
        <div className="relative">
          <div className="w-20 h-20 border-4 border-gray-50 rounded-full" />
          <Loader2 className="w-20 h-20 text-indigo-600 animate-spin absolute top-0 left-0" />
        </div>
        <div className="text-center">
          <p className="font-black text-2xl tracking-tighter text-gray-900">{message}</p>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-2 px-6 py-1 bg-gray-50 rounded-full">Processing material...</p>
        </div>
      </motion.div>
    </div>
  );
}
