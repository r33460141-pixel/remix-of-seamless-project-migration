import { afterEach, describe, expect, it, vi } from "vitest";
import { BackroomsRoom } from "@/backrooms/network";
const mock = vi.hoisted(() => {
  const callbacks = new Map<string, (value: { payload: unknown }) => void>();
  const state = { presence: {} as Record<string, unknown[]> };
  const channel = {
    on: vi.fn((type: string, options: { event: string }, cb: (value: { payload: unknown }) => void) => {
      callbacks.set(`${type}:${options.event}`, cb); return channel;
    }),
    subscribe: vi.fn((cb: (status: string) => void) => { cb("SUBSCRIBED"); return channel; }),
    track: vi.fn(async () => {}), send: vi.fn(),
    presenceState: () => state.presence,
  };
  return { channel, callbacks, state };
});
vi.mock("@/integrations/supabase/client", () => ({ supabase: { channel: () => mock.channel, removeChannel: vi.fn() } }));
function setup() {
  const onPlayerShot = vi.fn();
  const room = new BackroomsRoom({ onView: vi.fn(), onPlayers: vi.fn(), onHost: vi.fn(), onHostGone: vi.fn(),
    onSnapshot: vi.fn(), onClaim: vi.fn(), onLevel: vi.fn(), onAction: vi.fn(), onEffect: vi.fn(), onPlayerShot });
  return { room, onPlayerShot };
}
const rooms: BackroomsRoom[] = [];
afterEach(() => { rooms.splice(0).forEach(r => r.leave()); mock.callbacks.clear(); mock.state.presence = {}; vi.clearAllMocks(); });
describe("player-shot room delivery", () => {
  it.each(["host", "guest"] as const)("delivers only current-room victim shots to a %s", async role => {
    const { room, onPlayerShot } = setup(); rooms.push(room);
    if (role === "host") await room.host("ABC123", "Host", 1, 123);
    else await room.join("ABC123", "Guest");
    mock.state.presence = {
      [room.id]: [{ id: room.id, name: "Me", role, index: 1, seed: 123 }],
      remote: [{ id: "remote", name: "Other", role: role === "guest" ? "host" : "guest", index: 1, seed: 123 }],
    };
    mock.callbacks.get("presence:sync")!({ payload: {} });
    const packet = { shooter: "remote", target: room.id, index: 1, seed: 123 };
    mock.callbacks.get("broadcast:player-shot")!({ payload: packet });
    expect(onPlayerShot).toHaveBeenCalledWith(packet);
    for (const patch of [{ target: "other" }, { shooter: "outsider" }, { shooter: room.id }, { seed: 124 }, { index: 2 }])
      mock.callbacks.get("broadcast:player-shot")!({ payload: { ...packet, ...patch } });
    expect(onPlayerShot).toHaveBeenCalledTimes(1);
    room.sendPlayerShot("remote");
    expect(mock.channel.send).toHaveBeenCalledWith({ type: "broadcast", event: "player-shot", payload: {
      shooter: room.id, target: "remote", index: 1, seed: 123,
    } });
  });
});
