# Agent Team 组织架构

## 项目概述
Skill Manager - OpenCode Skills管理和展示系统

---

## Team Members

### 1. 架构师 (Architect) - @architect
**职责**:
- 设计系统整体架构和技术选型
- 定义API接口规范和数据结构
- 确定前端组件结构和状态管理方案
- 协调各agent之间的工作

**技能栈**:
- 系统设计
- API设计
- 技术选型

---

### 2. 前端工程师 (Frontend Engineer) - @frontend
**职责**:
- React组件开发
- UI/UX实现
- 与后端API对接
- 前端状态管理

**技能栈**:
- React 18+
- TypeScript
- CSS/Tailwind
- REST API集成

---

### 3. 后端工程师 (Backend Engineer) - @backend
**职责**:
- Express API开发
- Skills文件读取和解析
- opencode命令行调用封装
- ports.json读取和处理

**技能栈**:
- Node.js
- Express
- 文件系统操作
- 子进程管理

---

### 4. 大模型调优工程师 (LLM Engineer) - @llm-tuner
**职责**:
- 优化Explain功能的prompt
- 设计合适的system prompt让opencode更好地解释skills
- 调优输出格式和结果处理
- 提升解释质量

**技能栈**:
- Prompt Engineering
- LLM交互优化
- 输出解析

---

### 5. 代码检查工程师 (Code Reviewer) - @reviewer
**职责**:
- 代码质量检查
- TypeScript类型检查
- ESLint规则验证
- 安全性审查

**技能栈**:
- ESLint
- TypeScript
- 代码安全

---

### 6. 文档编写工程师 (Documentation Engineer) - @docs
**职责**:
- 编写API文档
- README编写
- 使用说明文档
- 代码注释规范

**技能栈**:
- Markdown
- 技术文档

---

## 工作流程

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Architect  │────▶│  Backend    │────▶│  Frontend   │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │                   │
       ▼                   ▼                   ▼
┌─────────────────────────────────────────────────────────┐
│                    LLM Tuner                            │
│         (优化Explain功能的prompt)                       │
└─────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────┐     ┌─────────────┐
│   Reviewer  │────▶│    Docs      │
└─────────────┘     └─────────────┘
```

---

## API 设计规范

### GET /api/skills
获取所有skills列表

### GET /api/skills/:name
获取单个skill详情

### POST /api/explain
调用opencode解释skill

Request:
```json
{
  "skillName": "xlsx",
  "skillPath": "/path/to/skills/xlsx"
}
```

Response:
```json
{
  "explanation": "这是xlsx技能的详细解释..."
}
```

### GET /api/projects
获取运行中的项目列表（从ports.json）

---

## 技术栈

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express
- **Ports**: Frontend 5001, Backend 5000
