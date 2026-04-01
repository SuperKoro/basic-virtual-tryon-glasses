import type { GlassesSKU, Theme } from '../types/tryon';

interface Props {
  items: GlassesSKU[];
  activeId: string;
  onSelect: (id: string) => void;
  onUpload: (file: File) => void;
  theme: Theme;
  onToggleTheme: () => void;
  fps: number;
  pdMm: number;
}

export default function ControlPanel({ items, activeId, onSelect, onUpload, theme, onToggleTheme, fps, pdMm }: Props) {
  return (
    <aside className="panel">
      <h2>Virtual Try-On Pro</h2>
      <p>FPS: {fps} • PD: {pdMm.toFixed(1)} mm</p>
      <button onClick={onToggleTheme}>Theme: {theme}</button>
      <label className="upload">
        Upload custom .glb
        <input
          type="file"
          accept=".glb,model/gltf-binary"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUpload(file);
          }}
        />
      </label>
      <div className="sku-grid">
        {items.map((sku) => (
          <button key={sku.id} className={activeId === sku.id ? 'active' : ''} onClick={() => onSelect(sku.id)}>
            {sku.name}
          </button>
        ))}
      </div>
    </aside>
  );
}
