# Student Autumn AI 模块设计文档

日期：2026-06-16

目标目录：`D:\qq\student-autumn`

## 1. 设计结论

第一版 AI 模块定位为“岗位求职决策引擎”，不做通用聊天助手。它围绕岗位详情页展开，帮助用户基于自己的画像、PDF 简历和岗位 JD 判断是否适合投递、简历怎么改、接下来怎么准备。

第一版模型供应商使用 DeepSeek。API key 只允许通过环境变量读取，变量名为 `DEEPSEEK_API_KEY`。任何真实 key 都不能写入 Git、文档、日志、测试快照或错误输出。

第一版支持上传文字型 PDF 简历。扫描件 PDF 和图片型 PDF 暂不做 OCR，系统给出明确提示：请上传可复制文本的 PDF，OCR 放到第二阶段。

当前已有的 mock AI 建议保留，升级为保底机制：当 DeepSeek 调用超时、限流、失败或返回结构不合法时，系统返回规则推荐和 mock 建议，保证岗位详情页不会卡死。

## 2. 目标

1. 在岗位详情页提供真实 AI 岗位契合度分析。
2. 支持用户上传 PDF 简历，提高输入体验。
3. 输出结构化结果，方便前端稳定展示和后续存档。
4. 支持缓存、超时降级和 mock 保底。
5. 控制成本、并发和滥用风险。
6. 不让 AI 编造企业招聘事实、截止时间、薪资或岗位状态。

## 3. 非目标

第一版不做通用 AI 聊天窗口。

第一版不做自动投递。

第一版不做扫描件 OCR。

第一版不做多轮长对话记忆。

第一版不允许 AI 直接修改数据库中的企业、岗位、状态或来源信息。

## 4. 用户体验

### 4.1 岗位详情页入口

岗位详情页保留现有规则匹配度模块，并新增“上传简历进行 AI 分析”区域。

用户操作流程：

1. 用户进入岗位详情页。
2. 页面立即显示规则匹配度、符合项和缺口项。
3. 用户上传 PDF 简历。
4. 系统解析 PDF 文本。
5. 用户点击“生成 AI 分析”。
6. 页面显示生成中状态。
7. 如果 DeepSeek 在目标时间内返回，展示完整 AI 分析。
8. 如果超时或失败，展示规则版保底建议，并提示“详细分析稍后可重试”。

### 4.2 保底体验

保底体验不能让用户感觉功能坏了。

推荐文案：

> AI 深度分析暂时较慢，先为你生成一版基础建议。你可以继续浏览岗位，稍后再重试深度分析。

保底内容来自：

- 规则匹配分数
- 当前用户画像
- 岗位结构化字段
- 已有 mock 建议模板

### 4.3 PDF 上传限制

第一版限制：

- 文件类型：`application/pdf`
- 文件大小：建议 5 MB 以内
- 页数：建议 10 页以内
- 内容：必须可解析出文本

异常提示：

- 非 PDF：请上传 PDF 格式简历。
- 超大小：文件过大，请上传 5 MB 以内的 PDF。
- 无文本：暂不支持扫描版 PDF，请上传可复制文本的 PDF。
- 解析失败：简历解析失败，请稍后重试或粘贴简历文本。

## 5. DeepSeek 接入

DeepSeek 使用 OpenAI 兼容接口形态。后端使用服务端 API 调用 DeepSeek，不允许浏览器直接调用。

配置：

- `DEEPSEEK_API_KEY`
- `DEEPSEEK_BASE_URL=https://api.deepseek.com`
- `DEEPSEEK_MODEL=deepseek-v4-flash`
- `DEEPSEEK_TIMEOUT_MS=12000`

模型策略：

- 默认使用 `deepseek-v4-flash`。
- 后续可增加 `deepseek-v4-pro` 作为深度分析选项。
- 第一版不暴露模型选择给普通用户。

官方参考：

- DeepSeek API 文档：https://api-docs.deepseek.com/
- Chat Completion：https://api-docs.deepseek.com/api/create-chat-completion
- JSON Output：https://api-docs.deepseek.com/guides/json_mode
- Rate Limit：https://api-docs.deepseek.com/quick_start/rate_limit

## 6. AI 输出结构

AI 结果必须是结构化 JSON。前端不直接渲染模型自由文本。

建议结构：

```ts
type AiJobFitAnalysis = {
  matchScore: number;
  recommendation: "STRONGLY_APPLY" | "APPLY" | "CONSIDER" | "LOW_PRIORITY";
  summary: string;
  strengths: string[];
  gaps: string[];
  resumeAdvice: string[];
  preparationPlan: Array<{
    dayRange: string;
    tasks: string[];
  }>;
  interviewFocus: string[];
  riskNotes: string[];
  disclaimer: string;
};
```

