// Amer Karim Surface Tension and Capillarity - the force on a wire in a film, the surface tension behind it, the
// height a liquid climbs in a tube, the excess pressure inside a bubble or a drop, and the energy a new surface
// costs (no DOM)
(function (root) {
  'use strict';

  var G = 9.81;

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // a film has two surfaces, so the pull on a wire of length L is 2 T L
  function forceOnWire(opts) {
    var o = opts || {};
    var L = positive(o.lengthCm, 'طول السلك') / 100;
    var T = positive(o.tensionNm, 'التوتر السطحي');
    return {
      lengthM: L,
      tensionNm: T,
      forceN: 2 * T * L,
      forceMn: 2 * T * L * 1000
    };
  }

  function tensionFromForce(opts) {
    var o = opts || {};
    var L = positive(o.lengthCm, 'طول السلك') / 100;
    var F = positive(o.forceN, 'القوة');
    return {
      lengthM: L,
      tensionNm: F / (2 * L)
    };
  }

  function capillaryRise(opts) {
    var o = opts || {};
    var T = positive(o.tensionNm, 'التوتر السطحي');
    var theta = num(o.contactDeg, 'زاوية التلامس');
    if (theta < 0 || theta > 90) throw new Error('زاوية التلامس لازم تكون بين صفر و90 درجة لهذا القانون');
    var rho = positive(o.densityKgM3, 'كثافة السائل');
    var r = positive(o.radiusMm, 'نصف قطر الأنبوبة') / 1000;
    var h = 2 * T * Math.cos(theta * Math.PI / 180) / (rho * G * r);
    return {
      tensionNm: T,
      contactDeg: theta,
      densityKgM3: rho,
      radiusM: r,
      riseM: h,
      riseMm: h * 1000
    };
  }

  // a soap bubble has two surfaces, a drop or a bubble inside a liquid has one
  function excessPressure(opts) {
    var o = opts || {};
    var T = positive(o.tensionNm, 'التوتر السطحي');
    var r = positive(o.radiusMm, 'نصف القطر') / 1000;
    // the standard results already carry the factor of two: a soap bubble has two surfaces and gives 4T/r,
    // a drop or a bubble inside a liquid has one surface and gives 2T/r
    var surfaces = o.soapBubble === false ? 1 : 2;
    var p = 2 * surfaces * T / r;
    return {
      tensionNm: T,
      radiusM: r,
      surfaces: surfaces,
      pressurePa: p,
      kind: surfaces === 2 ? 'فقاعة صابون في الهواء (سطحان)' : 'قطرة أو فقاعة داخل سائل (سطح واحد)'
    };
  }

  function surfaceEnergy(opts) {
    var o = opts || {};
    var T = positive(o.tensionNm, 'التوتر السطحي');
    var a = positive(o.areaCm2, 'المساحة') / 10000;
    return {
      tensionNm: T,
      areaM2: a,
      energyJ: T * a
    };
  }

  var api = {
    G: G,
    forceOnWire: forceOnWire,
    tensionFromForce: tensionFromForce,
    capillaryRise: capillaryRise,
    excessPressure: excessPressure,
    surfaceEnergy: surfaceEnergy
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SurfaceTension = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);