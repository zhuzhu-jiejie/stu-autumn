# Student Autumn

面向大学生秋招的企业情报、岗位推荐、经验分享与投递管理平台。

## 技术栈

- Next.js 16 App Router
- React 19
- TypeScript
- Prisma
- PostgreSQL 16
- Docker Compose
- Vitest
- Playwright

## 本地启动

1. 启动 PostgreSQL：

```bash
docker compose up -d
```

2. 创建本地环境变量：

```bash
cp .env.example .env
```

Windows PowerShell 可使用：

```powershell
Copy-Item .env.example .env
```

3. 安装依赖：

```bash
npm install
```

4. 创建数据库表结构：

```bash
npm run db:migrate
```

5. 写入演示数据：

```bash
npm run db:seed
```

6. 启动开发服务：

```bash
npm run dev
```

打开：

```text
http://localhost:3000
```

## 数据库命令

```bash
npm run db:migrate
npm run db:deploy
npm run db:reset
npm run db:seed
npm run db:studio
```

## 验证命令

```bash
npm run test
npm run build
npm run test:e2e
npm audit --omit=dev
```

## 当前说明

- 本地数据库通过 Docker Compose 运行 PostgreSQL。
- `.env` 不提交，默认连接串见 `.env.example`。
- Prisma migration 是数据库结构变更的主路径。
- 当前仍使用演示用户，正式注册登录和权限系统属于后续阶段。
