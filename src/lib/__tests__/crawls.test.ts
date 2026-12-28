import { describe, expect, it } from "vitest";
import { PIZZAS } from "../../data/pizzas";
import type { RankedRow } from "../analysis";
import { buildCrawlZones, buildWalkingRouteUrl } from "../crawls";

describe("buildCrawlZones", () => {
  it("groups matched pizzerias into walkable Naples clusters with Google Maps walking routes", () => {
    const byId = Object.fromEntries(PIZZAS.map((p) => [p.id, p]));
    const rows: RankedRow[] = [
      { pizza: byId["sorbillo-margherita"], tier: "double", score: 6 },
      { pizza: byId["dimatteo-margherita"], tier: "both", score: 4 },
      { pizza: byId["kalo-margherita"], tier: "super", score: 5 },
    ];
    const zones = buildCrawlZones(rows);
    expect(zones).toHaveLength(2);
    expect(zones[0].id).toBe("centro-storico");
    expect(zones[0].rows).toHaveLength(2);
    expect(zones[0].routeUrl).toContain("travelmode=walking");
    expect(zones[0].routeUrl).toContain("origin=");
    expect(zones[0].routeUrl).toContain("destination=");
    expect(zones[1].id).toBe("chiaia-lungomare");
  });

  it("handles single-stop search URLs cleanly", () => {
    const url = buildWalkingRouteUrl([{ pizza: PIZZAS[0], tier: "both", score: 4 }]);
    expect(url).toContain("google.com/maps/search");
  });
});
