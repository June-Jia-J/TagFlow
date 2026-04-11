# TagFlow 架构说明文档

## Revision History

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| v1 | 2026-04-10 | jiajing(jiajing@163.com) | 初始架构设计 |
| v2 | 2026-04-10 | jiajing(jiajing@163.com) | 完成核心模块实现 |
| v3 | 2026-04-10 | jiajing(jiajing@163.com) | 重构完成，添加元件注册机制 |

---

## 1. 项目概述

TagFlow 是一个纯前端的标签设计编辑器，基于 React + TypeScript + Vite + Tailwind + Fabric.js + Zustand 技术栈构建。主要用于设计标签并导出为 1-bit 单色 BMP 格式，适用于热敏打印场景。

## 2. 架构设计原则

### 2.1 核心原则

1. **UI 与 Fabric.js 解耦**：UI 组件（Toolbar/PropertiesPanel）不直接操作 Fabric.js API，而是通过服务层进行通信
2. **类型安全**：消除 `any` 类型，使用 TypeScript 严格模式
3. **可扩展性**：通过注册机制管理元件，新增元件只需实现适配器接口
4. **单一职责**：服务层负责画布管理，Store 负责状态管理

### 2.2 分层架构

```
┌─────────────────────────────────────────────────────────┐
│                    UI Layer (React)                      │
│  ┌─────────────┐  ┌─────────────────┐  ┌─────────────┐  │
│  │   Toolbar   │  │ PropertiesPanel │  │  CanvasArea │  │
│  └──────┬──────┘  └────────┬────────┘  └──────┬──────┘  │
└─────────┼──────────────────┼──────────────────┼─────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│                 State Layer (Zustand)                    │
│  ┌─────────────────────────────────────────────────────┐│
│  │              useEditorStore                          ││
│  │  - canvasConfig                                     ││
│  │  - selectedElementId                                ││
│  │  - selectedElement                                  ││
│  └─────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│               Service Layer (EditorService)              │
│  - Canvas 初始化与事件桥接                                │
│  - 元件 CRUD 操作                                        │
│  - 对齐与导出功能                                        │
│  - 事件发布/订阅                                         │
└─────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────┐
│            Element Registry (适配器模式)                  │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐        │
│  │  Text   │ │  Rect   │ │ Circle  │ │  Image  │ ...    │
│  │Adapter  │ │Adapter  │ │Adapter  │ │Adapter  │        │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘        │
└─────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────┐
│                  Fabric.js Canvas                        │
└─────────────────────────────────────────────────────────┘
```

## 3. 目录结构

```
src/
├── core/                          # 核心模块
│   ├── types/                     # 类型定义
│   │   ├── elements.ts            # 元件类型 (ElementType, ElementModel)
│   │   ├── canvas.ts              # 画布类型 (CanvasConfig, mm/px 转换)
│   │   ├── commands.ts            # 命令类型 (预留)
│   │   └── index.ts
│   ├── utils/                     # 工具函数
│   │   ├── id.ts                  # ID 生成 (crypto.randomUUID)
│   │   └── index.ts
│   ├── elements/                  # 元件模块
│   │   ├── ElementAdapter.ts      # 适配器接口与注册表
│   │   ├── adapters/              # 各元件适配器实现
│   │   │   ├── TextElementAdapter.ts
│   │   │   ├── RectElementAdapter.ts
│   │   │   ├── CircleElementAdapter.ts
│   │   │   ├── ImageElementAdapter.ts
│   │   │   ├── BarcodeElementAdapter.ts
│   │   │   └── QRCodeElementAdapter.ts
│   │   └── index.ts
│   └── index.ts
├── services/                      # 服务层
│   ├── EditorService.ts           # 编辑器核心服务
│   └── index.ts
├── store/                         # 状态管理
│   ├── useEditorStore.ts          # Zustand Store
│   └── index.ts
├── components/                    # UI 组件
│   ├── canvas/
│   │   └── CanvasArea.tsx         # 画布区域
│   ├── toolbar/
│   │   └── Toolbar.tsx            # 工具栏
│   ├── panels/
│   │   └── PropertiesPanel.tsx    # 属性面板
│   └── layout/
│       └── EditorLayout.tsx       # 布局组件
├── lib/
│   └── utils.ts                   # 通用工具 (cn)
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 核心模块详解

### 4.1 类型系统 (core/types)

#### ElementType
定义所有支持的元件类型：
```typescript
export type ElementType = 'text' | 'rect' | 'circle' | 'image' | 'barcode' | 'qrcode'
```

#### ElementModel
每种元件都有对应的属性接口，继承自 `BaseElementProps`：
- `TextElementProps` - 文本元件
- `RectElementProps` - 矩形元件
- `CircleElementProps` - 圆形元件
- `ImageElementProps` - 图片元件
- `BarcodeElementProps` - 条形码元件
- `QRCodeElementProps` - 二维码元件

#### CanvasConfig
画布配置，支持 mm 到 px 的转换：
```typescript
export interface CanvasConfig {
  width: number   // mm
  height: number  // mm
  dpi: number     // 默认 8 (px/mm)
}
```

### 4.2 元件适配器 (ElementAdapter)

每个元件适配器实现以下接口：

```typescript
export interface ElementAdapter<T extends ElementModel = ElementModel> {
  type: T['type']
  
  // 创建 Fabric 对象
  create(options: PartialElementProps, canvasWidth: number, canvasHeight: number): 
    Promise<fabric.Object> | fabric.Object
  
  // 从 Fabric 对象读取属性
  read(fabricObject: fabric.Object): Partial<T>
  
