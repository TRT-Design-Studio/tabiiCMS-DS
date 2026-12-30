// tabii.js ve lab.js'in ortak hesapları.
(function () {
  const lin = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  const toLab = (hex) => {
    const [r, g, b] = lin(hex);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const fromLab = ([L, a, b]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return `#${[4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
      .map((x) => Math.min(1, Math.max(0, x))).map((x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)).map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')}`;
  };
  // Açıklık (0–1): üstündeki yazı açık mı koyu mu olacak
  const lightness = (hex) => toLab(hex)[0];
  // Tek renkten palet: verilen renk en yakın tona aynen oturur; ötekiler beyaza veya siyaha karışarak örnek paletin (like) açıklığına gelir.
  function ramp(hex, like) {
    const [L, a, b] = toLab(hex), steps = Object.keys(like), goal = steps.map((s) => lightness(like[s]));
    const at = goal.reduce((best, g, i) => (Math.abs(g - L) < Math.abs(goal[best] - L) ? i : best), 0);
    const colors = Object.fromEntries(steps.map((s, i) => {
      if (i === at) return [s, hex];
      const k = i < at ? (1 - goal[i]) / (1 - L) : goal[i] / L; // rengin payı
      return [s, fromLab([goal[i], a * k, b * k])];
    }));
    return { colors, step: steps[at] };
  }
  // Gölgenin ilk katmanı x, y'ye taşınır; alttaki katmanlar aynı oranda izler.
  const layers = (css) => css.split(/,\s*(?![^(]*\))/).map((l) => l.match(/^(-?[\d.]+)(?:px)? (-?[\d.]+)(?:px)? (.*)$/).slice(1)).map(([x, y, rest]) => [Number(x), Number(y), rest]);
  const offset = (css) => layers(css)[0].slice(0, 2);
  function moveShadow(css, x, y) {
    const ls = layers(css), y0 = ls[0][1], n = (v) => Math.round(v * 10) / 10;
    return ls.map(([, ly, rest]) => { const k = y0 ? ly / y0 : 1; return `${n(x * k)}px ${n(y * k)}px ${rest}`; }).join(', ');
  }
  window.LAB_KIT = { lightness, ramp, offset, moveShadow };
})();
