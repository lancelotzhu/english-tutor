@AGENTS.md

# 项目：AI 英语导师

面向中国初中生的 AI 英语每日练习网站。AI 出题、批改手写答案（拍照上传）、弱点追踪、个性化学习计划。

## 技术栈

- **框架**: Next.js 16.2.6 (App Router, Turbopack, React 19)
- **语言**: TypeScript 5，严格模式
- **样式**: Tailwind CSS 4 + shadcn/ui (基于 base-ui 原语，非 radix)
- **数据库**: SQLite (better-sqlite3) + sqlite-vec，Drizzle ORM
- **认证**: 自定义 JWT（jose 库）+ httpOnly cookies（非 NextAuth）
- **AI**: OpenAI API 兼容格式（可配置 base_url/model/api_key）
- **PDF**: @react-pdf/renderer（服务端生成）
- **PWA**: @serwist/next（Service Worker、manifest、离线支持）
- **定时任务**: node-cron（通过 `src/instrumentation.ts` 初始化）
- **部署**: Docker standalone + Caddy 反向代理

## 项目结构

```
src/
├── app/
│   ├── student/         # 学生端页面（需要 student 角色）
│   ├── teacher/         # 教师端页面（需要 teacher 角色）
│   ├── login/           # 登录页
│   ├── api/             # Route Handlers（quiz、upload、pdf）
│   └── actions/         # Server Actions（auth）
├── lib/
│   ├── db/              # Drizzle schema + 数据库连接（仅服务端）
│   ├── auth/            # 会话管理 + 密码验证
│   ├── ai/             # AI 服务（客户端、提示词、出题、批改等）
│   ├── pdf/            # PDF 生成模板
│   └── scheduler/      # node-cron 每日出题 + 每周报告
├── components/ui/       # shadcn/ui 组件
└── instrumentation.ts   # 服务器启动钩子（定时任务初始化）
```

## 关键模式

- **默认 Server Components** — 页面直接从数据库获取数据
- **Server Actions** 处理数据变更（`'use server'` 指令）
- **`server-only`** 保护所有 DB/auth/AI 模块不被客户端引入
- **路由不使用分组** — 使用 `/student/*` 和 `/teacher/*` 路径段，layout 中做角色校验
- **Button 组件** 基于 base-ui（无 `asChild` 属性）— 链接按钮使用 `<Link className={buttonVariants(...)}>` 方式
- **Drizzle SQLite** — 单行用 `.get()`，多行用 `.all()`，无返回值的写操作用 `.run()`；插入并返回用 `.returning().get()`
- **JSON 列** 存储为 `text({ mode: 'json' })` — 读取时需显式类型断言
- **Next.js 16 中 params 是异步的** — 页面组件中必须 `await params`

## 常用命令

```bash
npm run dev          # 启动开发服务器（Turbopack）
npm run build        # 生产构建（standalone 输出）
npm run db:generate  # 生成 Drizzle 迁移文件
npm run db:push      # 推送 schema 到 SQLite
npm run db:seed      # 初始化教师 + 学生账号
npm run db:studio    # 打开 Drizzle Studio
```

## 环境变量

详见 `.env.example`，关键变量：
- `SESSION_SECRET` — JWT 签名密钥
- `DATABASE_PATH` — SQLite 文件路径（默认：`./data/english-tutor.db`）
- `AI_BASE_URL` / `AI_MODEL` / `AI_API_KEY` — AI 模型配置
- `DAILY_QUIZ_TIME` — 每日出题的 cron 表达式

## 数据库

Schema 定义在 `src/lib/db/schema.ts`。表：users、quizzes、submissions、weaknesses、weekly_reports、mistakes、question_embeddings。

种子账号：`teacher/teacher123`、`student/student123`

## 注意事项

- 仅 2 个用户（1 学生 + 1 教师）— 无多租户设计
- SQLite 对此规模完全够用；已启用 WAL 模式
- AI 客户端使用原生 `fetch` 调用 OpenAI 兼容接口（无 SDK 依赖）
- Embedding 以二进制 blob 存储；余弦相似度在 JS 中计算（sqlite-vec 虚拟表尚未接入）
