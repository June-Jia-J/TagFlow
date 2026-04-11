# TagFlow 架构说明文档

## 项目概述

TagFlow 是一个纯前端标签设计编辑器，基于 React + TypeScript + Vite + Tailwind CSS + Fabric.js + Zustand 构建。

---

## 架构设计原则

1. **关注点分离**：UI 层不直接操作 Fabric，通过服务层进行通信
2. **类型安全**：完整的 TypeScript 类型定义，消除 `any`
3. **可扩展性**：插件式元件注册机制，新增元件无需修改核心代码
4. **单一数据源**：Zustand Store 只存领域数据，Fabric 对象由服务层管理

---

## 目录结构

```
src/
├── domain/                 # 领域模型层
│   ├── types.ts           # 核心类型定义
│   └── index.ts           # 导出
├── services/              # 服务层
│   ├── editorService.ts   # 编辑器核心服务
│   └── index.ts
├── registry/              # 元件注册机制
│   ├── types.ts           # 注册表类型
│   ├── index.ts           # 注册中心
│   └── handlers/          # 各元件处理器
│       ├── textHandler.ts
│       ├── rectHandler.ts
│       ├── circleHandler.ts
│       ├── imageHandler.ts
│       ├── barcodeHandler.ts
│       └── qrcodeHandler.ts
├── store/                 # 状态管理
│   ├── editorStore.ts     # Zustand Store
│   └── useStore.ts        # (旧，保留兼容)
├── hooks/                 # 自定义 Hooks
│   ├── useEditor.ts       # 编辑器 Hook
│   └── index.ts
├── components/            # UI 组件
│   ├── canvas/
│   │   └── CanvasArea.tsx
│   ├── layout/
│   │   └── EditorLayout.tsx
│   ├── panels/
│   │   └── PropertiesPanel.tsx
│   └── toolbar/
│       └── Toolbar.tsx
├── utils/                 # 工具函数
│   ├── unitConversion.ts  # mm/px 转换
│   └── bmpEncoder.ts      # BMP 编码
└── App.tsx
```

---

## 核心架构

### 1. 领域模型层 (domain/)

定义所有核心业务类型：

- `ElementType` - 元件类型常量
- `CanvasConfig` - 画布配置 (mm, dpi)
- `ElementModel` - 元件数据模型（联合类型）
- `ElementPatch` - 元件更新补丁
- `AlignmentType` - 对齐方式

### 2. 服务层 (services/)

**EditorService** 是核心服务，职责：
- Canvas 初始化与销毁
- 元件 CRUD 操作
- 对齐操作
- 事件桥接（selection、modified）
- 导出功能

```typescript
class EditorService {
    initialize(canvasElement: HTMLCanvasElement): void
    addElement(type: ElementTypeValue): Promise<string>
    applyPatch(id: string, patch: ElementPatch): void
    align(id: string, alignment: AlignmentTypeValue): void
    setCanvasSize(widthMm: number, heightMm: number): void
    // ...
}
```

### 3. 元件注册机制 (registry/)

插件式架构，每个元件实现 `ElementHandler` 接口：

```typescript
interface ElementHandler<T extends ElementModel> {
    type: ElementTypeValue
    getDefaultData: (canvasW, canvasH) => Partial<T>
    createFabricObject: (data: T) => Promise<fabric.Object>
    extractFromFabricObject: (obj: fabric.Object) => Partial<T>
    applyPatch: (obj: fabric.Object, patch: ElementPatch) => void
    canHandle: (obj: fabric.Object) => boolean
}
```

**已注册元件**：
- `textHandler` - 文本
- `rectHandler` - 矩形
- `circleHandler` - 圆形
- `imageHandler` - 图片
- `barcodeHandler` - 条形码 (JsBarcode)
- `qrcodeHandler` - 二维码 (qrcode)

### 4. 状态管理 (store/)

Zustand Store 只存储领域数据：

```typescript
interface EditorState {
    canvasConfig: CanvasConfig      // 画布配置
    elements: ElementModel[]        // 元件列表
    selectedId: string | null       // 选中 ID
    selectedElement: ElementModel | null
}
```

**不存储**：Fabric 对象、Canvas 实例

### 5. UI 层 (components/)

通过 `useEditor` Hook 与服务层通信：

```typescript
function Toolbar() {
    const { commands } = useEditor()
    // commands.addText(), commands.addRect(), ...
}
```

---

## 数据流

```
User Action
    ↓
UI Component (Toolbar/PropertiesPanel)
    ↓
useEditor Hook (commands)
    ↓
EditorService (业务逻辑)
    ↓
Registry Handler (元件操作)
    ↓
Fabric.js (渲染)
    ↓
Event Callback
    ↓
Zustand Store (状态更新)
    ↓
UI Re-render
```

