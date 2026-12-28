"use client";

import { useEffect, useRef, useState } from "react";

import { IconBell, IconChart, IconDevice, IconHome, IconList, IconPlus, IconSprout } from "@/components/Icons";
import { Mascot } from "@/components/Mascot";

const NAV = [
  { id: "overview", label: "Overview", icon: IconHome },
  { id: "history", label: "History", icon: IconChart },
  { id: "readings", label: "Readings", icon: IconList },
  { id: "log", label: "Add reading", icon: IconPlus },
  { id: "device", label: "Device", icon: IconDevice },
] as const;

export type SectionId = (typeof NAV)[number]["id"];

type ChromeProps = {
  active: SectionId;
  readingCount: number;
  onSelect: (id: SectionId) => void;
};

export function scrollToSection(id: SectionId) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function Sidebar({ active, readingCount, onSelect }: ChromeProps) {
  return (
    <aside className="hidden w-[280px] shrink-0 p-4 lg:block">
      <div className="sticky top-4 flex h-[calc(100vh-2rem)] flex-col overflow-y-auto rounded-[32px] bg-card p-5 shadow-card">
        <div className="flex items-center gap-3 px-1">
          <span className="grid h-12 w-12 place-items-center rounded-[18px] bg-leaf text-leaf-deep">
            <IconSprout className="h-7 w-7" />
          </span>
          <div>
            <p className="text-lg font-extrabold leading-none">Sokari</p>
            <p className="mt-1 text-xs font-semibold text-mute">Glucose log</p>
          </div>
        </div>

        <nav aria-label="Primary" className="mt-8 flex flex-col gap-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const selected = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-current={selected ? "location" : undefined}
                className={`flex items-center gap-3 rounded-full px-4 py-3 text-left text-sm font-bold transition duration-200 ${
                  selected ? "bg-leaf text-ink" : "text-mute hover:bg-mint hover:text-ink"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
                {item.id === "readings" && readingCount > 0 && (
                  <span className={`ml-auto rounded-full px-2 py-0.5 text-xs tabular-nums ${selected ? "bg-white" : "bg-mint text-ink"}`}>
                    {readingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-[24px] bg-butter p-4">
          <Mascot className="mx-auto h-28 w-28" />
          <p className="text-center text-sm font-extrabold">Shared patient log</p>
          <p className="mt-1 text-center text-xs leading-5 font-semibold text-ink/70">This screen refreshes every few seconds.</p>
        </div>
      </div>
    </aside>
  );
}

type HeaderProps = {
  subtitle: string;
  alert: boolean;
  notices: { title: string; detail: string }[];
  onAdd: () => void;
};

export function Header({ subtitle, alert, notices, onAdd }: HeaderProps) {
  const [panel, setPanel] = useState<"none" | "notices" | "profile">("none");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (panel === "none") return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setPanel("none");
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setPanel("none");
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [panel]);

  return (
    <header className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="mb-3 flex items-center gap-2 lg:hidden">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-leaf text-leaf-deep">
            <IconSprout className="h-6 w-6" />
          </span>
          <p className="text-base font-extrabold">Sokari</p>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Glucose log</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 font-semibold text-mute">{subtitle}</p>
      </div>

      <div ref={rootRef} className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onAdd}
          className="hidden rounded-full bg-coral px-5 py-3 text-sm font-extrabold text-white transition duration-200 hover:bg-coral-deep sm:inline-flex"
        >
          Add reading
        </button>
        <div className="relative">
          <button
            type="button"
            aria-label="Updates"
            aria-expanded={panel === "notices"}
            onClick={() => setPanel((current) => (current === "notices" ? "none" : "notices"))}
            className="relative grid h-12 w-12 place-items-center rounded-full bg-card text-ink shadow-card transition duration-200 hover:-translate-y-0.5"
          >
            <IconBell className="h-5 w-5" />
            {alert && <span className="absolute top-2.5 right-2.5 h-2.5 w-2.5 rounded-full bg-coral" />}
          </button>
          {panel === "notices" && (
            <div className="absolute right-0 z-30 mt-3 w-80 rounded-[24px] bg-card p-4 shadow-card">
              <p className="text-sm font-extrabold">Updates</p>
              <ul className="mt-3 space-y-3">
                {notices.map((notice) => (
                  <li key={notice.title} className="rounded-2xl bg-mint-2 px-3 py-3">
                    <p className="text-sm font-extrabold">{notice.title}</p>
                    <p className="mt-1 text-sm leading-5 font-semibold text-mute">{notice.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="relative">
          <button
            type="button"
            aria-label="Patient view"
            aria-expanded={panel === "profile"}
            onClick={() => setPanel((current) => (current === "profile" ? "none" : "profile"))}
            className="grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-leaf shadow-card transition duration-200 hover:-translate-y-0.5"
          >
            <Mascot className="h-14 w-14 translate-y-2" />
          </button>
          {panel === "profile" && (
            <div className="absolute right-0 z-30 mt-3 w-72 rounded-[24px] bg-card p-4 shadow-card">
              <p className="text-sm font-extrabold">Patient view</p>
              <p className="mt-2 text-sm leading-6 font-semibold text-mute">
                This prototype has no accounts. You are looking at the shared glucose log.
              </p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function MobileNav({ active, onSelect }: ChromeProps) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-[28px] bg-card px-1 py-2 shadow-card lg:hidden"
    >
      {NAV.map((item) => {
        const Icon = item.icon;
        const selected = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            aria-current={selected ? "location" : undefined}
            className="flex flex-col items-center gap-1 text-[10px] font-extrabold"
          >
            <span className={`grid h-9 w-9 place-items-center rounded-full transition duration-200 ${selected ? "bg-leaf text-ink" : "text-mute"}`}>
              <Icon className="h-5 w-5" />
            </span>
            <span className={selected ? "text-ink" : "text-mute"}>{item.id === "log" ? "Log" : item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
