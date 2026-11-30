import { Config, Effect, Schema, SchemaTransformation } from 'effect';
import { isValidOriginEntry, parseAllowedOrigins } from './origins';
import type { RelayConfig } from './types';

export const DEFAULT_PORT = 8080;
export const DEFAULT_MAX_CONNECTIONS = 2000;
export const DEFAULT_ALLOWED_ORIGINS =
  'https://orfarchiv.news,https://develop.orfarchiv.news,https://orfarchiv-*-robins-projects-bb10f956.vercel.app';

const MaxConnections = Schema.Int.check(Schema.isGreaterThan(0));

const AllowedOrigins = Schema.String.pipe(
  Schema.decodeTo(
    Schema.Array(Schema.String.check(Schema.makeFilter(isValidOriginEntry, { expected: 'a valid origin' }))),
    SchemaTransformation.transform({
      decode: parseAllowedOrigins,
      encode: (origins) => origins.join(','),
    }),
  ),
);

export const relayConfig: Effect.Effect<RelayConfig, Config.ConfigError> = Config.all({
  port: Config.Port('PORT').pipe(Config.withDefault(DEFAULT_PORT)),
  maxConnections: Config.schema(MaxConnections, 'RELAY_MAX_CONNECTIONS').pipe(
    Config.withDefault(DEFAULT_MAX_CONNECTIONS),
  ),
  allowedOrigins: Config.schema(AllowedOrigins, 'RELAY_ALLOWED_ORIGINS').pipe(
    Config.withDefault(parseAllowedOrigins(DEFAULT_ALLOWED_ORIGINS)),
  ),
});
