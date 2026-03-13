# 鸟类图鉴功能设计文档

**日期**: 2026-03-13
**项目**: EarthX - 全球生物图鉴平台

---

## 1. 概述

### 1.1 目标
实现鸟类图鉴功能，允许用户通过点击地球上的鸟类标注来查看鸟类详情和播放叫声，提供沉浸式的浏览和学习体验。

### 1.2 设计原则
- **简洁聚焦**: 仅展示核心信息（名称、图片、保护状态、叫声）
- **渐进增强**: 先实现本地数据，后续集成 API
- **复用现有**: 充分利用已有的 markerStore 和 audioStore

---

## 2. 需求

### 2.1 功能需求
| ID | 需求 | 优先级 |
|----|------|--------|
| F1 | 点击地球上的鸟类标注弹出详情面板 | P0 |
| F2 | 面板显示鸟类图片、名称、学名、保护状态 | P0 |
| F3 | 面板包含音频播放器，可播放/暂停鸟类叫声 | P0 |
| F4 | 播放器包含进度条和时间显示 | P1 |
| F5 | 面板支持关闭（点击按钮或面板外） | P0 |
| F6 | 加载状态显示 | P1 |

### 2.2 非功能需求
- N1: 面板弹出动画流畅（<200ms）
- N2: 音频加载和播放无卡顿
- N3: 代码复用现有的状态管理 stores
- N4: 支持 TypeScript 类型检查

---

## 3. 架构设计

### 3.1 组件层级

```
App
├── Globe (已有)
│   └── MarkersContainer (新增)
│       └── Marker (已有，复用)
├── SearchPanel (已有)
└── BirdGuide (新增)
    └── BirdDetailPanel (新增)
        └── BirdAudioPlayer (新增)
```

**Marker 渲染系统:**
- 在 Globe 组件内添加 `MarkersContainer`
- `MarkersContainer` 从 markerStore 读取 `visibleMarkers`
- 对每个可见的 Marker 实例化 `Marker` 组件
- `Marker` 组件已有的 `onClick` 回调调用 `markerStore.selectMarker()`

**Marker 组件集成:**
- `MarkersContainer` 遍历 `visibleMarkers`
- 每个 Marker 传递 `marker` 数据和 `onClick` 回调
- `onClick` 调用 `markerStore.selectMarker(marker)`
- `BirdGuide` 监听 `selectedMarker` 变化来打开面板

### 3.2 状态管理

| Store | 状态 | 复用/新增 |
|-------|------|-----------|
| markerStore | markers, visibleMarkers, selectedMarker | 复用 |
| audioStore | currentAudioUrl, isPlaying, volume, currentTime | 复用 |

**状态管理决策:**
- 不创建新的 `birdStore`
- 复用现有的 `markerStore.selectedMarker` 来表示当前查看的鸟类
- 面板开关状态作为 `BirdGuide` 组件的内部状态

**理由:** markerStore 的 selectedMarker 已经持有完整的 BirdData，新增 birdStore 会造成状态重复和同步问题。

### 3.3 新增文件结构

```
src/
├── components/
│   └── BirdGuide/
│       ├── BirdGuide.tsx          # 图鉴入口容器
│       ├── BirdDetailPanel.tsx    # 详情覆盖层面板
│       ├── BirdAudioPlayer.tsx    # 音频播放器组件
│       └── BirdGuide.module.css   # 样式文件（CSS Modules）
├── services/
│   └── birdService.ts           # 鸟类数据服务
├── types/
│   └── bird.ts                 # 鸟类相关类型定义
└── utils/
    └── birdsToMarkers.ts       # Bird → Marker 转换工具

public/
└── data/
    └── birds.json               # 本地初始鸟类数据
```

**样式约定:**
- 使用 CSS Modules 与现有 SearchPanel 保持一致
- 样式文件名: `BirdGuide.module.css`

---

## 4. 数据模型

### 4.1 Bird 类型

