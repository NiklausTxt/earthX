# EarthX 项目进度记录

**更新时间**: 2026-03-13

---

## 一、项目概述

**项目名称**: EarthX - 全球生物图鉴平台

**技术栈**: React 18 + TypeScript + Three.js + React Three Fiber + Zustand + Vite

**项目目标**: 
- 一期功能：全球鸟类叫声图鉴
- 二期功能：全球植物图鉴
- 底层结构：3D 可旋转、可拖动、可缩放的地球仪，支持皮肤配置

---

## 二、已完成功能

### 2.1 基础架构 ✅
- [x] 项目初始化 (Vite + React + TypeScript 模板)
- [x] 核心依赖安装
  - three
  - @react-three/fiber
  - @react-three/drei
  - zustand
  - howler (音频)
  - axios
  - @tanstack/react-query
- [x] 项目目录结构创建
  ```
  src/
  ├── core/         # 核心层 (Globe组件/皮肤系统)
  ├── features/      # 业务层 (标注/音频/面板)
  ├── apps/          # 应用层 (鸟类/植物图鉴)
  ├── services/      # 数据服务 (API/缓存)
  ├── stores/       # 状态管理
  ├── config/        # 配置 (皮肤/城市)
  ├── types/         # 类型定义
  └── hooks/         # 自定义 hooks
  ```

### 2.2 核心类型定义 ✅
- [x] `src/types/globe.ts` - Globe 配置类型
  - GlobeConfig
  - TextureConfig
  - AtmosphereConfig
  - CameraConfig
  - InteractionState
- [x] `src/types/skin.ts` - 皮肤配置类型
  - SkinConfig
  - ThemeConfig
  - SkinPreset
- [x] `src/types/marker.ts` - 标注数据类型
  - MarkerType (bird/plant)
  - ZoomLevel
  - GeoPosition
  - BirdMarker / PlantMarker

### 2.3 状态管理系统 ✅
- [x] `src/stores/globeStore.ts`
  - 当前缩放级别
  - 相机配置
  - 目标位置 (用于动画)
  - 交互状态 (拖拽/旋转/缩放)
  - flyTo() - 飞向目标位置
  - resetToDefault() - 复位到北京
- [x] `src/stores/skinStore.ts`
  - 当前皮肤管理
  - 皮肤注册与切换
- [x] `src/stores/markerStore.ts`
  - 标注数据管理
  - 按类型过滤
  - 按缩放级别显示
  - 标注选择状态
- [x] `src/stores/audioStore.ts`
  - 音频播放状态
  - 音量控制
  - 播放进度管理

### 2.4 Globe 核心组件 ✅
- [x] `src/core/globe/Globe.tsx`
  - 3D 地球球体渲染
  - 纹理加载与映射
  - 大气层效果
  - OrbitControls 相机控制
  - 鼠标位置追踪
  - 经纬度实时计算与回调
  - 考虑地球自转影响的坐标转换

### 2.5 皮肤系统 ✅
- [x] `src/core/skins/SkinManager.ts`
  - 纹理加载管理
  - 皮肤切换逻辑
  - 纹理缓存
- [x] `src/config/skins/index.ts`
  - 4种预设皮肤配置
    1. default (默认地球 - 蓝色)
    2. dark (暗夜地球 - 夜景)
    3. satellite (卫星视图 - 真实影像)
    4. vintage (复古地图 - 古典风格)

### 2.6 标注系统 ✅
- [x] `src/features/markers/Marker.tsx`
  - 经纬度到 3D 坐标转换
  - 鸟类/植物类型标识
  - 悬停效果
  - HTML 标签提示
  - 点击事件处理

### 2.7 地球纹理资源 ✅
- [x] 下载 NASA Blue Marble 纹理 (5400x2700)
- [x] 保存到 `public/textures/earth-day.jpg`
- [x] Globe 组件动态加载纹理
- [x] 纹理与经纬度坐标系统对齐

