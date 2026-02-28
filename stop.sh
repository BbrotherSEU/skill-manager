#!/bin/bash

echo "=== Skill Manager 停止脚本 ==="

# 停止服务
pkill -f "tsx watch src/index.ts" 2>/dev/null && echo "后端已停止" || echo "后端未运行"
pkill -f "skill-manager" 2>/dev/null && echo "前端已停止" || echo "前端未运行"

echo "=== 服务已停止 ==="
