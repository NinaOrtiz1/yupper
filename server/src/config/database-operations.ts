export function assertSeedAllowed(nodeEnv: string | undefined): void {
  if (nodeEnv !== 'development') {
    throw new Error('El seed manual solo está permitido en development.');
  }
}

export function assertProvisioningAllowed(
  nodeEnv: string | undefined,
  productionApproval: string | undefined,
  confirmationArgument: boolean,
): void {
  if (nodeEnv === 'development') return;
  if (
    nodeEnv === 'production'
    && productionApproval === 'true'
    && confirmationArgument
  ) {
    return;
  }
  throw new Error(
    'Aprovisionamiento bloqueado: requiere development o aprobación explícita para production.',
  );
}

export function assertMigrationAllowed(nodeEnv: string | undefined): void {
  if (nodeEnv !== 'development') {
    throw new Error('La migración SQLite solo está permitida en development.');
  }
}
