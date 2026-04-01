// Uses MediaPipe Tasks Vision directly from CDN to avoid local package constraints.
type MPTasks = {
  FaceLandmarker: {
    createFromOptions: (vision: unknown, options: Record<string, unknown>) => Promise<any>;
  };
  FilesetResolver: {
    forVisionTasks: (wasmPath: string) => Promise<unknown>;
  };
};

let instance: any = null;

export async function getFaceLandmarker() {
  if (instance) return instance;

  const tasks = (await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/+esm')) as MPTasks;

  const vision = await tasks.FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm',
  );

  instance = await tasks.FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
      delegate: 'GPU',
    },
    outputFaceBlendshapes: true,
    outputFacialTransformationMatrixes: true,
    runningMode: 'VIDEO',
    numFaces: 1,
  });

  return instance;
}
