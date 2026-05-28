"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateEnv = validateEnv;
const zod_1 = require("zod");
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(['development', 'test', 'production']).default('development'),
    API_PORT: zod_1.z.string().default('3000'),
    DATABASE_URL: zod_1.z.string().url(),
    REDIS_URL: zod_1.z.string().url(),
    JWT_SECRET: zod_1.z.string().min(32),
    JWT_ACCESS_EXPIRY: zod_1.z.string().default('15m'),
    JWT_REFRESH_EXPIRY: zod_1.z.string().default('7d'),
    PAYSTACK_SECRET_KEY: zod_1.z.string().startsWith('sk_'),
    PAYSTACK_PUBLIC_KEY: zod_1.z.string().startsWith('pk_'),
    PAYSTACK_WEBHOOK_SECRET: zod_1.z.string(),
    TERMII_API_KEY: zod_1.z.string(),
    TERMII_SENDER_ID: zod_1.z.string(),
    TERMII_BASE_URL: zod_1.z.string().url(),
    STORAGE_ENDPOINT: zod_1.z.string().url(),
    STORAGE_ACCESS_KEY: zod_1.z.string(),
    STORAGE_SECRET_KEY: zod_1.z.string(),
    STORAGE_BUCKET: zod_1.z.string(),
    GOOGLE_MAPS_KEY: zod_1.z.string(),
    SMTP_HOST: zod_1.z.string(),
    SMTP_PORT: zod_1.z.string().default('1025'),
    LAUNCH_DISTRICT_ID: zod_1.z.string(),
});
function validateEnv() {
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
        const formatted = result.error.format();
        throw new Error(`Invalid environment variables:\n${JSON.stringify(formatted, null, 2)}`);
    }
    return result.data;
}
//# sourceMappingURL=env.js.map