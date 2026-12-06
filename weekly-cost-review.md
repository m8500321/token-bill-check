# Reconcile a week of AI spend across two projects

A 10-minute practice exercise for a small team with a model usage report. Identify the one billed request that differs from its usage lines, then report each project's remaining weekly budget. All usage, charges, and budgets below are synthetic.

[Download the offline calculator](https://github.com/m8500321/token-bill-check/releases/latest/download/token-bill-check.html). Enter uncached input, output, cache read, and cache write in that order. Enter the billed amount in the optional field below the total.

## Inputs

Rates per million tokens are $1.00 for uncached input, $5.00 for output, $0.05 for cache read, and $1.25 for cache write. Each category rounds up to the nearest micro-dollar. Project Docs has a $0.030000 budget. Project QA has a $0.025000 budget.

| Request | Project | Uncached input | Output | Cache read | Cache write | Reported charge |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| D1 | Docs | 1,200 | 400 | 0 | 8,000 | $0.013200 |
| D2 | Docs | 500 | 600 | 8,000 | 0 | $0.003900 |
| D3 | Docs | 1,100 | 450 | 8,000 | 0 | $0.011750 |
| Q1 | QA | 2,000 | 300 | 0 | 12,000 | $0.018500 |
| Q2 | QA | 450 | 500 | 12,000 | 0 | $0.003550 |
| Q3 | QA | 600 | 450 | 12,000 | 0 | $0.003450 |

1. Recompute the six rows and compare each total with its reported charge.
2. For a mismatch, find a plausible explanation and name the original field you would verify with the provider.
3. Use reported charges for the current budget view. Record disputed amounts separately until the provider confirms a correction.

## Check your work

- D3 recalculates to **$0.003750**. The reported charge is **$0.008000 higher**. One possible explanation is that the 8,000 cached tokens were also counted under uncached input. Verify the original input field and the provider's billing definition before drawing that conclusion.
- Docs was charged **$0.028850** and has **$0.001150** left. Its recomputed total is **$0.020850**. The $0.008000 difference remains unresolved in the exercise.
- QA was charged **$0.025500** and is **$0.000500** over budget. Its recomputed total agrees with the reported total.

For your own review, keep the minimum fields needed to reproduce a charge. Start with one request that differs and apply the provider's rate window and cache rules. Give the person approving the bill both the reported and recomputed amount. Use the original payment documentation for formal accounting. If you report a calculator issue, share only [synthetic or redacted numbers](https://github.com/m8500321/token-bill-check/issues/new).

Cache line definitions vary. This exercise uses four categories. Check the provider's documentation before comparing real bills. [Anthropic cache usage fields](https://platform.claude.com/docs/en/build-with-claude/prompt-caching#tracking-cache-performance)
