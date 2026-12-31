"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { GABRIEL_MEMORIAL, GABRIEL_MEMORIAL_POSTS } from "../../lib/nexora/gabriel-memorial";

type Kind = "todos" | "reels" | "posts" | "pessoas";
const feedPosts = GABRIEL_MEMORIAL_POSTS.map((item) => ({
  id: String(item.id),
  type: item.type,
  url: item.url,
  caption: item.caption,
  title: item.title,
}));

function SearchIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>;
}
function BackIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>;
}
function NexoraMark() {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="discoverN" x1="3" y1="29" x2="29" y2="3"><stop stopColor="#20d8ff"/><stop offset=".52" stopColor="#9361ff"/><stop offset="1" stopColor="#f05ae8"/></linearGradient></defs><path d="M7 25V7l18 18V7" fill="none" stroke="url(#discoverN)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function PesquisarPage() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind>("todos");

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) setQuery(initial.slice(0, 100));
  }, []);

  const normalized = query.trim().toLocaleLowerCase("pt-BR");
  const visiblePosts = useMemo(() => {
    let list = feedPosts;
    if (kind === "reels") list = list.filter((post) => post.type === "video");
    if (kind === "posts") list = list.filter((post) => post.type !== "video");
    if (normalized.startsWith("#")) {
      const tag = normalized.slice(1);
      list = list.filter((post) => post.caption.toLocaleLowerCase("pt-BR").includes("#" + tag));
    } else if (normalized && !normalized.startsWith("@")) {
      list = list.filter((post) => (post.caption + " " + post.title).toLocaleLowerCase("pt-BR").includes(normalized));
    }
    return list;
  }, [kind, normalized]);

  const showPerson = kind === "todos" || kind === "pessoas";
  const personMatches = !normalized || normalized.startsWith("@")
    ? !normalized || GABRIEL_MEMORIAL.username.includes(normalized.replace("@", ""))
    : (GABRIEL_MEMORIAL.name + " " + GABRIEL_MEMORIAL.username).toLocaleLowerCase("pt-BR").includes(normalized);
  const showGrid = kind !== "pessoas" && !normalized.startsWith("@");
  const title = normalized ? "Resultados da pesquisa" : "Explore a Nexora";

  return (
    <main className="discover-root">
      <header className="discover-header">
        <Link href="/" className="discover-back" aria-label="Voltar ao início"><BackIcon /></Link>
        <div className="discover-heading"><span>NEXORA</span><h1>Descobrir</h1></div>
        <span className="discover-mark"><NexoraMark /></span>
      </header>

      <section className="discover-search-wrap" aria-label="Pesquisar na Nexora">
        <label className="discover-search">
          <SearchIcon />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar na Nexora..." aria-label="Pesquisar na Nexora" autoComplete="off" />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Limpar pesquisa">×</button>}
        </label>
      </section>

      <nav className="discover-tabs" aria-label="Categorias da pesquisa">
        {([{ id: "todos", label: "Para você" }, { id: "reels", label: "Reels" }, { id: "posts", label: "Posts" }, { id: "pessoas", label: "Pessoas" }] as const).map((tab) => (
          <button type="button" key={tab.id} className={kind === tab.id ? "active" : ""} aria-pressed={kind === tab.id} onClick={() => setKind(tab.id)}>{tab.label}</button>
        ))}
      </nav>

      <section className="discover-body">
        <div className="discover-section-heading"><h2>{title}</h2>{showGrid && <span>{visiblePosts.length} publicações</span>}</div>

        {showPerson && personMatches && (
          <section className="discover-people">
            <h3>Pessoa em destaque</h3>
            <Link href={GABRIEL_MEMORIAL.profilePath} className="discover-person">
              <img src={GABRIEL_MEMORIAL.avatar} alt="" />
              <span><strong>{GABRIEL_MEMORIAL.name}</strong><small>@{GABRIEL_MEMORIAL.username}</small><small>Perfil de homenagem independente</small></span>
              <b>Ver perfil</b>
            </Link>
          </section>
        )}

        {showGrid && visiblePosts.length > 0 && (
          <section className="discover-grid-section" aria-label="Publicações em grade de duas colunas">
            <div className="discover-grid">
              {[0, 1].map((column) => (
                <div className={column === 0 ? "discover-column discover-column-left" : "discover-column discover-column-right"} key={column}>
                  {visiblePosts.filter((_, index) => index % 2 === column).map((post) => (
                    <Link href={GABRIEL_MEMORIAL.profilePath} className="discover-tile" key={post.id} aria-label={post.type === "video" ? "Abrir vídeo no perfil de homenagem" : "Abrir publicação no perfil de homenagem"}>
                      {post.type === "video" ? <video className="discover-media" src={post.url} muted playsInline preload="metadata" /> : <img className="discover-media" src={post.url} alt={post.title} loading="lazy" />}
                      {post.type === "video" && <span className="discover-video-indicator" aria-label="Vídeo"><svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/></svg></span>}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}

        {showGrid && visiblePosts.length === 0 && (
          <div className="discover-empty"><span>⌕</span><h3>Nenhuma publicação encontrada</h3><p>Tente outro termo ou escolha uma categoria diferente.</p></div>
        )}
        {kind === "pessoas" && !personMatches && <div className="discover-empty"><span>⌕</span><h3>Nenhuma pessoa encontrada</h3><p>Confira o nome ou o @usuário pesquisado.</p></div>}
        <p className="discover-local-note">A pesquisa está funcionando sem Supabase. São exibidos apenas conteúdos locais já cadastrados no Feed; nenhum resultado fictício é criado.</p>
      </section>

      <style jsx>{`
        .discover-root{min-height:100dvh;width:100%;padding:0 0 36px;overflow-x:hidden;color:#f8f5ff;background:radial-gradient(ellipse at 50% -12%,rgba(91,35,145,.23),transparent 48%),#090611}
        .discover-header{display:flex;align-items:center;gap:13px;padding:18px 16px 14px}
        .discover-back{display:grid;place-items:center;width:36px;height:36px;color:#e8d9ff;text-decoration:none}
        .discover-back svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
        .discover-heading span{display:block;margin-bottom:2px;color:#b99ae6;font-size:9px;font-weight:800;letter-spacing:2.4px}
        .discover-heading h1{margin:0;font-size:23px;font-weight:780;letter-spacing:-.6px}
        .discover-mark{display:grid;place-items:center;width:34px;height:34px;margin-left:auto}.discover-mark svg{width:32px;height:32px}
        .discover-search-wrap{padding:7px 13px 14px}
        .discover-search{display:flex;align-items:center;gap:10px;height:49px;padding:0 14px;border:1px solid rgba(174,124,226,.38);border-radius:15px;background:linear-gradient(110deg,#171020,#100b19);color:#bda4dc;box-shadow:0 8px 28px rgba(0,0,0,.18)}
        .discover-search svg{width:20px;height:20px;flex:0 0 20px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round}
        .discover-search input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#fff;font-size:14px}
        .discover-search input::placeholder{color:#9b8ba9}
        .discover-search button{border:0;background:none;color:#d8c4ee;font-size:25px}
        .discover-tabs{display:flex;gap:23px;padding:0 14px;border-bottom:1px solid rgba(255,255,255,.09);overflow-x:auto;scrollbar-width:none}
        .discover-tabs button{position:relative;flex:0 0 auto;padding:11px 1px 13px;border:0;background:transparent;color:#a99db5;font-size:12px;font-weight:650}
        .discover-tabs button.active{color:#fff}
        .discover-tabs button.active:after{position:absolute;right:0;bottom:0;left:0;height:2px;border-radius:2px;background:linear-gradient(90deg,#3ccfff,#9660ff,#ed5cda);content:""}
        .discover-body{padding:0}
        .discover-section-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:17px 13px 12px}
        .discover-section-heading h2{margin:0;font-size:14px;font-weight:700}
        .discover-section-heading>span{color:#9d8eaa;font-size:11px}
        .discover-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;gap:10px;width:100%;padding:0 10px;box-sizing:border-box}
        .discover-column{display:flex;flex-direction:column;gap:10px;min-width:0}
        .discover-column-left{padding-top:clamp(58px,19vw,112px)}
        .discover-column-right{padding-top:0}
        .discover-tile{position:relative;display:block;aspect-ratio:3/4;min-width:0;overflow:hidden;background:#171020;text-decoration:none}
        .discover-media{display:block;width:100%;height:100%;object-fit:cover;object-position:center}
        .discover-video-indicator{position:absolute;top:8px;right:8px;display:grid;place-items:center;width:27px;height:27px;border-radius:8px;background:rgba(7,5,13,.72);color:#fff;backdrop-filter:blur(8px)}
        .discover-video-indicator svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
        .discover-people{padding:0 13px 8px}.discover-people h3{margin:0 0 10px;font-size:13px}
        .discover-person{display:flex;align-items:center;gap:11px;padding:11px;border:1px solid rgba(164,116,209,.24);border-radius:15px;background:#130d1d;color:#fff;text-decoration:none}
        .discover-person img{width:46px;height:46px;flex:0 0 46px;border-radius:50%;object-fit:cover}
        .discover-person>span{display:flex;flex:1;flex-direction:column;gap:3px;min-width:0}.discover-person strong{font-size:13px}.discover-person small{color:#aa9ab8;font-size:10px}
        .discover-person b{color:#c9a4ff;font-size:10px;white-space:nowrap}
        .discover-empty{display:flex;align-items:center;flex-direction:column;margin:24px 13px;padding:30px 18px;border:1px solid rgba(164,116,209,.2);border-radius:18px;background:#130d1d;text-align:center}
        .discover-empty>span{font-size:30px;color:#c69aff}.discover-empty h3{margin:10px 0 5px;font-size:15px}.discover-empty p{margin:0;color:#aa9ab8;font-size:12px;line-height:1.5}
        .discover-local-note{margin:18px 13px 0;color:#786d83;font-size:10px;line-height:1.5}
        @media(min-width:700px){.discover-root{max-width:760px;margin:0 auto;border-inline:1px solid rgba(255,255,255,.07)}.discover-grid{gap:13px;padding-inline:13px}.discover-column{gap:13px}}
        @media(prefers-reduced-motion:reduce){.discover-root *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
      `}</style>
    </main>
  );
}
