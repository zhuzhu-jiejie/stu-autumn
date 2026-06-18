# Student Autumn

> 面向大学生、应届生、实习生和 0-3 年职场新人的招聘情报与投递管理平台。

![Student Autumn 项目展示图](public/readme-hero.svg)

Student Autumn 希望解决一个很具体的问题：求职信息分散在企业官网、公众号、第三方平台、内推链接和同学经验里，用户很难持续追踪哪些岗位适合自己、哪些岗位即将截止、哪些投递需要下一步动作。

这个项目把招聘信息、职位发现、用户画像、投递进度、经验分享和后台审核整合到一个工作台里，让用户可以从“看到信息”一路走到“管理行动”。

## 项目定位

Student Autumn 不是一个简单的职位列表页面，而是一个围绕求职决策链路设计的招聘情报平台。

它主要服务三类用户：

- 在校学生：关注校招、秋招、春招、实习机会
- 应届毕业生：关注企业开放状态、岗位匹配度和截止时间
- 0-3 年职场新人：关注社招、内推、转岗和早期职业机会

平台的核心思路是：

```text
企业招聘入口 -> 职位数据沉淀 -> 用户画像匹配 -> 投递状态追踪 -> 经验反哺平台
```

## 核心亮点

### 1. 多招聘场景覆盖

项目不只覆盖传统校招，还拆分了更细的招聘场景：

- 校招专区
- 实习专区
- 社招专区
- 秋招 / 春招 / 补录 / 内推
- 0-3 年职场新人机会

这样可以避免所有岗位混在一起，用户能按自己的身份和求职阶段快速筛选。

### 2. 真实登录状态与用户画像

登录逻辑已经从演示数据切换到真实数据库用户表。

当前支持：

- 邮箱或手机号验证码登录
- 首次登录自动创建用户
- 登录后写入 session cookie
- 右上角显示默认头像
- 头像菜单进入个人资料、资料编辑、我的投递和退出登录
- 用户画像保存到 `User` 表

用户画像字段包括：

- 学校
- 学历
- 年级
- 专业
- 毕业年份
- 当前身份
- 工作年限
- 意向行业
- 意向城市
- 技能标签
- 目标招聘类型
- 偏好工作方式
- 期望薪资
- 可到岗日期

### 3. 企业库与职位库

企业库关注“这家公司是否值得追踪”，职位库关注“这个岗位是否适合投递”。

企业侧信息包括：

- 企业名称
- 行业
- 企业类型
- 官网入口
- 校招入口
- 实习入口
- 社招入口
- 招聘渠道
- 当前招聘状态
- 来源可信度
- 最近核验时间

职位侧信息包括：

- 岗位名称
- 岗位族群
- 城市
- 学历要求
- 专业要求
- 技能关键词
- 招聘类型
- 目标人群
- 经验要求
- 工作方式
- 薪资范围
- 招聘人数
- 截止时间
- 投递链接

### 4. 投递管理工作台

用户可以围绕真实账号管理自己的投递记录。

支持的投递状态包括：

- 感兴趣
- 已收藏
- 准备中
- 已投递
- 笔试
- 面试
- Offer
- 拒绝
- 放弃
- 已结束

每条投递记录还可以保存岗位来源快照，避免后续官网信息变化后无法回溯。

### 5. 经验分享模块

经验分享用于沉淀来自用户的笔试、面试、实习、社招和 Offer 复盘内容。

经验内容可以关联：

- 公司
- 岗位
- 招聘类型
- 候选人身份
- 阶段
- 结果
- 年份
- 批次

这让经验内容可以被后续岗位页、公司页和专区页复用。

### 6. 后台与数据审核

平台预留了后台管理能力，用于处理招聘来源和变更提案。

后台关注：

- 来源记录
- 抓取数据
- 变更提案
- 审核状态
- 过期或低可信度信息

这部分为后续接入爬虫、RSS、企业官网同步或人工运营提供基础。

