"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { GABRIEL_MEMORIAL, GABRIEL_MEMORIAL_POSTS } from "../../lib/nexora/gabriel-memorial";

type Tab = "todos" | "reels" | "posts" | "pessoas";

const publications = GABRIEL_MEMORIAL_POSTS.map((post) => ({
  id: String(post.id),
  type: post.type,
  src: post.url,
  title: post.title,
  caption: post.caption,
  href: GABRIEL_MEMORIAL.profilePath,
}));

const publicProfiles = [
  {
    id: "licinhosz",
    name: "Licinhosz.bb",
    username: "licinhosz.bb",
    href: "/perfil",
    avatar: "",
    description: "Perfil público",
  },
  {
    id: "gabriel-memorial",
    name: GABRIEL_MEMORIAL.name,
    username: GABRIEL_MEMORIAL.username,
    href: GABRIEL_MEMORIAL.profilePath,
    avatar: GABRIEL_MEMORIAL.avatar,
    description: "Perfil de homenagem independente",
  },
];

function SearchGlyph() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>;
}

function VideoPoster({ src, title }: { src: string; title: string }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <span className="discovery-video" aria-label={title}>
      <video
        src={src}
        muted
        playsInline
        preload="metadata"
        tabIndex={-1}
        aria-hidden="true"
        onLoadedMetadata={(event) => {
          const video = event.currentTarget;
          try {
            const duration = Number.isFinite(video.duration) ? video.duration : 0.12;
            video.currentTime = Math.min(0.12, Math.max(0, duration / 20));
          } catch {
            setFailed(true);
          }
        }}
        onLoadedData={(event) => {
          // Fallback for mobile browsers that don't dispatch seeked reliably.
          if (event.currentTarget.currentTime === 0) setReady(true);
        }}
        onSeeked={(event) => {
          event.currentTarget.pause();
          setReady(true);
        }}
        onError={() => setFailed(true)}
      />
      {!ready && <span className="discovery-video-placeholder" aria-hidden="true">{failed ? "Prévia indisponível" : " "}</span>}
      <span className="discovery-video-mark" aria-label="Vídeo"><svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/></svg></span>
    </span>
  );
}

