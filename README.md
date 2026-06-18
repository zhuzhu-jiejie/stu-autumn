# Student Autumn

Student Autumn 是一个面向大学生秋招的招聘情报与投递管理平台。项目目标是把分散的企业招聘入口、岗位信息、申请进度、面试经验和匹配建议整理成一个可追踪、可维护、可扩展的求职工作台。

当前仓库已经完成 MVP 基础功能、PostgreSQL 数据持久化、稳定性加固、服务端 session、限流结构、健康检查和基础测试覆盖。它适合作为继续开发、演示部署和后续产品化的起点。

## 当前状态

- GitHub 仓库：`https://github.com/zhuzhu-jiejie/stu-autumn.git`
- 当前上传分支：`rog`
- 最近功能提交：`29ea3bf feat: finalize stability hardening`
- 应用类型：Next.js App Router 全栈应用
- 数据库：PostgreSQL 16，通过 Prisma 管理 schema 和 migration
- 本地开发：Docker Compose 启动 PostgreSQL，Next.js 启动 Web 服务
- 验证状态：`npm run test` 和 `npm run build` 已在本地通过

## 已实现功能

### 招聘信息浏览

- 企业列表与企业详情页
- 岗位列表与岗位详情页
- 岗位城市、方向、状态、截止时间等基础信息展示
- 招聘来源数据导入脚本和来源记录结构

### 学生求职工作台

- 投递记录看板
- 岗位收藏、准备中、已投递、笔试、面试、Offer、拒绝等状态建模
- 个人背景资料页面
- 面试/笔试经验列表与新增页面

### 推荐与匹配

- 基于学生背景、目标城市、技能关键词和岗位信息的基础推荐逻辑
- Mock AI 模块设计文档和测试覆盖
- 首页使用动态岗位数据渲染求职星图，数据库不可用时回退到演示数据

### 注册、登录与访问控制

- 注册接口和注册页面
- 登录/继续认证接口
- 服务端 HttpOnly session cookie
- 生产环境要求配置 `SESSION_SECRET`
- 生产环境不信任浏览器传入的 `x-user-id`
- 未登录用户写操作返回 `401`

### 稳定性与并发加固

- `GET /api/health`：应用进程健康检查
- `GET /api/ready`：数据库 readiness 检查，数据库不可用时返回 `503`
- 统一 API 错误响应结构，返回 `requestId`
- 响应头写入 `x-request-id`
- Prisma 唯一约束冲突映射为 `409`
- 内存限流和 Redis REST 限流存储抽象
- 多实例生产部署可通过 Redis 限流配置替换本地内存限流

### 管理与数据维护

- 管理页基础入口
- 招聘来源导入脚本
- 招聘来源列表脚本
- SourceRecord 和 ChangeProposal 数据模型，为后续人工审核与数据变更流做准备

## 技术栈

- Next.js 16 App Router
- React 19
- TypeScript
- Prisma
- PostgreSQL 16
- Docker Compose
- Tailwind CSS
- Lucide React
- Vitest
- Playwright

## 项目结构

```text
.
├── docs/                         # 设计、计划、稳定性和数据来源文档
├── prisma/                       # Prisma schema、migration、seed
├── public/                       # 静态资源
├── scripts/                      # 数据导入和维护脚本
├── src/
│   ├── app/                      # Next.js 页面和 API routes
│   ├── components/               # 复用 UI 组件
│   ├── data/                     # 静态/种子招聘来源数据
│   └── lib/                      # 认证、Prisma、限流、安全、推荐等业务库
├── tests/                        # Vitest 单元测试和 Playwright E2E 测试
├── docker-compose.yml            # 本地 PostgreSQL
├── package.json                  # npm scripts 和依赖
└── README.md
```

## 环境要求

建议使用：

- Node.js 20 或更高版本
- npm
- Docker Desktop
- Git

检查命令：

```bash
node -v
npm -v
docker -v
docker compose version
git --version
```

## 本地启动

### 1. 安装依赖

```bash
npm install
```

### 2. 创建环境变量文件

macOS/Linux：

```bash
cp .env.example .env
```

Windows PowerShell：

```powershell
Copy-Item .env.example .env
```

### 3. 启动 PostgreSQL

```bash
docker compose up -d
```

查看容器状态：

```bash
docker compose ps
```

### 4. 创建数据库结构

```bash
npm run db:migrate
```

### 5. 写入演示数据

```bash
npm run db:seed
```

### 6. 启动开发服务

```bash
npm run dev
```

打开：

```text
http://localhost:3000
```

## 环境变量

`.env.example` 提供本地开发默认值：

```env
DATABASE_URL="postgresql://student_autumn:student_autumn_dev_password@localhost:5432/student_autumn?schema=public&connection_limit=10&pool_timeout=20"
DIRECT_URL="postgresql://student_autumn:student_autumn_dev_password@localhost:5432/student_autumn?schema=public"
SESSION_SECRET="replace-with-a-long-random-production-secret"
RATE_LIMIT_REDIS_URL=""
RATE_LIMIT_REDIS_TOKEN=""
```

