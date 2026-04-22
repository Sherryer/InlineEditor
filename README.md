# InlineEditor

一个 React 组件库，提供"选中文字 → 指令输入 → 内容回填"的内联编辑交互体验。

## 🏗️ 项目架构

本项目采用 monorepo 架构，包含以下包：

- `inline-editor` - 核心组件库（已发布到 npm）
- `@inline-editor/demo` - 演示应用

## 🚀 快速开始

### 安装核心包

```bash
npm install inline-editor
# 或
yarn add inline-editor
# 或
pnpm add inline-editor
```

### 使用示例

```tsx
import { InlineEditor } from 'inline-editor';

function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleRequest = async (payload) => {
    // 调用你的AI服务
    const response = await fetch('/api/ai-process', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return await response.text();
  };

  const handleReplace = (info) => {
    console.log('内容被替换:', info);
  };

  return (
    <div ref={containerRef}>
      <p>这是一段可以编辑的文本...</p>
      <InlineEditor
        targetRef={containerRef}
        onRequest={handleRequest}
        onReplace={handleReplace}
      />
    </div>
  );
}
```

## 🛠️ 开发环境

### 安装依赖
```bash
pnpm install
# 或
npm install
```

### 启动开发服务器
```bash
npm run dev
```

### 构建
```bash
npm run build
```

## 📦 包说明

### inline-editor（核心包）

已发布到 npm，提供 `InlineEditor` 组件。详细使用说明请查看 [packages/core/README.md](./packages/core/README.md)。

### @inline-editor/demo（演示应用）

展示组件的使用方式，包含多种使用场景的示例。

## 🔧 项目结构

```
inline-editor/
├── packages/
│   ├── core/           # 核心组件库（已发布）
│   │   ├── src/        # 源代码
│   │   ├── dist/       # 构建输出
│   │   └── README.md   # 包文档
│   └── demo/           # 演示应用
│       ├── src/        # 演示代码
│       └── package.json
├── CONTRIBUTING.md     # 贡献指南
├── LICENSE            # 许可证
└── README.md          # 项目文档
```

## 🎯 特性

- ✅ **智能编辑**: AI 驱动的文本编辑体验
- ✅ **Markdown 支持**: 完美支持 Markdown 文档编辑
- ✅ **响应式设计**: 适配各种屏幕尺寸
- ✅ **TypeScript**: 完整的类型支持
- ✅ **轻量级**: 无额外依赖，体积小巧

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！请查看 [CONTRIBUTING.md](./CONTRIBUTING.md) 了解贡献指南。

## 📄 许可证

MIT License - 详见 [LICENSE](./LICENSE) 文件。