export default function PesquisarPage() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("todos");

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) {
      setQuery(initial.slice(0, 100));
      if (initial.trim().startsWith("@")) setTab("pessoas");
    }
  }, []);

  const term = query.trim().toLocaleLowerCase("pt-BR");
  const filteredPublications = useMemo(() => {
    let result = publications;
    if (tab === "reels") result = result.filter((post) => post.type === "video");
    if (tab === "posts") result = result.filter((post) => post.type !== "video");
    if (term.startsWith("#")) {
      result = result.filter((post) => post.caption.toLocaleLowerCase("pt-BR").includes(term));
    } else if (term && !term.startsWith("@")) {
      result = result.filter((post) => (post.title + " " + post.caption).toLocaleLowerCase("pt-BR").includes(term));
    }
    return result;
  }, [tab, term]);

  const filteredProfiles = useMemo(() => {
    const value = term.replace(/^@/, "");
    return publicProfiles.filter((profile) =>
      !value || (profile.name + " " + profile.username).toLocaleLowerCase("pt-BR").includes(value)
    );
  }, [term]);

  const showPeople = tab === "pessoas" || term.startsWith("@");
  const showGrid = !showPeople;
  const tabs: { id: Tab; label: string }[] = [
    { id: "todos", label: "Para você" },
    { id: "reels", label: "Reels" },
    { id: "posts", label: "Posts" },
    { id: "pessoas", label: "Pessoas" },
  ];

  return (
    <main className="discovery-page">
      <header className="discovery-header">
        <Link className="discovery-back" href="/" aria-label="Voltar ao início">‹</Link>
        <div className="discovery-brand"><span>N E X O R A</span><h1>Descobrir</h1></div>
        <span className="discovery-n" aria-hidden="true">N</span>
      </header>

      <form className="discovery-search" role="search" onSubmit={(event) => event.preventDefault()}>
        <SearchGlyph />
        <input
          type="search"
          value={query}
          maxLength={100}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            if (value.trim().startsWith("@")) setTab("pessoas");
            else if (tab === "pessoas") setTab("todos");
          }}
          placeholder="Pesquisar pessoas, publicações..."
          aria-label="Pesquisar pessoas e publicações"
          autoComplete="off"
          enterKeyHint="search"
        />
        {query && <button type="button" onClick={() => { setQuery(""); setTab("todos"); }} aria-label="Limpar pesquisa">×</button>}
      </form>

      <nav className="discovery-tabs" aria-label="Tipo de resultado">
        {tabs.map((item) => (
          <button
            type="button"
            key={item.id}
            className={tab === item.id ? "is-active" : ""}
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
          >{item.label}</button>
        ))}
      </nav>

      <section className="discovery-content">
        <div className="discovery-heading">
          <h2>{term ? "Resultados da pesquisa" : showPeople ? "Pessoas na Nexora" : "Explore a Nexora"}</h2>
          {showGrid && <span>{filteredPublications.length} publicações</span>}
        </div>

        {showPeople && (
          <section className="discovery-people" aria-label="Resultados de pessoas">
            {filteredProfiles.length ? filteredProfiles.map((profile) => (
              <Link className="discovery-person" href={profile.href} key={profile.id}>
                {profile.avatar ? <img src={profile.avatar} alt="" /> : <span className="discovery-avatar-fallback">N</span>}
                <span className="discovery-person-copy"><strong>{profile.name}</strong><small>@{profile.username}</small><small>{profile.description}</small></span>
                <span className="discovery-open-profile">Ver perfil</span>
              </Link>
            )) : <div className="discovery-empty"><strong>Nenhuma pessoa encontrada</strong><span>Tente outro nome ou @usuário.</span></div>}
            <p className="discovery-scope-note">A pesquisa local mostra os perfis públicos cadastrados neste protótipo. Ela ainda não consulta todos os usuários da plataforma.</p>
          </section>
        )}

        {showGrid && (filteredPublications.length ? (
          <section className="discovery-grid" aria-label="Publicações">
            {[0, 1].map((column) => (
              <div className={column === 0 ? "discovery-column discovery-column-left" : "discovery-column discovery-column-right"} key={column}>
                {filteredPublications.filter((_, index) => index % 2 === column).map((post) => (
                  <Link href={post.href} className="discovery-tile" key={post.id} aria-label={post.type === "video" ? "Abrir vídeo" : "Abrir publicação"}>
                    {post.type === "video"
                      ? <VideoPoster src={post.src} title={post.title}/>
                      : <img className="discovery-image" src={post.src} alt={post.title} loading="lazy" decoding="async"/>}
                  </Link>
                ))}
              </div>
            ))}
          </section>
        ) : <div className="discovery-empty"><strong>Nenhuma publicação encontrada</strong><span>Tente outro termo ou categoria.</span></div>)}
      </section>

      <style jsx>{`
        /* Descobrir é uma superfície independente: nenhuma camada modal antiga pode vazar para esta rota. */
        :global(body:has(.discovery-page) .nexora-brand-intro),
        :global(body:has(.discovery-page) .nexora-pulse-float),
        :global(body:has(.discovery-page) .overlay),
        :global(body:has(.discovery-page) .story-overlay),
        :global(body:has(.discovery-page) .notes-viewer-backdrop),
        :global(body:has(.discovery-page) .notes-composer-backdrop),
        :global(body:has(.discovery-page) .nexora-call-overlay),
        :global(body:has(.discovery-page) .messages-app),
        :global(body:has(.discovery-page) .pulse-toast){display:none!important;visibility:hidden!important;pointer-events:none!important}
        .discovery-page{position:relative;isolation:isolate;box-sizing:border-box;width:100%;min-height:100dvh;overflow-x:hidden;padding:0 0 calc(32px + env(safe-area-inset-bottom));color:#f8f5ff;background:radial-gradient(ellipse at 50% -12%,rgba(94,48,150,.2),transparent 48%),#090611}
        .discovery-header{display:flex;align-items:center;gap:14px;padding:18px 18px 15px}
        .discovery-back{display:grid;place-items:center;width:34px;height:40px;color:#e8d9ff;text-decoration:none;font-size:38px;line-height:1}
        .discovery-brand span{display:block;margin-bottom:3px;color:#b99ae6;font-size:9px;font-weight:850;letter-spacing:2.2px}
        .discovery-brand h1{margin:0;font-size:24px;line-height:1.1;font-weight:800;letter-spacing:-.6px}
        .discovery-n{margin-left:auto;color:#9864ff;font-size:43px;font-weight:350;line-height:1}
        .discovery-search{position:relative;z-index:2;display:flex;align-items:center;gap:11px;min-height:52px;margin:10px 14px 14px;padding:0 14px;border:1px solid rgba(174,124,226,.4);border-radius:16px;background:#15101e;box-shadow:0 7px 24px rgba(0,0,0,.16)}
        .discovery-search svg{width:20px;height:20px;flex:0 0 20px;fill:none;stroke:#bda4dc;stroke-width:1.6;stroke-linecap:round}
        .discovery-search input{display:block;flex:1;min-width:0;min-height:48px;padding:0;border:0;outline:0;background:transparent;color:#fff;font-size:14px;touch-action:manipulation}
        .discovery-search input::placeholder{color:#9b8ba9}
        .discovery-search:focus-within{border-color:rgba(73,211,255,.78);box-shadow:0 0 0 3px rgba(73,211,255,.1),0 7px 24px rgba(0,0,0,.16)}
        .discovery-search button:focus-visible,.discovery-tabs button:focus-visible,.discovery-tile:focus-visible,.discovery-person:focus-visible{outline:2px solid #62dcff;outline-offset:3px}
        .discovery-search input::-webkit-search-cancel-button{display:none}
        .discovery-search button{display:grid;place-items:center;flex:0 0 38px;min-width:38px;min-height:42px;border:0;background:transparent;color:#d8c4ee;font-size:26px;touch-action:manipulation}
        .discovery-tabs{display:flex;gap:22px;min-height:52px;padding:0 15px;border-bottom:1px solid rgba(255,255,255,.09);overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none}
        .discovery-tabs::-webkit-scrollbar{display:none}
        .discovery-tabs button{position:relative;flex:0 0 auto;min-height:52px;padding:0 7px;border:0;background:transparent;color:#aa9db8;font-size:13px;font-weight:680;white-space:nowrap;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
        .discovery-tabs button.is-active{color:#fff}
        .discovery-tabs button.is-active:after{position:absolute;right:0;bottom:0;left:0;height:3px;border-radius:3px;background:linear-gradient(90deg,#3ccfff,#9660ff,#ed5cda);content:""}
        .discovery-content{min-width:0}
        .discovery-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:18px 14px 14px}
        .discovery-heading h2{margin:0;font-size:15px;font-weight:760}
        .discovery-heading span{color:#9d8eaa;font-size:11px}
        .discovery-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;gap:10px;padding:0 10px}
        .discovery-column{display:flex;flex-direction:column;gap:10px;min-width:0}
        .discovery-column-left{padding-top:clamp(58px,19vw,112px)}
        .discovery-column-right{padding-top:0}
        .discovery-tile{position:relative;display:block;aspect-ratio:3/4;min-width:0;overflow:hidden;border-radius:3px;background:linear-gradient(145deg,#1b1227,#100b18);text-decoration:none;isolation:isolate;-webkit-tap-highlight-color:transparent}
        .discovery-tile:active,.discovery-person:active{opacity:.88}
        .discovery-image{display:block;width:100%;height:100%;object-fit:cover;object-position:center}
        .discovery-video{position:absolute;inset:0;display:block;overflow:hidden;background:radial-gradient(ellipse at center,rgba(105,73,151,.2),transparent 65%),#130d1c}
        .discovery-video video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:transparent}
        .discovery-video-placeholder{position:absolute;inset:0;display:grid;place-items:center;background:linear-gradient(145deg,#1b1227,#100b18);color:#bba1d6;font-size:11px}
        .discovery-video-mark{position:absolute;top:9px;right:9px;display:grid;place-items:center;width:29px;height:29px;border-radius:9px;background:rgba(7,5,13,.75);color:#fff}
        .discovery-video-mark svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
        .discovery-people{display:grid;gap:9px;padding:0 14px}
        .discovery-person{display:flex;align-items:center;gap:11px;min-width:0;padding:12px;border:1px solid rgba(164,116,209,.24);border-radius:15px;background:#130d1d;color:#fff;text-decoration:none}
        .discovery-person img,.discovery-avatar-fallback{display:grid;place-items:center;width:48px;height:48px;flex:0 0 48px;border-radius:50%;object-fit:cover}
        .discovery-avatar-fallback{background:linear-gradient(135deg,#22d6f5,#805dff 60%,#e65bd8);font-size:20px;font-weight:900;color:#090611}
        .discovery-person-copy{display:flex;flex:1;flex-direction:column;gap:3px;min-width:0;overflow-wrap:anywhere}
        .discovery-person-copy strong{font-size:13px}.discovery-person-copy small{color:#aa9ab8;font-size:10px}
        .discovery-open-profile{color:#c9a4ff;font-size:10px;font-weight:700;white-space:nowrap}
        .discovery-scope-note{margin:8px 2px 0;color:#8f829c;font-size:10px;line-height:1.5}
        .discovery-empty{display:flex;flex-direction:column;gap:6px;margin:22px 14px;padding:28px 18px;border:1px solid rgba(164,116,209,.2);border-radius:16px;background:#130d1d;text-align:center}
        .discovery-empty strong{font-size:14px}.discovery-empty span{color:#aa9ab8;font-size:12px}
        @media(min-width:700px){.discovery-page{max-width:760px;margin:0 auto;border-inline:1px solid rgba(255,255,255,.07)}.discovery-grid{gap:13px;padding-inline:13px}.discovery-column{gap:13px}}
        @media(prefers-reduced-motion:reduce){.discovery-page *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
      `}</style>
    </main>
  );
}
