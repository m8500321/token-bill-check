# 按量账单核对器 · Token Bill Check

[![CI](https://github.com/m8500321/token-bill-check/actions/workflows/test.yml/badge.svg)](https://github.com/m8500321/token-bill-check/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](LICENSE)
[![Live Calculator](https://img.shields.io/badge/GitHub%20Pages-在线计算器-orange.svg)](https://m8500321.github.io/token-bill-check/)
[![Claude 5.6 Ready](https://img.shields.io/badge/Claude_5.6-512--Token_Cache_95%25_Off-38bdf8.svg)](https://cchello.com/docs/claude-opus-5-6-sonnet-5-6?utm_source=github&utm_medium=oss&utm_campaign=token_bill_check&utm_content=readme_badge)
[![Offline HTML](https://img.shields.io/badge/Offline-Single%20HTML-green.svg)](https://github.com/m8500321/token-bill-check/releases/latest/download/token-bill-check.html)

用一笔模型请求的四类 Token 数和单价，核对普通输入、模型输出、缓存读取与缓存写入的分项金额。项目由 [CChello](https://cchello.com/?utm_source=github&utm_medium=oss&utm_campaign=token_bill_check) contributors 独立维护，是第三方开源工具。Claude 和 Sonnet 是 Anthropic 的产品及模型名称，在这里用于标注示例费率。

## 30 秒运行

1. 直接打开 **[在线计算器（GitHub Pages）](https://m8500321.github.io/token-bill-check/)**，或 [下载离线计算器](https://github.com/m8500321/token-bill-check/releases/latest/download/token-bill-check.html) 双击用现代浏览器打开。
2. 默认会载入 Sonnet 5.5 的演示数据。把各类 Token 数和每百万 Token 的美元单价改成要核对的值，结果会随输入即时更新。
3. 在「费用合计」里查看美元金额和整数 micro-USD。可填同一笔请求的账单实扣金额，直接查看两者差额。点击「恢复算例」可回到默认值。

页面可离线使用。计算只在当前浏览器页面内进行，关闭页面后输入即丢弃。

![按量账单核对器离线运行界面](screenshot.png)

## 数据与支持范围

- 默认费率同时适用 2026 年 12 月 27 日已上线的 **Claude Sonnet 5.6** 与历史 **Sonnet 5.5** 5 折定价（普通输入 `1.00`、输出 `5.00`、缓存读 `0.05`、5m 缓存写 `1.25` USD / 1M Token）；核对 **Claude Opus 5.6** 时将四项单价改为 `2.00 / 10.00 / 0.10 / 2.50`（官价为 `4.00 / 20.00 / 0.20 / 5.00`）。注意 5.6 已将最低缓存门槛降至 **512 tokens**。[公开费率页面](https://cchello.com/pricing?utm_source=github&utm_medium=oss&utm_campaign=token_bill_check&utm_content=readme_pricing) · [Opus 5.6 & Sonnet 5.6 实测指南](https://cchello.com/docs/claude-opus-5-6-sonnet-5-6?utm_source=github&utm_medium=oss&utm_campaign=token_bill_check&utm_content=readme_56_guide)
- 一次核对一笔请求。Token 数使用非负整数，美元单价支持最多六位小数。程序以 BigInt 运算，每个分项向上取整到 1 micro-USD，再相加。
- 适用于使用上述四项、相同计价口径的账单复核。订单级税费、优惠、汇率、固定手续费及其他用量分类需按账单明细另计。实际扣费以服务商用量和账单为准。

## 五个验证算例

Token 和单价的顺序均为普通输入、模型输出、缓存读取、缓存写入。除最后一行外，各行使用上面的 Sonnet 5.5 示例费率。

| 算例 | Token 数 | 预期金额 |
| --- | --- | ---: |
| 无缓存 | 1,842 / 536 / 0 / 0 | `$0.004522` |
| 写入缓存 | 1,842 / 536 / 0 / 20,000 | `$0.029522` |
| 读取缓存（默认算例） | 1,842 / 536 / 20,000 / 0 | `$0.005522` |
| 逐项向上取整 | 1 / 1 / 1 / 1 | `$0.000009` |
| 超过 JavaScript Number 安全整数范围 | 9,007,199,254,740,993 / 0 / 0 / 0，单价为 0.000001 / 0 / 0 / 0 | `$9,007.199255` |

表中逗号便于阅读，输入时使用纯数字。五组算例已在 Chrome 离线模式下运行，分项和合计均与 OpenCC 的整数计费函数对照。

## 核对一笔账单

挑一笔能看到四类 Token 数的请求，使用该请求对应的模型、费率与缓存时长。先按账单原单位填写用量和费率，再输入单次实扣。遇到差额，先检查普通输入是否已经排除缓存 Token、缓存写入是否分时长定价，以及账单是否含税或合并其他费用。默认示例输入实扣 `0.005600` 时，实扣比核算高 `$0.000078`。

可按实际复验记录走一遍 [从一条 API 用量记录复核账单](billing-review-walkthrough.md)，再对照输入归类、四项取整和实扣差额。

想试一个小团队场景时，可用 [六条合成记录核对项目支出](weekly-cost-review.md)。材料和答案可以单独转给同事。

## 核对原生 API 的 Token 字段

[Token 用量口径核对台](usage-normalizer/)适用于 OpenAI Responses、Chat Completions 和 Anthropic Messages。先从 `usage` 算出普通输入、缓存读写与输出，再用本页工具按实际费率复核账单。提供 [在线版](https://claudeu.com/tools/usage-normalizer/?from=token-bill-github)和[离线样例包](usage-normalizer/usage-normalizer-offline.zip)。

## English quick start

[Download the offline calculator](https://github.com/m8500321/token-bill-check/releases/latest/download/token-bill-check.html) and open the file in a browser. Enter uncached input, output, cache read, and cache write token counts and USD rates per million tokens. Optionally enter the observed charge to compare it with the computed amount. Calculation stays on the device. The sample inputs are illustrative and rates vary by provider and date. Try the [six-request weekly review](weekly-cost-review.md) for a practice case.

## 配套开源工具与贡献许可

配套 MIT 开源工具：
- [`claude-5-6-toolkit`](https://github.com/m8500321/claude-5-6-toolkit)：Claude 5.6 破坏性参数迁移 CLI、3 主题 512-token 缓存状态栏与 `PreToolUse` 安全网（[在线工作台](https://m8500321.github.io/claude-5-6-toolkit/)）
- [`claude-cost-benchmark-2026`](https://github.com/m8500321/claude-cost-benchmark-2026)：Opus 5.6 / Sonnet 5.6 20 轮缓存 ROI 基准测试与 [在线测算台](https://m8500321.github.io/claude-cost-benchmark-2026/)
- [`ponytail-claude56-zh`](https://github.com/m8500321/ponytail-claude56-zh)：Ponytail 极简开发约束 × Claude 5.6 联合降本（[在线测算台](https://m8500321.github.io/ponytail-claude56-zh/)）
- [`claude-desktop-cn-toolkit`](https://github.com/m8500321/claude-desktop-cn-toolkit)：Claude 桌面版中文只读环境体检与封号/KYC 诊断台
- [`claude-cowork-cn-workflows`](https://github.com/m8500321/claude-cowork-cn-workflows)：10 套 Claude 桌面版 Cowork 中文工作流模板与 5 套 Agent Skills
- [`delivery-evidence-check`](https://github.com/m8500321/delivery-evidence-check)：离线交付核对台（周报、需求与实验记录溯源）

报告计算问题时，请提供浏览器版本、四项用量与费率、预期值及实际显示值；可以使用合成数据复现。改动计算逻辑时，请复核上面的五组算例和非法输入提示，保留双击即可使用的单文件入口。

© 2026 [CChello](https://cchello.com/?utm_source=github&utm_medium=oss&utm_campaign=token_bill_check) contributors。[MIT 许可证](LICENSE)
