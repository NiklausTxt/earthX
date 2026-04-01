# EarthX 项目进度记录

**更新时间**: 2026-04-01

---

## 一、项目概述

**项目名称**: EarthX - 全球生物图鉴平台

**技术栈**: React 19 + TypeScript + Three.js + React Three Fiber + Zustand + Vite

**项目目标**:
- 一期功能：全球鸟类叫声图鉴
- 二期功能：全球植物图鉴
- 底层结构：3D 可旋转、可拖动、可缩放的地球仪，支持皮肤配置

---

## 二、已完成功能

### 2.1 基础架构 ✅
- [x] 项目初始化 (Vite + React 19 + TypeScript 模板)
- [x] 核心依赖安装 (three, @react-three/fiber, @react-three/drei, zustand, howler, axios, @tanstack/react-query)
- [x] 项目目录结构重构为分层架构：
  ```
  src/
  ├── core/          # 核心层 (Globe组件, 坐标系统, 大气层, 星空, 云层, 插件系统)
  ├── features/       # 业务层 (物种标注/音频/面板, adapter层)
  ├── foundation/     # 基础设施层 (API, 状态管理, 类型定义, i18n, 事件总线, 配置)
  ├── theme/          # 主题系统
  ├── ui/             # UI组件 (布局, 面板, 控件, 错误边界, 移动端)
  ├── App.tsx         # 应用入口
  └── main.tsx        # 渲染入口
  ```

### 2.2 核心类型定义 ✅
- [x] `src/foundation/types/species.ts` - 物种类型 (SpeciesDetail, AudioItem, MediaItem, ConservationStatus)
- [x] `src/foundation/types/geo.ts` - 地理类型 (GeoPosition)
- [x] `src/foundation/types/api.ts` - API 类型 (DataAdapter, OccurrenceResult)
- [x] `src/foundation/types/theme.ts` - 主题类型
- [x] `src/foundation/types/index.ts` - 统一导出

### 2.3 状态管理系统 ✅
- [x] `src/foundation/store/globeStore.ts` - 相机/缩放/飞行目标
- [x] `src/foundation/store/speciesStore.ts` - 物种列表/选中状态
- [x] `src/foundation/store/audioStore.ts` - 音频播放状态
- [x] `src/foundation/store/themeStore.ts` - 主题状态
- [x] `src/foundation/store/uiStore.ts` - UI 状态 (面板开关等)

### 2.4 Globe 核心组件 ✅
- [x] `src/core/GlobeScene.tsx` - 3D 场景容器
- [x] `src/core/GlobeSphere.tsx` - 地球球体渲染 + 纹理映射
- [x] `src/core/CameraSystem.tsx` - 相机控制 + flyTo 动画 (cubic easing 1.5s)
- [x] `src/core/Atmosphere.tsx` - 大气层效果
- [x] `src/core/StarField.tsx` - 星空背景
- [x] `src/core/CloudLayer.tsx` - 云层动画
- [x] `src/core/coordinates.ts` - 经纬度 ↔ 3D坐标转换
- [x] `src/core/PluginHost.tsx` - 插件系统 (支持业务模块注册)

### 2.5 搜索系统 ✅
- [x] `src/ui/panels/SearchPanel.tsx` - 统一搜索面板
  - 搜索城市 (本地同步搜索, 30+ 城市)
  - 搜索物种 (本地 birds.json + GBIF API 并行搜索)
  - 双分组结果展示 (城市组 + 物种组)
  - `onSelectSpecies` 回调通知 App 层
- [x] `src/foundation/config/cities.ts` - 30+ 城市数据 (中/英/国家名搜索)

### 2.6 搜索-地球联动 ✅ (2026-03-31 完成)
- [x] 点击搜索结果中的城市 → 地球飞向该城市
- [x] 点击搜索结果中的本地鸟类 → 地球飞向该鸟的分布点 + 仅显示该鸟的 markers
- [x] 点击搜索结果中的 GBIF 物种 → 从 GBIF 动态加载分布数据 + 飞向分布点
- [x] 关闭详情面板 → 恢复所有本地 markers

