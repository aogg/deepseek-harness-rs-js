# P0-A ② 壳层 8 包 rc.2 来源落地表

- 官方基准：deepseek-harness **0.4.0-rc.2**（npm `@deepseek-ai/*` + 官方 monorepo 源码 `packages/client/`）

- 规则：npm 有 rc.2 产物 → 消费 npm 产物；npm 无产物 → 用官方 monorepo 源码 + 构建支撑（scripts/、vendor/、tsconfig、pnpm workspace/catalog）在 C 盘构 lib；未结清不得废止 vendor 快照。


| 壳层包 | vendor 快照版本 | npm rc.2 产物 | 官方 monorepo 源码 | rc.2 来源决策 |
|---|---|---|---|---|
| `@deepseek-ai/dsh-client-modules` | 0.1.0-rc.6 | 有（0.4.0-rc.2） | `packages/client/modules` | npm 0.4.0-rc.2 产物（lib/client.js） |
| `@deepseek-ai/dsh-client-schema-form` | 0.1.0-rc.6 | 无 | 无 | rc.2 无同名包（npm 与官方源码均无）；表单能力由 ui-settings* + ui-primitives 承担 |
| `@deepseek-ai/dsh-client-ui-attachment` | 0.1.0-rc.6 | 有（0.4.0-rc.2） | `packages/client/ui-attachment` | npm 0.4.0-rc.2 产物（lib/client.js） |
| `@deepseek-ai/dsh-client-ui-primitives` | 0.1.0-rc.6 | 有（0.4.0-rc.2） | `packages/client/ui-primitives` | npm 0.4.0-rc.2 产物（lib/client.js） |
| `@deepseek-ai/dsh-client-ui-slots` | 0.1.0-rc.6 | 有（0.4.0-rc.2） | `packages/client/ui-slots` | npm 0.4.0-rc.2 产物（lib/client.js） |
| `@deepseek-ai/dsh-client-ui-theme` | 0.1.0-rc.6 | 有（0.4.0-rc.2） | `packages/client/ui-theme` | npm 0.4.0-rc.2 产物（lib/client.js） |
| `@deepseek-ai/dsh-client-web` | 0.1.0-rc.6 | 无 | `packages/client/web` | 官方 monorepo 源码（packages/client/web，npm 无产物，需 scripts/vendor/tsconfig/pnpm catalog 构建支撑） |
| `@deepseek-ai/dsh-client-web-react` | 0.1.0-rc.6 | 无 | 无 | rc.2 已由 @deepseek-ai/dsh-client-ui-react（npm 产物，含 lib/client.js）取代 |
| `@deepseek-ai/dsh-client-store`（关联依赖包 store） | （无 package.json） | 无 | `packages/client/store` | 官方 monorepo 源码（packages/client/store，npm 无产物，需 scripts/vendor/tsconfig/pnpm catalog 构建支撑） |
