import type { WebSocket } from 'ws';
import type { TokenBucket } from './rateLimit';

export interface RelayConfig {
  readonly port: number;
  readonly maxConnections: number;
  readonly allowedOrigins: ReadonlyArray<string>;
}

export interface RelayServerOptions {
  readonly port: number;
  readonly host?: string;
  readonly maxConnections: number;
  readonly allowedOrigins: ReadonlyArray<string>;
  readonly maxPeersPerRoom?: number;
  readonly maxMessageBytes?: number;
  readonly maxBufferedBytes?: number;
  readonly messagesPerSecond?: number;
  readonly joinTimeoutMs?: number;
  readonly pingIntervalMs?: number;
}

export interface RelayStats {
  readonly rooms: number;
  readonly connections: number;
}

export interface RelayServer {
  readonly port: number;
  stats(): RelayStats;
  close(): Promise<void>;
}

export interface Peer {
  readonly socket: WebSocket;
  readonly bucket: TokenBucket;
  alive: boolean;
  joined: { readonly room: string; readonly peerId: string } | undefined;
  joinTimer: NodeJS.Timeout | undefined;
}

export type JoinResult<TMember> =
  { readonly type: 'joined'; readonly replaced: TMember | undefined } | { readonly type: 'full' };
