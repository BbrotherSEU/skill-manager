# Skill Manager

OpenCode Skills 管理和展示系统。

## 功能特性

- 展示所有可用的 OpenCode Skills
  - 默认 Skills（来自 `~/.config/opencode/skills/anthropics-skills/skills/`）
  - 工作区 Skills（来自 `~/.openclaw/workspace/skills/`）
- 展示当前运行中的前后端项目（从 `ports.json` 读取）
- Explain 功能：调用 OpenCode CLI 解释每个 Skill 的用途

## 技术栈

- **前端**: React 18 + TypeScript + Vite
- **后端**: Node.js + Express + TypeScript

## 端口配置

| 服务 | 端口 |
|------|------|
| Frontend | 5001 |
| Backend | 5000 |

## 快速开始

### 安装依赖

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 启动服务

```bash
# 启动后端
cd backend && npm run dev

# 启动前端
cd frontend && npm run dev
```

访问 http://localhost:5001

## API 文档

### GET /api/skills

获取所有 Skills 列表

**响应示例:**
```json
{
  "total": 19,
  "skills": [
    {
      "name": "xlsx",
      "path": "/path/to/skills/xlsx",
      "description": "Use this skill when working with spreadsheet files...",
      "source": "default",
      "location": "/home/longxia/.config/opencode/skills/anthropics-skills/skills"
    }
  ]
}
```

### GET /api/skills/:name

获取单个 Skill 详情

### GET /api/projects

获取运行中的项目列表

**响应示例:**
```json
{
  "total": 2,
  "projects": [
    {
      "name": "skill-manager",
      "path": "/home/longxia/skill-manager",
      "frontend": {
        "port": 5001,
        "framework": "Vite + React",
        "description": "Skills管理和展示系统前端",
        "status": "running"
      },
      "backend": {
        "port": 5000,
        "framework": "Express + Node",
        "description": "Skills管理和展示系统后端API",
        "status": "running"
      }
    }
  ]
}
```

### POST /api/explain

调用 OpenCode 解释 Skill

**请求体:**
```json
{
  "skillName": "xlsx",
  "skillPath": "/path/to/skills/xlsx"
}
```

**响应示例:**
```json
{
  "skillName": "xlsx",
  "explanation": "这是 xlsx 技能的详细解释..."
}
```

## 目录结构

```
skill-manager/
├── backend/           # Express 后端
│   ├── src/
│   │   ├── index.ts           # 主入口
│   │   ├── routes/            # API 路由
│   │   │   ├── skills.ts      # Skills API
│   │   │   ├── projects.ts    # Projects API
│   │   │   └── explain.ts     # Explain API
│   │   ├── services/          # 服务层
│   │   └── types/             # TypeScript 类型
│   └── package.json
├── frontend/          # React 前端
│   ├── src/
│   │   ├── App.tsx           # 主组件
│   │   ├── components/       # 组件
│   │   ├── services/         # API 调用
│   │   └── types/            # 类型定义
│   └── package.json
└── AGENTS.md         # Agent Team 文档
```

## Agent Team

| 角色 | 职责 |
|------|------|
| @architect | 系统架构设计 |
| @frontend | React UI 开发 |
| @backend | Express API 开发 |
| @llm-tuner | Explain 功能优化 |
| @reviewer | 代码质量审查 |
| @docs | 文档编写 |
