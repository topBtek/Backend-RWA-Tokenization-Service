export default () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '3000', 10),
  appName: process.env.APP_NAME ?? 'backend-rwa-tokenization-service',
  apiPrefix: process.env.API_PREFIX ?? 'api/v1',
  corsOrigins: (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  database: {
    host: process.env.DATABASE_HOST ?? 'localhost',
    port: parseInt(process.env.DATABASE_PORT ?? '5432', 10),
    user: process.env.DATABASE_USER ?? 'rwa',
    password: process.env.DATABASE_PASSWORD ?? 'rwa_dev_password',
    name: process.env.DATABASE_NAME ?? 'rwa_tokenization',
    ssl: process.env.DATABASE_SSL === 'true',
    logging: process.env.DATABASE_LOGGING === 'true',
    synchronize: process.env.DATABASE_SYNC === 'true',
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB ?? '0', 10),
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? '',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? '',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  },
  auth: {
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '12', 10),
  },
  throttle: {
    ttlMs: parseInt(process.env.THROTTLE_TTL_MS ?? '60000', 10),
    limit: parseInt(process.env.THROTTLE_LIMIT ?? '120', 10),
  },
  compliance: {
    kycProvider: process.env.DEFAULT_KYC_PROVIDER ?? 'internal',
    sanctionsScreeningEnabled: process.env.SANCTIONS_SCREENING_ENABLED !== 'false',
    transferAgentPaused: process.env.TRANSFER_AGENT_PAUSED === 'true',
  },
  chain: {
    network: process.env.CHAIN_NETWORK ?? 'ethereum-sepolia',
    rpcUrl: process.env.CHAIN_RPC_URL ?? '',
    custodyProvider: process.env.CUSTODY_PROVIDER ?? 'internal',
    tokenStandard: process.env.TOKEN_STANDARD ?? 'ERC3643',
  },
  webhooks: {
    retryAttempts: parseInt(process.env.WEBHOOK_RETRY_ATTEMPTS ?? '5', 10),
    timeoutMs: parseInt(process.env.WEBHOOK_TIMEOUT_MS ?? '10000', 10),
  },
});
