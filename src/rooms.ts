import type { JoinResult } from './types';

export class Rooms<TMember> {
  private readonly rooms = new Map<string, Map<string, TMember>>();

  constructor(private readonly maxPeersPerRoom: number) {}

  get size(): number {
    return this.rooms.size;
  }

  join(roomId: string, peerId: string, member: TMember): JoinResult<TMember> {
    const room = this.rooms.get(roomId) ?? new Map<string, TMember>();
    const replaced = room.get(peerId);
    if (replaced === undefined && room.size >= this.maxPeersPerRoom) {
      return { type: 'full' };
    }

    room.set(peerId, member);
    this.rooms.set(roomId, room);
    return { type: 'joined', replaced };
  }

  leave(roomId: string, peerId: string, member: TMember): boolean {
    const room = this.rooms.get(roomId);
    if (room?.get(peerId) !== member) {
      return false;
    }

    room.delete(peerId);
    if (room.size === 0) {
      this.rooms.delete(roomId);
    }
    return true;
  }

  route(roomId: string, to: string): TMember | undefined {
    return this.rooms.get(roomId)?.get(to);
  }

  members(roomId: string): ReadonlyArray<readonly [string, TMember]> {
    return [...(this.rooms.get(roomId) ?? [])];
  }
}
