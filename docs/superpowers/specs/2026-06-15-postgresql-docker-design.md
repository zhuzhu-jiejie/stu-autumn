# Student Autumn PostgreSQL Docker Upgrade Design

日期：2026-06-15

目标目录：`D:\qq\student-autumn`

## 1. 目标

把 Student Autumn 从本地 SQLite 初始化脚本升级为 PostgreSQL 数据库架构，并建立可持续使用的 Prisma migration 流程。

升级完成后，本地开发环境应支持：

1. 通过 Docker Compose 一键启动 PostgreSQL。
2. 通过 Prisma migration 管理数据库结构。
3. 通过 seed 脚本写入演示数据。
4. 前端页面、后端 API、推荐逻辑和后台管理继续正常运行。
5. 保留现有安全基础：输入校验、限流、事务写入、用户归属过滤、安全响应头。

## 2. 非目标

本次不实现正式注册登录、邮箱验证、OAuth、管理员审批动作、真实采集任务、真实 AI API、Redis 限流或生产部署流水线。

这些能力依赖 PostgreSQL 底座，但会作为后续独立阶段实现。

## 3. 本地数据库方案

新增 `docker-compose.yml`，提供一个 PostgreSQL 服务：

- 服务名：`postgres`
- 镜像：`postgres:16`
- 数据库：`student_autumn`
- 用户：`student_autumn`
- 密码：`student_autumn_dev_password`
- 本地端口：`5432`
- 数据持久化：Docker volume `student_autumn_postgres_data`
- 健康检查：`pg_isready`

本地连接串写入 `.env.example`：

```env
DATABASE_URL="postgresql://student_autumn:student_autumn_dev_password@localhost:5432/student_autumn?schema=public"
```

`.env` 继续不提交，由开发者复制 `.env.example` 生成。

## 4. Prisma 迁移方案

`prisma/schema.prisma` 的 datasource 从 SQLite 改为 PostgreSQL：

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

移除 SQLite 专用的 `prisma/init.sql` 和 `sqlite3 prisma/dev.db < prisma/init.sql` 路线。

新增正式脚本：

- `db:migrate`：运行 `prisma migrate dev`
- `db:deploy`：运行 `prisma migrate deploy`
- `db:reset`：运行 `prisma migrate reset`
- `db:seed`：运行 `tsx prisma/seed.ts`
- `db:studio`：运行 `prisma studio`

`db:push` 不再作为主路径。保留或删除均可，但本项目推荐删除，避免绕过 migration 历史。

## 5. 数据模型升级

PostgreSQL 支持数组和 JSON。为了减少字符串解析和提升后续查询能力，本次会把当前用字符串保存的数组/JSON 字段改成结构化类型。

### User

以下字段从 `String` 改为 `String[]`：

- `targetIndustries`
- `targetCities`
- `skills`

### Job

以下字段从 `String` 改为 `String[]`：

- `cities`
- `majorRequirements`
- `skillKeywords`

### SourceRecord

`extractedData` 从 `String` 改为 `Json`。

`rawSnapshot` 保持 `String`，用于保存原始文本快照。

### ChangeProposal

以下字段从 `String` 改为 `Json`：

- `beforeData`
- `afterData`

`beforeData` 仍然可为空，用于创建型变更。

## 6. 约束和索引

保留现有完整性约束：

- `User.email` 唯一。
- `Company.name` 唯一。
- `ApplicationRecord` 在 `userId + jobId` 上唯一，防止并发重复加入同一个岗位。
- 用户内容和投递记录必须保留 `userId`。

保留现有查询索引：

- 企业：行业、企业类型、招聘状态、最后确认时间。
- 岗位：企业、岗位族群、招聘状态、截止时间。
- 经验：用户、企业、岗位、专业、阶段、状态。
- 投递：用户 + 状态、提醒时间。
- 来源记录：来源 URL + 抓取时间、状态、企业、岗位。
- 变更提案：状态 + 审核时间、目标类型 + 目标 ID。

## 7. Seed 数据

`prisma/seed.ts` 需要改为写入 PostgreSQL 数组和 JSON：

- 用户画像字段直接写 `string[]`。
- 岗位城市、专业要求、技能关键词直接写 `string[]`。
- 来源抽取结果和变更提案数据直接写 object。
- seed 保持可重复执行：先清理演示业务数据，再重建公司、岗位、经验、投递、来源和变更提案。

种子数据规模保持当前水平：

- 24 家企业。
- 48 个岗位。
- 12 条经验。
- 6 条投递记录。
- 1 条来源记录。
- 1 条待发布变更。

## 8. 应用代码适配

页面和 API 需要移除 JSON 字符串解析：

- `src/app/jobs/page.tsx`
- `src/app/jobs/[id]/page.tsx`
- `src/components/job-card.tsx`
- `src/app/api/recommendations/route.ts`

这些位置应直接使用 Prisma 返回的数组字段。

推荐算法 `src/lib/recommendation.ts` 的输入接口保持不变，因为它本来就接受数组。

经验分享 API 和投递 API 保持现有安全策略：

- API 不接受客户端传入的 `userId`。
- POST 接口继续限流。
- 写入继续使用 Prisma transaction。
- 投递状态更新继续按当前用户过滤记录。
- 错误响应继续走 `safeError`。

## 9. 本地开发流程

README 需要补充本地启动流程：

```bash
docker compose up -d
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

常用数据库命令：

```bash
npm run db:studio
npm run db:reset
npm run db:deploy
```

## 10. 验证策略

升级完成后必须通过：

```bash
docker compose up -d
npm run db:migrate
npm run db:seed
npm run test
npm run build
npm run test:e2e
npm audit --omit=dev
git status --short --branch
```

验收标准：

- PostgreSQL 容器健康。
- Prisma migration 成功创建表结构。
- seed 成功写入演示数据。
- 单元测试全部通过。
- Next.js production build 成功。
- Playwright smoke tests 通过。
- 生产依赖 audit 为 0 漏洞。
- Git 工作树只包含本次有意变更。

## 11. 风险和处理

### 本机没有 Docker

如果本机没有 Docker 或 Docker Desktop 未启动，迁移验证会失败。处理方式是先安装并启动 Docker Desktop，或临时使用外部 PostgreSQL 连接串。

### Prisma migration 与旧 SQLite 数据不兼容

当前项目仍处于演示数据阶段，不做 SQLite 数据迁移。PostgreSQL 会通过 seed 重建演示数据。

### PostgreSQL 数组影响查询写法

Prisma 对 PostgreSQL 数组提供 `has`、`hasSome`、`hasEvery` 等过滤能力。第一版可以先维持页面层筛选方式，随后再逐步把城市、专业和技能筛选改成数据库层数组查询。

### 开发和生产连接串不同

`.env.example` 只提供本地开发连接串。生产部署时使用平台提供的 `DATABASE_URL`，并运行 `npm run db:deploy`。