---

## 关键设计决策

### 1. ID 生成策略

使用 `crypto.randomUUID()` 替代 `Math.random()`，确保 ID 唯一性和稳定性。

### 2. mm/px 转换

统一转换工具 `unitConversion.ts`，避免散落计算：
- `mmToPx(mm, dpi)`
- `pxToMm(px, dpi)`
- 默认 DPI: 8 (203 DPI / 25.4mm)

### 3. 选中同步策略

- Fabric `selection:created/updated/cleared` → EditorService → Store
- Store `selectedElement` 更新 → PropertiesPanel 重新渲染
- 属性修改 → `applyPatch` → Fabric 更新 → `object:modified` → Store 更新

### 4. 元件可扩展性

新增元件只需：
1. 在 `domain/types.ts` 添加类型
2. 创建 `registry/handlers/xxxHandler.ts`
3. 在 `registry/index.ts` 注册

无需修改 Toolbar、PropertiesPanel、CanvasArea。

---

## Revision History

### v1 (Initial)
- **Author**: jiajing(jiajing@163.com)
- **Date**: 2026-04-10
- **Changes**:
  - 初始版本，基础功能实现
  - 直接 Fabric 操作，紧耦合

### v2 (Refactored)
- **Author**: jiajing(jiajing@163.com)
- **Date**: 2026-04-10
- **Changes**:
  - 引入分层架构
  - 添加 EditorService 服务层
  - 实现元件注册机制
  - 完善类型定义
  - UI 通过服务层间接操作 Fabric
  - 使用 crypto.randomUUID() 生成 ID

### v3 (Current)
- **Author**: jiajing(jiajing@163.com)
- **Date**: 2026-04-10
- **Changes**:
  - 优化属性面板，添加颜色选择器
  - 完善对齐功能禁用状态
  - 添加不透明度控制
  - 统一 mm/px 转换工具
  - 完善架构文档

---

## 验证步骤

### 1. 画布尺寸配置
1. 清空画布，查看属性面板显示"画布设置"
2. 修改宽度/高度（mm），观察画布尺寸变化
3. 验证 DPI 显示为 8

### 2. 添加元件
1. 点击工具栏"文本"按钮，画布中央添加文本
2. 点击"矩形"按钮，添加矩形
3. 点击"圆形"按钮，添加圆形
4. 点击"图片"按钮，选择图片上传
5. 点击"条形码"按钮，添加条形码
6. 点击"二维码"按钮，添加二维码

### 3. 选中与属性编辑
1. 点击元件选中，属性面板显示对应属性
2. 修改 X/Y 位置，元件移动
3. 修改旋转角度，元件旋转
4. 修改文本内容/字号/颜色（文本元件）
5. 修改填充色/描边色/描边宽度（矩形/圆形）

### 4. 对齐功能
1. 选中元件
2. 点击"水平居中"，元件水平居中
3. 点击"垂直居中"，元件垂直居中
4. 未选中时对齐按钮禁用

### 5. 导出 BMP
1. 设计标签
2. 点击"导出 BMP"
3. 下载 1-bit 单色 BMP 文件

---

## 开发指南

### 添加新元件类型

1. **定义类型** (`domain/types.ts`):
```typescript
export interface NewElementModel extends BaseElementModel {
    type: 'newtype'
    customProp: string
}
```

2. **创建 Handler** (`registry/handlers/newHandler.ts`):
```typescript
export const newHandler: ElementHandler<NewElementModel> = {
    type: 'newtype' as ElementTypeValue,
    getDefaultData: (w, h) => ({ ... }),
    createFabricObject: async (data) => { ... },
    extractFromFabricObject: (obj) => ({ ... }),
    applyPatch: (obj, patch) => { ... },
    canHandle: (obj) => obj.type === '...',
}
```

3. **注册 Handler** (`registry/index.ts`):
```typescript
registerHandler(newHandler)
```

4. **添加工具栏按钮** (`components/toolbar/Toolbar.tsx`):
```typescript
<button onClick={() => commands.addNewType()}>新元件</button>
```

5. **添加属性面板支持** (`components/panels/PropertiesPanel.tsx`):
```typescript
{selectedElement.type === 'newtype' && (
    // 新元件属性编辑器
)}
```

---

## 技术栈

- **Framework**: React 19
- **Language**: TypeScript 5.9
- **Build**: Vite 7
- **Styling**: Tailwind CSS 3.4
- **Canvas**: Fabric.js 7.1
- **State**: Zustand 5
- **Icons**: Lucide React
- **Barcode**: JsBarcode
- **QRCode**: qrcode

---

## 脚本命令

```bash
npm run dev      # 开发服务器
npm run build    # 生产构建
npm run lint     # ESLint 检查
npm run preview  # 预览构建
```
