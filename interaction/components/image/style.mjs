// components/image/spec.md → CSS. Köşe "Radius `rounded-md`" cümlesinden, oran komponentten gelir.
export default function css(spec, v) {
  const radius = /Radius `(rounded-[\w-]+)`/.exec(spec.raw)[1];
  return `.tds-image { position: relative; display: grid; place-items: center; overflow: hidden; border-radius: ${v.radius(radius)}; background: var(--bg-subtle); color: var(--text-tertiary); }
/* absolute: kutunun boyunu oran belirler, görselin kendi yüksekliği değil. */
.tds-image > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
`;
}
