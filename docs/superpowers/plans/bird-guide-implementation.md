# Bird Guide Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现鸟类图鉴功能，允许用户通过点击地球上的鸟类标注查看详情和播放叫声

**Architecture:** 覆盖层面板显示鸟类信息，集成现有 markerStore 和 audioStore，复用 Marker 组件渲染标注

**Tech Stack:** React 19, TypeScript, Howler.js, Zustand, CSS Modules

---

## File Structure

```
src/
├── components/
│   └── BirdGuide/
│       ├── BirdGuide.tsx          # 图鉴入口容器（监听 selectedMarker）
│       ├── BirdDetailPanel.tsx    # 详情覆盖层面板
│       ├── BirdAudioPlayer.tsx    # 音频播放器（内部管理 Howler.js）
│       └── BirdGuide.module.css   # 样式文件
├── utils/
│   └── birdsToMarkers.ts       # Bird → Marker 转换工具
└── types/
    └── bird.ts                 # 鸟类相关类型定义

public/
└── data/
    └── birds.json               # 本地鸟类数据（包含示例数据）
```

---

## Task 1: Create Bird type definitions

**Files:**
- Create: `src/types/bird.ts`

- [ ] **Step 1: Create Bird type and utilities**

```typescript
// src/types/bird.ts

export type ZoomLevel = 'continent' | 'country' | 'region' | 'city';

export interface Bird {
  id: string;
  name: string;
  englishName: string;
  scientificName: string;
  image: string;
  audioUrlLocal?: string;
  description?: string;
  conservationStatus: ConservationStatus;
  positions: GeoPosition[];
  minZoomLevel: ZoomLevel;
}

export type ConservationStatus = 'LC' | 'NT' | 'VU' | 'EN' | 'CR';

export const CONSERVATION_STATUS = {
  LC: { label: '无危', color: '#4ecdc4' },
  NT: { label: '近危', color: '#ffd93d' },
  VU: { label: '易危', color: '#ff9f43' },
  EN: { label: '濒危', color: '#ee5a6f' },
  CR: { label: '极危', color: '#d63031' },
};
```

- [ ] **Step 2: Commit**

```bash
git add src/types/bird.ts
git commit -m "feat: add Bird type definitions"
```

---

## Task 2: Create birdsToMarkers utility

**Files:**
- Create: `src/utils/birdsToMarkers.ts`
- Test: 验证转换逻辑正确

- [ ] **Step 1: Create conversion function**

```typescript
// src/utils/birdsToMarkers.ts

import type { Bird } from '../types/bird';
import type { BirdMarker } from '../types/marker';

export function birdsToMarkers(birds: Bird[]): BirdMarker[] {
  const markers: BirdMarker[] = [];

  birds.forEach(bird => {
    bird.positions.forEach((pos, index) => {
      markers.push({
        id: `${bird.id}-${index}`,
        position: pos,
        type: 'bird',
        visible: true,
        minZoomLevel: bird.minZoomLevel,
        data: {
          name: bird.name,
          scientificName: bird.scientificName,
          image: bird.image,
          audioUrl: bird.audioUrlLocal || '',
          description: bird.description || '',
          region: inferRegionFromCoordinates(pos.lat, pos.lng),
          conservationStatus: bird.conservationStatus
        }
      });
    });
  });

  return markers;
}

function inferRegionFromCoordinates(lat: number, lng: number): string {
  if (lng >= 73 && lng <= 135 && lat >= 18 && lat <= 54) return '中国';
  if (lng >= 0 && lng <= 180 && lat >= 0 && lat <= 90) return '北半球';
  return '全球';
}
```

- [ ] **Step 2: Commit**

```bash
git add src/utils/birdsToMarkers.ts
git commit -m "feat: add Bird to Marker conversion utility"
```

---

## Task 3: Create local bird data

**Files:**
- Create: `public/data/birds.json`
- Create: `public/images/bird-icon.svg` (fallback icon)

- [ ] **Step 1: Create sample bird data**

