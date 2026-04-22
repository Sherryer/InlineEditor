# npm 发布指南

## 📋 项目现状分析

### ✅ 已完成的标准配置

1. **包配置完善**
   - 包名: `inline-editor`
   - 版本号: `0.1.0`
   - 完整的 `exports` 字段
   - 正确的文件发布配置

2. **构建系统正常**
   - Vite 构建配置正确
   - TypeScript 声明文件生成
   - 支持 ES Module 和 CommonJS

3. **GitHub 标准配置**
   - `.gitignore` 文件
   - `LICENSE` 许可证文件
   - `CONTRIBUTING.md` 贡献指南
   - 项目文档完善

4. **代码质量**
   - TypeScript 支持完整
   - 类型定义正确
   - 构建产物正常

### 🔧 发布前需要更新的信息

在发布前，请更新以下个性化信息：

1. **作者信息**
   - 在 `packages/core/package.json` 中更新 `author` 字段
  - 格式: `Sherryer <your.email@example.com>`

2. **仓库信息**
   - 在 `packages/core/package.json` 中更新 `repository.url`
   - 格式: `https://github.com/your-username/inline-editor.git`

3. **文档链接**
   - 更新 `homepage` 和 `bugs.url` 中的 GitHub 用户名

## 🚀 发布步骤

### 1. 准备发布

```bash
# 确保所有依赖已安装
pnpm install

# 运行构建
npm run build

# 验证构建产物
ls packages/core/dist/
# 应该包含: index.js, index.cjs, index.d.ts, style.css
```

### 2. 登录 npm

```bash
# 登录 npm（如果还没有账号，请先注册）
npm login

# 输入用户名、密码和邮箱
```

### 3. 发布包

```bash
# 进入核心包目录
cd packages/core

# 发布到 npm
npm publish

# 如果发布私有包，使用
npm publish --access public
```

### 4. 验证发布

```bash
# 检查包是否已发布
npm view inline-editor

# 安装测试
npm install inline-editor
```

## 📈 版本管理

### 版本号规范

- `0.1.0` - 初始版本
- `0.1.1` - 修复 bug
- `0.2.0` - 新增功能
- `1.0.0` - 稳定版本

### 更新版本

```bash
# 更新版本号
npm version patch  # 0.1.0 → 0.1.1
npm version minor  # 0.1.0 → 0.2.0
npm version major  # 0.1.0 → 1.0.0

# 然后重新发布
npm publish
```

## 🔍 发布检查清单

- [ ] 更新作者信息
- [ ] 更新仓库 URL
- [ ] 验证构建产物
- [ ] 测试本地安装
- [ ] 登录 npm
- [ ] 发布包
- [ ] 验证发布成功

## 🛠️ 常见问题

### Q: 发布失败怎么办？
A: 检查包名是否已被占用，或尝试使用不同的版本号。

### Q: 如何撤销发布？
A: 使用 `npm unpublish inline-editor@0.1.0`（注意：24小时内只能撤销一次）

### Q: 如何更新已发布的包？
A: 更新版本号后重新发布：`npm version patch && npm publish`

## 📚 相关文档

- [npm 发布文档](https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry)
- [语义化版本](https://semver.org/)
- [package.json 字段说明](https://docs.npmjs.com/cli/v10/configuring-npm/package-json)

## 🎯 最佳实践

1. **测试先行**: 发布前确保所有功能正常工作
2. **文档完善**: 提供清晰的安装和使用说明
3. **版本控制**: 遵循语义化版本规范
4. **持续集成**: 考虑设置自动化发布流程

---

**祝发布顺利！** 🚀
