# 更新日志（Update Log）

> 说明：本项目当前目录未初始化为 Git 仓库，因此本日志以“日期 + 变更点”形式记录，便于后续补齐版本号/提交号。

## 2026-01-05（本次）

### 背景 / 目标

- 为仓库补充贡献者指南，明确目录结构与常用命令。
- 在本地完成一次可运行性验证（安装依赖、启动开发服务）。
- 记录启动过程中的常见问题（端口占用、`next dev` 锁文件）与处理方式。

### 变更内容（仓库内文件）

- 新增：`AGENTS.md`（Contributor Guide / Repository Guidelines）。
- 新增：`next-env.d.ts`（由 Next.js 在首次启动时自动生成，用于 TS 类型声明）。
- 更新：`tsconfig.json`
  - `compilerOptions.jsx` 调整为 `react-jsx`（Next.js 自动运行时要求）。
  - `include` 增加 `.next/dev/types/**/*.ts`（Next.js 开发期类型生成）。

### 本地运行记录（环境与命令）

- Node：`v24.12.0`
- 由于系统未安装全局 `pnpm`，使用 Corepack 调用：`corepack pnpm`
- 依赖安装：`corepack pnpm install`
- 启动开发：`corepack pnpm dev`
  - 若 3000 被占用，可用：`corepack pnpm run dev --port 3001`

### 关键问题与处理

- 端口占用：`Port 3000 is in use...`
  - 处理：结束占用端口的进程，或改用 3001 端口。
- `next dev` 锁：`Unable to acquire lock at .next/dev/lock`
  - 原因：已有另一个 `next dev` 实例未退出/异常退出。
  - 处理：终止旧进程后，再删除锁文件（存在时）：
    - `Stop-Process -Id <PID> -Force`
    - `Remove-Item .next\\dev\\lock -Force`

### 验证结果

- `next dev` 可正常启动并提供本地访问地址（例如 `http://localhost:3000` / `http://localhost:3001`）。

### 待办 / 后续建议

- 补齐项目说明文档（建议新增 `README.md`：项目简介、启动方式、功能截图）。
- 完善代码质量链路：加入 ESLint/Prettier 配置与 `pnpm lint` 可用性。
- 为核心逻辑（尤其是 `lib/`）逐步引入测试与 `pnpm test`。