```json
// public/data/birds.json

[
  {
    "id": "sparrow-cn",
    "name": "麻雀",
    "englishName": "Eurasian Tree Sparrow",
    "scientificName": "Passer montanus",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/House_Sparrow_-_Brisbane_Queensland_Australia.jpg/400px-House_Sparrow_-_Brisbane_Queensland_Australia.jpg",
    "audioUrlLocal": "",
    "description": "常见于城乡各地，群居性鸟类。",
    "conservationStatus": "LC",
    "positions": [
      { "lat": 39.9, "lng": 116.4 },
      { "lat": 31.2, "lng": 121.5 },
      { "lat": 23.1, "lng": 113.3 }
    ],
    "minZoomLevel": "city"
  },
  {
    "id": "swallow-cn",
    "name": "家燕",
    "englishName": "Barn Swallow",
    "scientificName": "Hirundo rustica",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Hirundo_rustica_-_Porto_Pelosi.jpg/400px-Hirundo_rustica_-_Porto_Pelosi.jpg",
    "audioUrlLocal": "",
    "description": "候鸟，春夏在北方繁殖，秋冬南迁。",
    "conservationStatus": "LC",
    "positions": [
      { "lat": 40.0, "lng": 116.4 },
      { "lat": 39.1, "lng": 117.2 }
    ],
    "minZoomLevel": "country"
  }
]
```

- [ ] **Step 2: Create fallback SVG icon**

```svg
<!-- public/images/bird-icon.svg -->
<svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="12" cy="12" r="10" fill="rgba(255,255,255,255,0.2)"/>
  <path d="M12 2L9 8L4 14L6 14L4 18L12 22L20 18L16 14L12 2Z" fill="#888"/>
</svg>
```

- [ ] **Step 3: Commit**

```bash
git add public/data/birds.json public/images/bird-icon.svg
git commit -m "feat: add sample bird data and fallback icon"
```

---

## Task 4: Create birdService

**Files:**
- Create: `src/services/birdService.ts`

- [ ] **Step 1: Create service class**

```typescript
// src/services/birdService.ts

import type { Bird } from '../types/bird';

class BirdService {
  async loadLocalBirds(): Promise<Bird[]> {
    try {
      const response = await fetch('/data/birds.json');
      if (!response.ok) throw new Error('Failed to load bird data');
      return response.json();
    } catch (error) {
      console.error('BirdService.loadLocalBirds error:', error);
      throw error;
    }
  }
}

export const birdService = new BirdService();
```

- [ ] **Step 2: Commit**

```bash
git add src/services/birdService.ts
git commit -m "feat: add birdService with loadLocalBirds"
```

---

## Task 5: Create BirdAudioPlayer component

**Files:**
- Create: `src/components/BirdGuide/BirdAudioPlayer.tsx`
- Create: `src/components/BirdGuide/BirdGuide.module.css`

- [x] **Step 1: Create component with internal Howler management**

```typescript
// src/components/BirdGuide/BirdAudioPlayer.tsx

import { useRef, useEffect } from 'react';
import { Howl } from 'howler';
import { useAudioStore } from '../../stores';

import styles from './BirdGuide.module.css';

export function BirdAudioPlayer({ audioUrl }: { audioUrl: string | null }) {
  const { setDuration, setCurrentTime } = useAudioStore();
  const soundRef = useRef<Howl | null>(null);
  const intervalRef = useRef<number | null>(null);

  // 无音频状态
  if (!audioUrl) {
    return <div className={styles.noAudio}>暂无录音</div>;
  }

  useEffect(() => {
    const sound = new Howl({ src: audioUrl, html5: true });
    soundRef.current = sound;

    sound.on('load', () => {
      setDuration(sound.duration() || 0);
    });

    sound.on('play', () => {
      intervalRef.current = window.setInterval(() => {
        const seek = sound.seek();
        setCurrentTime(typeof seek === 'number' ? seek : 0);
      }, 100);
    });

    sound.on('pause', () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    });

    sound.on('end', () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setCurrentTime(0);
    });

    sound.on('loaderror', () => {
      console.error('Audio load error:', audioUrl);
    });

    return () => {
      sound.unload();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [audioUrl, setDuration, setCurrentTime]);

  const { isPlaying, currentTime, duration } = useAudioStore();
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className={styles.audioPlayer}>
      <button onClick={() => soundRef.current?.play()} className={styles.playButton}>
        {isPlaying ? '⏸' : '▶'}
      </button>
      <div className={styles.progressBar}>
        <div className={styles.progressFill} style={{ width: `${progress}%` }} />
      </div>
      <span className={styles.time}>{formatTime(currentTime)} / {formatTime(duration)}</span>
    </div>
  );
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
```

