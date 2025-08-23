import { z } from 'zod/v4';

const zEnvUInt = () =>
  z.string().transform((value) => {
    const number = Number(value);
    if (Number.isNaN(number) || number <= 0)
      throw new Error(`${number} is not valid uInt`);

    return number;
  });

const zEnvBool = () =>
  z.enum(['true', 'false']).transform((value) => value === 'true');

const zEnvCsv = () =>
  z
    .string()
    .transform((csvString) =>
      csvString.split(',').map((value) => value.trim()),
    );

const envSchema = z.object({
  ALLOWED_MIME_TYPES: zEnvCsv().optional(),
  CACHE_TTL_MS: zEnvUInt().optional(),
  CACHE_TYPE: z.enum(['lru', 'redis', 'file']).optional(),
  FETCH_MAX_CONTENT_LENGTH: zEnvUInt().optional(),
  FETCH_TIMEOUT_MS: zEnvUInt().optional(),
  IS_PROD: z.stringbool().optional(),
  NODE_ENV: z.enum(['development', 'production']),
  PORT: zEnvUInt(),
  REDIS_URI: z.string().url().optional(),
});

const parsedEnv = envSchema.parse(process.env);

export const config = {
  ALLOWED_MIME_TYPES: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
  ],
  CACHE_TTL_MS: 1000 * 60 * 60, // 1h
  FETCH_MAX_CONTENT_LENGTH: 1048576, // 1mb
  FETCH_TIMEOUT_MS: 1000, // 1sec
  IS_PROD: parsedEnv.NODE_ENV === 'production',
  ...parsedEnv,
};
export type Config = typeof config;
