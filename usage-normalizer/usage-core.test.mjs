import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeUsage } from './usage-core.mjs';

const response = {
  input_tokens: 9036, input_tokens_details: { cached_tokens: 8960, cache_write_tokens: 0 },
  output_tokens: 120, output_tokens_details: { reasoning_tokens: 74 },
};
const chat = { prompt_tokens: 9036, prompt_tokens_details: { cached_tokens: 8960 }, completion_tokens: 120 };
const messages = { input_tokens: 76, cache_read_input_tokens: 8960, cache_creation_input_tokens: 0, output_tokens: 120 };
const confirmed = { assumeMissingCacheZero: true };

test('Responses 扣除缓存读写，输出明细不重复累加', () => {
  const result = normalizeUsage({ usage: response }, 'responses');
  assert.deepEqual(result, {
    format: 'responses', totalInputTokens: '9036', ordinaryInputTokens: '76',
    cacheReadTokens: '8960', cacheWriteTokens: '0', outputTokens: '120', cacheReadRate: '99.16%',
    zeroAssumptions: [],
  });
  const writes = normalizeUsage({ ...response, input_tokens_details: { cached_tokens: 200, cache_write_tokens: 300 } }, 'responses');
  assert.equal(writes.ordinaryInputTokens, '8536');
  assert.equal(writes.cacheWriteTokens, '300');
});

test('Anthropic 的普通输入与缓存读写分别相加', () => {
  assert.deepEqual(normalizeUsage(messages, 'messages'), {
    format: 'messages', totalInputTokens: '9036', ordinaryInputTokens: '76',
    cacheReadTokens: '8960', cacheWriteTokens: '0', outputTokens: '120', cacheReadRate: '99.16%',
    zeroAssumptions: [],
  });
});

test('Chat 的可选字段需明确确认后补零并记录', () => {
  assert.throws(() => normalizeUsage(chat, 'chat'), /cache_write_tokens/);
  const result = normalizeUsage(chat, 'chat', confirmed);
  assert.equal(result.ordinaryInputTokens, '76');
  assert.deepEqual(result.zeroAssumptions, ['prompt_tokens_details.cache_write_tokens']);
  const noDetails = normalizeUsage({ prompt_tokens: 2, completion_tokens: 1 }, 'chat', confirmed);
  assert.equal(noDetails.zeroAssumptions.length, 2);
});

test('Responses 的必需字段缺失时仍返回待核', () => {
  assert.throws(() => normalizeUsage({ ...response, input_tokens_details: { cached_tokens: 5 } }, 'responses', confirmed), /cache_write_tokens/);
});

test('Anthropic 中的 null 与明确零分别处理', () => {
  const absent = { ...messages, cache_creation_input_tokens: null };
  assert.throws(() => normalizeUsage(absent, 'messages'), /cache_creation_input_tokens/);
  assert.deepEqual(normalizeUsage(absent, 'messages', confirmed).zeroAssumptions, ['cache_creation_input_tokens']);
});

test('不把兼容层注入字段或互斥口径当原生数据', () => {
  assert.throws(() => normalizeUsage({ usage: response, billing_usage: {} }, 'responses'), /billing_usage/);
  assert.throws(() => normalizeUsage({ ...response, cache_read_input_tokens: 12 }, 'responses'), /不一致/);
  assert.throws(() => normalizeUsage({ ...messages, input_tokens_details: {} }, 'messages'), /不一致/);
});

test('拒绝负数、非整数、超安全范围和过大的缓存计数', () => {
  for (const invalid of [-1, 0.2, Number.MAX_SAFE_INTEGER + 1, '9036']) {
    assert.throws(() => normalizeUsage({ ...response, input_tokens: invalid }, 'responses'), /非负整数/);
  }
  assert.throws(() => normalizeUsage({ ...response, input_tokens: 100 }, 'responses'), /输入总数/);
  assert.throws(() => normalizeUsage([response], 'responses'), /单次/);
});

test('零分母保持为空，超安全范围的合计用十进制字符串', () => {
  const empty = { input_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, output_tokens: 1 };
  assert.equal(normalizeUsage(empty, 'messages').cacheReadRate, null);
  const large = { ...messages, input_tokens: Number.MAX_SAFE_INTEGER, cache_read_input_tokens: 9 };
  assert.equal(normalizeUsage(large, 'messages').totalInputTokens, '9007199254741000');
});
