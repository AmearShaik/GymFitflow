import { validateEnv } from './env.validation';

describe('validateEnv', () => {
  it('validates minimal required configuration and applies safe defaults', () => {
    const result = validateEnv({
      DATABASE_URL: 'postgresql://fitflow:pass@localhost:5432/fitflow_db',
    });

    expect(result.PORT).toBe(4000);
    expect(result.API_PREFIX).toBe('api/v1');
    expect(result.REDIS_PORT).toBe(6379);
  });

  it('throws when DATABASE_URL is missing', () => {
    expect(() => validateEnv({})).toThrow(/Environment configuration validation failed/);
  });
});

