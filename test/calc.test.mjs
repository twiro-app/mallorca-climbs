import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { cadenceAt, formatTime, plan, speedAt } from "../calc.mjs";
import { averageGrade, CLIMBS } from "../climbs.mjs";

const rider = { climb: CLIMBS[0], riderKg: 75, bikeKg: 9, watts: 165, ring: 34, cog: 30 };

test("the speed uses exactly the power given", () => {
  const v = speedAt({ watts: 200, mass: 85, grade: 0.07 });
  const a = Math.atan(0.07);
  const used = (85 * 9.81 * (Math.sin(a) + 0.005 * Math.cos(a)) * v + 0.5 * 1.15 * 0.35 * v ** 3) / 0.97;
  assert.ok(Math.abs(used - 200) < 0.01);
});

test("a known gear and speed give the known cadence", () => {
  assert.equal(Math.round(cadenceAt(2.1, 34, 34)), 60);
});

test("Sa Calobra takes a regular rider about an hour", () => {
  const { minutes } = plan(rider);
  assert.ok(minutes > 55 && minutes < 70, String(minutes));
});

test("the suggested cog is one that works", () => {
  const r = plan(rider);
  assert.notEqual(r.verdict, "good");
  assert.equal(plan({ ...rider, cog: r.betterCog }).verdict, "good");
  assert.equal(plan({ ...rider, watts: 60, ring: 42 }).betterCog, null);
});

test("times read well", () => {
  assert.deepEqual([59.6, 64.2, 45].map(formatTime), ["1 h 00 min", "1 h 04 min", "45 min"]);
});

test("the table on the page shows the same figures as the calculator", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const c of CLIMBS) {
    const row = `<td>${c.name}<small>from ${c.from}</small></td><td>${c.km} km</td><td>${c.gain} m</td><td>${(averageGrade(c) * 100).toFixed(1)}%</td><td>${c.ramp}%</td>`;
    assert.ok(html.includes(row), c.name);
  }
});
