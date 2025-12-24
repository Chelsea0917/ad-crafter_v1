#!/bin/bash

echo "========================================"
echo "AdVision 后端服务器启动"
echo "========================================"
echo ""

# 检查 Python 是否安装
if ! command -v python3 &> /dev/null; then
    echo "[错误] 未检测到 Python3，请先安装 Python 3.9+"
    exit 1
fi

echo "[1/3] 检查虚拟环境..."
if [ ! -d "venv" ]; then
    echo "[创建] 正在创建虚拟环境..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo "[错误] 虚拟环境创建失败"
        exit 1
    fi
    echo "[完成] 虚拟环境创建成功"
else
    echo "[存在] 虚拟环境已存在"
fi

echo ""
echo "[2/3] 激活虚拟环境并安装依赖..."
source venv/bin/activate
if [ $? -ne 0 ]; then
    echo "[错误] 虚拟环境激活失败"
    exit 1
fi

echo "[安装] 正在安装 Python 依赖包..."
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "[错误] 依赖安装失败"
    exit 1
fi

echo ""
echo "[3/3] 启动后端服务器..."
echo ""
echo "========================================"
echo "后端服务器信息:"
echo "  - API 地址: http://localhost:8000"
echo "  - API 文档: http://localhost:8000/docs"
echo "  - 健康检查: http://localhost:8000/health"
echo "========================================"
echo ""
echo "[提示] 后端服务将在后台运行"
echo "[日志] 日志输出到 backend.log"
echo "[停止] 运行 pkill -f 'python main.py' 停止服务"
echo ""

# 后台运行，日志输出到文件
nohup python main.py > backend.log 2>&1 &
BACKEND_PID=$!
echo "[成功] 后端服务已启动 (PID: $BACKEND_PID)"
echo $BACKEND_PID > backend.pid
