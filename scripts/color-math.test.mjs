import test from "node:test";
import assert from "node:assert/strict";
import { contrast, composite, oklab, distance } from "./color-math.mjs";
test("contrast endpoints and symmetry", () => {
  assert.equal(contrast("#000000", "#ffffff"), 21);
  assert.equal(contrast("#777777", "#777777"), 1);
  assert.equal(contrast("#abcdef", "#123456"), contrast("#123456", "#abcdef"));
});
test("alpha source-over endpoints and half white", () => {
  assert.equal(composite("#ffffff00", "#123456"), "#123456");
  assert.equal(composite("#ffffffff", "#123456"), "#ffffff");
  assert.equal(composite("#ffffff80", "#000000"), "#808080");
});
test("Oklab reference points and metric symmetry", () => {
  assert.deepEqual(oklab("#000000"), [0, 0, 0]);
  const white = oklab("#ffffff");
  assert(Math.abs(white[0] - 1) < 1e-6);
  assert(Math.abs(white[1]) < 1e-6 && Math.abs(white[2]) < 1e-6);
  assert.equal(distance("#123456", "#123456"), 0);
  assert.equal(distance("#123456", "#abcdef"), distance("#abcdef", "#123456"));
});
