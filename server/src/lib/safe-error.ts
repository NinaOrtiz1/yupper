export interface SafeErrorDetails {
  name: string;
  code?: number | string;
}

export function safeErrorDetails(error: unknown): SafeErrorDetails {
  const name = error instanceof Error && /^[A-Za-z][A-Za-z0-9]*Error$/.test(error.name)
    ? error.name
    : 'Error';

  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return { name };
  }

  const code = error.code;
  if (typeof code === 'number' || (typeof code === 'string' && /^[A-Z0-9_]+$/.test(code))) {
    return { name, code };
  }
  return { name };
}