- [x] **Step 2: Add styles**

```css
/* src/components/BirdGuide/BirdGuide.module.css */

.audioPlayer {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}

.playButton {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #4ecdc4;
  border: none;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.2s;
}

.playButton:hover {
  transform: scale(1.05);
  background: #45b7aa;
}

.progressBar {
  flex: 1;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  position: relative;
}

.progressFill {
  height: 100%;
  background: linear-gradient(90deg, #4ecdc4, #44a08d);
  border-radius: 2px;
  transition: width 0.1s;
}

.time {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  font-family: monospace;
}

.noAudio {
  padding: 20px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
}
```

- [x] **Step 3: Commit**

```bash
git add src/components/BirdGuide/BirdAudioPlayer.tsx src/components/BirdGuide/BirdGuide.module.css
git commit -m "feat: add BirdAudioPlayer component"
```

---

## Task 6: Create BirdDetailPanel component

**Files:**
- Create: `src/components/BirdGuide/BirdDetailPanel.tsx`
- Modify: `src/components/BirdGuide/BirdGuide.module.css`

- [ ] **Step 1: Create panel component with Portal**

```typescript
// src/components/BirdGuide/BirdDetailPanel.tsx

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { BirdData } from '../../types/marker';
import { BirdAudioPlayer } from './BirdAudioPlayer';
import { CONSERVATION_STATUS } from '../../types/bird';

import styles from './BirdGuide.module.css';

interface BirdDetailPanelProps {
  birdData: BirdData;
  onClose: () => void;
}

export function BirdDetailPanel({ birdData, onClose }: BirdDetailPanelProps) {
  // ESC 键关闭
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const statusInfo = CONSERVATION_STATUS[birdData.conservationStatus] || { label: '未知', color: '#888' };

  return createPortal(
    <>
      <div className={styles.backdrop} onClick={onClose} />
      <div className={styles.panel} onClick={e => e.stopPropagation()}>
        <button className={styles.closeButton} onClick={onClose}>×</button>

        <div className={styles.header}>
          <img
            src={birdData.image}
            alt={birdData.name}
            className={styles.image}
            onError={e => (e.currentTarget.src = '/images/bird-icon.svg')}
          />
          <div className={styles.info}>
            <h3>{birdData.name}</h3>
            <p className={styles.scientificName}>{birdData.scientificName}</p>
            <span className={styles.statusBadge} style={{ background: statusInfo.color }}>
              {statusInfo.label}
            </span>
          </div>
        </div>

        {birdData.description && (
          <p className={styles.description}>{birdData.description}</p>
        )}

        <BirdAudioPlayer audioUrl={birdData.audioUrl || null} />
      </div>
    </>,
    document.body
  );
}
```

- [ ] **Step 2: Add panel styles**

```css
/* 添加到 BirdGuide.module.css */

.backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
}

.panel {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(10, 10, 20, 0.92);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 20px;
  color: white;
  font-family: system-ui, -apple-system, sans-serif;
  min-width: 320px;
  max-width: 400px;
  animation: fadeIn 0.2s ease-out;
  z-index: 1001;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.closeButton {
  position: absolute;
  top: 12px;
  right: 12px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
}

.closeButton:hover {
  color: white;
}

.header {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.image {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.info {
  flex: 1;
}

.info h3 {
  margin: 0 0 4px;
  font-size: 20px;
}

.scientificName {
  margin: 0 0 8px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  font-style: italic;
}

.statusBadge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
}

.description {
  margin-bottom: 16px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.8);
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/BirdGuide/BirdDetailPanel.tsx src/components/BirdGuide/BirdGuide.module.css
git commit -m "feat: add BirdDetailPanel with Portal and backdrop"
```

