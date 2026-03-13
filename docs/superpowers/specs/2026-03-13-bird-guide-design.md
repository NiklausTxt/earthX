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
│   └── Marker (已有)
├── SearchPanel (已有)
└── BirdGuide (新增)
    └── BirdDetailPanel (新增)
        └── BirdAudioPlayer (新增)
```

### 3.2 状态管理

| Store | 状态 | 复用/新增 |
|-------|------|-----------|
| markerStore | markers, visibleMarkers, selectedMarker | 复用 |
| audioStore | currentAudioUrl, isPlaying, volume, currentTime | 复用 |
| birdStore | birds, currentBird, isPanelOpen | 新增 |

**birdStore API 定义:**

```typescript
interface BirdState {
  // 状态
  birds: Bird[];              // 所有鸟类数据
  currentBird: Bird | null;   // 当前查看的鸟类
  isPanelOpen: boolean;       // 面板是否打开

  // Actions
  setBirds: (birds: Bird[]) => void;
  setCurrentBird: (bird: Bird | null) => void;
  openPanel: (bird: Bird) => void;        // 打开面板并设置当前鸟类
  closePanel: () => void;
}
```

### 3.3 新增文件结构

```
src/
├── components/
│   └── BirdGuide/
│       ├── BirdGuide.tsx          # 图鉴入口容器
│       ├── BirdDetailPanel.tsx    # 详情覆盖层面板
│       ├── BirdAudioPlayer.tsx    # 音频播放器组件
│       └── BirdGuide.css         # 样式文件
├── stores/
│   └── birdStore.ts             # 鸟类数据状态管理
├── services/
│   └── birdService.ts           # 鸟类数据服务
├── data/
│   └── birds.json               # 本地初始鸟类数据
├── types/
│   └── bird.ts                 # 鸟类相关类型定义
└── config/
    └── birds.ts                # 鸟类配置
```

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
  audioUrlLocal?: string;        // 本地音频文件路径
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

---

## 5. 组件设计

### 5.1 BirdGuide 容器

```typescript
// 职责: 管理覆盖层显示逻辑
// 状态管理: 使用 birdStore (currentBird, isPanelOpen)
// 组件内部调用 useBirdStore() 获取状态，通过 prop 传递给子组件

interface BirdGuideProps {
  // 无 props，状态来自 birdStore
}
```

**状态管理策略:**
- `currentBird` 和 `isPanelOpen` 存储在 birdStore 中
- BirdGuide 组件通过 `useBirdStore()` 钩子获取状态
- Marker 组件点击时调用 `birdStore.openPanel(bird)` 设置状态

### 5.2 BirdDetailPanel 详情面板

```typescript
// 职责: 展示鸟类信息和嵌入播放器
interface BirdDetailPanelProps {
  bird: Bird;
  onClose: () => void;
  position?: { x: number; y: number };  // 点击位置，用于定位面板（未来扩展）
}

// 面板定位策略:
// - MVP: 固定居中显示在屏幕中央
// - 未来: 根据 position prop 在点击位置附近显示

// 结构:
// ├── 关闭按钮
// ├── 图片 + 基本信息
// └── BirdAudioPlayer
```

### 5.3 BirdAudioPlayer 播放器

```typescript
// 职责: 音频播放控制
interface BirdAudioPlayerProps {
  audioUrl: string | null;
  isPlaying: boolean;
  currentTime: number;        // 当前时间（秒）
  duration: number;            // 总时长（秒）
  onPlay: () => void;
  onPause: () => void;
  onSeek: (time: number) => void;  // 跳转到指定时间（秒）
}

// 进度条交互:
// - 点击进度条任意位置调用 onSeek(targetTime)
// - 拖拽进度条时实时调用 onSeek
// - time 单位为秒，范围 [0, duration]

// 无音频状态:
// - 当 audioUrl 为 null 时显示 "暂无录音"
// - 播放按钮禁用
```

---

## 6. 数据流

### 6.1 初始化流程

```
App 启动
  ↓
useEffect → birdService.loadLocalBirds()
  ↓
birdStore.setBirds(loadedBirds)
  ↓
转换为 Marker[] (见下方映射规则)
  ↓
markerStore.setMarkers()
  ↓
Globe 渲染标注
```

**Bird → Marker 映射规则:**
每个 Bird 的每个 position 对应一个 Marker:

```typescript
birdsToMarkers(birds: Bird[]): Marker[] {
  const markers: Marker[] = [];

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
          region: '', // 可从 position 反推
          conservationStatus: bird.conservationStatus
        }
      });
    });
  });

  return markers;
}
```

### 6.2 交互流程

```
用户点击标注
  ↓
Marker onClick → markerStore.selectMarker(bird)
  ↓
birdStore.setCurrentBird(bird)
  ↓
BirdDetailPanel 显示
```

---

## 7. API 集成策略

### 7.1 阶段一：本地数据（MVP）
- 使用 `src/data/birds.json`
- 无需 API 密钥

### 7.2 阶段二：eBird API（可选）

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

- 面板背景: `rgba(10, 10, 20, 0.92)` + `backdrop-filter: blur(16px)`
- 边框: `1px solid rgba(255, 255, 255, 0.1)`
- 圆角: `16px`
- 动画: `fadeIn 0.2s ease-out`
- 主色调: `#4ecdc4` (Teal)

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
