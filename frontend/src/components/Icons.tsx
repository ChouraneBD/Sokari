import type { ReactNode } from "react";

type IconProps = {
  className?: string;
};

function Glyph({ className = "h-5 w-5", children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function IconHome({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M4.5 10.8 12 4.5l7.5 6.3V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.2H9V20.5H6A1.5 1.5 0 0 1 4.5 19v-8.2Z" />
    </Glyph>
  );
}

export function IconChart({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M4 16.5 9 11l3.2 3.2L20 7" />
      <path d="M15 7h5v5" />
    </Glyph>
  );
}

export function IconList({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M8 7h11" />
      <path d="M8 12h11" />
      <path d="M8 17h11" />
      <circle cx="4.5" cy="7" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="12" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="17" r="0.8" fill="currentColor" stroke="none" />
    </Glyph>
  );
}

export function IconPlus({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8.5v7" />
      <path d="M8.5 12h7" />
    </Glyph>
  );
}

export function IconDevice({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <rect x="7" y="3.5" width="10" height="17" rx="3" />
      <path d="M10 17.5h4" />
    </Glyph>
  );
}

export function IconBell({ className }: IconProps) {
  return (
    <Glyph className={className}>
      <path d="M6.2 16.5h11.6c-.8-1.1-1.3-2.2-1.3-4.2V10a4.5 4.5 0 0 0-9 0v2.3c0 2-.5 3.1-1.3 4.2Z" />
      <path d="M10 16.6a2 2 0 0 0 4 0" />
    </Glyph>
  );
}

export function IconSprout({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className ?? "h-6 w-6"} aria-hidden="true">
      <path d="M12 20.5c.2-5 2.2-7.4 7.5-8.2C18.2 7 14.6 4.8 12 3.5 9.4 4.8 5.8 7 4.5 12.3 9.8 13.1 11.8 15.5 12 20.5Z" fill="currentColor" />
      <path d="M12 20.5c0-5.2 1.6-7.6 6.2-8.4" fill="none" stroke="#f4fbeb" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
