import { useMemo, useRef, useState } from 'react';
import ControlPanel from './components/ControlPanel';
import TryOnCanvas from './components/TryOnCanvas';
import { useTryOnEngine } from './hooks/useTryOnEngine';
import type { GlassesSKU, Theme, TryOnSnapshot } from './types/tryon';
import { defaultGlassesCatalog } from './utils/glassesCatalog';

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<Theme>('dark');
  const [catalog, setCatalog] = useState<GlassesSKU[]>(defaultGlassesCatalog);
  const [activeId, setActiveId] = useState(defaultGlassesCatalog[0].id);
  const [history, setHistory] = useState<TryOnSnapshot[]>([]);
  const { pose, fps, webcamReady, startCamera } = useTryOnEngine(videoRef);

  const current = useMemo(() => catalog.find((c) => c.id === activeId) ?? catalog[0], [activeId, catalog]);

  const onUpload = (file: File) => {
    const localUrl = URL.createObjectURL(file);
    const custom: GlassesSKU = { id: `custom-${Date.now()}`, name: file.name.replace('.glb', ''), glbPath: localUrl };
    setCatalog((prev) => [custom, ...prev]);
    setActiveId(custom.id);
  };

  const capture = async () => {
    if (!stageRef.current) return;
    const blob = await new Promise<Blob | null>((resolve) =>
      stageRef.current?.querySelector('canvas')?.toBlob(resolve, 'image/png'),
    );
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setHistory((prev) => [{ id: crypto.randomUUID(), skuId: activeId, imageData: url, timestamp: Date.now() }, ...prev].slice(0, 10));
  };

  return (
    <main className={theme === 'dark' ? 'app dark' : 'app light'}>
      <ControlPanel
        items={catalog}
        activeId={activeId}
        onSelect={setActiveId}
        onUpload={onUpload}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        fps={fps}
        pdMm={pose.pdMm}
      />
      <section className="stage" ref={stageRef}>
        <video ref={videoRef} playsInline muted className="webcam" />
        <div className="three-layer">
          <TryOnCanvas pose={pose} glbPath={current.glbPath} />
        </div>
        {!webcamReady ? <button onClick={startCamera}>Enable Webcam</button> : <button onClick={capture}>Capture</button>}
      </section>
      <section className="history">
        <h3>Try-on History</h3>
        <div className="history-grid">
          {history.map((h) => (
            <img key={h.id} src={h.imageData} alt={h.skuId} />
          ))}
        </div>
      </section>
    </main>
  );
}