```typescript
// ZoomLevel 类型来自 src/types/marker.ts
export type ZoomLevel = 'continent' | 'country' | 'region' | 'city';

export interface Bird {
  id: string;
  name: string;                  // 中文名称
  englishName: string;           // 英文名称
  scientificName: string;        // 学名
  image: string;                // 图片 URL
  audioUrlLocal?: string;        // 本地音频文件路径（可选）
  description?: string;          // 简短描述
  conservationStatus: ConservationStatus;
  positions: GeoPosition[];      // 分布位置
  minZoomLevel: ZoomLevel;       // 显示缩放级别
}

// 无音频状态：当 audioUrlLocal 为 null/undefined 时表示该鸟类无叫声录音

export type ConservationStatus = 'LC' | 'NT' | 'VU' | 'EN' | 'CR';

export const CONSERVATION_STATUS = {
  LC: { label: '无危', color: '#4ecdc4' },
  NT: { label: '近危', color: '#ffd93d' },
  VU: { label: '易危', color: '#ff9f43' },
  EN: { label: '濒危', color: '#ee5a6f' },
  CR: { label: '极危', color: '#d63031' },
};
```

### 4.2 本地数据示例

```json
[
  {
    "id": "sparrow-cn",
    "name": "麻雀",
    "englishName": "Eurasian Tree Sparrow",
    "scientificName": "Passer montanus",
    "image": "/images/birds/sparrow.jpg",
    "audioUrlLocal": "/audio/birds/sparrow.mp3",
    "description": "常见于城乡各地，群居性鸟类。",
    "conservationStatus": "LC",
    "positions": [{ "lat": 39.9, "lng": 116.4 }],
    "minZoomLevel": "city"
  }
]
```

**媒体资源路径:**
- 图片路径: `public/images/birds/`
- 音频路径: `public/audio/birds/`
- Vite 会自动将 `public/` 目录的内容映射到根路径 `/`

---

## 5. 组件设计

### 5.1 BirdGuide 容器

```typescript
// 职责: 管理覆盖层显示逻辑
// 状态管理: 使用 markerStore.selectedMarker + 内部 isOpen 状态

interface BirdGuideProps {
  // 无 props
}

// 内部状态:
const [isOpen, setIsOpen] = useState(false);

// 集成方式:
// - 监听 markerStore.selectedMarker 变化
// - 当 selectedMarker 变化且为 BirdMarker 类型时，打开面板
// - App.tsx 中使用 <BirdGuide />，不传递任何 props
```

**与现有 Marker 组件的集成:**
- Marker 组件现有的 `onClick` 回调保持不变
- 在 App.tsx 中，监听 markerStore.selectedMarker
- 当 selectedMarker 为 BirdMarker 且发生变化时，自动打开 BirdDetailPanel

### 5.2 BirdDetailPanel 详情面板

```typescript
// 职责: 展示鸟类信息和嵌入播放器
interface BirdDetailPanelProps {
  birdData: BirdData;  // 来自 markerStore.selectedMarker.data
  onClose: () => void;
}

// 面板定位:
// - 固定居中显示在屏幕中央
// - 使用 Portal + backdrop overlay

// 结构:
// ├── 关闭按钮
// ├── 图片 + 基本信息
// └── BirdAudioPlayer (处理无音频状态)
```

**类型 narrowing 示例:**

```typescript
// 在 BirdGuide 组件中
const selectedMarker = useMarkerStore(state => state.selectedMarker);

if (selectedMarker?.type === 'bird') {
  // TypeScript 推断 selectedMarker.data 为 BirdData
  return <BirdDetailPanel birdData={selectedMarker.data} onClose={handleClose} />;
}
return null;
```

**注意:**
- `BirdData` 类型来自 `src/types/marker.ts`，包含 `name`, `scientificName`, `image`, `audioUrl` 等字段
- `Bird` 类型（API 数据模型）包含 `englishName`, `positions`, `minZoomLevel` 等额外字段
- 转换时 `BirdData.audioUrl = bird.audioUrlLocal || ''`，空字符串表示无音频

### 5.3 BirdAudioPlayer 播放器