## 功能模块

| 模块 | 说明 | 当前状态 |
| --- | --- | --- |
| 首页 | 展示招聘情报入口、热门行业、推荐职位和投递概览 | 已实现 |
| 企业库 | 企业列表、行业筛选、招聘入口、来源可信度 | 已实现 |
| 职位库 | 职位列表、岗位筛选、匹配度和截止时间 | 已实现 |
| 校招专区 | 面向应届生和校园招聘机会 | 已实现 |
| 实习专区 | 面向实习岗位、转正机会和到岗时间 | 已实现 |
| 社招专区 | 面向 0-3 年职场新人机会 | 已实现 |
| 登录注册 | 邮箱/手机号验证码登录，首次自动注册 | 已实现 |
| 用户画像 | 学校、专业、技能、求职偏好等画像字段 | 已实现 |
| 个人中心 | 默认头像、资料展示、资料编辑入口 | 已实现 |
| 我的投递 | 投递状态管理、岗位快照 | 已实现 |
| 经验分享 | 经验列表和发布入口 | 已实现 |
| 后台管理 | 来源记录和变更提案审核 | 已实现基础版 |

## 页面结构

```text
/
├── /companies
├── /companies/[id]
├── /jobs
├── /jobs/[id]
├── /campus
├── /internships
├── /social
├── /experiences
├── /experiences/new
├── /applications
├── /profile
├── /onboarding/profile
├── /register
├── /register/success
└── /admin
```

## 系统流程

```mermaid
flowchart LR
  A["用户登录"] --> B["创建或读取 User"]
  B --> C["完善用户画像"]
  C --> D["浏览企业库 / 职位库 / 招聘专区"]
  D --> E["保存或更新投递记录"]
  E --> F["我的投递工作台"]
  D --> G["查看或发布经验"]
  H["来源记录"] --> I["变更提案"]
  I --> J["后台审核"]
  J --> D
```

## 数据模型概览

```mermaid
erDiagram
  User ||--o{ ApplicationRecord : owns
  User ||--o{ Experience : writes
  Company ||--o{ Job : provides
  Company ||--o{ Experience : receives
  Company ||--o{ ApplicationRecord : tracks
  Job ||--o{ ApplicationRecord : applied
  Job ||--o{ Experience : discussed
  SourceRecord ||--o{ ChangeProposal : proposes

  User {
    string id
    string email
    string phone
    string nickname
    string school
    string major
  }

  Company {
    string id
    string name
    string industry
    string careerUrl
    string status
  }

  Job {
    string id
    string title
    string jobFamily
    string recruitmentType
    string status
  }

  ApplicationRecord {
    string id
    string status
    json sourceSnapshot
  }

  Experience {
    string id
    string stage
    string resultStatus
    string content
  }
```

## 技术栈

| 分类 | 技术 |
| --- | --- |
| 前端框架 | Next.js App Router |
| UI | React, CSS Modules-like global CSS, lucide-react |
| 语言 | TypeScript |
| 数据库 | PostgreSQL |
| ORM | Prisma |
| 测试 | Vitest, Playwright |
| 代码质量 | ESLint, TypeScript |
| 本地环境 | Docker Compose |

## 本地运行

### 1. 安装依赖

```powershell
npm install
```

### 2. 启动 PostgreSQL

```powershell
docker compose up -d
```

### 3. 配置环境变量

在项目根目录创建 `.env`：

```env
DATABASE_URL="postgresql://student_autumn:student_autumn_dev_password@localhost:5432/student_autumn?schema=public"
DIRECT_URL="postgresql://student_autumn:student_autumn_dev_password@localhost:5432/student_autumn?schema=public"
SESSION_SECRET="replace-with-a-long-random-secret"
```

注意：`.env` 不应该提交到 GitHub。

### 4. 执行数据库迁移

```powershell
npx prisma migrate deploy
```

开发阶段也可以使用：

