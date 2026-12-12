import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import S from '../lib.js';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const libSource = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');

function close(actual, expected, tolerance, what) {
  assert.ok(Math.abs(actual - expected) <= Math.abs(expected) * tolerance,
    `${what}: expected about ${expected}, got ${actual}`);
}

test('the pull on a wire in a film, and the tension behind it', () => {
  const r = S.forceOnWire({ lengthCm: 5, tensionNm: 0.072 });
  close(r.lengthM, 0.05, 1e-12, 'five centimetres');
  close(r.forceN, 0.0072, 1e-9, 'two surfaces, so twice the product');
  close(r.forceMn, 7.2, 1e-9, 'in millinewtons');
  const longer = S.forceOnWire({ lengthCm: 10, tensionNm: 0.072 });
  close(longer.forceN, 0.0144, 1e-9, 'twice the length, twice the force');
  const back = S.tensionFromForce({ lengthCm: 5, forceN: 0.0072 });
  close(back.tensionNm, 0.072, 1e-9, 'and back again');
});

test('the height a liquid climbs in a narrow tube', () => {
  const water = S.capillaryRise({ tensionNm: 0.072, contactDeg: 0, densityKgM3: 1000, radiusMm: 0.5 });
  close(water.riseMm, 29.358, 1e-3, 'water in half a millimetre');
  close(water.radiusM, 0.0005, 1e-12, 'the radius in metres');
  const wider = S.capillaryRise({ tensionNm: 0.072, contactDeg: 0, densityKgM3: 1000, radiusMm: 1 });
  close(wider.riseMm, water.riseMm / 2, 1e-9, 'twice the radius climbs half as far');
  const wetting = S.capillaryRise({ tensionNm: 0.072, contactDeg: 60, densityKgM3: 1000, radiusMm: 0.5 });
  close(wetting.riseMm, water.riseMm * 0.5, 1e-6, 'a contact angle of 60 degrees halves it');
});

test('the excess pressure inside a bubble and inside a drop', () => {
  const soap = S.excessPressure({ tensionNm: 0.025, radiusMm: 20 });
  close(soap.pressurePa, 5, 1e-9, 'a soap bubble is four T over r');
  assert.equal(soap.surfaces, 2);
  assert.match(soap.kind, /سطحان/);
  const drop = S.excessPressure({ tensionNm: 0.025, radiusMm: 20, soapBubble: false });
  close(drop.pressurePa, 2.5, 1e-9, 'a drop is two T over r, half the bubble');
  assert.equal(drop.surfaces, 1);
  const small = S.excessPressure({ tensionNm: 0.07, radiusMm: 10 });
  close(small.pressurePa, 28, 1e-9, 'a smaller bubble holds a higher pressure');
  const smaller = S.excessPressure({ tensionNm: 0.07, radiusMm: 5 });
  close(smaller.pressurePa, small.pressurePa * 2, 1e-9, 'half the radius, twice the pressure');
});

test('the energy a new surface costs', () => {
  const e = S.surfaceEnergy({ tensionNm: 0.072, areaCm2: 10 });
  close(e.areaM2, 0.001, 1e-12, 'ten square centimetres');
  close(e.energyJ, 7.2e-5, 1e-9, 'the energy in joules');
  const double = S.surfaceEnergy({ tensionNm: 0.072, areaCm2: 20 });
  close(double.energyJ, 2 * e.energyJ, 1e-12, 'twice the area, twice the energy');
});

test('the numbers hang together', () => {
  // the pressure a soap bubble holds is the force of its own film over its area
  const r = 0.02, T = 0.025;
  const bubble = S.excessPressure({ tensionNm: T, radiusMm: r * 1000 });
  close(bubble.pressurePa, 4 * T / r, 1e-12, 'four T over r');
  // and the tension recovered from a wire and the force that wire feels is the tension we started with
  const wire = S.forceOnWire({ lengthCm: 4, tensionNm: 0.05 });
  close(S.tensionFromForce({ lengthCm: 4, forceN: wire.forceN }).tensionNm, 0.05, 1e-12, 'a round trip');
  assert.equal(S.G, 9.81);
});

test('the water case the textbook uses', () => {
  const water = S.capillaryRise({ tensionNm: 0.072, contactDeg: 0, densityKgM3: 1000, radiusMm: 0.2 });
  close(water.riseMm, 73.394, 1e-3, 'a fifth of a millimetre climbs about seven centimetres');
  assert.ok(water.riseM > 0.07 && water.riseM < 0.074);
});

test('what the tool refuses instead of guessing', () => {
  assert.throws(() => S.forceOnWire({ lengthCm: 0, tensionNm: 0.072 }), /أكبر من صفر/);
  assert.throws(() => S.forceOnWire({ lengthCm: 5, tensionNm: -1 }), /أكبر من صفر/);
  assert.throws(() => S.tensionFromForce({ lengthCm: 5, forceN: 0 }), /أكبر من صفر/);
  assert.throws(() => S.capillaryRise({ tensionNm: 0.072, contactDeg: 120, densityKgM3: 1000, radiusMm: 1 }), /بين صفر و90/);
  assert.throws(() => S.capillaryRise({ tensionNm: 0.072, contactDeg: 0, densityKgM3: 0, radiusMm: 1 }), /أكبر من صفر/);
  assert.throws(() => S.capillaryRise({ tensionNm: 'abc', contactDeg: 0, densityKgM3: 1000, radiusMm: 1 }), /لازم يكون رقم/);
  assert.throws(() => S.excessPressure({ tensionNm: 0.025, radiusMm: 0 }), /أكبر من صفر/);
  assert.throws(() => S.surfaceEnergy({ tensionNm: 0.072, areaCm2: -5 }), /أكبر من صفر/);
});

test('the library on its own with no module around it, and the page wired to it', () => {
  const sandbox = {};
  vm.runInNewContext(libSource, sandbox);
  assert.ok(sandbox.SurfaceTension, 'the global was not defined in a bare context');
  const bare = sandbox.SurfaceTension;
  close(bare.forceOnWire({ lengthCm: 5, tensionNm: 0.072 }).forceN, 0.0072, 1e-9, 'the same answer either way');
  close(bare.excessPressure({ tensionNm: 0.025, radiusMm: 20 }).pressurePa, 5, 1e-9, 'and the same pressure');

  assert.match(page, /src="lib\.js"/);
  assert.match(page, /Amer Karim/);
  assert.match(page, /window\.SurfaceTension/);
  assert.match(page, /class="ltr"/);
  assert.match(page, /unicode-bidi/);
  assert.match(page, /dir="rtl"/);
  const used = new Set();
  for (const m of page.matchAll(/\bS\.([A-Za-z]+)\(/g)) used.add(m[1]);
  assert.ok(used.size >= 4, 'the page barely calls the library');
  for (const name of used) {
    assert.equal(typeof S[name], 'function', `the page calls S.${name} and the library has no such function`);
  }
  for (const id of ['wireout', 'capout', 'pressout', 'energyout']) {
    assert.match(page, new RegExp('id="' + id + '"'), `the page has no ${id} box`);
  }
  const cells = [...page.matchAll(/ltr\([^;\n]*\)/g)].map((m) => m[0]);
  assert.ok(cells.length >= 3, 'the page prints too few values');
  for (const cell of cells) {
    assert.doesNotMatch(cell, /ltr\(f\([^)]*\)\)\s*\+ '/, `a unit sits outside its span: ${cell}`);
  }
});