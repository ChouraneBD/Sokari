type MascotProps = {
  className?: string;
};

export function Mascot({ className }: MascotProps) {
  return (
    <svg viewBox="0 0 280 300" className={className} aria-hidden="true">
      <ellipse cx="146" cy="272" rx="72" ry="14" fill="#d5eeb4" />
      <path d="M214 64l3.2 8.2 8.2 3.2-8.2 3.2-3.2 8.2-3.2-8.2-8.2-3.2 8.2-3.2z" fill="#f15f24" />
      <g transform="rotate(-36 86 176)">
        <rect x="38" y="162" width="70" height="28" rx="14" fill="#b6e85c" />
        <circle cx="44" cy="176" r="15" fill="#fff6ea" />
      </g>
      <ellipse cx="154" cy="168" rx="80" ry="76" fill="#c8f26e" />
      <ellipse cx="154" cy="186" rx="50" ry="44" fill="#f7fcee" />
      <ellipse cx="126" cy="238" rx="24" ry="13" fill="#b6e85c" />
      <ellipse cx="184" cy="238" rx="24" ry="13" fill="#b6e85c" />
      <circle cx="128" cy="156" r="8" fill="#2a2a2a" />
      <circle cx="176" cy="156" r="8" fill="#2a2a2a" />
      <circle cx="131" cy="153" r="2.6" fill="#ffffff" />
      <circle cx="179" cy="153" r="2.6" fill="#ffffff" />
      <path d="M134 180c8 14 30 14 38 0" fill="none" stroke="#2a2a2a" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="110" cy="176" r="9" fill="#ffb089" />
      <circle cx="196" cy="176" r="9" fill="#ffb089" />
      <path d="M154 98c1-16 4-28 6-38" fill="none" stroke="#2f7a32" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="140" cy="68" rx="16" ry="9" transform="rotate(-32 140 68)" fill="#2f7a32" />
      <ellipse cx="172" cy="62" rx="16" ry="9" transform="rotate(26 172 62)" fill="#4ea34a" />
    </svg>
  );
}
