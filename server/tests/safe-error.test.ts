import { describe, expect, it } from 'vitest';
import { safeErrorDetails } from '../src/lib/safe-error';

describe('safe error logging', () => {
  it('does not include exception messages that may contain MongoDB credentials or URIs', () => {
    const error = new Error(
      'Authentication failed for mongodb+srv://db-user:private-password@yuppermcv.example/yupper',
    );
    const details = JSON.stringify(safeErrorDetails(error));

    expect(details).toContain('Error');
    expect(details).not.toContain('private-password');
    expect(details).not.toContain('mongodb+srv://');
    expect(details).not.toContain('yuppermcv.example');
  });
});
