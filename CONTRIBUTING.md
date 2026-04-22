# 贡献指南

感谢您有兴趣为 InlineEditor 项目做贡献！以下是参与贡献的指南。

## 🚀 开发环境设置

### 克隆仓库
```bash
git clone https://github.com/your-username/inline-editor.git
cd inline-editor
```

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

## 📁 项目结构

```
inline-editor/
├── packages/
│   ├── core/           # 核心组件库
│   │   ├── src/        # 源代码
│   │   ├── dist/       # 构建输出
│   │   └── package.json
│   └── demo/           # 演示应用
│       ├── src/        # 演示代码
│       └── package.json
├── package.json        # 根配置
└── README.md          # 项目文档
```

## 🔧 开发流程

### 1. 创建功能分支
```bash
git checkout -b feature/your-feature-name
```

### 2. 开发新功能
- 在 `packages/core/src` 中添加新功能
- 在 `packages/demo/src` 中添加演示
- 运行 `npm run dev` 测试

### 3. 运行测试
```bash
npm run build
npm run type-check
```

### 4. 提交代码
```bash
git add .
git commit -m "feat: add new feature"
git push origin feature/your-feature-name
```

### 5. 创建 Pull Request

## 📝 提交规范

请遵循以下提交信息格式：

- `feat:` 新功能
- `fix:` 修复bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建工具或依赖更新

## 🧪 测试要求

- 所有新功能需要包含测试用例
- 确保现有测试通过
- 代码覆盖率不低于80%

## 📋 代码规范

- 使用 TypeScript
- 遵循 ESLint 规则
- 编写清晰的注释
- 保持代码风格一致

## ❓ 获取帮助

- 查看 [README.md](./README.md)
- 加入讨论

感谢您的贡献！🎉