---

## Task 7: Create BirdGuide container component

**Files:**
- Create: `src/components/BirdGuide/BirdGuide.tsx`

- [ ] **Step 1: Create container that monitors selectedMarker**

```typescript
// src/components/BirdGuide/BirdGuide.tsx

import { useMarkerStore } from '../../stores';
import { BirdDetailPanel } from './BirdDetailPanel';

export function BirdGuide() {
  const selectedMarker = useMarkerStore(state => state.selectedMarker);

  // 只显示鸟类标注
  if (selectedMarker?.type !== 'bird') {
    return null;
  }

  const { selectMarker } = useMarkerStore(state => state.selectMarker);

  const handleClose = () => {
    selectMarker(null);
  };

  return <BirdDetailPanel birdData={selectedMarker.data} onClose={handleClose} />;
}
```

- [ ] **Step 2: Export component from index**

```typescript
// src/components/BirdGuide/index.ts

export { BirdGuide } from './BirdGuide';
```

- [ ] **Step 3: Commit**

```bash
git add src/components/BirdGuide/BirdGuide.tsx src/components/BirdGuide/index.ts
git commit -m "feat: add BirdGuide container component"
```

---

## Task 8: Integrate bird loading into App

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Add bird loading useEffect**

```typescript
// 在 App.tsx 中添加

import { useEffect } from 'react';
import { useMarkerStore } from './stores';
import { birdService } from './services/birdService';
import { birdsToMarkers } from './utils/birdsToMarkers';
import { BirdGuide } from './components/BirdGuide';

function App() {
  // ... existing code

  const { setMarkers } = useMarkerStore(state => state.setMarkers);

  // 加载鸟类数据
  useEffect(() => {
    birdService.loadLocalBirds()
      .then(birds => {
        const markers = birdsToMarkers(birds);
        setMarkers(markers);
      })
      .catch(error => {
        console.error('Failed to load bird data:', error);
        alert('鸟类数据加载失败，请刷新页面重试');
      });
  }, [setMarkers]);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a1a' }}>
      {/* ... existing Canvas, SearchPanel etc */}

      <BirdGuide />
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/App.tsx
git commit -m "feat: integrate bird loading and BirdGuide into App"
```

---

## Task 9: Render markers in Globe

**Files:**
- Modify: `src/core/globe/Globe.tsx`

- [ ] **Step 1: Add MarkersContainer to render visible markers**

```typescript
// 在 Globe.tsx 中添加

import { useMarkerStore } from '../../stores';
import { Marker } from '../../features/markers/Marker';

function Globe(props: GlobeProps) {
  // ... existing code

  const visibleMarkers = useMarkerStore(state => state.visibleMarkers);

  return (
    <group>
      {/* ... existing sphere mesh */}

      {/* 渲染可见的标注 */}
      {visibleMarkers.map(marker => (
        <Marker key={marker.id} marker={marker} onClick={marker => {
          markerStore.getState().selectMarker(marker);
        }} />
      ))}

      {/* ... existing lights etc */}
    </group>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/core/globe/Globe.tsx
git commit -m "feat: render visible markers in Globe"
```

---

## Verification

- [ ] **Step 1: Run development server**

```bash
npm run dev
```

Expected: Server starts on http://localhost:5174

- [ ] **Step 2: Manual verification**

1. 打开浏览器访问 http://localhost:5174
2. 查看地球上有鸟类标注点（红色圆点）
3. 点击标注，验证详情面板弹出
4. 验证面板显示鸟类图片、名称、学名、保护状态
5. 验证点击关闭按钮、面板外区域或按 ESC 键可以关闭面板
6. 点击不同标注，验证面板内容正确更新

---

## Summary

This plan creates a complete bird guide feature with:
- Type definitions for Bird data
- Data loading from local JSON
- Marker rendering on the globe
- Detail panel with backdrop and ESC close
- Audio player component (with no-audio state handling)
- Integration with existing markerStore and audioStore

Total estimated time: 30-45 minutes