硬性要求：

- `matchScore` 范围为 0 到 100。
- `strengths` 和 `gaps` 每项不超过 80 字。
- `resumeAdvice` 必须针对简历内容和岗位 JD。
- `riskNotes` 只能提示风险，不能编造事实。
- `disclaimer` 必须说明 AI 结果仅供参考。

## 7. 上下文组装

发送给模型的上下文分为四部分。

### 7.1 用户画像

来源：当前登录用户资料。

字段：

- 学校
- 学历
- 年级
- 专业
- 毕业年份
- 意向行业
- 意向城市
- 技能标签

### 7.2 简历文本

来源：PDF 解析结果。

处理规则：

- 提取纯文本。
- 去除重复空白。
- 限制最大字符数。
- 不写入普通日志。
- 计算 `resumeTextHash` 用于缓存。

### 7.3 岗位事实

来源：数据库结构化字段。

字段：

- 企业名称
- 企业类型
- 行业赛道
- 岗位名称
- 岗位族群
- 城市
- 学历要求
- 专业要求
- 技能关键词
- JD
- 截止时间
- 来源链接

### 7.4 规则推荐结果

来源：现有 `scoreJobForUser`。

字段：

- 规则分数
- 规则符合项
- 规则缺口项

AI 可以参考规则结果，但不能覆盖招聘事实。

## 8. 后端模块

建议新增模块：

```text
src/lib/ai/
  deepseek-client.ts
  ai-orchestrator.ts
  ai-prompts.ts
  ai-schema.ts
  resume-pdf.ts
  ai-cache.ts
  ai-errors.ts
```

职责：

- `deepseek-client.ts`：封装 DeepSeek 请求、超时、错误映射。
- `ai-orchestrator.ts`：统一调度缓存、PDF 文本、规则推荐、模型调用和 fallback。
- `ai-prompts.ts`：保存系统提示和用户提示模板。
- `ai-schema.ts`：定义 AI 输出结构和校验。
- `resume-pdf.ts`：解析 PDF 文本。
- `ai-cache.ts`：按用户、岗位、简历 hash 查询和保存结果。
- `ai-errors.ts`：定义超时、限流、结构错误、解析错误。

## 9. API 设计

### 9.1 上传简历

`POST /api/ai/resume`

输入：

- `multipart/form-data`
- 字段：`file`

输出：

```json
{
  "resumeId": "string",
  "textPreview": "string",
  "parsedSections": {
    "education": [],
    "skills": [],
    "projects": [],
    "internships": []
  }
}
```

### 9.2 生成岗位分析

`POST /api/ai/job-fit`

输入：

```json
{
  "jobId": "string",
  "resumeId": "string"
}
```

输出：

```json
{
  "source": "CACHE" | "DEEPSEEK" | "FALLBACK",
  "status": "COMPLETED" | "FALLBACK",
  "analysis": {}
}
```

### 9.3 查询历史分析

`GET /api/ai/job-fit?jobId=...`

用于页面刷新时读取已有结果。

## 10. 数据模型

建议新增模型。

### ResumeVersion

- id
- userId
- fileName
- fileSize
- mimeType
- textHash
- extractedText
- parsedSections Json
- createdAt

### AiRequest

- id
- userId
- jobId
- resumeVersionId
- provider
- model
- status
- source
- inputHash
- latencyMs
- errorCode
- tokenUsage Json
- createdAt
- completedAt

### AiAnalysis

- id
- userId
- jobId
- resumeVersionId
- requestId
- source
- model
- matchScore
- recommendation
- result Json
- createdAt

索引：

- `ResumeVersion.userId`
- `ResumeVersion.textHash`
- `AiAnalysis.userId, jobId, resumeVersionId`
- `AiRequest.userId, createdAt`
- `AiRequest.status`

唯一策略：

- 同一个用户、同一个岗位、同一个简历 hash，可以复用最近一次成功分析。

## 11. 缓存与降级

推荐顺序：

1. 查询 `AiAnalysis` 缓存。
2. 没有缓存则调用 DeepSeek。
3. DeepSeek 成功则保存结果。
4. DeepSeek 超时、限流、失败或 JSON 不合法，则调用 mock fallback。
5. fallback 结果也保存 `AiRequest`，但 `AiAnalysis.source` 标记为 `FALLBACK`。

超时建议：