### 2.7 物种标注系统 ✅
- [x] `src/features/species/bird/BirdMarkersContainer.tsx` - 标注容器
  - 按缩放级别分层显示
  - 选中物种时过滤只显示该物种 markers
  - GBIF 物种动态加载 markers (最多 20 个)
- [x] `src/features/species/bird/BirdMarker.tsx` - 单个标注点 (HTML 标签)

### 2.8 物种面板系统 ✅
- [x] `src/features/species/bird/BirdListPanel.tsx` - 物种列表 (左侧面板)
  - 显示本地鸟类列表
  - 选中物种后联动地球
- [x] `src/features/species/bird/BirdDetailPanel.tsx` - 物种详情 (右侧滑出面板)
  - Banner 图片 + 学名
  - 中文名/英文名 + 保护状态 badge (LC/NT/VU/EN/CR/EW/EX/DD)
  - 保护状态说明
  - 物种详情描述 (无描述时显示分类: 目·科)
  - 鸟类叫声播放器 (自定义 play/pause + 进度条 + 可拖拽进度)
  - 默认显示 1 条叫声, "展开更多" 按钮加载更多
  - 图片画廊 (无图时不显示)
  - ESC 键关闭

### 2.9 数据适配器层 ✅
- [x] `src/foundation/api/DataAdapterManager.ts` - 适配器管理器
  - 优先级路由 (GBIF 优先, 本地 fallback)
  - 熔断器模式 (circuitBreaker)
  - `this` 上下文绑定修复 (fn.call(adapter, ...args))
- [x] `src/features/species/adapters/gbifAdapter.ts` - GBIF API 适配器
  - 物种搜索 (name_match)
  - 物种详情 (conservationStatus 含 threatStatuses 数组回退)
  - 分布数据 (occurrences)
- [x] `src/features/species/adapters/fallbackAdapter.ts` - 本地数据适配器
  - 从 public/data/birds.json 加载
- [x] `src/features/species/adapters/xenoCantoAdapter.ts` - Xeno-Canto 叫声适配器
  - 按学名搜索录音 (per_page=1, 按需展开)

### 2.10 国际化 (i18n) ✅
- [x] `src/foundation/i18n/` - i18n 系统
  - React Context + useTranslation hook
  - 中文/英文 locale 文件
  - 搜索、物种、主题、音频、错误等完整翻译

### 2.11 主题系统 ✅
- [x] `src/theme/` - 主题系统 (ThemeProvider + Context)
- [x] 3 种主题: Scientific / Minimal / Vintage
- [x] `src/ui/controls/ThemeSwitcher.tsx` - 主题切换器
- [x] `src/ui/controls/LanguageToggle.tsx` - 语言切换

### 2.12 UI 组件 ✅
- [x] `src/ui/layout/AppLayout.tsx` - 应用布局 (左面板 + 地球 + 右面板)
- [x] `src/ui/layout/TopBar.tsx` - 顶部栏 (品牌名 + 控件)
- [x] `src/ui/layout/BottomBar.tsx` - 底部栏
- [x] `src/ui/controls/ZoomControls.tsx` - 缩放控制 (洲/国/区/市)
- [x] `src/ui/overlays/CoordDisplay.tsx` - 经纬度实时显示
- [x] `src/ui/overlays/LoadingOverlay.tsx` - 加载遮罩
- [x] `src/ui/overlays/MarkerTooltip.tsx` - 标注提示
- [x] `src/ui/error/` - 错误边界 (Data/Globe/UI)
- [x] `src/ui/mobile/` - 移动端组件 (BottomSheet, FloatingToolbar)

### 2.13 本地数据 ✅
- [x] `public/data/birds.json` - 本地鸟类数据
- [x] `public/images/birds/` - 本地鸟类图片

---

## 三、进行中功能 🚧

