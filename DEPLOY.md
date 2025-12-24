# AdVision - 本地部署指南

AI 商品广告视频生成平台 - 完全本地化部署方案

---

## 📋 目录

- [系统要求](#系统要求)
- [快速开始](#快速开始)
- [详细部署步骤](#详细部署步骤)
- [项目结构](#项目结构)
- [配置说明](#配置说明)
- [常见问题](#常见问题)
- [开发指南](#开发指南)

---

## 🖥️ 系统要求

### 必需软件

#### 后端要求
- **Python**: 3.9 或更高版本
  - 下载: https://www.python.org/downloads/
  - 验证: `python --version`

#### 前端要求（二选一）
- **Bun**: 1.3.4 或更高版本（推荐）
  - 下载: https://bun.sh/
  - 验证: `bun --version`

- **或 Node.js**: 18.0 或更高版本
  - 下载: https://nodejs.org/
  - 验证: `npm --version`

### 硬件要求
- **内存**: 至少 4GB RAM
- **存储**: 至少 2GB 可用空间
- **网络**: 需要连接互联网（调用 AI API）

---

## 🚀 快速开始

### Windows 用户

#### 方法1：一键启动（推荐）
双击运行项目根目录下的文件：
```
start-all.bat
```

这将自动启动前端和后端服务。

#### 方法2：分别启动

**启动后端：**
```cmd
cd server
start.bat
```

**启动前端：**（新开一个命令行窗口）
```cmd
start-frontend.bat
```

### Linux/Mac 用户

#### 方法1：一键启动（推荐）
```bash
chmod +x start-all.sh
./start-all.sh
```

停止所有服务：
```bash
./stop-all.sh
```

#### 方法2：分别启动

**启动后端：**
```bash
cd server
chmod +x start.sh
./start.sh
```

**启动前端：**（新开一个终端）
```bash
chmod +x start-frontend.sh
./start-frontend.sh
```

### 访问应用

启动成功后，在浏览器访问：
- **前端**: http://localhost:8080
- **后端 API**: http://localhost:8000
- **API 文档**: http://localhost:8000/docs

---

## 📝 详细部署步骤

### 步骤 1：安装 Python（后端）

1. 访问 https://www.python.org/downloads/
2. 下载 Python 3.9+ 安装包
3. 安装时勾选 "Add Python to PATH"
4. 验证安装：
   ```bash
   python --version
   # 或
   python3 --version
   ```

### 步骤 2：安装 Bun 或 Node.js（前端）

**选项 A：安装 Bun（推荐，更快）**
```bash
# Windows (PowerShell)
powershell -c "irm bun.sh/install.ps1 | iex"

# Linux/Mac
curl -fsSL https://bun.sh/install | bash
```

**选项 B：安装 Node.js**
1. 访问 https://nodejs.org/
2. 下载 LTS 版本
3. 安装后验证：
   ```bash
   node --version
   npm --version
   ```

### 步骤 3：配置环境变量

#### 后端配置
编辑 `server/.env` 文件（已预配置，可直接使用）：

```env
# DeepSeek API 配置
DEEPSEEK_API_KEY=你的API密钥
DEEPSEEK_BASE_URL=api.tu-zi.com

# PoloAI 视频生成 API 配置
POLO_API_KEY=你的API密钥
POLO_BASE_URL=https://poloai.top/v1

# 服务器配置
SERVER_HOST=0.0.0.0
SERVER_PORT=8000
DEBUG=true
```

#### 前端配置
编辑根目录的 `.env` 文件（已预配置，可直接使用）：

```env
# 后端 API 地址
VITE_API_BASE_URL=http://localhost:8000
```

### 步骤 4：安装依赖

#### 后端依赖
```bash
cd server

# 创建虚拟环境（推荐）
python -m venv venv

# 激活虚拟环境
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt
```

#### 前端依赖
```bash
# 使用 Bun
bun install

# 或使用 npm
npm install
```

### 步骤 5：启动服务

使用上面"快速开始"中的方法启动服务。

---

## 📁 项目结构

```
ad-crafter-ai-main/
├── server/                    # 后端服务
│   ├── main.py               # FastAPI 主服务器
│   ├── services/             # 业务逻辑层
│   │   ├── prompt_generator.py   # Prompt 生成服务
│   │   └── video_generator.py    # 视频生成服务
│   ├── requirements.txt      # Python 依赖
│   ├── .env                  # 环境配置
│   ├── start.bat            # Windows 启动脚本
│   └── start.sh             # Linux/Mac 启动脚本
│
├── src/                      # 前端源码
│   ├── pages/               # 页面组件
│   │   ���── Index.tsx        # 首页
│   │   ├── Generate.tsx     # 生成页面
│   │   └── NotFound.tsx     # 404 页面
│   ├── components/          # UI 组件
│   ├── lib/                 # 工具库
│   │   ├── api.ts          # API 调用
│   │   └── promptFactory.ts # Prompt 工厂
│   └── types/              # TypeScript 类型
│
├── deepseek_api_tesy/       # 原始 Python 脚本（参考）
│   ├── video_generation_pipeline.py  # 视频生成流程
│   └── prompt_engine/       # Prompt 工程模板
│
├── public/                  # 静态资源
├── .env                     # 前端环境变量
├── package.json             # Node.js 配置
├── vite.config.ts          # Vite 配置
│
├── start-all.bat           # 一键启动（Windows）
├── start-all.sh            # 一键启动（Linux/Mac）
├── start-frontend.bat      # 前端启动（Windows）
├── start-frontend.sh       # 前端启动（Linux/Mac）
└── DEPLOY.md              # 本文档
```

---

## ⚙️ 配置说明

### API 密钥配置

#### DeepSeek API
- 用于生成视频脚本主题和 Sora Prompt
- 获取地址: https://platform.deepseek.com/
- 配置位置: `server/.env` 中的 `DEEPSEEK_API_KEY`

#### PoloAI API
- 用于实际的视频生成
- 获取地址: https://poloai.top/
- 配置位置: `server/.env` 中的 `POLO_API_KEY`

### 端口配置

如需修改端口：

**后端端口（默认 8000）：**
- 修改 `server/.env` 中的 `SERVER_PORT`
- 同时修改前端的 `.env` 中的 `VITE_API_BASE_URL`

**前端端口（默认 8080）：**
- 修改 `vite.config.ts` 中的 `server.port`

---

## ❓ 常见问题

### 1. 端口被占用

**错误信息：** `Address already in use`

**解决方法：**
```bash
# Windows - 查找占用端口的进程
netstat -ano | findstr :8000
taskkill /PID <进程ID> /F

# Linux/Mac - 查找并结束进程
lsof -i :8000
kill -9 <PID>
```

### 2. Python 依赖安装失败

**解决方法：**
```bash
# 升级 pip
python -m pip install --upgrade pip

# 使用国内镜像
pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
```

### 3. 前端依赖安装失败

**解决方法：**
```bash
# 清除缓存
npm cache clean --force
# 或
bun pm cache rm

# 删除 node_modules 重新安装
rm -rf node_modules
npm install
# 或
bun install
```

### 4. API 调用失败

**检查项：**
1. 确保后端服务已启动：访问 http://localhost:8000/health
2. 检查 API 密钥是否正确配置
3. 检查网络连接
4. 查看后端日志输出

### 5. CORS 跨域错误

**解决方法：**
- 确保后端 `server/main.py` 中的 CORS 配置包含前端地址
- 检查前端 `.env` 中的 `VITE_API_BASE_URL` 是否正确

---

## 🛠️ 开发指南

### 后端开发

**修改代码后自动重载：**
```bash
cd server
# 已在 main.py 中配置 reload=True
python main.py
```

**查看 API 文档：**
访问 http://localhost:8000/docs

**添加新的 API 路由：**
在 `server/main.py` 中添加新的端点

### 前端开发

**热重载开发：**
```bash
bun run dev
# 或
npm run dev
```

**构建生产版本：**
```bash
bun run build
# 或
npm run build
```

**预览生产构建：**
```bash
bun run preview
# 或
npm run preview
```

### 代码规范

**TypeScript 检查：**
```bash
npm run lint
```

---

## 📊 功能说明

### 核心功能

1. **产品信息输入**
   - 产品名称
   - 核心卖点（最多 5 个）
   - 产品图片（1 张，9:16 比例）

2. **视频类型选择**（6 种）
   - 生活场景型
   - 卖点讲解型
   - 开箱直拍型
   - 买家卖家秀型
   - 测评对比型
   - 剧情演绎型

3. **AI 脚本生成**（3 步流程）
   - 步骤1：生成 10 个脚本主题
   - 步骤2：编辑 Sora Prompt
   - 步骤3：生成视频

4. **AI 作品广场**
   - 多分类展示
   - 分页浏览
   - 视频预览

---

## 🔒 安全建议

1. **不要提交 `.env` 文件到 Git**
   - 已在 `.gitignore` 中配置

2. **保护 API 密钥**
   - 不要在前端代码中硬编码
   - 定期更换密钥

3. **生产环境部署**
   - 修改 `DEBUG=false`
   - 使用 HTTPS
   - 配置防火墙规则

---

## 📞 技术支持

### 获取帮助

- **后端 API 文档**: http://localhost:8000/docs
- **健康检查**: http://localhost:8000/health

### 日志查看

**后端日志：**
- 直接在启动窗口查看输出

**前端日志：**
- 浏览器开发者工具 Console

---

## 📜 许可证

本项目仅供学习和研究使用。

---

## 🎉 开始使用

现在你已经完成了所有配置！

**Windows 用户：**
双击 `start-all.bat` 启动项目

**Linux/Mac 用户：**
运行 `./start-all.sh` 启动项目

然后在浏览器访问 **http://localhost:8080** 开始创作你的 AI 广告视频！

---

**祝你使用愉快！** 🚀
