// Copyright (c) 2026 tuaninhit. All rights reserved.
// Oklab conversion equations: https://bottosson.github.io/posts/oklab/
export const rgb = (color) =>
  color
    .slice(1, 7)
    .match(/../g)
    .map((v) => parseInt(v, 16) / 255);
export const linear = (v) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
export const luminance = (color) =>
  rgb(color)
    .map(linear)
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
// Approximate CSS source-over in encoded sRGB; result is rounded to 8 bits.
export function composite(overlay, background) {
  if (overlay.length === 7) return overlay;
  const alpha = parseInt(overlay.slice(7), 16) / 255;
  const base = rgb(background);
  return (
    "#" +
    rgb(overlay)
      .map((v, i) =>
        Math.round(255 * (v * alpha + base[i] * (1 - alpha)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
export function oklab(color) {
  const [r, g, b] = rgb(color).map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
export const distance = (a, b) =>
  Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]));
