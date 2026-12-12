# Amer Karim — Surface Tension and Capillarity

The pull a film puts on a wire, the tension behind it, the height a liquid climbs in a narrow tube, the excess
pressure inside a bubble or a drop, and the energy a new surface costs. Written for the fluids chapter of the
Thanawiya physics course, next to the viscosity page already on this account.

Live page: <https://amerkarim8.github.io/Amer-Karim-Surface-Tension-and-Capillarity/>

Repo: <https://github.com/amerkarim8/Amer-Karim-Surface-Tension-and-Capillarity>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **A wire in a film.** The film has two surfaces, so the force is 2 T L, and the page says so in a row of its
  own rather than leaving the factor of two to be remembered. It also goes the other way, from a measured force
  back to the tension.
- **Capillarity.** h = 2 T cos θ / (ρ g r), with the contact angle, the density and the radius all visible, and
  the result in millimetres and in metres. The tests check that doubling the radius halves the climb and that a
  contact angle of sixty degrees halves it again.
- **The excess pressure.** A soap bubble has two surfaces and holds 4 T / r; a drop or a bubble inside a liquid
  has one surface and holds 2 T / r. The page says which one it is using, so the factor of two is never a guess.
- **The energy of a new surface.** E = T ΔA, with the area converted from square centimetres.

## The relations, written down so the code can be checked against it

| Quantity | Relation |
| --- | --- |
| force on a wire | F = 2 T L |
| capillary rise | h = 2 T cos θ / (ρ g r) |
| soap bubble | Δp = 4 T / r |
| drop or bubble in a liquid | Δp = 2 T / r |
| surface energy | E = T ΔA |

The only constant in the library is g = 9.81 m/s².

## A mistake of mine the code caught

I first wrote the excess pressure as `surfaces × T / r`, which gives 2 T / r for a soap bubble and T / r for a
drop: every answer off by a factor of two, and a soap bubble that would have held half the pressure it really
does. The standard results already carry that factor. The line now reads `2 × surfaces × T / r` with a comment
saying why, and the tests pin the soap bubble at 5 Pa and the drop at 2.5 Pa for a 20 mm radius at 0.025 N/m.

## Tests

```bash
npm test
```

Eight groups, no dependencies:

1. the pull on a wire in a film, and the tension recovered from it
2. the height a liquid climbs, including twice the radius and a sixty degree contact angle
3. the excess pressure inside a bubble and inside a drop, including a smaller bubble holding more pressure
4. the energy a new surface costs
5. the numbers hanging together: four T over r for a bubble, and a round trip through the wire relations
6. the water case a textbook uses, a fifth of a millimetre climbing about seven centimetres
7. what the tool refuses instead of guessing: zero lengths, tensions, densities, radii and areas, a contact
   angle above ninety degrees, a non-numeric entry
8. the library on its own in a bare context with no module around it, the page wired to the functions it
   actually calls, and a check that no unit is printed outside its number's span

CI runs the suite on Node 18, 20 and 22, syntax-checks the library, and checks that the page still loads
`lib.js` and still calls the library.

## Files

- `lib.js` — the five relations and the refusals. No DOM, usable from Node.
- `index.html` — the page. Arabic right to left, with every value and its unit inside one left-to-right span.
- `test/surface-tension.test.mjs` — the suite.

## Licence

MIT, Amer Karim, 2026.