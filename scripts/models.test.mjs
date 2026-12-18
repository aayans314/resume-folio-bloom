
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { trace, critical } from "../src/lib/geodesic.mjs";
import {
  beats,
  cityStop,
  cityTime,
  flight,
  journeyEnd,
  lightPath,
  portraitAt,
  story,
} from "../src/lib/flight.ts";
import { camera, cities, project } from "../src/lib/globe.ts";
import { projectOrbit, traceOrbits } from "../src/components/orbits.ts";
import { initialState, step, program } from "../src/components/demoFibonacci.ts";
import { projects, spectrum } from "../src/data/projects.ts";
import { focusDepth, microscope, scrollPosition, scrollStop, targets } from "../src/components/matterZoom.ts";
import { wanderingThought } from "../src/components/thought.ts";

test("the two shorter dives still land on each selected scale", () => {
  const travel = (i) => scrollStop(i + 1) - scrollStop(i);
  assert.ok(travel(0) < travel(1) && travel(2) < travel(3));
  targets.forEach((_, i) => {
    assert.ok(Math.abs(scrollPosition(scrollStop(i)) - i) < 1e-10);
    if (i > 0) assert.ok(travel(i - 1) > 0);
  });
});

test("the same nested object grows continuously from each scale to the next", () => {
  assert.equal(targets.length, 6);
  targets.forEach((target, i) => {
    assert.equal(focusDepth(i), i);
    const center = microscope(i, 0).project(target);
    assert.ok(Math.hypot(center.x, center.y) < 1e-8);
    if (!i) return;
    assert.ok(focusDepth(i - 0.1) > i - 0.025);
    for (const time of [0, 5, 12]) {
      let previous = 0;
      for (let j = 0; j <= 200; j++) {
        const d = focusDepth(i - 1 + j / 200);
        const p = microscope(d, time).project(target);
        const r = p.k * target.radius;
        assert.ok(Math.hypot(p.x, p.y) < 205);
        assert.ok(r > previous && (!previous || r / previous < 1.03));
        previous = r;
      }
    }
  });
});

test("the pencil trail wanders around the orbit inside the sketch", () => {
  const walk = wanderingThought();
  const start = walk.point();
  let p = start;
  for (let i = 0; i < 24 * 19 * 20; i++) {
    const next = walk.step();
    assert.ok(next.x > 30 && next.x < 330 && next.y > 30 && next.y < 194);
    assert.ok(Math.hypot(next.x - p.x, next.y - p.y) < 5);
    if (i === 24 * 19 - 1) assert.notDeepEqual(next, start);
    p = next;
  }
});

test("null rays below the critical impact parameter fall in, those above escape", () => {
  const path = new Float64Array(10000);
  const last = (b) => path[trace(b, 0.002, path) - 1];
  assert.ok(last(critical - 0.01) > 0.49);
  assert.ok(last(critical + 0.01) < 0.001);
  // Recover the leading 4M/b deflection in the weak-field limit.
  const b = 1000;
  const n = trace(b, 0.0005, path);
  const phi = (n - 1 + path[n - 1] / (path[n - 2] - path[n - 1])) * 0.0005;
  assert.ok(Math.abs(phi - Math.PI - 4 / b) < 0.00002);
});

test("the camera and photon cover at least a half orbit across the full slider range", () => {
  for (let b = 57; b <= 120; b++) {
    const ray = lightPath(b / 10);
    assert.ok(ray.sweep >= Math.PI);
    for (const [w, h] of [
      [1440, 900],
      [390, 844],
      [740, 360],
    ]) {
      let prev = flight(ray, 0, w, h);
      for (let j = 1; j <= 530; j++) {
        const next = flight(ray, j / 1000, w, h);
        assert.ok(next.angle > prev.angle && next.yaw >= prev.yaw);
        assert.ok(next.x > 0 && next.x < w && next.y > 0 && next.y < h);
        assert.ok(Number.isFinite(next.tangent));
        prev = next;
      }
      assert.ok(prev.yaw >= Math.PI);
    }
  }
});

test("the flight shortcuts reach each question, city and profile in either motion mode", () => {
  for (const reduced of [false, true]) {
    for (const [beat, time] of beats.entries()) {
      const point = story(time * journeyEnd, reduced);
      assert.equal(point.beat, beat);
      assert.equal(point.opacity, 1);
    }
    for (let i = 0; i < cities.length; i++) {
      const point = story(cityTime(i) * journeyEnd, reduced);
      assert.equal(point.stop, i);
      assert.equal(point.part, 2);
    }
    assert.equal(story(portraitAt, reduced).profile, 1);
    assert.equal(story(1, reduced).part, 3);
  }
});

test("the five stops center the right pins and cross the date line continuously", () => {
  assert.deepEqual(
    cities.map((c) => c.name),
    ["Lalitpur", "Tokyo", "Waterville", "Heidelberg", "Hanover"],
  );
  cities.forEach((city, i) => {
    const stop = cityStop(cityTime(i));
    assert.equal(stop, i);
    const pos = project(city, camera(stop));
    assert.ok(Math.hypot(pos.x, pos.y, pos.z - 1) < 1e-9);
  });
  let last = project(cities[1], camera(0));
  for (let i = 0; i <= 1000; i++) {
    const pos = project(cities[1], camera(cityStop(i / 1000)));
    assert.ok(Math.hypot(pos.x - last.x, pos.y - last.y, pos.z - last.z) < 0.06);
    last = pos;
  }
});

test("three-body path has a fixed barycentre and all five paths loop smoothly", () => {
  const paths = traceOrbits();
  assert.equal(paths.length, 5);
  paths[0].forEach((_, i) => {
    const bodies = paths.slice(0, 3).map((path) => path[i]);
    assert.ok(Math.abs(bodies.reduce((s, b) => s + b.x, 0)) < 1e-10);
    assert.ok(Math.abs(bodies.reduce((s, b) => s + b.y, 0)) < 1e-10);
  });
  for (const path of paths.map(projectOrbit)) {
    assert.ok(path.every((p) => p.x > 0 && p.x < 1000 && p.y > 0 && p.y < 700 && p.scale > 0));
    assert.ok(path.some((p) => p.scale > 1) && path.some((p) => p.scale < 1));
    const distances = path.map(({ x, y }, i) =>
      Math.hypot(x - path[(i + 1) % path.length].x, y - path[(i + 1) % path.length].y),
    );
    assert.ok(Math.max(...distances) < 10);
  }
});

test("the assembler demo branches and halts after producing ten Fibonacci values", () => {
  let state = initialState;
  for (let i = 0; i < 68; i++) state = step(state);
  assert.equal(state.pc, program.length);
  assert.deepEqual(state.output, [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]);
  assert.equal(step(state), state);
});

test("every project has a stable anchor, a spectrum category and external resources", () => {
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length);
  for (const p of projects) {
    assert.ok(spectrum.some((s) => s.name === p.field));
    assert.ok(Object.keys(p.links).length);
    for (const url of Object.values(p.links)) assert.equal(new URL(url).protocol, "https:");
  }
});

test("each project preview has a thumbnail and a full-size source", () => {
  const asset = (path) => existsSync(new URL("../assets/" + path, import.meta.url));
  for (const { id } of projects) {
    assert.ok(asset("previews/thumb/" + id + ".webp"), id + " thumbnail");
    const original =
      id === "avaylable"
        ? asset("AvayLable Poster.png")
        : ["png", "jpg"].some((ext) => asset("previews/" + id + "." + ext));
    assert.ok(original, id + " original");
  }
});
