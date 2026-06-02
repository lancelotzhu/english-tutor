# 开发任务规划 (todos.md)

## 第一阶段：项目初始化与基础设施

- [x] 初始化 Next.js 16 项目（App Router + TypeScript）
- [x] 配置 Tailwind CSS + shadcn/ui
- [x] 配置 ESLint + Prettier
- [x] 配置 @serwist/next（manifest、service worker、图标）
- [x] 搭建数据库层：SQLite (better-sqlite3) + sqlite-vec
- [x] 配置 Drizzle ORM（SQLite 驱动）
- [x] 定义数据库 schema（users, quizzes, submissions, mistakes, weaknesses, weekly_reports, question_embeddings）
- [x] 搭建认证（jose JWT + cookies，自定义轻量方案）
- [x] 创建种子数据脚本（初始化教师账号 + 学生账号）

## 第二阶段：AI 服务层

- [x] 封装 AI 客户端（OpenAI API 兼容格式，支持配置 base_url/model/api_key，默认本地模型）
- [x] 实现 QuizGenerator 服务：根据题型/难度/弱点/错题库生成题目
- [x] 编写5种题型的 prompt 模板（完形填空、语法填空、首字母填空、阅读理解、选词组填空）
- [x] 实现 GradingService 服务：调用 Vision API 识别手写答案
- [x] 实现批改逻辑：对比答案 + 生成详细讲解 + 错题自动录入错题库
- [x] 实现 MistakeService 服务：统一错题管理（线上日常练习自动录入 + 线下考试手动上传）
- [x] 实现 WeaknessTracker 服务：整合错题库分析弱点并更新记录
- [x] 实现 ReportGenerator 服务：汇总周数据（含线下考试）+ AI 生成学习建议
- [x] 实现向量 embedding 生成 + 相似题去重逻辑

## 第三阶段：PDF 生成

- [x] 设计 PDF 试卷排版模板（适合打印A4）
- [x] 实现 @react-pdf/renderer 试卷生成（含题目编号、作答区域）
- [x] 支持5种题型的 PDF 布局适配
- [x] 实现 PDF 文件存储与下载接口（API Route）

## 第四阶段：学生端页面

- [x] 学生 Dashboard 页面（今日任务状态、最近成绩）
- [x] 试卷查看/下载页面（显示PDF预览 + 下载按钮）
- [x] 拍照上传页面（支持手机拍照/相册选择上传）
- [x] 批改结果页面（分数、逐题对错、详细讲解展示）
- [x] 历史记录页面（过往试卷列表 + 成绩趋势）

## 第五阶段：教师/家长端页面

- [x] 教师 Dashboard 页面（学生本周概览、待批改数量）
- [x] 线下错题上传页面（支持拍照/文字录入，标注考试类型和年级）
- [x] 错题库管理页面（查看所有错题，按来源/知识点筛选）
- [x] 每周报告列表页面
- [x] 报告详情页面（正确率趋势图表、弱项分析、建议）
- [x] 设置页面（学生年级、推送时间、词汇基准、模型配置）

## 第六阶段：定时任务与自动化

- [x] 实现 node-cron 定时框架（通过 instrumentation.ts 初始化）
- [x] 每日自动出题任务（按题型轮换 + 个性化弱项 + 错题库针对性出题）
- [x] 每周自动生成报告任务
- [x] 难度自动调整逻辑（正确率 + 时间线升级）
- [x] 推送时间可配置化（环境变量 DAILY_QUIZ_TIME）

## 第七阶段：全局导航与用户体验

- [ ] 实现 AppHeader 组件（显示应用名称、当前用户名、退出登录按钮）
- [ ] 学生端 layout 集成 AppHeader（从 session 获取 userId，查询用户名）
- [ ] 教师端 layout 集成 AppHeader
- [ ] 退出登录功能：点击按钮调用 logout server action，清除 session 并跳转登录页

## 第八阶段：部署与上线

- [x] 编写 Dockerfile（Node.js + SQLite）
- [x] 编写 docker-compose.yml（含 Caddy 反向代理）
- [x] 配置 Caddyfile（域名 + 自动HTTPS）
- [x] 配置 volume 挂载（数据库 + 上传文件持久化）
- [x] 编写环境变量模板（.env.example）
- [ ] 部署测试与验证

## 开发顺序说明

按阶段顺序开发。第一阶段完成后系统可运行；第二阶段完成后核心AI能力就绪；第三阶段完成后可端到端生成试卷；第四、五阶段完成后用户可正常使用；第六阶段补齐自动化；第七阶段上线。

每个阶段完成后进行一次集成测试，确保功能串通。
