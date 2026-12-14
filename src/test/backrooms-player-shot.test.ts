import { describe, expect, it } from "vitest";
import { applyPlayerShot, createSession, interact, playerIsStunned, reload, shoot, stepSession, type Player } from "@/backrooms/rules";
import { playerShotSchema } from "@/backrooms/network";

function setup() {
  const s = createSession(1, 123);
  s.inv.gun = true; s.inv.loaded = 10;
  const target: Player = { ...s.me, id: "guest", name: "Guest", x: 9, z: 4 };
  s.others = [target];
  return s;
}
describe("player-shot stun", () => {
  it("hits the nearest living player, consumes one round, and does not kill", () => {
    const s = setup(); s.others.push({ ...s.others[0]!, id: "far", x: 12 });
    expect(shoot(s, -Math.PI / 2, 0)).toEqual({ fired: true, hit: false, playerId: "guest" });
    expect(s.inv.loaded).toBe(9); expect(s.others[0]?.alive).toBe(true);
  });
  it("does not hit players behind walls, out of aim, above the shot, or dead", () => {
    for (const kind of ["wall", "side", "above", "dead", "behind", "range"] as const) {
      const s = setup(), p = s.others[0]!;
      if (kind === "wall") s.vox.set(8, 1, 4, 1);
      if (kind === "side") p.z = 6;
      if (kind === "above") p.y = 4;
      if (kind === "dead") p.alive = false;
      if (kind === "behind") p.x = 5;
      if (kind === "range") p.x = 32;
      expect(shoot(s, -Math.PI / 2, 0).playerId, kind).toBeUndefined();
    }
  });
  it("hits a closer monster rather than a player behind it", () => {
    const s = setup(); s.monster.active = true; s.monster.x = 8; s.monster.z = 4;
    expect(shoot(s, -Math.PI / 2, 0)).toEqual({ fired: true, hit: true });
  });
  it("stuns only the victim for exactly five seconds and refreshes on another hit", () => {
    const s = setup(), packet = { shooter: "guest", target: s.me.id, index: 1, seed: 123 };
    expect(applyPlayerShot(s, packet, 1000)).toBe(true);
    expect(playerIsStunned(s, 1000)).toBe(true);
    expect(playerIsStunned(s, 5999)).toBe(true);
    expect(playerIsStunned(s, 6000)).toBe(false);
    expect(applyPlayerShot(s, packet, 4000)).toBe(true);
    expect(playerIsStunned(s, 8999)).toBe(true);
    expect(playerIsStunned(s, 9000)).toBe(false);
    expect(s.dead).toBe(false);
  });
  it("blocks walking, jumping, shooting, reloading and interaction until recovery", () => {
    const s = setup(); s.host = false;
    applyPlayerShot(s, { shooter: "guest", target: s.me.id, index: 1, seed: 123 });
    const { x, y, z } = s.body;
    const c = { forward: 1, strafe: 1, yaw: 0, sprint: true, jump: true, crouch: false };
    stepSession(s, c, .05);
    expect(s.body).toMatchObject({ x, y, z });
    expect(s.me.moving).toBe(false); expect(s.me.sprint).toBe(false);
    expect(shoot(s, 0, 0).fired).toBe(false); expect(s.inv.loaded).toBe(10);
    s.inv.ammo = 10; s.inv.loaded = 1;
    expect(reload(s)).toBe(false); expect(interact(s)).toBe("");
    s.playerStunUntil = Date.now() - 1;
    stepSession(s, c, .05);
    expect(s.body.x !== x || s.body.z !== z || s.body.y !== y).toBe(true);
    expect(shoot(s, 0, 0).fired).toBe(true);
  });
  it("ignores shots for other players, sessions, self shots or unknown shooters", () => {
    for (const patch of [{ target: "other" }, { seed: 124 }, { index: 2 }, { shooter: "local" }, { shooter: "unknown" }]) {
      const s = setup();
      expect(applyPlayerShot(s, { shooter: "guest", target: "local", index: 1, seed: 123, ...patch })).toBe(false);
      expect(s.playerStunUntil).toBe(0);
    }
    expect(playerShotSchema.safeParse({ shooter: "guest", target: "local", index: 1, seed: 123 }).success).toBe(true);
    expect(playerShotSchema.safeParse({ shooter: "", target: "local", index: 9, seed: -1 }).success).toBe(false);
  });
});