```typescript
// 职责: 音频播放控制
interface BirdAudioPlayerProps {
  audioUrl: string | null;  // 空字符串或 null 都表示无音频
  isPlaying: boolean;
  currentTime: number;        // 当前时间（秒），从 audioStore 读取
  duration: number;            // 总时长（秒），从 audioStore 读取
  isLoading: boolean;          // 音频加载状态
  onPlay: () => void;
  onPause: () => void;
  onSeek: (time: number) => void;  // 跳转到指定时间（秒）
}

// 状态来源:
// - 所有状态从 audioStore 读取: useAudioStore()
// - 组件内部管理 Howler.js 实例
// - 通过 store action 更新播放状态

// 进度条交互:
// - 点击进度条任意位置调用 onSeek(targetTime)
// - 拖拽进度条时实时调用 onSeek
// - time 单位为秒，范围 [0, duration]

// 无音频状态:
// - 当 audioUrl 为空字符串或 null 时，显示 "暂无录音"
// - 播放按钮禁用（不显示）
// - 进度条区域显示灰色占位符或完全不显示
```

**音频进度同步机制:**

**设计决策:**
- audioStore 保持现有接口不变
- BirdAudioPlayer 组件内部管理 Howler.js 实例
- audioStore 仅负责存储播放状态

**AudioPlayer 组件实现:**
```typescript
// src/components/BirdGuide/BirdAudioPlayer.tsx

import { useRef, useEffect } from 'react';
import { Howl } from 'howler';
import { useAudioStore } from '../../stores';

export function BirdAudioPlayer({ audioUrl }: { audioUrl: string | null }) {
  const { setDuration, setCurrentTime } = useAudioStore();
  const soundRef = useRef<Howl | null>(null);
  const intervalRef = useRef<number | null>(null);

  // 无音频状态
  if (!audioUrl) {
    return (
      <div className="audio-player--no-audio">
        <span>暂无录音</span>
      </div>
    );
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

  // 播放控制方法
  const handlePlay = () => soundRef.current?.play();
  const handlePause = () => soundRef.current?.pause();
  const handleSeek = (time: number) => {
    if (soundRef.current) {
      soundRef.current.seek(time);
    }
  };

  // ... 渲染播放器 UI
}
```

---

## 6. 数据流

### 6.1 初始化流程

```
App 启动
  ↓
useEffect (在 App.tsx 中) → birdService.loadLocalBirds()
  ↓
转换为 Marker[] (见下方映射规则)
  ↓
markerStore.setMarkers()
  ↓
Globe 渲染标注
```

**数据加载位置:**
- 在 `App.tsx` 中添加独立的 `useEffect`，位于皮肤注册之后
- 组件挂载后立即加载，非阻塞
- 失败时显示 toast 提示但不阻塞应用

**MarkersContainer 集成:**
- 在 `Globe.tsx` 中，在 `<mesh>` 组件之后添加 `MarkersContainer`
- `MarkersContainer` 遍历 `visibleMarkers` 并渲染 `Marker` 组件
- 坐标转换逻辑由 `Marker` 组件内部处理（复用现有实现）

**Bird → Marker 映射规则:**
每个 Bird 的每个 position 对应一个 Marker:

```typescript
// src/utils/birdsToMarkers.ts

import type { Bird } from '../types/bird';
import type { BirdMarker, BirdData } from '../types/marker';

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

// 简单的区域推断（MVP 限制）
// 注意: 这是 MVP 简化实现，边界是硬编码的
// 后续可通过 geocoding API 或更精确的地理边界数据库改进
function inferRegionFromCoordinates(lat: number, lng: number): string {
  if (lng >= 73 && lng <= 135 && lat >= 18 && lat <= 54) return '中国';
  if (lng >= 0 && lng <= 180 && lat >= 0 && lat <= 90) return '北半球';
  return '全球';
}
```

### 6.2 交互流程

```
用户点击标注
  ↓
Marker onClick → markerStore.selectMarker(birdMarker)
  ↓
BirdGuide 组件通过 useMarkerStore() 监听 selectedMarker 变化
  ↓
检测到 selectedMarker 为 BirdMarker 且发生变化
  ↓
setIsOpen(true) → BirdDetailPanel 显示
```

