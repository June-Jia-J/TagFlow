# TagFlow 架构说明

## 项目概述

TagFlow 是一个纯前端标签设计编辑器，基于 React + TypeScript + Vite + Tailwind + Fabric.js + Zustand 构建。

---

## Revision History

| 版本 | 日期       | 作者             | 邮箱                 | 变更说明                                                     |
|------|------------|------------------|----------------------|----------------------------------------------------------|
| v1   | 初始版本   | jiajing          | jiajing@163.com      | 初始版本，直接操作 Fabric API，Context 管理 Canvas           |
| v2   | 2026-04-10 | jiajing          | jiajing@163.com      | 架构重构：引入服务层、领域模型、元件注册机制，消除 Fabric 耦合 |
| v3   | 待发布     | jiajing          | jiajing@163.com      | 历史占位 - 未来优化方向：撤销/重做、批量操作、模板系统       |

---

## 架构分层

```
┌─────────────────────────────────────────────────────────────┐
│                     UI 组件层                                │
│  ┌──────────┐  ┌────────────────┐  ┌───────────────────┐    │
│  │ Toolbar  │  │ PropertiesPanel│  │ CanvasArea        │    │
│  └────┬─────┘  └───────┬────────┘  └─────────┬─────────┘    │
│       │                │                     │              │
└───────┼────────────────┼─────────────────────┼──────────────┘
        │                │                     │
┌───────▼────────────────▼─────────────────────▼──────────────┐
│                     Store 状态层                              │
│                    useEditorStore                            │
│                (领域模型 + 选中状态)                         │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                    Editor 服务层                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                CanvasAdapter                        │   │
│  │  (Fabric 封装 + 事件桥接 + 命令执行)                 │   │
│  └──────────────────┬──────────────────────────────────┘   │
│                     │                                       │
│  ┌──────────────────▼──────────────────────────────────┐   │
│  │             ElementRegistry                         │   │
│  │  (元件插件注册: create/read/apply/defaults)         │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 核心设计决策

### 1. 领域模型与类型系统 (`src/types/`)

**设计思想**: 结构化分离关注点，消除 `any` 类型

- `ElementType` 枚举: 定义所有支持的元件类型
- `GeometryProps` / `StyleProps` / `*ContentProps`: 属性分类
- `*ElementModel`: 各元件的领域模型，只存纯数据

**优势**:
- 类型安全，编译时错误捕获
- 几何/样式/内容分离，属性语义清晰
- 新增元件只需扩展类型

---

### 2. 单位转换工具 (`src/utils/units.ts`)

**设计思想**: 统一单位转换，消除散落计算

```typescript
mmToPx(mm: number, dpi: number): number
pxToMm(px: number, dpi: number): number
canvasSizeToPixel(config: CanvasConfig): { width, height }
```

**优势**:
- 所有 mm/px 转换在一处维护
- DPI 配置集中管理
- 避免硬编码 `width * dpi` 散落各处

---

### 3. 元件注册机制 (`src/services/elementRegistry.ts`)

**设计思想**: 插件式架构，开闭原则

```typescript
interface ElementHandler<T> {
  type: ElementType
  getDefaults(canvasCenter): Omit<T, 'id' | 'type'>
  createFabricObject(model: T): Promise<fabric.Object>
  readFromFabric(obj: fabric.Object): Partial<Props>
  applyPatchToFabric(obj: fabric.Object, patch: ElementPatch): void
}

