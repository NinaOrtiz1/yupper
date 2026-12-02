import { describe, expect, it } from 'vitest';
import {
  assertMigrationAllowed,
  assertProvisioningAllowed,
  assertSeedAllowed,
} from '../src/config/database-operations';

describe('MongoDB operation safeguards', () => {
  it('allows seeds only in development', () => {
    expect(() => assertSeedAllowed('development')).not.toThrow();
    expect(() => assertSeedAllowed('production')).toThrow(
      'El seed manual solo está permitido en development.',
    );
    expect(() => assertSeedAllowed('test')).toThrow(
      'El seed manual solo está permitido en development.',
    );
  });

  it('requires two explicit approvals before production provisioning', () => {
    expect(() => assertProvisioningAllowed('development', undefined, false)).not.toThrow();
    expect(() => assertProvisioningAllowed('production', undefined, true)).toThrow();
    expect(() => assertProvisioningAllowed('production', 'true', false)).toThrow();
    expect(() => assertProvisioningAllowed('production', 'true', true)).not.toThrow();
  });

  it('blocks SQLite migration outside development', () => {
    expect(() => assertMigrationAllowed('development')).not.toThrow();
    expect(() => assertMigrationAllowed('production')).toThrow(
      'La migración SQLite solo está permitida en development.',
    );
  });
});