### 3.1 未提交的改动
当前 git 工作区有大量未提交的修改 (最近一次完整提交 `1e1148a`):
- [ ] App.tsx - 搜索-地球联动逻辑
- [ ] SearchPanel.tsx - 物种搜索功能
- [ ] BirdDetailPanel.tsx - 详情面板优化
- [ ] BirdListPanel.tsx - 列表面板简化
- [ ] BirdMarkersContainer.tsx - 动态标注加载
- [ ] DataAdapterManager.ts - this 上下文修复
- [ ] gbifAdapter.ts - 保护状态映射改进
- [ ] xenoCantoAdapter.ts - 音频数量控制
- [ ] 多个 CSS 文件 - 布局修复
- [ ] i18n locale 文件 - 新增翻译 key
- [ ] .gitignore 更新

---

## 四、待开发功能 📋

### 4.1 一期功能 - 鸟类图鉴 (剩余)
- [ ] 大量标注时聚合优化 (clustering)
- [ ] 标注点击交互 (弹出详情)
- [ ] 音量调节 UI
- [ ] 鸟类图片放大预览

### 4.2 二期功能 - 植物图鉴
- [ ] 植物数据 API 集成 (GBIF / iNaturalist / POWO)
- [ ] 植物标注点系统
- [ ] 植物信息面板 (花期、生态区域)

### 4.3 其他增强功能
- [ ] 响应式设计 (移动端适配)
- [ ] 虚拟现实 (VR) 支持
- [ ] 性能优化 (代码分割, bundle > 500KB)
- [ ] THREE.Clock → THREE.Timer 迁移

---

## 五、已解决的关键 Bug

| Bug | 修复方案 | 提交 |
|-----|---------|------|
| DataAdapterManager `this` 丢失 | `fn.call(adapter, ...args)` 替代 `fn(...args)` | d3cee61 |
| GBIF 返回空数组不触发 fallback | flyToSpecies 先查本地再查 GBIF | e015896 |
| SearchPanel 与 TopBar 重叠 | leftPanel top:56px, flex 布局 | 26f8d58 |
| 重复搜索框 | 移除 BirdListPanel 的搜索, 统一到 SearchPanel | 5f7de40 |
| GBIF 物种详情数据稀疏 | 分类信息回退, 隐藏空 section, threatStatuses 回退 | 9e38e05 |
| 音频列表过多 | 默认 1 条 + "展开更多" 按钮 | 1b057ae |
| ESLint set-state-in-effect | 用 useMemo 替代 useEffect 中的 setState | 91c9388 |
| React hooks 条件调用 | 将 hooks 移到 null guard 之前 | 多个提交 |

---

## 六、技术要点

### 6.1 坐标系统
- **投影方式**: 等距圆柱投影
- **坐标转换**: 见 `src/core/coordinates.ts`

### 6.2 插件架构
- PluginHost 提供统一注册机制
- BirdPlugin 注册为物种功能模块
- PluginRegistry 管理插件生命周期

### 6.3 数据流
```
SearchPanel → App.tsx → globeStore.flyTo() → CameraSystem
                         → speciesStore.setSelectedSpecies() → BirdMarkersContainer (过滤markers)
                         → BirdDetailPanel (显示详情)
```

### 6.4 已知问题
- [ ] 打包体积 > 500KB - 需要代码分割
- [ ] THREE.Clock 警告 - 应迁移到 THREE.Timer

---

## 七、下一步计划

### 短期
1. 提交当前工作区的所有修改
2. 测试并完善 GBIF 物种的搜索-联动流程
3. 标注点点击交互 (弹出详情面板)
4. 音量调节 UI

### 中期
1. 大量标注聚合优化
2. 鸟类图片放大预览
3. 性能优化 (代码分割)
4. 移动端适配

### 长期
1. 植物图鉴功能
2. VR 支持
3. 部署与测试

---

## 八、资源链接

### API 文档
- GBIF API: https://api.gbif.org/v1/
- Xeno-Canto API: https://xeno-canto.org/explore/api
- Three.js: https://threejs.org/docs/
- React Three Fiber: https://docs.pmnd.rs/react-three-fiber/

### 代码仓库
- 项目位置: `/Users/hulk/SOLO/earthX`
- 开发服务器: http://localhost:5174/

---

**记录人**: AI Assistant
**最后更新**: 2026-04-01
