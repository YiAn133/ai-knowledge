import SnowflakeIdModule from 'snowflake-id';

// snowflake-id 是 CJS 包（exports.default = Snowflake），经 ESM 互操作会多包一层 default，这里做兼容解包
const SnowflakeId = (SnowflakeIdModule as unknown as { default: typeof SnowflakeIdModule }).default ?? SnowflakeIdModule;

const snowflake = new SnowflakeId({
    // 分布式ID
    mid:Number(process.env.SNOWFLASK_WORKER_ID ?? 1),
    offset:Number(process.env.SNOWFLAKE_OFFSET ?? 1704067200000)
});

export function nextSnowFlakeId(): string {
  return snowflake.generate();
}
