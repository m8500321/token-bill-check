const formats = new Map([
  ['responses', { input: 'input_tokens', output: 'output_tokens', details: 'input_tokens_details', optionalCache: false }],
  ['chat', { input: 'prompt_tokens', output: 'completion_tokens', details: 'prompt_tokens_details', optionalCache: true }],
  ['messages', { input: 'input_tokens', output: 'output_tokens', details: null, optionalCache: true }],
]);

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function readCount(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`${field} 应为 JSON 安全范围内的非负整数。`);
  }
  return BigInt(value);
}

function percent(read, total) {
  if (total === 0n) return null;
  const scaled = (read * 10000n + total / 2n) / total;
  return `${scaled / 100n}.${(scaled % 100n).toString().padStart(2, '0')}%`;
}

export function normalizeUsage(report, formatName, { assumeMissingCacheZero = false } = {}) {
  const format = formats.get(formatName);
  if (!format) throw new Error('请选择请求的原生接口。');
  if (!isRecord(report)) throw new Error('请传入单次最终响应或其中的 usage 对象。');

  const usage = Object.hasOwn(report, 'usage') ? report.usage : report;
  if (!isRecord(usage)) throw new Error('usage 需要是有完整计数的对象。');
  if (Object.hasOwn(report, 'billing_usage') || Object.hasOwn(usage, 'billing_usage')) {
    throw new Error('检测到 billing_usage。请先核实转换口径，再取独立的原生 usage。');
  }
  if ((formatName === 'chat' && Object.hasOwn(usage, 'input_tokens'))
      || (formatName !== 'chat' && Object.hasOwn(usage, 'prompt_tokens'))
      || (formatName === 'messages' && Object.hasOwn(usage, 'input_tokens_details'))
      || (formatName !== 'messages' && ['cache_read_input_tokens', 'cache_creation_input_tokens']
          .some(field => Object.hasOwn(usage, field)))) {
    throw new Error('输入中出现与所选接口不一致的用量字段，请核对来源。');
  }

  const input = readCount(usage[format.input], format.input);
  const output = readCount(usage[format.output], format.output);
  const zeroAssumptions = [];

  function readCache(value, field) {
    if (value == null) {
      if (!format.optionalCache || !assumeMissingCacheZero) {
        throw new Error(`缺少 ${field}，请核对原始字段。`);
      }
      zeroAssumptions.push(field);
      return 0n;
    }
    return readCount(value, field);
  }

  let read;
  let write;
  let ordinary;
  let total;
  if (format.details) {
    const details = usage[format.details];
    if (details != null && !isRecord(details)) {
      throw new Error(`${format.details} 应为对象。`);
    }
    read = readCache(details?.cached_tokens, format.details + '.cached_tokens');
    write = readCache(details?.cache_write_tokens, format.details + '.cache_write_tokens');
    total = input;
    ordinary = total - read - write;
    if (ordinary < 0n) throw new Error('缓存读写之和大于该响应的输入总数。');
  } else {
    read = readCache(usage.cache_read_input_tokens, 'cache_read_input_tokens');
    write = readCache(usage.cache_creation_input_tokens, 'cache_creation_input_tokens');
    ordinary = input;
    total = ordinary + read + write;
  }

  return {
    format: formatName,
    totalInputTokens: total.toString(),
    ordinaryInputTokens: ordinary.toString(),
    cacheReadTokens: read.toString(),
    cacheWriteTokens: write.toString(),
    outputTokens: output.toString(),
    cacheReadRate: percent(read, total),
    zeroAssumptions,
  };
}
