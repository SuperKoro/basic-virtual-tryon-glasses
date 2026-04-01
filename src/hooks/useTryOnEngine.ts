import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getFaceLandmarker } from '../engine/faceLandmarker';
import { estimatePDMm, poseFromMatrix } from '../utils/pose';
import type { PoseState } from '../types/tryon';

const defaultPose: PoseState = {
  translation: [0, 0, -0.6],
  rotation: [0, 0, 0],
  scale: 1,
  pdMm: 62,
  confidence: 0,
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function useTryOnEngine(videoRef: React.RefObject<HTMLVideoElement>) {
  const [pose, setPose] = useState<PoseState>(defaultPose);
  const [fps, setFps] = useState(0);
  const rafRef = useRef<number>();
  const prevRef = useRef(performance.now());
  const [webcamReady, setWebcamReady] = useState(false);

  const smoothing = useMemo(() => ({ rotation: 0.14, translation: 0.18, scale: 0.16 }), []);

  const startCamera = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 60, max: 60 },
      },
      audio: false,
    });
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setWebcamReady(true);
    }
  }, [videoRef]);

  useEffect(() => {
    let mounted = true;

    async function loop() {
      const lm = await getFaceLandmarker();
      const frame = () => {
        if (!mounted || !videoRef.current || !webcamReady) return;
        const now = performance.now();
        const result = lm.detectForVideo(videoRef.current, now);

        if (result.faceLandmarks.length) {
          const landmarks = result.faceLandmarks[0];
          const matrix = result.facialTransformationMatrixes[0]?.data;
          const matrixRows = matrix
            ? [
                matrix.slice(0, 4),
                matrix.slice(4, 8),
                matrix.slice(8, 12),
                matrix.slice(12, 16),
              ]
            : undefined;

          const next = poseFromMatrix(matrixRows);
          const pdMm = estimatePDMm(landmarks);
          setPose((p) => ({
            translation: p.translation.map((v, i) => lerp(v, next.translation[i], smoothing.translation)) as [number, number, number],
            rotation: p.rotation.map((v, i) => lerp(v, next.rotation[i], smoothing.rotation)) as [number, number, number],
            scale: lerp(p.scale, Math.max(0.82, Math.min(1.25, pdMm / 63)), smoothing.scale),
            pdMm,
            confidence: result.faceBlendshapes.length ? 1 : 0.9,
          }));
        }

        const elapsed = now - prevRef.current;
        setFps(Math.round(1000 / Math.max(elapsed, 1)));
        prevRef.current = now;
        rafRef.current = requestAnimationFrame(frame);
      };
      rafRef.current = requestAnimationFrame(frame);
    }

    loop();
    return () => {
      mounted = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [smoothing, videoRef, webcamReady]);

  return { pose, fps, webcamReady, startCamera };
}
