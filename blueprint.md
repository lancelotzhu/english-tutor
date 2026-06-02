# 技术架构方案 (blueprint.md)

## 技术栈

| 层级 | 选型 | 理由 |
|------|------|------|
| 前端 | Next.js 16 (App Router) | SSR + 轻量、适合自托管 |
| UI | Tailwind CSS + shadcn/ui | 轻量、无运行时开销 |
| 后端 | Next.js API Routes | 前后端一体，减少部署复杂度 |
| 数据库 | SQLite (better-sqlite3) + sqlite-vec | 统一开发/生产环境，轻量零运维，1-2用户场景足够 |
| AI模型 | OpenAI API 兼容格式（可配置） | 默认本地模型（Qianwen3.5 9B），可切换云端（Deepseek V4等） |
| PDF生成 | @react-pdf/renderer | 服务端生成PDF试卷 |
| 定时任务 | node-cron | 每日自动生成试卷、每周生成报告 |
| 认证 | jose JWT + cookies (自定义) | 用户名密码登录，轻量，兼容 Next.js 16 |
| PWA | @serwist/next | 支持移动端离线访问、添加到主屏幕（活跃维护，兼容 Next.js 16） |
| 部署 | Docker + 自有云服务器 | 单容器部署，资源占用低 |

## 系统架构

```
┌─────────────────────────────────────────────────┐
│                   Next.js App                     │
├──────────────────┬──────────────────────────────┤
│   前端页面        │        API Routes            │
│  - 学生端        │  - /api/auth/*     认证       │
│  - 教师端        │  - /api/quiz/*     出题/批改  │
│                  │  - /api/report/*   报告       │
│                  │  - /api/upload/*   图片上传   │
│                  │  - /api/mistakes/* 错题管理   │
├──────────────────┴──────────────────────────────┤
│              Services 层                         │
│  - QuizGenerator  (AI出题，含错题针对性出题)      │
│  - GradingService (AI视觉批改)                   │
│  - MistakeService (统一错题管理与分析)           │
│  - WeaknessTracker (弱点分析，整合线下错题)      │
│  - ReportGenerator (周报生成，含线下考试数据)    │
│  - Scheduler      (定时任务)                     │
├─────────────────────────────────────────────────┤
│              Data 层                             │
│  SQLite: users, quizzes, submissions,            │
│          weaknesses, reports                     │
│  sqlite-vec: question_embeddings                 │
└─────────────────────────────────────────────────┘
         │                        │
         ▼                        ▼
   AI API (OpenAI兼容)      文件系统
   (文本+视觉模型)          (PDF/图片存储)
```

## 数据模型

### users
- id, username, password_hash, role (student/teacher), grade_level, vocab_level, created_at

### quizzes
- id, user_id, quiz_type (5种题型), difficulty_level, content (JSON), answers (JSON), pdf_path, generated_at, is_completed

### submissions
- id, quiz_id, user_id, image_path, recognized_answers (JSON), score, grading_result (JSON含讲解), submitted_at

### weaknesses
- id, user_id, category (grammar/quiz_type/level), tag (具体标签如"现在完成时"), weight (严重程度), last_seen, occurrence_count

### weekly_reports
- id, user_id, week_start, accuracy_trend (JSON), weakness_summary (JSON), recommendations (JSON), generated_at

### mistakes
- id, user_id, source (daily_practice/unit_test/midterm/final), grade_level, quiz_id (关联每日试卷，线下为null), question_index, content (JSON: 题目+学生答案+正确答案), image_path (可选), weakness_tags (JSON: AI分析出的知识点标签), created_at

### question_embeddings
- id, quiz_id, question_index, embedding (向量), content_hash (用于去重)

## 核心流程

### 每日出题流程
1. node-cron 在配置时间触发（或用户手动触发）
2. 查询当前轮换的题型（5种按天轮换）
3. 查询学生弱点记录 + 线下错题记录 + 上周报告建议
4. 调用 AI API 生成题目（prompt含难度/弱点/线下错题针对性/风格要求）
5. 生成题目embedding，与历史向量比对去重
6. 存入数据库，生成PDF文件
7. 标记试卷为待完成

### 拍照批改流程
1. 学生上传手写答案照片
2. 调用 AI 视觉模型识别手写内容（OpenAI API 兼容格式）
3. 与标准答案对比评分
4. 对每道错题调用 AI 生成详细讲解
5. 错题自动录入统一错题库（source=daily_practice）
6. 分析错误类型，更新弱点记录
7. 返回批改结果页面

### 难度调整逻辑
- 基于最近2周正确率：>85% 适当提升难度，<60% 降低难度
- 学期时间线自动推进年级
- 难度上限当前锁定在初中范围

### 每周报告流程
1. 每周日定时触发
2. 汇总本周所有提交数据
3. 计算正确率趋势（按天/按题型）
4. 聚合弱点变化
5. 调用 AI 生成下周学习建议
6. 存入数据库，教师端可查看

## 目录结构

```
english-tutor/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (student)/          # 学生端页面
│   │   │   ├── dashboard/      # 学生首页（今日任务）
│   │   │   ├── quiz/[id]/      # 查看试卷/下载PDF
│   │   │   ├── submit/[id]/    # 上传答案照片
│   │   │   └── result/[id]/    # 查看批改结果
│   │   ├── (teacher)/          # 教师/家长端
│   │   │   ├── dashboard/      # 教师首页
│   │   │   ├── mistakes/       # 线下错题上传与管理
│   │   │   ├── reports/        # 周报列表
│   │   │   └── settings/       # 配置（年级/推送时间等）
│   │   ├── api/                # API Routes
│   │   └── layout.tsx
│   ├── lib/
│   │   ├── ai/                 # AI服务封装
│   │   │   ├── quiz-generator.ts
│   │   │   ├── grading.ts
│   │   │   └── report.ts
│   │   ├── db/                 # 数据库
│   │   │   ├── schema.ts       # Drizzle ORM schema
│   │   │   └── index.ts
│   │   ├── pdf/                # PDF生成
│   │   ├── scheduler/          # 定时任务
│   │   └── vector/             # 向量检索
│   └── components/
│       ├── ui/                 # shadcn/ui 基础组件
│       └── app-header.tsx      # 全局导航栏（用户名 + 退出登录）
├── data/                       # SQLite文件 + 上传文件
├── public/
├── drizzle.config.ts
├── next.config.js
├── package.json
└── Dockerfile
```

## 部署方案

- 单 Docker 容器运行 Next.js（含API + 定时任务 + SQLite）
- SQLite 数据库文件挂载到宿主机 volume（data/english-tutor.db）
- 上传图片/生成PDF存储在本地文件系统（volume挂载）
- Caddy 反向代理 + 自动 HTTPS（自动申请和续期证书，零配置SSL）
- 预计资源占用：512MB RAM + 1 CPU 足够
