import { useState, useEffect, useCallback } from 'react';
import { ffmpegService } from '../services/ffmpegService';

export function useFFmpeg() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await ffmpegService.load((msg) => {
        setLogs(prev => [...prev.slice(-50), msg]);
      });
      setIsLoaded(true);
    } catch (err) {
      console.error("FFmpeg Load Error:", err);
      setError("Failed to initialize video engine. Check security headers and browser compatibility.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { isLoaded, isLoading, error, logs };
}
