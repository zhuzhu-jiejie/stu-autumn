# 校招数据源采集说明

本模块用于维护全国央国企、子公司、民企、外企的校招情报入口，并把最新抓取结果写入已经设计好的 Prisma 数据库。

## 文件分工

- `src/data/recruitment-sources.ts`: 公司名单注册表。`READY` 表示已有可抓取入口，`TODO` 表示已列入待办但还没有确认官方入口。
- `src/lib/recruitment-source-importer.ts`: 服务器端采集模块。负责同步公司注册表、并发抓取、重试、提取标题/校招信号、写入 `Company`、`SourceRecord`、`ChangeProposal`。
- `scripts/import-recruitment-sources.ts`: 命令行入口，适合交给 cron、Windows 任务计划程序或 CI 定时任务调用。
- `scripts/list-recruitment-sources.ts`: 输出当前总名单、READY 数量、TODO 待补清单。

## 每日采集命令

```bash
npm run sources:list
npm run sources:import -- --limit=80 --concurrency=3 --max-retries=1 --retry-delay-ms=1000 --delay-ms=300
```

参数说明：

- `--limit`: 本次最多抓取多少个 READY 源，不会被 TODO 占用名额。
- `--concurrency`: 同时抓取数量。建议生产环境从 2-4 开始，避免对招聘网站造成压力。
- `--max-retries`: 单个来源失败后的重试次数。
- `--retry-delay-ms`: 重试前等待时间。
- `--delay-ms`: 每个 worker 完成一次抓取后的间隔。

## 数据落库规则

成功抓取时：

- 先把 `READY` 和 `TODO` 全量公司名单 upsert 到 `Company` 表；TODO 公司使用 `NOT_OPEN`、低置信度、空招聘入口占位。
- upsert `Company`，更新官网招聘入口、招聘状态猜测、来源置信度、最后校验时间。
- 写入 `SourceRecord`，保留原始文本摘要和结构化提取结果。
- 如果公司是新增或关键信息变化，生成 `ChangeProposal`，等待后台审核。

抓取失败时：

- upsert `Company`，保留招聘入口和较低置信度。
- 写入 `SourceRecord`，状态为 `REJECTED`，错误原因会进入 `rawSnapshot` 和 `extractedData.error`。

## 上线前建议

- 用任务调度器每天凌晨低峰运行一次，并把 stdout/stderr 接到日志系统。
- 将失败率、连续失败源、待审核变更数做成后台监控卡片。
- 对 403/412/超时频繁的网站单独建立适配器或降级为人工复核。
- 后续可以把 `TODO` 源拆成管理后台编辑能力，让运营人员补充官方入口后自动转为 `READY`。