变量说明：

- `DATABASE_URL`：应用运行时数据库连接串。
- `DIRECT_URL`：Prisma migration 和管理任务使用的直连数据库地址。
- `SESSION_SECRET`：服务端 session 签名密钥。生产环境必须替换为足够长的随机密钥。
- `RATE_LIMIT_REDIS_URL`：可选。Redis REST API 地址，用于多实例生产限流。
- `RATE_LIMIT_REDIS_TOKEN`：可选。Redis REST API token。

注意：`.env` 不应提交到 Git。当前 `.gitignore` 已忽略 `.env`、`.env.local` 和 `.env.*.local`。

## 常用命令

```bash
npm run dev            # 启动开发服务
npm run build          # 生产构建
npm run test           # 运行 Vitest 测试
npm run test:watch     # 以 watch 模式运行 Vitest
npm run test:e2e       # 运行 Playwright E2E 测试
npm run db:migrate     # 本地开发迁移数据库
npm run db:deploy      # 部署环境执行 migration
npm run db:reset       # 重置本地数据库
npm run db:seed        # 写入演示数据
npm run db:studio      # 打开 Prisma Studio
npm run sources:import # 导入招聘来源数据
npm run sources:list   # 查看招聘来源数据
```

## 数据库模型概览

核心模型：

- `User`：学生用户，包含邮箱、手机号、学校、学历、专业、目标行业、目标城市和技能。
- `Company`：企业信息，包含行业、企业类型、官网、校招入口、招聘状态和来源可信度。
- `Job`：岗位信息，包含岗位方向、城市、学历要求、专业要求、技能关键词、申请链接和截止时间。
- `Experience`：笔试/面试经验，支持匿名发布、阶段、结果和内容状态。
- `ApplicationRecord`：用户投递记录，按用户和岗位唯一约束防止重复投递。
- `SourceRecord`：招聘来源抓取/导入记录，保留原始快照和结构化提取结果。
- `ChangeProposal`：来源数据生成的候选变更，为后续审核流准备。

## API 与健康检查

主要 API：

- `GET /api/health`：应用健康检查。
- `GET /api/ready`：数据库 readiness 检查。
- `POST /api/register`：注册。
- `POST /api/auth/continue`：登录/继续认证。
- `GET/POST /api/applications`：投递记录读取与写入。
- `GET/POST /api/experiences`：经验读取与写入。
- `POST /api/onboarding/profile`：个人资料保存。
- `GET /api/recommendations`：岗位推荐。

部署平台建议：

- liveness check 使用 `/api/health`
- readiness check 使用 `/api/ready`

## 测试与验证

本地已经验证：

```bash
npm run test
npm run build
```

最近一次验证结果：

- Vitest：9 个测试文件通过，46 个测试通过
- Next.js production build：通过

建议在正式发布前补充执行：

```bash
npm run test:e2e
npm audit --omit=dev
```

如果首次运行 Playwright 缺少浏览器依赖，先执行：

```bash
npx playwright install
```

## GitHub 上传说明

当前本地仓库已绑定远端：

```bash
git remote -v
```

应显示：

```text
origin  https://github.com/zhuzhu-jiejie/stu-autumn.git (fetch)
origin  https://github.com/zhuzhu-jiejie/stu-autumn.git (push)
```

当前项目按 `rog` 分支上传：

```bash
git switch rog
git push -u origin rog
```

如果希望把当前分支合入 GitHub 默认分支，可以在 GitHub 上创建 Pull Request，将 `rog` 合并到 `main`。

本次上传分支用于记录当前项目可交付状态，包括稳定性加固、README 首页说明、测试与构建验证记录。GitHub 首页会优先展示仓库默认分支的 README；如果默认分支仍是 `main`，请在 GitHub 分支选择器中切换到 `rog` 查看本 README，或在确认后把 `rog` 合并到 `main`。

## 不会上传的本地文件

当前 `.gitignore` 已排除：

- `node_modules`
- `.next`
- `out`
- `dist`
- `coverage`
- `.env`
- `.env.local`
- `.env.*.local`
- `prisma/dev.db`
- `prisma/dev.db-journal`
- `playwright-report`
- `test-results`
- `.next-dev*.log`
- `.superpowers`
- `.worktrees`

## 当前限制与后续建议

- 真实短信/邮箱验证码尚未接入，当前认证更偏演示与本地开发。
- 推荐逻辑仍是规则和 Mock AI 结合，后续可接入真实模型与可解释匹配评分。
- 招聘来源导入还不是后台任务系统，后续建议增加任务表、状态机、重试和幂等约束。
- 管理后台已有基础入口，但审核流、权限细分和操作审计仍需完善。
- 生产多实例部署时建议配置 Redis 限流和数据库连接池。
- 上线前需要替换生产 `SESSION_SECRET`，并使用生产数据库连接串。

## 推荐的新成员启动顺序

```bash
npm install
cp .env.example .env
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

Windows PowerShell：

```powershell
npm install
Copy-Item .env.example .env
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

然后访问：

```text
http://localhost:3000
```