- PDF 解析：5 秒。
- DeepSeek 请求：12 秒。
- 前端等待：8 到 12 秒。

后续如果接入队列，可以让 DeepSeek 在后台继续生成，完成后通知用户。

## 12. 并发与限流

第一版策略：

- 单用户每分钟最多 5 次 AI 分析。
- 单用户每天最多 30 次 AI 分析。
- 同一个 `userId + jobId + resumeHash` 同时只能有一个进行中请求。
- 如果已有进行中请求，直接返回当前状态，不重复调用 DeepSeek。
- 如果命中缓存，不计入 DeepSeek 调用次数。

后续生产策略：

- 本地内存限流替换为 Redis。
- AI 请求进入队列。
- 后台 worker 消费任务。
- 用户页面轮询或使用 Server-Sent Events 获取结果。

## 13. 安全要求

1. DeepSeek API key 只保存在环境变量。
2. 用户上传的 PDF 不直接公开访问。
3. 简历原文不进入普通应用日志。
4. 错误响应不能返回 provider 原始报错和 key 信息。
5. 限制 PDF 大小、类型、页数和文本长度。
6. 对岗位 JD、经验分享、简历文本进行 prompt injection 防护提示。
7. AI 不得生成或覆盖招聘事实。
8. 所有 AI 结果必须标注“仅供参考”。
9. 用户只能访问自己的简历和 AI 分析记录。
10. 管理员可查看请求状态和错误类型，但默认不展示简历全文。

## 14. Prompt 设计原则

系统提示核心约束：

- 你是大学生秋招岗位分析助手。
- 只能基于提供的用户画像、简历文本和岗位事实分析。
- 不要编造企业信息、招聘状态、截止时间、薪资。
- 如果信息不足，明确写入 `riskNotes`。
- 必须返回合法 JSON。
- 输出要具体、可执行、面向大学生。

用户提示内容：

- 用户画像
- 简历文本摘要或截断文本
- 岗位事实
- 规则推荐结果
- 输出 JSON Schema 要求

## 15. 前端展示

岗位详情页新增 AI 面板：

- 上传 PDF 区域
- 解析状态
- AI 分析按钮
- 生成中状态
- 匹配度卡片
- 是否建议投递
- 优势列表
- 缺口列表
- 简历修改建议
- 7 天准备计划
- 风险提醒
- fallback 标识

fallback 标识文案：

> 当前展示的是基础建议，DeepSeek 深度分析暂不可用。

## 16. 测试策略

单元测试：

- PDF 类型校验
- PDF 大小限制
- 文字型 PDF 解析
- 空文本 PDF 拒绝
- DeepSeek 客户端超时
- DeepSeek JSON 解析失败
- fallback 触发
- 缓存命中
- 同用户并发去重

集成测试：

- 上传 PDF 后生成 `ResumeVersion`
- 生成岗位分析后保存 `AiRequest`
- DeepSeek 成功保存 `AiAnalysis`
- DeepSeek 失败返回 fallback
- 用户不能访问别人的简历分析

端到端测试：

- 岗位详情页上传 PDF。
- 页面展示解析预览。
- 点击生成分析。
- 页面展示结构化 AI 建议或 fallback。

## 17. 分阶段实现

### 第一阶段：岗位详情 AI 分析

- PDF 上传
- PDF 文本解析
- DeepSeek 客户端
- 结构化输出校验
- job-fit API
- fallback
- AI 结果存档
- 基础前端面板

### 第二阶段：简历优化中心

- 简历历史版本
- 多岗位对比
- 针对岗位生成简历修改建议
- 简历关键词缺口分析

### 第三阶段：异步任务和通知

- 队列
- worker
- 任务状态
- 页面轮询或 SSE
- 失败重试

### 第四阶段：OCR 和高级解析

- 扫描件 OCR
- PDF 表格解析
- 简历结构化抽取
- 多语言简历支持

## 18. 当前 API Key 处理要求

用户曾在聊天中提供过一个 DeepSeek API key。该 key 视为已暴露，不能写入任何项目文件。

实现前应要求用户在 DeepSeek 控制台重新生成 key，并将新 key 写入本地 `.env`：

```text
DEEPSEEK_API_KEY=...
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-v4-flash
```

`.env` 必须保持 Git 忽略。

## 19. 自检

本设计没有要求直接提交真实 API key。

PDF 第一版明确限定为文字型 PDF。

AI 输出明确限定为结构化 JSON。

AI 对招聘事实没有写权限。

DeepSeek 失败时有 mock fallback。

缓存、限流、并发去重和权限边界已纳入第一版设计。
