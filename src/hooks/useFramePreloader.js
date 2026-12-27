import { useEffect, useRef, useState } from 'react';
import { FRAME_COUNT, getFramePath } from '../data/helmets';

/**
 * Preloads all 96 sequential JPG frames before revealing the showcase.
 * Decodes images into GPU-ready bitmaps when supported so canvas scrubbing
 * runs at a locked 60 FPS with zero frame-decode stutter.
 */
export function useFramePreloader() {
  const framesRef = useRef(new Array(FRAME_COUNT));
  const [loadedCount, setLoadedCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let completed = 0;

    const loadSingleFrame = (frameIndex) =>
      new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';

        const finalize = () => {
          if (cancelled) {
            resolve();
            return;
          }
          framesRef.current[frameIndex - 1] = img;
          completed += 1;
          setLoadedCount(completed);
          setProgress(Math.round((completed / FRAME_COUNT) * 100));
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(finalize).catch(finalize);
          } else {
            finalize();
          }
        };

        img.onerror = finalize;
        img.src = getFramePath(frameIndex);
      });

    // Controlled concurrency keeps the browser main thread responsive while
    // loading all 96 frames as fast as possible.
    const concurrency = 12;
    let nextFrame = 1;

    const worker = async () => {
      while (!cancelled && nextFrame <= FRAME_COUNT) {
        const current = nextFrame;
        nextFrame += 1;
        await loadSingleFrame(current);
      }
    };

    const workers = Array.from({ length: concurrency }, () => worker());

    Promise.all(workers).then(() => {
      if (!cancelled) {
        setProgress(100);
        // Brief pause at 100% so the user sees the completed bar smoothly transition out
        setTimeout(() => {
          if (!cancelled) {
            setIsReady(true);
          }
        }, 280);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    framesRef,
    loadedCount,
    progress,
    isReady,
  };
}
