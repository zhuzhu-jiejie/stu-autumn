# Student Autumn 并发与稳定性说明

本文记录项目当前已经完成的稳定性基础，以及上线前仍需要在部署层确认的内容。

## 当前已经完成

### PostgreSQL 优先

项目 Prisma datasource 使用 PostgreSQL。`.env.example` 提供两类连接变量：

- `DATABASE_URL`：应用运行时连接串，包含 `connection_limit=10` 和 `pool_timeout=20`。
- `DIRECT_URL`：迁移和管理任务直连数据库使用，便于以后接入连接池代理。

本地开发使用 `docker-compose.yml` 启动 PostgreSQL 16，并配置基础健康检查。

### 健康检查

项目提供两个部署检查接口：

- `GET /api/health`：检查应用进程是否可响应。
- `GET /api/ready`：检查数据库是否可查询，失败时返回 `503`。

部署平台可以使用：

- liveness check: `/api/health`
- readiness check: `/api/ready`

### 服务端 session

登录和注册成功后会写入 `student_autumn_session` HttpOnly Cookie。Cookie 内容使用 HMAC 签名，API 通过服务端解析 session 获取当前用户。

生产环境必须配置：

```bash
SESSION_SECRET="replace-with-a-long-random-production-secret"
```

生产环境下：

- 不信任浏览器传入的 `x-user-id`。
- 没有有效 session 的用户写操作返回 `401`。
- demo 用户 fallback 只保留给本地开发。

### Redis 可替换限流

限流代码保持可替换结构：

- `RateLimitStore`：限流存储接口。
- `MemoryRateLimitStore`：本地开发默认实现。
- `RedisRateLimitStore`：面向 Upstash Redis REST API 或兼容 REST 的 Redis 服务。
- `createAppRateLimiter(...)`：业务 API 使用的工厂函数。

生产多实例部署时配置：

```bash
RATE_LIMIT_REDIS_URL="https://your-redis-endpoint"
RATE_LIMIT_REDIS_TOKEN="your-redis-token"
```

如果没有配置 Redis，应用会自动使用内存限流，适合本地开发但不适合多实例生产部署。

### 请求 ID 与错误日志

`src/lib/api-response.ts` 统一处理：

- 读取或生成 `x-request-id`。
- 在错误响应体中返回 `requestId`。
- 在响应头中写入 `x-request-id`。
- 服务端记录 `{ requestId, error }`，便于上线后接入日志平台。

### 写入冲突处理

`src/lib/write-safety.ts` 将 Prisma 唯一约束冲突 `P2002` 映射为 `409`。这对并发重复提交很重要，例如：

- 同一用户并发更新同一条投递记录。
- 同一邮箱或手机号重复注册。
- 未来同一来源重复创建待发布变更。

## 仍需上线前确认

### 数据库连接池

如果部署在 serverless 或多实例环境，建议使用：

- PgBouncer
- Neon/Supabase/Vercel Postgres 自带 pooling
- Prisma Accelerate

应用连接使用 `DATABASE_URL`，迁移使用 `DIRECT_URL`。

### 后台任务与导入稳定性

招聘来源导入后续应改为后台任务模型：

- 增加导入任务表。
- 对来源 URL 或批次设置唯一约束。
- 使用 `pending/running/succeeded/failed` 状态机。
- 支持失败重试，并保证重复执行不产生脏数据。

### 监控平台

当前已经有 requestId 和错误日志入口。上线时建议接入：

- Sentry 或同类错误监控。
- 云平台日志检索。
- 数据库慢查询观测。

## 验证命令

```bash
npm run test
npm run build
npm run test:e2e
npm audit --omit=dev
```

当前稳定性测试覆盖：

- 服务端 session cookie。
- 生产环境拒绝 `x-user-id`。
- Redis 限流存储。
- request identity key。
- Prisma 唯一冲突映射。
- app health 和 database readiness。
