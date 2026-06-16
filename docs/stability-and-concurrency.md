# Student Autumn 并发与稳定性说明

本文记录当前项目已经完成的稳定性基础，以及后续上线时应替换或增强的部分。

## 当前已完成

### PostgreSQL 优先

项目当前 Prisma datasource 使用 PostgreSQL。`.env.example` 提供两个连接变量：

- `DATABASE_URL`：应用运行时连接串，包含 `connection_limit=10` 和 `pool_timeout=20`，避免单实例无限制打开数据库连接。
- `DIRECT_URL`：迁移和管理任务直连数据库使用，便于以后接入连接池代理时区分应用连接和迁移连接。

本地开发使用 `docker-compose.yml` 启动 PostgreSQL 16，并设置基础健康检查。

### 健康检查

新增两个接口：

- `GET /api/health`：只检查应用进程是否可响应。
- `GET /api/ready`：检查数据库是否可查询，失败时返回 `503`。

部署平台可以用：

- liveness check: `/api/health`
- readiness check: `/api/ready`

### 可替换限流

`src/lib/rate-limit.ts` 已拆成：

- `RateLimitStore` 接口
- `MemoryRateLimitStore` 本地实现
- `createRateLimiter(...)` 业务入口

当前本地开发仍使用内存限流。生产多实例部署时，应新增 Redis/Upstash 实现并注入同一个接口，业务 API 不需要重写。

### 请求身份 key

`src/lib/request-identity.ts` 统一生成限流 key：

1. 优先使用 `x-user-id`
2. 其次使用 `x-forwarded-for`
3. 再其次使用 `x-real-ip`
4. 本地 fallback 为 `local:<scope>`

后续接入真实 session 时，可以把 `x-user-id` 替换为服务端会话解析结果。

### 当前用户解析

`src/lib/current-user.ts` 提供统一入口：

- 有 `x-user-id` 时按用户 id 查询。
- 没有时回退 demo 用户，保留本地演示能力。

后续接入真实登录态时，优先替换这个文件，而不是在每个 API 中重复改查询逻辑。

### 写入冲突处理

`src/lib/write-safety.ts` 将 Prisma 唯一约束冲突 `P2002` 映射为 `409`。这对并发重复提交很重要，例如：

- 同一用户并发收藏同一个岗位。
- 同一邮箱或手机号重复注册。
- 未来同一来源重复创建待发布变更。

## 仍需上线前完善

### Redis 限流

内存限流只能保护单个 Node.js 进程。生产环境如果有多个实例，必须替换为共享存储：

- Upstash Redis
- 云 Redis
- 自建 Redis

推荐新增 `RedisRateLimitStore`，实现 `RateLimitStore` 的 `get/set/delete/clear`。

### 数据库连接池

如果部署在 serverless 或多实例环境，建议使用：

- PgBouncer
- Neon/Supabase/Vercel Postgres 自带 pooling
- Prisma Accelerate

应用连接使用 `DATABASE_URL`，迁移使用 `DIRECT_URL`。

### 真实会话与权限

当前 `x-user-id` 只是过渡边界。正式上线必须改为服务端可信会话，不能接受浏览器任意传入的 `x-user-id`。

建议路径：

1. 登录后写入 HttpOnly session cookie。
2. API 通过 session 解析用户 id。
3. 管理后台检查 `isAdmin`。
4. 删除 demo fallback，或者仅在 `NODE_ENV=development` 启用。

### 并发写入扩展

后续新增写接口时必须遵守：

- 先做输入校验。
- 使用数据库唯一约束防重复。
- 关键写入放进 `prisma.$transaction`。
- 捕获 `P2002` 并返回 `409`。
- 用户拥有的数据必须按当前用户过滤。
- 对高频写接口加限流。

## 验证命令

```bash
npm run test
npm run build
npm run test:e2e
npm audit --omit=dev
```

当前新增的稳定性测试覆盖：

- 可替换限流 store
- request identity key
- 当前用户解析 fallback
- Prisma 唯一冲突映射
- app health
- database readiness
