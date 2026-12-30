"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getSavedLanguage, translate, type NexoraLanguage } from "../../lib/i18n";

type NavItem = { id: string; label: string; href: string; icon: React.ReactNode };

const items: NavItem[] = [
  { id: "inicio", label: "Início", href: "/", icon: <><path d="m3 10 9-7 9 7"/><path d="M5 9v12h5v-7h4v7h5V9"/></> },\n  { id: "pesquisar", label: "Pesquisar", href: "/pesquisar", icon: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></> },
  { id: "reels", label: "Reels", href: "/reels", icon: <><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 8 6 4-6 4z"/><path d="m7 4 3 4M15 4l3 4"/></> },
  { id: "criar", label: "Criar", href: "/creator-studio", icon: <path d="M12 5v14M5 12h14"/> },
  { id: "loja", label: "Loja", href: "/loja", icon: <><path d="M3 10h18l-1.4-5H4.4L3 10Z"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></> },
  { id: "perfil", label: "Perfil", href: "/perfil", icon: <><circle cx="12" cy="8" r="3.5"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></> },
];

export default function PrimaryNav({ active }: { active: "inicio" | "pesquisar" | "reels" | "mensagens" | "perfil" | "loja" | "pulse" | "global" | "nexi" }) {
  const [language, setLanguage] = useState<NexoraLanguage>("pt-BR");
  const [expanded, setExpanded] = useState(true);
  const touchStartY = useRef<number | null>(null);
  const gestureHandled = useRef(false);
  const handleTouchEnd = (event: React.TouchEvent<HTMLButtonElement>) => {
    const start = touchStartY.current;
    const end = event.changedTouches[0]?.clientY;
    touchStartY.current = null;
    if (start === null || end === undefined) return;
    const delta = end - start;
    if (delta <= -18) { gestureHandled.current = true; setExpanded(true); }
    else if (delta >= 18) { gestureHandled.current = true; setExpanded(false); }
  };
  useEffect(() => {
    let collapseTimer: number | undefined;
    const collapseAfterHint = () => {
      if (collapseTimer !== undefined) window.clearTimeout(collapseTimer);
      collapseTimer = window.setTimeout(() => setExpanded(false), 5000);
    };
    const onIntroFinished = () => collapseAfterHint();
    const bootTimer = window.setTimeout(() => {
      let introActive = false;
      try { introActive = window.sessionStorage.getItem("nexora-intro-active") === "1"; } catch {}
      if (introActive) window.addEventListener("nexora:intro-finished", onIntroFinished, { once: true });
      else collapseAfterHint();
    }, 0);
    return () => {
      window.clearTimeout(bootTimer);
      if (collapseTimer !== undefined) window.clearTimeout(collapseTimer);
      window.removeEventListener("nexora:intro-finished", onIntroFinished);
    };
  }, []);
  useEffect(() => {
    setLanguage(getSavedLanguage());
    const updateLanguage = () => {
      setLanguage(getSavedLanguage());
    };
    window.addEventListener("nexora-language-change", updateLanguage);
    window.addEventListener("storage", updateLanguage);
    return () => {
      window.removeEventListener("nexora-language-change", updateLanguage);
      window.removeEventListener("storage", updateLanguage);
    };
  }, []);
  const labels: Record<string, string> = { inicio: "home", pesquisar: "search", reels: "reels", criar: "create", loja: "store", perfil: "profile", pulse: "pulse", nexi: "nexi" };
  // Mensagens é uma área independente e nunca deve exibir a navegação inferior.
  if (active === "mensagens") return null;
  return <nav className={`nexora-primary-nav ${expanded ? "is-expanded" : "is-collapsed"}`} aria-label={translate(language, "mainNavigation")}>
    <button type="button" className="nexora-nav-handle" aria-label={expanded ? "Recolher navegação" : "Expandir navegação"} aria-expanded={expanded} onClick={() => { if (gestureHandled.current) { gestureHandled.current = false; return; } setExpanded(current => !current); }} onTouchStart={event => { touchStartY.current = event.touches[0]?.clientY ?? null; }} onTouchEnd={handleTouchEnd} onKeyDown={event => { if (event.key === "ArrowUp") setExpanded(true); if (event.key === "ArrowDown" || event.key === "Escape") setExpanded(false); }}><span /></button>
    {items.map((item) => {
      const label = translate(language, labels[item.id] || item.id);
      return <Link key={item.id} href={item.href} className={`nexora-nav-item ${item.id === active ? "active" : ""} ${item.id === "criar" ? "create" : ""}`} aria-current={item.id === active ? "page" : undefined} aria-label={label}>
        <span className="nexora-nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{item.icon}</svg></span>
        <span className="nexora-nav-label">{label}</span>
      </Link>;
    })}

  </nav>;
}
