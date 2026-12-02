import { describe, expect, it } from 'vitest';
import { PRODUCTION_ATLAS_HOST, resolveMongoUri } from '../src/config/mongodb-uri';

describe('MongoDB URI configuration', () => {
  it('accepts only the local Docker URI and development database', () => {
    const uri = 'mongodb://127.0.0.1:27017/yupper_dev?replicaSet=rs0';
    expect(resolveMongoUri({
      MONGODB_URI: uri,
      MONGODB_DATABASE: 'yupper_dev',
    }, 'development')).toBe(uri);
  });

  it('rejects SRV and external hosts in development', () => {
    expect(() => resolveMongoUri({
      MONGODB_URI: `mongodb+srv://user:password@${PRODUCTION_ATLAS_HOST}/yupper_dev`,
      MONGODB_DATABASE: 'yupper_dev',
    }, 'development')).toThrow('Development solo puede conectarse a MongoDB Docker en loopback:27017.');

    expect(() => resolveMongoUri({
      MONGODB_URI: 'mongodb://192.168.1.10:27017/yupper_dev',
      MONGODB_DATABASE: 'yupper_dev',
    }, 'development')).toThrow('Development solo puede conectarse a MongoDB Docker en loopback:27017.');
  });

  it('rejects Atlas and non-production databases in development', () => {
    expect(() => resolveMongoUri({
      MONGODB_URI: 'mongodb://127.0.0.1:27017/yupper?replicaSet=rs0',
      MONGODB_DATABASE: 'yupper',
    }, 'development')).toThrow('MONGODB_DATABASE debe ser yupper_dev en este entorno.');
  });

  it('accepts production only on the authorized Atlas cluster with TLS defaults', () => {
    const uri = `mongodb+srv://yupper-user:encoded-password@${PRODUCTION_ATLAS_HOST}/yupper`;
    expect(resolveMongoUri({
      MONGODB_URI: uri,
      MONGODB_DATABASE: 'yupper',
    }, 'production')).toBe(uri);
  });

  it('rejects localhost, a different Atlas host, and TLS-disabling options in production', () => {
    expect(() => resolveMongoUri({
      MONGODB_URI: 'mongodb://127.0.0.1:27017/yupper',
      MONGODB_DATABASE: 'yupper',
    }, 'production')).toThrow('Production requiere credenciales y el host Atlas autorizado mediante mongodb+srv.');

    expect(() => resolveMongoUri({
      MONGODB_URI: 'mongodb+srv://user:password@other.mongodb.net/yupper',
      MONGODB_DATABASE: 'yupper',
    }, 'production')).toThrow('Production requiere credenciales y el host Atlas autorizado mediante mongodb+srv.');

    expect(() => resolveMongoUri({
      MONGODB_URI: `mongodb+srv://user:password@${PRODUCTION_ATLAS_HOST}/yupper?tls=false`,
      MONGODB_DATABASE: 'yupper',
    }, 'production')).toThrow('Production no permite opciones que deshabiliten o debiliten TLS.');
  });

  it('URL-encodes Atlas credentials when building a production URI', () => {
    expect(resolveMongoUri({
      MONGODB_USERNAME: 'yupper user',
      MONGODB_PASSWORD: 'pass@word:/#',
      MONGODB_CLUSTER: PRODUCTION_ATLAS_HOST,
      MONGODB_DATABASE: 'yupper',
    }, 'production')).toBe(
      `mongodb+srv://yupper%20user:pass%40word%3A%2F%23@${PRODUCTION_ATLAS_HOST}/yupper`,
    );
  });

  it('rejects incomplete or conflicting connection configuration without exposing values', () => {
    expect(() => resolveMongoUri({
      MONGODB_USERNAME: 'user',
      MONGODB_DATABASE: 'yupper',
    }, 'production')).toThrow(
      'Configura MONGODB_URI o define MONGODB_USERNAME, MONGODB_PASSWORD y MONGODB_CLUSTER.',
    );
    expect(() => resolveMongoUri({
      MONGODB_URI: 'mongodb://127.0.0.1:27017/yupper_dev',
      MONGODB_PASSWORD: 'never-log-this',
      MONGODB_DATABASE: 'yupper_dev',
    }, 'development')).toThrow(
      'Configura MONGODB_URI o las variables Atlas, pero no ambas opciones.',
    );
  });

  it('permits test connections only to a loopback test database', () => {
    const uri = 'mongodb://127.0.0.1:27017/yupper_test';
    expect(resolveMongoUri({ MONGODB_URI: uri, MONGODB_DATABASE: 'yupper_test' }, 'test')).toBe(uri);
    expect(() => resolveMongoUri({
      MONGODB_URI: `mongodb+srv://user:password@${PRODUCTION_ATLAS_HOST}/yupper_test`,
      MONGODB_DATABASE: 'yupper_test',
    }, 'test')).toThrow('Test solo puede conectarse a una instancia MongoDB local.');
  });
});
