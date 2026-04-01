import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { PoseState } from '../types/tryon';

const leftEyeIdx = 33;
const rightEyeIdx = 263;

export function estimatePDMm(landmarks: { x: number; y: number; z: number }[]) {
  const l = landmarks[leftEyeIdx];
  const r = landmarks[rightEyeIdx];
  const normalizedDist = Math.hypot(l.x - r.x, l.y - r.y, l.z - r.z);
  return normalizedDist * 620;
}

export function poseFromMatrix(transform?: number[][]): Pick<PoseState, 'rotation' | 'translation'> {
  if (!transform) {
    return { rotation: [0, 0, 0], translation: [0, 0, -0.6] };
  }

  const flat = transform.flat();
  const m = new Matrix4().set(...flat);
  const pos = new Vector3();
  const quat = new Quaternion();
  const scale = new Vector3();
  m.decompose(pos, quat, scale);
  const rot = new Euler().setFromQuaternion(quat, 'XYZ');

  return {
    translation: [pos.x, pos.y, pos.z],
    rotation: [rot.x, rot.y, rot.z],
  };
}
