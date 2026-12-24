---
description: "为 DeepSeek Harness 提供知识工作角色技能：22 个可独立开关的角色插件、共 225 个技能，移植自 anthropics/knowledge-work-plugins。"
---

# dsh-knowledge-work

[English](README.md) | 中文

一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件，提供
225 个知识工作技能，分属 22 个可独立开关的角色行：销售、小微企业、财务、法务、数据、
工程、设计、营销、运营、产品、客服、人力资源、生物研究、生产力、PDF 阅读、企业检索、
插件编写，以及 Apollo、品牌语气、Common Room、Slack、Zoom 五个合作伙伴插件。

技能内容来自 Anthropic 开源的
[anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins)
（Apache-2.0）。移植范围与改动见 [ATTRIBUTION.md](ATTRIBUTION.md)。

## 环境要求

- DeepSeek Harness `>= 0.4.0-alpha.1 < 0.5.0-0`（已声明 `engines.dsh`）。
- 启用技能发现与加载的 preset（默认 preset 均满足）。

## 安装

### 插件页（Desktop / Web）

打开「插件」，选择从 GitHub 安装，填入：

```text
github:AlbertZJ/dsh-knowledge-work
```

安装后 bundle 立即启用，其详情页列出 22 个角色行，每行都有独立开关。

### 命令行

```sh
dsh plugin --profile web add github:AlbertZJ/dsh-knowledge-work
dsh --profile web --dump-config   # 层名显示为 "# == dsh-knowledge-work"
```

安装时不需要授予构建执行权限：`lib/` 已随仓库提交，且本包没有 `prepare` 脚本，
pnpm 没有需要加入 `allowBuilds` 的构建步骤。

如需可复现安装，可固定提交：

```sh
dsh plugin --profile web add github:AlbertZJ/dsh-knowledge-work#<commit-sha>
```

### 从 npm 安装（发布后）

```sh
dsh plugin --profile web add dsh-knowledge-work
```

### 从本地目录安装（开发）

```sh
dsh plugin --profile dev add /absolute/path/to/dsh-knowledge-work
```

## 使用

在「插件」中开启 **知识工作技能**，再在详情页按角色开关。每个角色是独立的插件行：
关掉一行会卸载该行的提供者，它的技能从目录中消失，其余行不受影响；开关会写入 profile
补丁层，重启后仍然有效。

若同一技能目录名出现在多个角色中，会加上 `<角色>-<技能>` 前缀，保证关闭相邻行时技能名
不变。例如 `sales-account-research` 与 `sales-call-prep`（这两个名字在 Common Room 中
也存在）。

技能由模型通过 skill 工具按需加载，未选中时只占一行摘要。

## 角色一览

| 行 | 技能数 | 来源 |
| --- | ---: | --- |
| 生物研究 | 6 | 官方 |
| 插件管理 | 2 | 官方 |
| 客户支持 | 5 | 官方 |
| 数据 | 10 | 官方 |
| 设计 | 7 | 官方 |
| 工程 | 10 | 官方 |
| 企业检索 | 5 | 官方 |
| 财务 | 8 | 官方 |
| 人力资源 | 9 | 官方 |
| 法务 | 9 | 官方 |
| 营销 | 8 | 官方 |
| 运营 | 9 | 官方 |
| PDF 阅读 | 1 | 官方 |
| 产品管理 | 8 | 官方 |
| 生产力 | 4 | 官方 |
| 销售 | 36 | 官方 |
| 小微企业 | 44 | 官方 |
| Apollo | 3 | 合作伙伴 |
| 品牌语气 | 3 | 合作伙伴 |
| Common Room | 6 | 合作伙伴 |
| Slack | 2 | 合作伙伴 |
| Zoom | 30 | 合作伙伴 |
| **合计** | **225** | 共 252 个 `SKILL.md`（含嵌套子文档） |

合作伙伴行需要厂商的 MCP 连接器（Apollo、Common Room、Slack、Zoom）。没有连接器时
技能仍可加载并说明流程，但无法读写伙伴数据；品牌语气可基于上传材料工作。

## 实现

```text
dsh-knowledge-work/
├── cordis.patch.yml     # bundle 层：一个分组行 + 22 个角色行
├── lib/                 # 构建产物（index.js + 每个角色一个 <role>.js）
├── assets/<角色>/<技能>/SKILL.md
├── locale/              # bundle 标题/描述 + 每个角色的中英文标题
└── src/                 # 入口的 TypeScript 源码
```

`cordis.patch.yml` 把每个角色注册为独立的 Loader 行，行名为
`dsh-knowledge-work/<角色>`。每个入口向 `skills` 服务注册一个技能提供者，运行时扫描
`assets/` 下的 `<角色>/<技能>/SKILL.md`。包的 `exports` 映射提供角色子路径与对应
locale 文件，插件页无需执行代码即可读取行标题。

未移植：上游的 `.mcp.json` 连接器、斜杠命令、子 agent 与插件设置，详见
[ATTRIBUTION.md](ATTRIBUTION.md)。

## 开发

```sh
pnpm install
pnpm run build    # tsc -> lib/types，tsdown -> lib/*.js，最后删除 lib/types
pnpm run verify   # 校验技能数、locale 配对、patch 行与 exports
```

`lib/` 必须随仓库提交：git 安装只取源码、不执行构建，因此改动 `src/` 后要重新构建并
一并提交 `lib/`。
<img width="1050" height="159" alt="image" src="https://github.com/user-attachments/assets/a95da37f-56bc-42e3-bada-a5d778d4c43f" />

<img width="1126" height="964" alt="image" src="https://github.com/user-attachments/assets/e43b70ea-94ad-4818-97ed-b48f766db52f" />
<img width="1087" height="702" alt="image" src="https://github.com/user-attachments/assets/1c8dea0e-c1ce-4258-8286-b0aa8aa8b623" />


## 许可证

插件代码为 MIT（[LICENSE](LICENSE)）。`assets/` 下的技能资产保留上游许可证：官方技能为
Apache-2.0（[kwp-LICENSE.txt](kwp-LICENSE.txt)），合作伙伴技能沿用各自的许可证。
详见 [ATTRIBUTION.md](ATTRIBUTION.md)。包的 SPDX 许可证表达式为 `(MIT AND Apache-2.0)`。
