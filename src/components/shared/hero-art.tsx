import { BadgeCheck, Star } from 'lucide-react';

/**
 * Original editorial illustration for the homepage hero (HOME-01/HOME-04):
 * a readable corner with a second-hand armchair, lamp, books and plant.
 * Pure SVG/CSS — no stock photography and no colour gradients.
 */
export function HeroArt() {
  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[34rem] group hover:-translate-y-1 transition-transform"
    >
      <div
        className="absolute inset-[9%] -rotate-3 rounded-[3rem] bg-secondary"
        aria-hidden="true"
      />
      <div
        className="absolute top-[5%] right-[6%] size-20 rounded-full bg-highlight sm:size-24"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-[9%] left-[2%] size-16 rotate-12 rounded-[1.4rem] bg-accent-soft sm:size-20"
        aria-hidden="true"
      />

      <div className="absolute inset-x-[8%] top-[9%] bottom-[11%] overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-lift">
        <svg
          viewBox="0 0 520 480"
          className="size-full"
          role="img"
          aria-label="Illustration of a cosy corner with a reading chair, side table and lamp, stacked books and a potted plant."
        >
          {/* Floor and rug */}
          <rect x="0" y="0" width="520" height="356" fill="#f3eee2" />
          <rect x="0" y="356" width="520" height="124" fill="#e8e0cf" />
          <ellipse cx="266" cy="402" rx="214" ry="46" fill="#d6e0d1" />

          {/* Wall art and sun motif */}
          <circle
            cx="258"
            cy="96"
            r="58"
            fill="none"
            stroke="#e3b04b"
            strokeWidth="2"
            strokeDasharray="4 9"
            opacity="0.65"
          />
          <circle cx="258" cy="96" r="40" fill="#e3b04b" opacity="0.92" />
          <g>
            <rect
              x="70"
              y="62"
              width="82"
              height="104"
              rx="12"
              fill="#fffdf8"
              stroke="#d5cfc0"
              strokeWidth="2"
            />
            <rect x="82" y="74" width="58" height="80" rx="7" fill="#e7ebe2" />
            <path
              d="M92 138c0-12 8-20 19-20s19 8 19 20Z"
              fill="#ad4824"
              transform="translate(0 -10)"
            />
            <circle cx="111" cy="98" r="9" fill="#123f35" />
          </g>

          {/* Side table and lamp */}
          <g>
            <ellipse cx="436" cy="374" rx="34" ry="10" fill="#b98a2e" />
            <rect x="432" y="256" width="8" height="118" fill="#b98a2e" />
            <ellipse cx="436" cy="252" rx="54" ry="15" fill="#123f35" />
            <ellipse cx="436" cy="247" rx="7" ry="4" fill="#e3b04b" />
            <rect x="433" y="196" width="6" height="52" rx="3" fill="#123f35" />
            <path d="M404 200h64l-14-54h-36Z" fill="#e3b04b" />
            <path d="M412 184h48" stroke="#f7f4ed" strokeWidth="3" opacity="0.55" />
          </g>

          {/* Armchair */}
          <g>
            <rect x="160" y="322" width="14" height="46" rx="5" fill="#8a5a3c" />
            <rect x="336" y="322" width="14" height="46" rx="5" fill="#8a5a3c" />
            <rect x="168" y="146" width="164" height="154" rx="48" fill="#123f35" />
            <rect
              x="198"
              y="170"
              width="106"
              height="82"
              rx="28"
              fill="#ad4824"
              transform="rotate(-4 251 211)"
            />
            <rect x="146" y="248" width="208" height="74" rx="30" fill="#1b5346" />
            <rect x="122" y="212" width="46" height="108" rx="23" fill="#0f342c" />
            <rect x="342" y="212" width="46" height="108" rx="23" fill="#0f342c" />
            <path
              d="M166 276c52 12 132 12 186 0"
              stroke="#f7f4ed"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.18"
            />
          </g>

          {/* Stacked books + plant */}
          <g>
            <rect x="42" y="366" width="126" height="19" rx="5" fill="#ad4824" />
            <rect x="50" y="348" width="112" height="19" rx="5" fill="#e3b04b" />
            <rect x="58" y="330" width="98" height="19" rx="5" fill="#123f35" />
            <rect x="68" y="358" width="96" height="4" rx="2" fill="#f7f4ed" opacity="0.45" />
            <rect x="76" y="340" width="82" height="4" rx="2" fill="#123f35" opacity="0.3" />
            <path d="M89 286h42l-7 44H96Z" fill="#ad4824" />
            <path d="M110 288c-4-28-18-42-36-48 8 18 16 34 32 48Z" fill="#1b5346" />
            <path d="M112 288c2-30 14-48 34-58-6 24-14 40-30 58Z" fill="#246b4a" />
            <path d="M111 288c-16-16-24-30-26-50 16 12 24 26 30 50Z" fill="#3c7c63" />
          </g>

          {/* Small details */}
          <circle cx="470" cy="92" r="5" fill="#ad4824" />
          <circle cx="488" cy="110" r="3" fill="#123f35" opacity="0.4" />
          <path d="M64 206l6 14 14 6-14 6-6 14-6-14-14-6 14-6Z" fill="#e3b04b" opacity="0.85" />
        </svg>
      </div>

      <div className="absolute bottom-[12%] -left-1 flex max-w-[15rem] items-center gap-3 rounded-2xl border border-border bg-card px-3.5 py-3 shadow-lift sm:left-0 sm:px-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
          <BadgeCheck className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[0.62rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Seller checks
          </p>
          <p className="text-sm leading-tight font-semibold text-foreground">
            Reviewed before listing
          </p>
        </div>
      </div>

      <div className="absolute top-[15%] -right-1 flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 shadow-lift sm:right-0">
        <Star className="size-4 fill-highlight text-highlight" aria-hidden="true" />
        <span className="text-xs font-semibold text-foreground">Community reviews</span>
      </div>
    </div>
  );
}
