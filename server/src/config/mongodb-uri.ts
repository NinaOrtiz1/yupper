export interface MongoUriSettings {
  MONGODB_URI?: string;
  MONGODB_USERNAME?: string;
  MONGODB_PASSWORD?: string;
  MONGODB_CLUSTER?: string;
  MONGODB_DATABASE?: string;
}

export type MongoEnvironment = 'development' | 'production' | 'test';

export const PRODUCTION_ATLAS_HOST = 'yuppermcv.qsmzahg.mongodb.net';

const expectedDatabase: Record<MongoEnvironment, string> = {
  development: 'yupper_dev',
  production: 'yupper',
  test: 'yupper_test',
};

const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]']);

export function resolveMongoUri(settings: MongoUriSettings, nodeEnv: MongoEnvironment): string {
  const uri = settings.MONGODB_URI?.trim();
  const hasConnectionParts = Boolean(
    settings.MONGODB_USERNAME?.trim()
      || settings.MONGODB_PASSWORD
      || settings.MONGODB_CLUSTER?.trim(),
  );

  if (uri && hasConnectionParts) {
    throw new Error('Configura MONGODB_URI o las variables Atlas, pero no ambas opciones.');
  }

  const database = settings.MONGODB_DATABASE?.trim();
  if (database !== expectedDatabase[nodeEnv]) {
    throw new Error(`MONGODB_DATABASE debe ser ${expectedDatabase[nodeEnv]} en este entorno.`);
  }

  let resolvedUri = uri;
  if (!resolvedUri) {
    if (nodeEnv !== 'production') {
      throw new Error('Development y test requieren una URI MongoDB local explícita.');
    }

    const username = settings.MONGODB_USERNAME?.trim();
    const password = settings.MONGODB_PASSWORD;
    const cluster = settings.MONGODB_CLUSTER?.trim();
    if (!username || !password || !cluster) {
      throw new Error(
        'Configura MONGODB_URI o define MONGODB_USERNAME, MONGODB_PASSWORD y MONGODB_CLUSTER.',
      );
    }
    if (!/^[a-zA-Z0-9.-]+$/.test(cluster)) {
      throw new Error('MONGODB_CLUSTER debe ser solo un nombre de host, sin protocolo ni ruta.');
    }

    resolvedUri = `mongodb+srv://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${cluster}/${encodeURIComponent(database)}`;
  }

  let parsedUri: URL;
  try {
    parsedUri = new URL(resolvedUri);
  } catch {
    throw new Error('La configuración de MongoDB no contiene una URI válida.');
  }

  const supportedProtocol = parsedUri.protocol === 'mongodb:' || parsedUri.protocol === 'mongodb+srv:';
  if (!supportedProtocol || parsedUri.hash) {
    throw new Error('La URI de MongoDB debe usar mongodb:// o mongodb+srv:// y no incluir fragmentos.');
  }

  let uriDatabase: string;
  try {
    uriDatabase = decodeURIComponent(parsedUri.pathname.replace(/^\/+/, '').split('/')[0] ?? '');
  } catch {
    throw new Error('La ruta de base de datos en la URI de MongoDB no es válida.');
  }
  if (uriDatabase !== database) {
    throw new Error(`La URI debe seleccionar la base ${expectedDatabase[nodeEnv]}.`);
  }

  if (nodeEnv === 'development') {
    if (
      parsedUri.protocol !== 'mongodb:'
      || !loopbackHosts.has(parsedUri.hostname.toLowerCase())
      || parsedUri.port !== '27017'
    ) {
      throw new Error('Development solo puede conectarse a MongoDB Docker en loopback:27017.');
    }
    return resolvedUri;
  }

  if (nodeEnv === 'test') {
    if (parsedUri.protocol !== 'mongodb:' || !loopbackHosts.has(parsedUri.hostname.toLowerCase())) {
      throw new Error('Test solo puede conectarse a una instancia MongoDB local.');
    }
    return resolvedUri;
  }

  if (
    parsedUri.protocol !== 'mongodb+srv:'
    || parsedUri.hostname.toLowerCase() !== PRODUCTION_ATLAS_HOST
    || !parsedUri.username
    || !parsedUri.password
  ) {
    throw new Error('Production requiere credenciales y el host Atlas autorizado mediante mongodb+srv.');
  }

  for (const [key, value] of parsedUri.searchParams) {
    const option = key.toLowerCase();
    const normalizedValue = value.toLowerCase();
    if (
      ((option === 'tls' || option === 'ssl') && ['false', '0', 'no'].includes(normalizedValue))
      || (['tlsinsecure', 'tlsallowinvalidcertificates', 'tlsallowinvalidhostnames'].includes(option)
        && ['true', '1', 'yes'].includes(normalizedValue))
      || (option === 'sslvalidate' && ['false', '0', 'no'].includes(normalizedValue))
    ) {
      throw new Error('Production no permite opciones que deshabiliten o debiliten TLS.');
    }
  }

  return resolvedUri;
}
