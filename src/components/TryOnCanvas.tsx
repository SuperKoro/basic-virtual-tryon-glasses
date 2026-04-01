import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import RGBELoader from 'three/examples/jsm/loaders/RGBELoader.js';
import type { PoseState } from '../types/tryon';

interface Props { pose: PoseState; glbPath: string; }

export default function TryOnCanvas({ pose, glbPath }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<THREE.Object3D | null>(null);
  const poseRef = useRef(pose);
  poseRef.current = pose;

  useEffect(() => {
    if (!hostRef.current) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(hostRef.current.clientWidth, hostRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    hostRef.current.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, hostRef.current.clientWidth / hostRef.current.clientHeight, 0.01, 50);
    camera.position.set(0, 0, 1);
    new RGBELoader().load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_08_1k.hdr', (hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = hdr;
    });
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.7);
    key.position.set(1, 2, 2);
    key.castShadow = true;
    scene.add(key);

    const loader = new GLTFLoader();
    loader.load(glbPath, (gltf) => {
      gltf.scene.traverse((o) => ((o as THREE.Mesh).isMesh ? (((o as THREE.Mesh).castShadow = true), ((o as THREE.Mesh).receiveShadow = true)) : null));
      glassRef.current = gltf.scene;
      scene.add(gltf.scene);
    });

    let raf = 0;
    const renderLoop = () => {
      const p = poseRef.current;
      if (glassRef.current) {
        glassRef.current.position.set(...p.translation);
        glassRef.current.rotation.set(...p.rotation);
        glassRef.current.scale.setScalar(p.scale);
        glassRef.current.visible = p.confidence > 0.2;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(renderLoop);
    };
    raf = requestAnimationFrame(renderLoop);

    const resize = () => {
      if (!hostRef.current) return;
      camera.aspect = hostRef.current.clientWidth / hostRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(hostRef.current.clientWidth, hostRef.current.clientHeight);
    };
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      hostRef.current?.removeChild(renderer.domElement);
    };
  }, [glbPath]);

  return <div ref={hostRef} className="three-host" />;
}
