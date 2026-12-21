import { test } from "node:test";
import assert from "node:assert/strict";
import { draw, initial, motifs, sizes, themes } from "../src/artwork.ts";

function proof() {
  const labels = [],
    images = [];
  const ctx = new Proxy(
    {
      measureText: (t) => ({ width: t.length * 12 }),
      fillText: (t) => labels.push(t),
      drawImage: (...args) => images.push(args),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    },
    { get: (obj, key) => obj[key] ?? (() => {}) },
  );
  return { labels, images, canvas: { getContext: () => ctx } };
}
test("every art direction uses the exported size and copy", () => {
  sizes.forEach(({ width, height }, size) =>
    motifs.forEach((_, motif) =>
      themes.forEach((_, theme) => {
        const { labels, canvas } = proof();
        draw(canvas, { ...initial, size, motif, theme }, null);
        assert.deepEqual([canvas.width, canvas.height], [width, height]);
        assert.ok(labels.includes(initial.title));
        assert.equal(labels.length, 4);
      }),
    ),
  );
});
test("photographs fill the format without stretching", () => {
  const { canvas, images } = proof();
  draw(canvas, initial, { naturalWidth: 400, naturalHeight: 200 });
  const [, x, y, w, h] = images[0];
  assert.equal(w / h, 2);
  assert.ok(x <= 0 && y <= 0 && w >= canvas.width && h >= canvas.height);
});
