import { useTet } from "@/lib/tet-context";

const PETALS = [
  { id: 1, left: "4%", delay: "0s", duration: "13s", size: 12, kind: "mai" as const },
  { id: 2, left: "14%", delay: "3.2s", duration: "15s", size: 10, kind: "dao" as const },
  { id: 3, left: "26%", delay: "6.5s", duration: "12s", size: 13, kind: "mai" as const },
  { id: 4, left: "39%", delay: "1.8s", duration: "16s", size: 11, kind: "dao" as const },
  { id: 5, left: "53%", delay: "4.6s", duration: "14s", size: 12, kind: "mai" as const },
  { id: 6, left: "67%", delay: "7.8s", duration: "13.5s", size: 10, kind: "dao" as const },
  { id: 7, left: "78%", delay: "2.4s", duration: "15.5s", size: 13, kind: "mai" as const },
  { id: 8, left: "89%", delay: "5.2s", duration: "12.5s", size: 11, kind: "dao" as const },
  { id: 9, left: "95%", delay: "8.9s", duration: "14.5s", size: 10, kind: "mai" as const },
];

/** Ambient slow-drifting Mai & Dao blossoms across the viewport (pointer-events-none). */
export function TetAmbientPetals() {
  const { enabled } = useTet();
  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
      aria-hidden="true"
    >
      {PETALS.map((petal) => (
        <span
          key={petal.id}
          className="tet-petal absolute -top-6 opacity-0"
          style={{
            left: petal.left,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
          }}
        >
          <svg
            width={petal.size}
            height={petal.size}
            viewBox="0 0 24 24"
            fill="none"
          >
            {petal.kind === "mai" ? (
              <g>
                <circle cx="12" cy="6" r="4.5" fill="#FACC15" fillOpacity="0.88" />
                <circle cx="17.7" cy="10.2" r="4.5" fill="#FBBF24" fillOpacity="0.88" />
                <circle cx="15.5" cy="16.8" r="4.5" fill="#FACC15" fillOpacity="0.88" />
                <circle cx="8.5" cy="16.8" r="4.5" fill="#FBBF24" fillOpacity="0.88" />
                <circle cx="6.3" cy="10.2" r="4.5" fill="#FACC15" fillOpacity="0.88" />
                <circle cx="12" cy="12" r="2.6" fill="#D97706" />
              </g>
            ) : (
              <g>
                <circle cx="12" cy="6" r="4.5" fill="#FDA4AF" fillOpacity="0.85" />
                <circle cx="17.7" cy="10.2" r="4.5" fill="#FB7185" fillOpacity="0.82" />
                <circle cx="15.5" cy="16.8" r="4.5" fill="#FDA4AF" fillOpacity="0.85" />
                <circle cx="8.5" cy="16.8" r="4.5" fill="#FB7185" fillOpacity="0.82" />
                <circle cx="6.3" cy="10.2" r="4.5" fill="#FDA4AF" fillOpacity="0.85" />
                <circle cx="12" cy="12" r="2.2" fill="#FDE047" />
              </g>
            )}
          </svg>
        </span>
      ))}
    </div>
  );
}

/** Crafted SVG Vietnamese Apricot Blossom (Hoa Mai) branch & Golden Lanterns for Hero Banner. */
export function TetHeroArtwork() {
  const { enabled } = useTet();
  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle Traditional Brocade Gold Lattice */}
      <div className="bg-tet-lattice absolute inset-0 opacity-25" />

      {/* Warm Golden Aura */}
      <div className="absolute -top-20 -right-16 size-80 rounded-full bg-amber-400/20 blur-3xl" />
      <div className="absolute -bottom-24 -left-16 size-64 rounded-full bg-red-500/20 blur-3xl" />

      {/* Bottom-right Apricot Blossom Branch (Hoa Mai Vàng) in open hero space */}
      <svg
        className="absolute right-0 -bottom-2 hidden w-64 opacity-95 sm:block lg:w-72"
        viewBox="0 0 280 120"
        fill="none"
      >
        {/* Main sweeping branch from bottom-right */}
        <path
          d="M285 112 C238 96, 196 78, 148 76 C112 74, 82 86, 48 94"
          stroke="#F59E0B"
          strokeOpacity="0.6"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M224 90 C206 66, 186 48, 158 34"
          stroke="#F59E0B"
          strokeOpacity="0.48"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M168 76 C152 60, 134 52, 114 48"
          stroke="#F59E0B"
          strokeOpacity="0.42"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Golden Mai Blossoms */}
        {[
          { x: 238, y: 88, s: 1.08 },
          { x: 196, y: 66, s: 0.94 },
          { x: 158, y: 36, s: 0.78 },
          { x: 146, y: 76, s: 0.88 },
          { x: 112, y: 48, s: 0.68 },
          { x: 84, y: 86, s: 0.72 },
          { x: 262, y: 58, s: 0.76 },
        ].map((flower, idx) => (
          <g
            key={idx}
            transform={`translate(${flower.x}, ${flower.y}) scale(${flower.s})`}
          >
            <circle cx="0" cy="-7" r="5" fill="#FDE047" />
            <circle cx="6.7" cy="-2.2" r="5" fill="#FACC15" />
            <circle cx="4.1" cy="5.7" r="5" fill="#FDE047" />
            <circle cx="-4.1" cy="5.7" r="5" fill="#FACC15" />
            <circle cx="-6.7" cy="-2.2" r="5" fill="#FDE047" />
            <circle cx="0" cy="0" r="2.8" fill="#B45309" />
            <circle cx="0" cy="0" r="1.2" fill="#FEF08A" />
          </g>
        ))}

        {/* Small golden buds */}
        <circle cx="212" cy="96" r="3" fill="#FDE047" fillOpacity="0.88" />
        <circle cx="176" cy="52" r="2.6" fill="#FACC15" fillOpacity="0.82" />
        <circle cx="60" cy="92" r="2.6" fill="#FDE047" fillOpacity="0.78" />
      </svg>

      {/* Hanging Red & Gold Lantern (tucked cleanly top-right) */}
      <svg
        className="tet-lantern-sway absolute -top-1 right-2 hidden w-8 origin-top opacity-95 xl:block"
        viewBox="0 0 48 112"
        fill="none"
      >
        <line x1="24" y1="0" x2="24" y2="20" stroke="#FCD34D" strokeWidth="1.5" />
        <rect x="17" y="18" width="14" height="5" rx="2" fill="#F59E0B" />
        <ellipse cx="24" cy="44" rx="16" ry="22" fill="#DC2626" stroke="#FCD34D" strokeWidth="1.4" />
        <ellipse cx="24" cy="44" rx="9" ry="21.5" stroke="#FDE047" strokeOpacity="0.6" strokeWidth="1" />
        <rect x="17" y="64" width="14" height="5" rx="2" fill="#F59E0B" />
        <line x1="24" y1="69" x2="24" y2="96" stroke="#FCD34D" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="71" x2="18" y2="90" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="28" y1="71" x2="30" y2="90" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="24" cy="44" r="4" fill="#FDE047" fillOpacity="0.9" />
      </svg>
    </div>
  );
}
