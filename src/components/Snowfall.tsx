const FLAKE_COUNT = 36;

// Deterministic pseudo-random values so flakes stay stable across renders.
const seeded = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const flakes = Array.from({ length: FLAKE_COUNT }, (_, i) => ({
  left: seeded(i, 1) * 100,
  size: 3 + seeded(i, 2) * 5,
  duration: 9 + seeded(i, 3) * 12,
  delay: -seeded(i, 4) * 20,
  drift: (seeded(i, 5) - 0.5) * 80,
  opacity: 0.35 + seeded(i, 6) * 0.5,
}));

export const Snowfall = () => (
  <div className="snowfall" aria-hidden="true">
    {flakes.map((f, i) => (
      <span
        key={i}
        className="snowflake"
        style={{
          left: `${f.left}%`,
          width: f.size,
          height: f.size,
          opacity: f.opacity,
          animationDuration: `${f.duration}s`,
          animationDelay: `${f.delay}s`,
          ['--drift' as string]: `${f.drift}px`,
        }}
      />
    ))}
  </div>
);