**状态流转:**
- 用户点击不同标注时，面板内容自动更新（selectedMarker 变化）
- 用户点击面板外区域时，`setIsOpen(false)` 且 `markerStore.selectMarker(null)`
- 再次点击相同标注时，面板重新打开（selectedMarker 未变化）
- 用户按 ESC 键时，行为与点击面板外相同

**非鸟类标注处理:**
- 当 `selectedMarker.type !== 'bird'` 时，BirdGuide 不渲染任何内容
- 点击植物标注不显示面板（植物图鉴是后续功能）

**关闭面板实现细节:**
- 使用 `ReactDOM.createPortal` 渲染到 `document.body`
- backdrop overlay 是独立的半透明层，点击时触发关闭
- 键盘事件监听：在组件挂载时添加，卸载时移除
```typescript
useEffect(() => {
  const handleEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };
  document.addEventListener('keydown', handleEsc);
  return () => document.removeEventListener('keydown', handleEsc);
}, [onClose]);
```

---

## 7. API 集成策略

### 7.1 阶段一：本地数据（MVP）
- 使用 `public/data/birds.json`（通过 fetch 读取）
- 无需 API 密钥

**数据路径说明:**
- `public/data/birds.json` - 通过 HTTP fetch 读取
- Vite 会将 `public/` 目录映射到根路径 `/data/`
- 前端代码中通过 `/data/birds.json` 访问

### 7.2 阶段二：eBird API（可选）

**parseEbirdResponse 映射说明（后续扩展）:**

```typescript
// eBird API 返回的数据格式
interface EbirdObservation {
  speciesCode: string;
  comName: string;         // 通用名
  sciName: string;         // 学名
  lat: number;
  lng: number;
  obsDt: string;          // 观测日期
  locationPrivate: boolean;
}

// 需要将 eBird 数据映射到 Bird 类型
// - speciesCode → id
// - comName → englishName
// - sciName → scientificName
// - lat, lng → positions
// - 需要额外获取图片和音频（通过其他 API）
```

**birdService 接口定义:**

```typescript
// src/services/birdService.ts

import type { Bird } from '../types/bird';

class BirdService {
  private ebirdApiKey: string | null = null;

  // 从本地加载初始数据
  async loadLocalBirds(): Promise<Bird[]> {
    const response = await fetch('/data/birds.json');
    if (!response.ok) throw new Error('Failed to load bird data');
    return response.json();
  }

  // 从 eBird API 获取鸟类观测数据
  async fetchBirdsFromAPI(
    lat: number,
    lng: number,
    distanceKm: number = 50
  ): Promise<Bird[]> {
    if (!this.ebirdApiKey) throw new Error('eBird API key not set');

    const url = `https://api.ebird.org/v2/data/obs/geo/recent?lat=${lat}&lng=${lng}&dist=${distanceKm}`;
    const response = await fetch(url, {
      headers: { 'X-eBirdApiToken': this.ebirdApiKey }
    });
    if (!response.ok) throw new Error('eBird API request failed');
    return this.parseEbirdResponse(await response.json());
  }

  // 设置 eBird API Key
  setEbirdApiKey(key: string): void {
    this.ebirdApiKey = key;
  }

  // 解析 eBird 响应为 Bird 对象
  private parseEbirdResponse(data: any[]): Bird[] {
    // 实现数据转换逻辑
    return [];
  }
}

export const birdService = new BirdService();
```

**API 端点:**
```
GET https://api.ebird.org/v2/data/obs/geo/recent
  ?lat={latitude}
  &lng={longitude}
  &dist={distanceKm}
  Headers: X-eBirdApiToken: {apiKey}

GET https://api.ebird.org/v2/ref/taxonomy/ebird?species={speciesCode}
  Headers: X-eBirdApiToken: {apiKey}
