# AdVision - AI 商品广告视频生成平台

🎬 基于 AI 的商品广告视频自动生成系统（本地部署版）

![](https://img.shields.io/badge/Python-3.9+-blue)
![](https://img.shields.io/badge/React-19.2.3-61DAFB)
![](https://img.shields.io/badge/FastAPI-0.109.0-009688)
![](https://img.shields.io/badge/License-MIT-green)

---

## ✨ 特性

- 🤖 **AI 驱动**: DeepSeek API + PoloAI Sora 视频生成
- 🎨 **6 种视频类型**: 生活场景、卖点讲解、开箱、买家秀、测评对比、剧情演绎
- 📝 **智能脚本生成**: 自动生成 10 个创意主题，可编辑优化
- 🖼️ **图片上传**: 支持产品图片作为视频生成参考
- 🌐 **完全本地化**: 不依赖 Lovable 平台，完全本地部署
- 🚀 **一键启动**: 简化的启动脚本，快速上手

---

## 🚀 快速开始

### Windows 用户

1. **安装依赖**
   - Python 3.9+ [下载](https://www.python.org/downloads/)
   - Node.js [下载](https://nodejs.org/)

2. **一键启动**
   ```cmd
   双击运行: start.ps1
   ```

3. **访问应用**
   - 前端: http://localhost:5173
   - 后端 API: http://localhost:8000/docs

### 停止服务

关闭启动时弹出的 PowerShell 窗口即可。

---

## 📖 详细文档

完整的部署和使用文档请查看：[DEPLOY.md](./DEPLOY.md)

内容包括：
- 详细安装步骤
- 环境配置说明
- API 密钥获取
- 常见问题解答
- 开发指南

---

## 🛠️ 技术栈

### 前端
- React 19.2.3 + TypeScript
- Vite 7.2.7
- shadcn-ui + TailwindCSS
- React Router + TanStack Query

### 后端
- Python 3.9+
- FastAPI 0.109.0
- DeepSeek API（脚本生成）
- PoloAI Sora API（视频生成）

---

## 📁 项目结构

```
ad-crafter-ai-main/
├── server/              # FastAPI 后端
│   ├── main.py         # API 服务器
│   ├── services/       # 业务逻辑
│   └── .env            # 配置文件
├── src/                # React 前端
│   ├── pages/         # 页面组件
│   ├── components/    # UI 组件
│   └── lib/           # 工具库
├── start-all.bat      # 一键启动（Windows）
├── start-all.sh       # 一键启动（Linux/Mac）
└── DEPLOY.md          # 部署文档
```

---

## 🎯 功能流程

1. **输入产品信息** → 产品名称 + 卖点 + 图片
2. **选择视频类型** → 6 种类型可选
3. **AI 生成主题** → 10 个创意脚本主题
4. **编辑 Prompt** → 可手动优化 Sora Prompt
5. **生成视频** → AI 自动生成广告视频

---

## ⚙️ 环境配置

### 后端配置 (`server/.env`)

```env
# DeepSeek API
DEEPSEEK_API_KEY=你的密钥
DEEPSEEK_BASE_URL=api.tu-zi.com

# PoloAI API
POLO_API_KEY=你的密钥
POLO_BASE_URL=https://poloai.top/v1
```

### 前端配置 (`.env`)

```env
# 后端地址
VITE_API_BASE_URL=http://localhost:8000
```

---

## 🔧 开发命令

### 后端

```bash
cd server

# 启动开发服务器
python main.py

# 安装依赖
pip install -r requirements.txt
```

### 前端

```bash
# 启动开发服务器
bun run dev
# 或
npm run dev

# 构建生产版本
bun run build
# 或
npm run build
```

---

## 📊 API 文档

启动后端后访问：http://localhost:8000/docs

自动生成的 Swagger UI 文档，包含所有 API 端点说明。

---

## ❓ 常见问题

### 端口被占用？

修改端口配置：
- 后端: `server/.env` 中的 `SERVER_PORT`
- 前端: `vite.config.ts` 中的 `server.port`

### API 调用失败？

1. 检查后端是否启动：http://localhost:8000/health
2. 检查 API 密钥配置
3. 查看后端日志输出

### 依赖安装失败？

```bash
# Python 依赖
pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple

# Node 依赖
npm install
# 或
bun install
```

更多问题查看 [DEPLOY.md](./DEPLOY.md) 的常见问题部分。

---

## 📝 License

MIT License

---

## 🙏 致谢

- [DeepSeek](https://platform.deepseek.com/) - AI 脚本生成
- [PoloAI](https://poloai.top/) - Sora 视频生成
- [shadcn/ui](https://ui.shadcn.com/) - UI 组件库
- [FastAPI](https://fastapi.tiangolo.com/) - 后端框架

---

## 📞 支持

如有问题，请查看：
- [部署文档](./DEPLOY.md)
- [API 文档](http://localhost:8000/docs)
- [常见问题](#常见问题)

---

**开始创作你的 AI 广告视频吧！** 🎥✨
