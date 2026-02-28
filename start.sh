#!/bin/bash

echo "=== Skill Manager 启动脚本 ==="

# 解析命令行参数
MINIMAX_API_KEY=""
while [[ $# -gt 0 ]]; do
    case $1 in
        --api-key)
            MINIMAX_API_KEY="$2"
            shift 2
            ;;
        *)
            echo "未知参数: $1"
            echo "用法: $0 --api-key <YOUR_API_KEY>"
            exit 1
            ;;
    esac
done

if [ -z "$MINIMAX_API_KEY" ]; then
    echo "[错误] 请提供 MINIMAX_API_KEY"
    echo "用法: $0 --api-key <YOUR_API_KEY>"
    echo ""
    echo "获取 API Key: https://platform.minimaxi.com"
    exit 1
fi

# 停止已有服务
echo "[1/4] 停止已有服务..."

# 停止后端 (找 node 进程且命令行包含 skill-manager)
BACKEND_PID=$(pgrep -f "skill-manager/backend.*tsx" 2>/dev/null | head -1)
if [ -n "$BACKEND_PID" ]; then
    kill $BACKEND_PID 2>/dev/null && echo "  - 后端已停止 (PID: $BACKEND_PID)" || echo "  - 后端停止失败"
else
    echo "  - 后端未运行"
fi

# 停止前端 (找 node 进程且命令行包含 skill-manager/frontend 且端口5001)
FRONTEND_PID=$(pgrep -f "skill-manager/frontend.*vite" 2>/dev/null | head -1)
if [ -n "$FRONTEND_PID" ]; then
    kill $FRONTEND_PID 2>/dev/null && echo "  - 前端已停止 (PID: $FRONTEND_PID)" || echo "  - 前端停止失败"
else
    echo "  - 前端未运行"
fi

sleep 1

# 启动后端
echo "[2/4] 启动后端..."
cd /home/longxia/skill-manager/backend
export MINIMAX_API_KEY
npm run dev > /tmp/skill-manager-backend.log 2>&1 &
BACKEND_PID=$!
echo "  - 后端 PID: $BACKEND_PID"

sleep 2

if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "  - 后端启动成功 (http://localhost:5000)"
else
    echo "  - 后端启动失败，请查看日志 /tmp/skill-manager-backend.log"
fi

# 启动前端
echo "[3/4] 启动前端..."
cd /home/longxia/skill-manager/frontend
npm run dev > /tmp/skill-manager-frontend.log 2>&1 &
FRONTEND_PID=$!
echo "  - 前端 PID: $FRONTEND_PID"

sleep 3

if curl -s http://localhost:5001 > /dev/null 2>&1; then
    echo "  - 前端启动成功 (http://localhost:5001)"
else
    echo "  - 前端启动失败，请查看日志 /tmp/skill-manager-frontend.log"
fi

echo "[4/4] 完成!"

echo ""
echo "=== 启动完成 ==="
echo "访问: http://localhost:5001"
echo "后端日志: /tmp/skill-manager-backend.log"
echo "前端日志: /tmp/skill-manager-frontend.log"