  // 应用属性到 Fabric 对象
  apply(fabricObject: fabric.Object, props: Partial<T>): void
  
  // 获取默认属性
  getDefaultProps(): Partial<T>
}
```

### 4.3 元件注册表 (ElementRegistry)

通过注册表管理所有元件适配器：

```typescript
// 注册适配器
elementRegistry.register(new TextElementAdapter())

// 获取适配器
const adapter = elementRegistry.get('text')

// 获取所有类型
const types = elementRegistry.getAllTypes()
```

### 4.4 编辑器服务 (EditorService)

核心服务类，提供以下功能：

| 方法 | 描述 |
|------|------|
| `initializeCanvas(canvasEl)` | 初始化 Fabric 画布 |
| `setCanvasSize(width, height)` | 设置画布尺寸 (mm) |
| `addElement(type, options)` | 添加元件 |
| `updateElement(id, props)` | 更新元件属性 |
| `deleteElement(id)` | 删除元件 |
| `alignElement(id, alignment)` | 对齐元件 |
| `selectElement(id)` | 选择元件 |
| `exportToBMP(filename)` | 导出 1-bit BMP |

事件系统：
```typescript
editorService.on('selection:changed', callback)
editorService.on('element:added', callback)
editorService.on('element:updated', callback)
editorService.on('element:deleted', callback)
editorService.on('canvas:resized', callback)
```

### 4.5 状态管理 (useEditorStore)

使用 Zustand 管理应用状态：

```typescript
interface EditorState {
  canvasConfig: CanvasConfig
  selectedElementId: string | null
  selectedElement: Partial<ElementModel> | null
  
  setCanvasSize: (width: number, height: number) => void
  setSelectedElement: (id: string | null, element?: Partial<ElementModel> | null) => void
  updateSelectedElement: (props: PartialElementProps) => void
}
```

## 5. 数据流

### 5.1 添加元件流程

```
Toolbar.onClick() 
  → editorService.addElement('text')
    → elementRegistry.get('text').create()
    → fabric.Canvas.add()
    → emit('element:added')
```

### 5.2 选择元件流程

```
Fabric Canvas 'selection:created'
  → EditorService.handleSelection()
    → adapter.read(fabricObject)
    → emit('selection:changed')
      → useEditorStore.setSelectedElement()
        → PropertiesPanel re-render
```

### 5.3 更新属性流程

```
PropertiesPanel.onChange()
  → useEditorStore.updateSelectedElement()
    → editorService.updateElement()
      → adapter.apply(fabricObject, props)
      → fabric.Canvas.requestRenderAll()
```

## 6. 扩展指南

### 6.1 添加新元件类型

1. 在 `core/types/elements.ts` 中定义新的元件属性接口：

```typescript
export interface NewElementProps extends BaseElementProps {
  type: 'newtype'
  customProp: string
}
```

2. 更新 `ElementType` 联合类型。

3. 创建适配器 `core/elements/adapters/NewElementAdapter.ts`：

```typescript
export class NewElementAdapter implements ElementAdapter<NewElementProps> {
  type = 'newtype' as const
  
  create(options, canvasWidth, canvasHeight) { ... }
  read(fabricObject) { ... }
  apply(fabricObject, props) { ... }
  getDefaultProps() { ... }
}
```

4. 在 `core/elements/index.ts` 中注册：

```typescript
elementRegistry.register(new NewElementAdapter())
```

5. 在 Toolbar 中添加按钮，在 PropertiesPanel 中添加属性编辑 UI。

## 7. 技术栈版本

| 依赖 | 版本 |
|------|------|
| React | 19.2.0 |
| TypeScript | ~5.9.3 |
| Vite | 7.2.4 |
| Tailwind CSS | 3.4.17 |
| Fabric.js | 7.1.0 |
| Zustand | 5.0.10 |
| JsBarcode | 3.12.3 |
| QRCode | 1.5.4 |

## 8. 验收清单

### 8.1 功能验收

| 功能 | 验证步骤 |
|------|----------|
| 画布尺寸配置 | 在属性面板修改宽度/高度(mm)，画布尺寸正确变化 |
| 添加文本 | 点击文本按钮，画布中央出现"文本" |
| 添加矩形 | 点击矩形按钮，画布中央出现矩形 |
| 添加圆形 | 点击圆形按钮，画布中央出现圆形 |
| 添加图片 | 点击图片按钮选择文件，图片出现在画布中央 |
| 添加条形码 | 点击条形码按钮，CODE128 条形码出现 |
| 添加二维码 | 点击二维码按钮，二维码出现 |
| 属性编辑 | 选中元件后，属性面板显示可编辑属性 |
| 水平居中 | 选中元件，点击水平居中按钮，元件水平居中 |
| 垂直居中 | 选中元件，点击垂直居中按钮，元件垂直居中 |
| 导出 BMP | 点击导出按钮，下载 1-bit 单色 BMP 文件 |

### 8.2 命令验收

```bash
npm run dev    # 开发服务器正常运行
npm run build  # 构建成功，无类型错误
npm run lint   # ESLint 检查通过
```

## 9. 注意事项

1. **ID 生成**：使用 `crypto.randomUUID()` 替代 `Math.random()`，确保 ID 稳定唯一
2. **mm/px 转换**：统一在 `core/types/canvas.ts` 中处理，避免散落计算
3. **Fabric 对象不存 Store**：Store 只存领域数据，Fabric 对象由服务层管理
4. **事件清理**：组件卸载时调用 `editorService.dispose()` 清理资源
