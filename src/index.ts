import { NodeRuntime } from '@effect/platform-node';
import { Effect, Runtime, Schedule } from 'effect';
import { relayConfig } from './config';
import { RelayStartError } from './errors';
import { startRelayServer } from './server';

const STATS_INTERVAL = '5 minutes';
const INTERRUPTED_EXIT_CODE = 130;

const program = Effect.gen(function* () {
  const config = yield* relayConfig;
  const server = yield* Effect.acquireRelease(
    Effect.tryPromise({
      try: () => startRelayServer(config),
      catch: (cause) => new RelayStartError({ message: `Failed to start relay on port ${config.port}`, cause }),
    }),
    (server) =>
      Effect.gen(function* () {
        yield* Effect.log(`Stopping relay (${server.stats().connections} connections)`);
        yield* Effect.promise(() => server.close());
        yield* Effect.log('Relay stopped');
      }),
  );

  yield* Effect.log(
    `Relay listening on port ${server.port} (${config.allowedOrigins.length} allowed origins, max ${config.maxConnections} connections)`,
  );
  yield* Effect.forkScoped(
    Effect.suspend(() => {
      const { rooms, connections } = server.stats();
      return Effect.log(`Relay stats: ${rooms} rooms, ${connections} connections`);
    }).pipe(Effect.schedule(Schedule.spaced(STATS_INTERVAL))),
  );
  return yield* Effect.never;
}).pipe(Effect.scoped);

program.pipe(
  NodeRuntime.runMain({
    teardown: (exit, onExit) =>
      Runtime.defaultTeardown(exit, (code) => onExit(code === INTERRUPTED_EXIT_CODE ? 0 : code)),
  }),
);