// 注册元件
registerElement<TextElementModel>({ type: ElementType.TEXT, ... })
```

**优势**:
- ✅ **消除堆 if/switch**: 6 种元件各自独立 handler
- ✅ **新增元件简单**: 只需 `registerElement(handler)`
- ✅ **单一职责**: 每个元件的 Fabric 映射独立维护
- ✅ **可测试**: handler 纯函数，易于单元测试

---

### 4. CanvasAdapter 适配层 (`src/services/CanvasAdapter.ts`)

**设计思想**: 防腐层，隔离 Fabric 实现细节

**核心职责**:
- Canvas 初始化与销毁
- Fabric 事件桥接 (selection, modified...)
- 对外暴露纯净命令接口:
  - `addElement(model)`
  - `applyPatch(elementId, patch)`
  - `align(elementId, alignType)`

**关键设计**:
- UI 层永远不直接引用 `fabric` 库
- Fabric 对象 `id` 使用 `crypto.randomUUID()` 稳定生成
- Fabric 内部对象永远不暴露到 Store

---

### 5. Zustand 状态管理 (`src/store/editorStore.ts`)

**设计思想**: Store 只存领域数据，不存视图对象

**Store 存储内容**:
- ✅ `CanvasConfig` - 画布配置
- ✅ `ElementModel[]` - 所有元件的领域模型
- ✅ `selectedElementId` - 选中元件 ID

**Store 不存储**:
- ❌ Fabric Canvas/Object 实例
- ❌ 临时 UI 状态

**状态同步策略**:
```
UI 操作 → Store Action → CanvasAdapter → Fabric → Event Callback → Store Update
                                          ↓
                                      (单向数据流)
```

---

## 元件扩展指南

### 新增一个元件类型 (如 "Line")

**只需 3 步**:

1. **扩展类型** (`src/types/index.ts`):
   ```typescript
   export enum ElementType {
     // ... 现有类型
     LINE = 'line',
   }

   export interface LineElementModel extends BaseElementModel {
     type: ElementType.LINE
     // 特定属性
   }

   export type ElementModel = ... | LineElementModel
   ```

2. **注册 Handler** (`src/services/elementRegistry.ts`):
   ```typescript
   registerElement<LineElementModel>({
     type: ElementType.LINE,
     getDefaults: (canvasCenter) => ({ ... }),
     createFabricObject: async (model) => new fabric.Line(...),
     readFromFabric: (obj) => ({ ... }),
     applyPatchToFabric: (obj, patch) => { ... },
   })
   ```

3. **添加 UI 按钮** (`Toolbar.tsx`):
   ```typescript
   <button onClick={() => addElement(ElementType.LINE)}>
     <LineIcon />
   </button>
   ```

**完成!** 无需修改:
- CanvasAdapter
- PropertiesPanel (自动渲染共有属性)
- Store 逻辑

---

## 验证步骤说明

### 最小验证用例

```
1. 画布配置验证
   ✓ 修改宽度/高度 (mm)，画布尺寸正确变化
   ✓ DPI = 8 时，1mm = 8px

2. 元件添加验证
   ✓ 点击 T - 添加文本，正确显示
   ✓ 点击 □ - 添加矩形，正确显示
   ✓ 点击 ○ - 添加圆形，正确显示
   ✓ 上传图片 - 图片正确添加并缩放
   ✓ 点击 条形码 - 添加 CODE128 条码
   ✓ 点击 二维码 - 添加 QRCode

3. 属性编辑验证
   ✓ 选中文本，修改内容/字号，实时生效
   ✓ 选中矩形/圆，修改填充色/描边色，实时生效
   ✓ 修改 X/Y/旋转，元件位置正确变动

4. 对齐验证
   ✓ 选中元件，点水平居中 - 正确对齐
   ✓ 选中元件，点垂直居中 - 正确对齐

5. 导出验证
   ✓ 点击导出 BMP，下载 1-bit 单色 BMP 文件
   ✓ 热敏打印机可打印

6. 开发/构建验证
   ✓ npm run dev - 正常启动
   ✓ npm run build - 无错误通过
   ✓ npm run lint - 无类型/ESLint 错误
```

---

## 遗留代码清理

已删除文件:
- `src/context/CanvasContext.tsx` - 不再需要
- `src/store/useStore.ts` - 旧版状态管理

---

## v3 未来优化方向 (预留)

1. **撤销/重做**: 基于 Patch 的 Command 模式
2. **批量操作**: 多选元件统一属性编辑
3. **模板系统**: 元件预设模板库
4. **快捷键**: 键盘操作支持
5. **图层管理**: 元件层级调整
6. **导出格式**: PDF/PNG 多格式支持