```

**认证策略:**
- API Key 存储在环境变量: `VITE_EBIRD_API_KEY`
- Key 在应用启动时加载到 birdService
- 认证失败时回退到本地数据
- 显示提示: "API 认证失败，使用本地数据"

### 7.3 阶段三：Xeno-Canto API（可选）

**birdService 扩展方法:**

```typescript
// 从 Xeno-Canto 搜索音频
async fetchBirdAudio(birdName: string): Promise<string | null> {
  const url = `https://xeno-canto.org/api/2/recordings?query=${encodeURIComponent(birdName)}`;
  const response = await fetch(url);
  if (!response.ok) return null;

  const data = await response.json();
  if (data.recordings && data.recordings.length > 0) {
    return data.recordings[0].file;
  }
  return null;
}
```

**API 端点:**
```
GET https://xeno-canto.org/api/2/recordings?query={birdName}
```

**认证策略:**
- Xeno-Canto API 无需认证
- 请求失败时回退到本地音频
- 显示提示: "无法获取音频，使用本地录音"

---

## 8. 错误处理

| 场景 | 处理方式 |
|------|----------|
| 数据加载失败 | 显示友好提示 "鸟类数据加载失败，请刷新页面重试"，不影响应用运行 |
| 音频加载失败 | 显示提示 "音频加载失败"，禁用播放按钮 |
| 图片加载失败 | 显示默认鸟类占位符图标 |
| API 请求失败 | 回退到本地数据，显示提示 "API 请求失败，使用本地数据" |
| API 认证失败 | 回退到本地数据，显示提示 "API 认证失败，使用本地数据" |
| 无音频数据 | 在播放器区域显示 "暂无录音"，播放按钮禁用 |

---

## 9. 样式规范

### 9.1 面板样式
- 面板背景: `rgba(10, 10, 20, 0.92)` + `backdrop-filter: blur(16px)`
- 边框: `1px solid rgba(255, 255, 255, 0.1)`
- 圆角: `16px`
- 主色调: `#4ecdc4` (Teal)

### 9.2 动画定义
```css
/* 面板淡入动画 */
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

.bird-detail-panel {
  animation: fadeIn 0.2s ease-out;
}
```

### 9.3 关闭面板实现
- 使用 Portal 渲染到 document.body
- 在面板外添加 backdrop overlay，点击时关闭面板
- ESC 键关闭面板

---

## 10. 测试要点

- [ ] 点击标注正确弹出面板
- [ ] 面板显示正确的鸟类信息
- [ ] 音频播放/暂停正常工作
- [ ] 进度条可拖拽
- [ ] 关闭按钮和面板外点击都能关闭面板
- [ ] 多个标注切换时面板内容正确更新
- [ ] 加载状态正确显示

---

## 11. 后续扩展

- 添加更多鸟类数据
- 集成 eBird API
- 支持鸟类分类浏览
- 添加收藏功能
- 支持相似鸟类对比

### 11.1 从本地数据迁移到 API 数据

**迁移策略:**
- API 数据返回后，与本地数据合并（基于 speciesCode 或 id）
- 新的 API 数据补充到现有 Marker 列表，不替换
- Marker ID 生成保持一致：`${bird.id}-${index}`
- 如果 API 返回的鸟类已存在本地数据中，使用本地数据的图片和音频（更稳定）

### 11.2 媒体资源要求

**图片:**
- 格式: JPG 或 PNG
- 建议尺寸: 400x400 像素（正方形）
- 文件大小: < 100KB
- 备用: 当图片加载失败时，显示 SVG 鸟类图标
- 备用路径: `public/images/bird-icon.svg`（需创建）

**音频:**
- 格式: MP3
- 采样率: 44.1kHz 或 48kHz
- 比特率: 128-192kbps
- 文件大小: < 1MB
- 备用: 空字符串，由 BirdAudioPlayer 显示"暂无录音"

### 11.3 非鸟类标注处理

**当前设计仅处理鸟类标注：**
- 当 `selectedMarker.type !== 'bird'` 时，BirdGuide 不渲染任何内容
- 植物标注（PlantMarker）暂不显示详情面板
- 后续扩展：可添加通用的 MarkerDetailPanel 支持所有类型
