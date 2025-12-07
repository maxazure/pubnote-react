# TODO 任务列表

## 已完成
- [x] 修复 axios 类型导入问题 - 完成时间: 2025-12-07 - 负责人: maxazure
  - 问题: `AxiosRequestConfig` 类型在 ESM 模块中无法直接导入，导致白屏
  - 解决: 使用 `import type { InternalAxiosRequestConfig }` 替代
  - 修改文件: `src/lib/api.ts`

- [x] 修复设置页面系统状态显示问题 - 完成时间: 2025-12-07 - 负责人: maxazure
  - 问题: 前端期望的 API 返回格式与实际不匹配
    - status: 期望 "healthy"，实际返回 "ok"
    - database: 期望 "connected"，实际返回 "healthy"
    - upload_dir: API 不返回此字段
  - 解决: 修改 `src/pages/SettingsPage.tsx` 兼容实际 API 格式
  - 修改文件: `src/pages/SettingsPage.tsx`, `src/types/index.ts`

- [x] 配置 Vite 使用端口 5173 - 完成时间: 2025-12-07 - 负责人: maxazure
  - 添加 `strictPort: true` 确保使用指定端口

## 待办事项
- [ ] 考虑添加代码分割以减少包体积 - 优先级: 低

## 已知问题
- [ ] 生产服务器 admin 密码已更改，需要更新 deploy.md 或重置密码

## 学习笔记
- axios 1.x 中，请求拦截器接收的是 `InternalAxiosRequestConfig` 类型而非 `AxiosRequestConfig`
- TypeScript 类型在 ESM 模块中需要使用 `import type` 语法导入
- 前后端 API 接口定义需要保持一致，或前端做兼容处理
