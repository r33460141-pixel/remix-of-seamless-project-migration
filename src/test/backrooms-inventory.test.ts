import { describe, expect, it } from "vitest";
import { DESK_TOP, createSession, interact, reload, stepReload, shoot, applySnapshot, snapshot, applyClaim, claim } from "@/backrooms/rules";
import { inVent, VENT_FLOOR } from "@/backrooms/uploaded-map";
describe("Backrooms physical inventory", () => {
    it("spawns exactly one key in the vent, never on a table", () => {
        const s = createSession();
        const keys = s.props.filter(p => p.kind === "objective");
        expect(keys).toHaveLength(1);
        for (const p of keys) {
            expect(inVent(p.x, p.z)).toBe(true);
            expect(p.y).toBeGreaterThan(VENT_FLOOR);
            expect(s.desks.some(d => d.x === p.x && d.z === p.z)).toBe(false);
        }
    });
    it("spawns no guns or ammo in any level or drawer", () => {
        for (let index = 0; index < 8; index++) {
            const s = createSession(index, 1);
            expect(s.props.some(p => p.kind === "gun" || p.kind === "ammo")).toBe(false);
            expect(s.props.some(p => p.id.startsWith("loot-") || p.id.startsWith("drawer-loot-"))).toBe(false);
        }
    });
    it("rests later-level objectives on desk tops without intersecting the surface", () => {
        const s = createSession(1);
        for (const p of s.props.filter(p => p.kind === "objective")) {
            expect(p.y - .325).toBe(DESK_TOP);
            expect(s.desks.some(d => d.x === p.x && d.z === p.z)).toBe(true);
        }
    });
    it("does not collect legacy weapon props", () => {
        const s = createSession(1);
        s.props = [{ id: "old-gun", kind: "gun", x: 7, y: 0, z: 4 }, { id: "old-ammo", kind: "ammo", x: 7, y: 0, z: 4 }];
        Object.assign(s.body, { x: 7, y: 0, z: 4 });
        interact(s);
        expect(s.inv.gun).toBe(false);
        expect(s.inv.ammo).toBe(0);
        expect(s.collected).toEqual([]);
    });
    it("reloading transfers reserve ammo into the magazine only when it finishes", () => {
        const s = createSession();
        s.inv.gun = true;
        s.inv.ammo = 20;
        expect(reload(s)).toBe(true);
        expect(shoot(s, 0, 0).fired).toBe(false);
        stepReload(s, 1);
        expect(s.inv.loaded).toBe(0);
        stepReload(s, 2);
        expect(s.inv.loaded).toBe(10);
        expect(s.inv.ammo).toBe(10);
        expect(reload(s)).toBe(false);
        shoot(s, 0, 0);
        expect(s.inv.loaded).toBe(9);
        reload(s);
        stepReload(s, 3);
        expect(s.inv.loaded).toBe(10);
        expect(s.inv.ammo).toBe(9);
    });
    it("shares drawer openings and collected objectives across snapshots and claims", () => {
        const host = createSession(1, 1), guest = createSession(1, 1);
        host.opened.push("drawer-0");
        applySnapshot(guest, snapshot(host));
        expect(guest.opened).toContain("drawer-0");
        const p = guest.props.find(p => p.kind === "objective");
        if (!p) throw new Error("Missing objective");
        guest.props = [p];
        Object.assign(guest.body, { x: p.x, y: p.y, z: p.z + .6 });
        interact(guest);
        applyClaim(host, claim(guest));
        expect(host.collected).toContain(p.id);
    });
});
