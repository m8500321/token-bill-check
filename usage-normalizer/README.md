# Token 用量口径核对器

由 CChello contributors 独立维护。支持本地离线使用和公开浏览器版。

用单条最终响应或其中的 `usage` 核对三种原生 API 的 Token 字段。输入仅保留在当前浏览器页面。界面给出输入总数、普通输入、缓存读、缓存写、输出和读缓存命中率，可导出标准化 JSON。

## 运行

- [在线核对台](https://claudeu.com/tools/usage-normalizer/?from=token-bill-github)和[含三份合成样例的离线 ZIP](usage-normalizer-offline.zip)均可直接使用。
- 离线时下载 [独立 HTML](usage-normalizer-offline.html)，用浏览器打开。页面内置三种格式的合成样例，载入后点击「核对用量」。
- [含对账 TSV 的离线 HTML](usage-normalizer-ledger-offline.html)可单文件打开，同时导出 JSON 和 TSV。TSV 留有一列填写账单金额或核对说明。
- 如需复测逻辑，在此目录执行 `node --test usage-core.test.mjs`。 [计算源码](usage-core.mjs)

| 来源 | 处理方式 |
| --- | --- |
| OpenAI Responses | 从输入总数中减去缓存读和写。当前原生计数缺失时保留待核。 |
| OpenAI Chat Completions | 从 prompt 总数中减去读取和写入。已确认缺省字段为零时，可显式勾选补零。 |
| Anthropic Messages | 普通输入、缓存读和缓存写各自记录，三项相加得到输入总数。已确认缺省字段为零时，可显式勾选补零。 |

以 9,036 个总输入、8,960 个缓存读和 0 个缓存写为例，普通输入为 76，读缓存命中率为 99.16%。这份算例不含真实服务费率。计费时先确认缓存写入时长与服务商的具体价格。兼容中转的 `billing_usage` 保留待核。

[OpenAI 提示词缓存说明](https://developers.openai.com/api/docs/guides/prompt-caching) · [Anthropic 用量口径](https://platform.claude.com/docs/en/build-with-claude/prompt-caching#tracking-cache-performance) · [按量账单核对器](../README.md) · [MIT 许可证](../LICENSE)
