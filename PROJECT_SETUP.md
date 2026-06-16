# Student Autumn 项目启动说明

这份文档用于帮助新成员在本地启动 Student Autumn。项目当前是一个 Next.js + Prisma + PostgreSQL 应用，数据库推荐用 Docker Compose 启动。

## 1. 需要准备的软件

请先确认本机已经安装：

- Node.js 20 或更高版本
- npm
- Docker Desktop
- Git

可用下面命令检查：

```bash
node -v
npm -v
docker -v
docker compose version
git --version
```

## 2. 克隆项目并进入目录

```bash
git clone <项目仓库地址>
cd student-autumn
```

如果已经拿到项目文件夹，直接进入项目根目录即可：

```bash
cd D:\qq\student-autumn
```

## 3. 安装依赖

```bash
npm install
```

## 4. 准备环境变量

项目根目录有 `.env.example`，复制一份为 `.env`：

```bash
cp .env.example .env
```

Windows PowerShell 使用：

```powershell
Copy-Item .env.example .env
```

当前示例配置为：

```env
DATABASE_URL="postgresql://student_autumn:student_autumn_dev_password@localhost:5432/student_autumn?schema=public"
```

这条连接串和 `docker-compose.yml` 中的 PostgreSQL 配置是一致的，通常本地开发不需要修改。

## 5. 启动数据库

项目使用 Docker Compose 启动 PostgreSQL 16：

```bash
docker compose up -d
```

确认数据库容器状态：

```bash
docker compose ps
```

正常情况下会看到 `student-autumn-postgres` 处于 running 或 healthy 状态。

如果需要查看数据库日志：

```bash
docker compose logs -f postgres
```

## 6. 初始化数据库结构

数据库启动后，执行 Prisma migration：

```bash
npm run db:migrate
```

这一步会根据 `prisma/migrations` 创建数据库表结构。

## 7. 写入演示数据

```bash
npm run db:seed
```

这一步会运行 `prisma/seed.ts`，写入本地演示数据，方便打开页面后看到企业、岗位、经验等内容。

## 8. 启动开发服务

```bash
npm run dev
```

默认访问：

```text
http://localhost:3000
```

登录/注册展示页：

```text
http://localhost:3000/auth
```

当前验证码登录是本地演示逻辑，演示验证码为：

```text
246810
```

## 9. 常用开发命令

```bash
npm run dev          # 启动 Next.js 开发服务
npm run build        # 生产构建检查
npm run test         # 运行 Vitest 单元测试
npm run test:e2e     # 运行 Playwright E2E 测试
npm run db:migrate   # 本地开发迁移数据库
npm run db:deploy    # 部署环境执行迁移
npm run db:seed      # 写入演示数据
npm run db:studio    # 打开 Prisma Studio
```

## 10. 停止服务

停止 Next.js 开发服务：

```text
在终端按 Ctrl + C
```

停止数据库容器：

```bash
docker compose down
```

如果想连同本地数据库数据一起删除：

```bash
docker compose down -v
```

注意：`-v` 会删除 PostgreSQL volume，演示数据和本地数据都会丢失。

## 11. 常见问题

### 端口 5432 被占用

说明本机已经有 PostgreSQL 或其他服务占用了 5432。可以关闭占用进程，或者修改 `docker-compose.yml` 的端口映射，例如：

```yaml
ports:
  - "5433:5432"
```

同时需要把 `.env` 里的端口改为 5433：

```env
DATABASE_URL="postgresql://student_autumn:student_autumn_dev_password@localhost:5433/student_autumn?schema=public"
```

### 数据库连接失败

依次检查：

```bash
docker compose ps
docker compose logs postgres
```

确认 `.env` 存在，并且 `DATABASE_URL` 与 Docker Compose 配置一致。

### 页面没有数据

通常是没有执行 seed：

```bash
npm run db:seed
```

### Prisma Client 类型不一致

执行：

```bash
npx prisma generate
```

如果刚拉取了新的 migration，也建议重新执行：

```bash
npm run db:migrate
npx prisma generate
```

### Playwright E2E 第一次运行失败

如果本机没有浏览器依赖，先执行：

```bash
npx playwright install
```

然后再运行：

```bash
npm run test:e2e
```

## 12. 推荐的新成员启动顺序

完整顺序如下：

```bash
npm install
cp .env.example .env
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

Windows PowerShell 版本：

```powershell
npm install
Copy-Item .env.example .env
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

打开：

```text
http://localhost:3000
```