```powershell
npx prisma migrate dev
```

### 5. 生成 Prisma Client

```powershell
npx prisma generate
```

### 6. 写入基础数据

```powershell
npm run db:seed
```

当前 seed 只创建基础企业、岗位、来源记录和变更提案，不再创建 demo 用户、demo 投递或 demo 经验。用户数据会在真实登录后写入数据库。

### 7. 启动开发服务

```powershell
npm run dev
```

访问：

```text
http://localhost:3000
```

## 常用命令

```powershell
# 类型检查
npx tsc --noEmit

# 代码检查
npm run lint

# 单元测试
npm run test

# E2E 测试
npm run test:e2e

# 生产构建
npm run build

# 生产启动
npm run start
```

## API 路由

| 路由 | 用途 |
| --- | --- |
| `POST /api/auth/continue` | 验证码登录/自动注册 |
| `POST /api/auth/logout` | 退出登录 |
| `POST /api/onboarding/profile` | 保存用户画像 |
| `POST /api/applications` | 创建或更新投递记录 |
| `POST /api/experiences` | 发布经验 |
| `GET /api/recommendations` | 获取推荐结果 |
| `GET /api/health` | 健康检查 |
| `GET /api/ready` | 数据库就绪检查 |

## 登录与权限说明

当前登录方案是本地演示可用的 passwordless flow：

1. 用户输入邮箱或手机号
2. 输入演示验证码
3. 如果用户不存在，系统创建用户
4. 写入签名 session cookie
5. 首次登录进入用户画像页
6. 画像保存后进入平台

本地演示验证码：

```text
246810
```

上线前建议替换为真实短信或邮件验证码服务，并保留：

- 限流
- 验证码过期时间
- 风控策略
- 登录审计
- 更强的 SESSION_SECRET

## 分支说明

当前仓库有几个关键分支：

| 分支 | 说明 |
| --- | --- |
| `main` | 项目主线，建议保持为最新稳定版本 |
| `mechrevo` | 当前最新功能开发版本，包含登录态修复、用户菜单、招聘专区和数据模型扩展 |
| `rog` | 较早期版本分支，可作为历史版本保留 |

建议后续开发流程：

```text
mechrevo -> Pull Request -> main
rog      -> Pull Request -> main
```

不要让不同电脑直接覆盖 `main`。每台电脑可以维护自己的开发分支，最终通过 PR 合并到 `main`。

## 当前进度

已经完成：

- 招聘平台基础信息架构
- 企业库、职位库、校招、实习、社招专区
- 用户登录与 session 持久化
- 右上角头像菜单和个人中心
- 用户画像入库
- 投递状态管理
- 经验分享基础流程
- 后台来源和变更提案基础能力
- Prisma 数据模型和迁移
- 单元测试和 e2e 测试基础覆盖

后续可以继续完善：

- 接入真实短信/邮件验证码
- 用户头像上传和裁剪
- 简历附件管理
- 更细的推荐算法
- 企业官网数据自动采集
- 管理后台审核工作流
- 线上对象存储
- 生产环境监控和日志

## 部署建议

上线时建议准备：

- Vercel / Node.js 服务器
- 云 PostgreSQL
- `DATABASE_URL`
- `DIRECT_URL`
- `SESSION_SECRET`
- 真实验证码服务
- 对象存储服务

部署流程：

```powershell
npm install
npx prisma migrate deploy
npx prisma generate
npm run build
npm run start
```

## 项目价值

Student Autumn 的核心价值不是简单展示岗位，而是把求职过程中的信息、判断和行动串起来：

```text
发现机会 -> 判断匹配 -> 记录投递 -> 跟进进度 -> 复盘经验
```

对于个人用户，它是一个求职工作台。

对于运营者，它是一个招聘情报数据后台。

对于后续产品化，它可以继续扩展到推荐系统、自动采集、简历管理、消息提醒和企业数据服务。
