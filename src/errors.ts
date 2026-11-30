import { Data } from 'effect';

export class RelayStartError extends Data.TaggedError('RelayStartError')<{ message: string; cause: unknown }> {}
