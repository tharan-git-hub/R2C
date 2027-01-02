const CODE_GLYPHS = [
  { text: '{ }', top: '12%', left: '5%', size: '1.45rem', delay: '0s', duration: '24s' },
  { text: '=>', top: '20%', right: '7%', size: '1.35rem', delay: '-6s', duration: '28s' },
  { text: 'const fn = () =>', top: '42%', left: '3%', size: '0.78rem', delay: '-3s', duration: '32s' },
  { text: '</>', top: '54%', right: '5%', size: '1.25rem', delay: '-11s', duration: '26s' },
  { text: 'async / await', top: '76%', left: '6%', size: '0.78rem', delay: '-8s', duration: '30s' },
  { text: '::', top: '32%', right: '14%', size: '1.35rem', delay: '-4s', duration: '22s' },
  { text: 'return true;', top: '84%', right: '9%', size: '0.78rem', delay: '-14s', duration: '34s' },
  { text: '[ ...items ]', top: '66%', left: '14%', size: '0.75rem', delay: '-9s', duration: '29s' },
  { text: 'import { }', top: '16%', left: '22%', size: '0.75rem', delay: '-12s', duration: '31s' },
  { text: '/* r2c */', top: '88%', left: '42%', size: '0.75rem', delay: '-5s', duration: '27s' },
];

function NeuralBackground() {
  return (
    <div className="neural-bg" aria-hidden="true">
      {/* Slow-breathing ambient neon orange & neutral gray aurora glows */}
      <div className="aurora-blob aurora-blob-1" />
      <div className="aurora-blob aurora-blob-2" />
      <div className="aurora-blob aurora-blob-3" />

      {/* Linear-inspired infinite precision coordinate grid (slow diagonal pan) */}
      <div className="blueprint-mask">
        <div className="blueprint-grid" />
      </div>

      {/* Subtle orthogonal light-beam tracers gliding calmly along grid tracks */}
      <div className="tracer-layer">
        <span className="beam beam-h beam-h-1" />
        <span className="beam beam-h beam-h-2" />
        <span className="beam beam-v beam-v-1" />
        <span className="beam beam-v beam-v-2" />
      </div>

      {/* Subtle drifting code glyphs unique to R2C */}
      <div className="bg-glyphs">
        {CODE_GLYPHS.map((g) => (
          <span
            key={g.text}
            className="bg-glyph"
            style={{
              top: g.top,
              left: g.left,
              right: g.right,
              fontSize: g.size,
              animationDelay: g.delay,
              animationDuration: g.duration,
            }}
          >
            {g.text}
          </span>
        ))}
      </div>

      <div className="aurora-vignette" />
    </div>
  );
}

export default NeuralBackground;
