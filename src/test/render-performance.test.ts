import { describe, expect, it } from "vitest";
import { lightsLit, nearestLampIndices, nextRenderTier, RENDER_SCALES } from "@/game/render-performance";

describe("render budget", () => {
  it("lowers resolution only after a sustained slow window", () => {
    expect(nextRenderTier(0, 40, 3)).toBe(0);
    expect(nextRenderTier(0, 40, 4)).toBe(1);
    expect(nextRenderTier(0, 26, 4)).toBe(1);
    expect(nextRenderTier(0, 22, 4)).toBe(0);
    expect(nextRenderTier(2, 40, 4)).toBe(3);
    expect(nextRenderTier(4, 40, 4)).toBe(4);
    expect(RENDER_SCALES[4]).toBe(.5);
  });
  it("requires a longer fast window before recovering resolution", () => {
    expect(nextRenderTier(1, 17, 11)).toBe(1);
    expect(nextRenderTier(1, 17, 12)).toBe(0);
    expect(nextRenderTier(1, 21, 12)).toBe(1);
  });
  it("preserves the on, dark, and flickering lighting phases", () => {
    expect(lightsLit("on", 3)).toBe(true);
    expect(lightsLit("dark", 3)).toBe(false);
    expect(lightsLit("flicker", 0)).toBe(true);
    expect(lightsLit("flicker", 1 / 14)).toBe(false);
    expect(lightsLit("flicker", 2 / 14)).toBe(true);
  });
  it("chooses only the nearest lamps to the player", () => {
    expect(nearestLampIndices([{ x: 0, z: 0 }, { x: 10, z: 10 }, { x: 2, z: 0 }, { x: 4, z: 0 }], 1, 0, 2)).toEqual([0, 2]);
  });
});
import { advanceSession, createSession } from "@/backrooms/rules";
describe("slow frames", () => {
  const idle = { forward: 0, strafe: 0, yaw: 0, sprint: false, jump: false, crouch: false };
  it("keeps the mission clock at real-time pace on a slow frame", () => {
    const s = createSession(0, 1);
    advanceSession(s, idle, .2);
    expect(s.elapsed).toBeCloseTo(.2, 5);
  });
  it("caps one stalled frame at a quarter second", () => {
    const s = createSession(0, 1);
    advanceSession(s, idle, 3);
    expect(s.elapsed).toBeCloseTo(.25, 5);
  });
});