### 2.8 经纬度显示 UI ✅
- [x] 右上角实时显示面板
- [x] 格式化经纬度 (度°分'秒" + 方向)
- [x] 鼠标移动时更新显示
- [x] 毛玻璃效果背景
- [x] 坐标系统验证
  - 北极: 90°N
  - 赤道: 0°
  - 本初子午线: 0°
  - 国际日期变更线: ±180°

### 2.9 城市数据 ✅
- [x] `src/config/cities.ts`
  - 30+ 主要城市数据
  - 包含经纬度、时区、人口
  - 搜索功能: searchCities()
  - 查找功能: findCityByName()
  - 城市列表：
    * 中国: 北京、上海、广州、深圳、香港、台北
    * 亚洲: 东京、大阪、首尔、新加坡、曼谷、吉隆坡、雅加达、马尼拉
    * 印度: 孟买、新德里
    * 中东: 迪拜
    * 欧洲: 伦敦、巴黎、柏林、罗马、马德里、阿姆斯特丹
    * 俄罗斯: 莫斯科
    * 北美: 纽约、洛杉矶、芝加哥、旧金山
    * 加拿大: 多伦多、温哥华
    * 拉美: 墨西哥城、圣保罗、里约热内卢、布宜诺斯艾利斯
    * 非洲: 开罗、约翰内斯堡
    * 大洋洲: 悉尼、墨尔本、奥克兰

### 2.10 自定义 Hooks ✅
- [x] `src/hooks/useGeoPosition.ts`
  - vector3ToLatLng() - 3D坐标转经纬度
  - latLngToVector3() - 经纬度转3D坐标

---

## 三、进行中功能 🚧

### 3.1 相机定位动画
- [ ] 更新 Globe 组件实现相机动画
- [ ] 平滑飞向目标位置
- [ ] 动画完成回调

### 3.2 搜索面板 UI
- [ ] 创建 SearchPanel 组件
- [ ] 搜索输入框
- [ ] 搜索结果下拉列表
- [ ] 城市搜索功能
- [ ] 经纬度搜索功能
- [ ] 一键复位按钮

### 3.3 一键复位功能
- [ ] 复位按钮点击事件
- [ ] 飞向北京 (39.9042°N, 116.4074°E)
- [ ] 设置合适的观察距离

---

## 四、待开发功能 📋

### 4.1 一期功能 - 鸟类图鉴
- [ ] 鸟类数据 API 集成
  - eBird API (分布数据)
  - Xeno-Canto API (叫声录音)
  - GBIF API (物种数据)
- [ ] 鸟类标注点系统
  - 按缩放级别分层显示
  - 聚合优化 (大量标注时)
- [ ] 鸟类信息面板
  - 图片展示
  - 名称/学名
  - 保护区
  - 描述信息
- [ ] 音频播放器
  - Howler.js 集成
  - 播放/暂停/停止控制
  - 音量调节
  - 进度条显示

### 4.2 二期功能 - 植物图鉴
- [ ] 植物数据 API 集成
  - GBIF API (分布数据)
  - iNaturalist API (观测数据)
  - POWO (分类信息)
- [ ] 植物标注点系统
  - 复用鸟类标注系统
- [ ] 植物信息面板
  - 花期信息
  - 生态区域

### 4.3 其他增强功能
- [ ] 云层动画
- [ ] 太阳光照效果
- [ ] 星空背景
- [ ] 自动旋转开关
- [ ] 皮肤切换器 UI
- [ ] 响应式设计 (移动端适配)
- [ ] 虚拟现实 (VR) 支持
- [ ] 多语言支持 (中/英)

---

## 五、技术要点

### 5.1 坐标系统
- **投影方式**: 等距圆柱投影
- **纹理映射**: 经度映射到 U (0-1)，纬度映射到 V (0-1)
- **坐标转换**:
  ```typescript
  // 经纬度 -> 3D 坐标
  lat -> phi = (90 - lat) * (PI / 180)
  lng -> theta = (lng + 180) * (PI / 180)
  x = -radius * sin(phi) * cos(theta)
  y = radius * cos(phi)
  z = radius * sin(phi) * sin(theta)
  
  // 3D 坐标 -> 经纬度
  normalized = point.normalize()
  lat = 90 - acos(normalized.y) * (180 / PI)
  lng = atan2(normalized.z, -normalized.x) * (180 / PI)
  ```

### 5.2 性能优化
- **纹理加载**: 异步加载 + 缓存
- **标注渲染**: LOD (Level of Detail) 按缩放级别显示
- **相机动画**: 平滑插值避免卡顿
- **状态管理**: Zustand 轻量级，避免不必要的重渲染

### 5.3 已知问题
- [ ] 打包警告 (bundle > 500KB) - 需要代码分割
- [ ] THREE.Clock 警告 - 已弃用，应使用 THREE.Timer

---

## 六、下一步计划

### 短期 (1-2天)
1. 完成相机定位动画功能
2. 实现搜索面板 UI
3. 测试城市搜索与定位
4. 验证经纬度搜索功能

### 中期 (3-5天)
1. 集成 eBird API
2. 实现鸟类标注系统
3. 实现音频播放功能
4. 完成鸟类信息面板

### 长期 (1-2周)
1. 实现植物图鉴功能
2. 性能优化 (代码分割)
3. 移动端适配
4. 部署与测试

---

## 七、资源链接

### API 文档
- eBird API: https://documenter.getpostman.com/view/13195/ebird-api-2-0
- Xeno-Canto API: https://xeno-canto.org/explore/api
- GBIF API: https://api.gbif.org/v1/
- Three.js: https://threejs.org/docs/
- React Three Fiber: https://docs.pmnd.rs/react-three-fiber/
- Zustand: https://zustand.docs.pmnd.rs/

### 纹理资源
- NASA Blue Marble: https://neo.gsfc.nasa.gov/archive/bluemarble/bmng/world_8km/
- Planet Pixel Emporium: https://planetpixelemporium.com/

### 代码仓库
- 项目位置: `/Users/hulk/SOLO/earthX`
- 开发服务器: http://localhost:5174/

---

**记录人**: AI Assistant  
**最后更新**: 2026-03-13
