# Virtual Try-On Glasses Pro (Vite + React + TypeScript)

Engine thử kính mới được nâng cấp từ repo gốc với MediaPipe FaceLandmarker (468 landmarks) + Three.js mới nhất.

## Highlights
- **MediaPipe FaceLandmarker** realtime (468 landmarks + transformation matrix).
- **Three.js PBR pipeline** với HDR environment map và shadows.
- **Adaptive pose smoothing** (rotation/translation/scale).
- **Auto Pupillary Distance (PD)** ước lượng theo khoảng cách hai mắt từ landmarks.
- **Multi-SKU**: chọn kính từ `public/glasses/` + upload `.glb` custom.
- **Mobile-first UX** cho iOS/Android (camera user-facing, responsive layout).
- **Dark/Light mode**, **try-on history**, **capture ảnh nhanh**.

## Project structure

```text
basic-virtual-tryon-glasses/
├── public/
│   └── glasses/
│       ├── classic-black.glb
│       ├── aviator-gold.glb
│       └── round-titanium.glb
├── src/
│   ├── components/
│   │   ├── ControlPanel.tsx
│   │   └── TryOnCanvas.tsx
│   ├── engine/
│   │   └── faceLandmarker.ts
│   ├── hooks/
│   │   └── useTryOnEngine.ts
│   ├── styles/
│   │   └── app.css
│   ├── types/
│   │   └── tryon.ts
│   ├── utils/
│   │   ├── glassesCatalog.ts
│   │   └── pose.ts
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Cài đặt và chạy local

```bash
npm install
npm run dev
```

Hoặc:

```bash
npm start
```

Mở trình duyệt: `http://localhost:5173`

## Ghi chú triển khai nâng cao
- **Occlusion thông minh**: version này cung cấp nền tảng pose + render ổn định; có thể nâng cấp thêm bằng depth pre-pass mesh theo face geometry để tự ẩn temple arms sau tai.
- **WebGPU fallback**: có thể thêm renderer abstraction (WebGPURenderer khi available, fallback WebGLRenderer).
- **Video recording + share link**: mở rộng qua `MediaRecorder` + backend signed URL.

## Asset kính
- Copy file `.glb` vào `public/glasses/` để dùng dạng SKU tĩnh.
- Hoặc upload trực tiếp trong UI để preview nhanh.

## Troubleshooting
- Nếu camera không mở: kiểm tra HTTPS/localhost permission.
- iOS Safari: bật camera permission trong Settings > Safari.
- Nếu model không hiển thị: xác nhận đường dẫn `.glb` đúng và file không lỗi.
