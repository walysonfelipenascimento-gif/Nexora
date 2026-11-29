"use client";

import Link from "next/link";
import PrimaryNav from "../../components/PrimaryNav";
import { GABRIEL_MEMORIAL, GABRIEL_MEMORIAL_POSTS } from "../../../lib/nexora/gabriel-memorial";

export default function GabrielMemorialPage() {
  const shareMemorial = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: "Em memória de Gabriel Félix", text: "Uma página de homenagem e lembrança.", url }); } catch { /* compartilhamento cancelado */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); } catch { /* clipboard indisponível */ }
  };

  return (
    <main className="memorial-page">
      <header className="memorial-topbar">
        <Link href="/" aria-label="Voltar ao início" className="memorial-back">‹</Link>
        <div><strong>Perfil de homenagem</strong><span>Memórias na Nexora</span></div>
        <button type="button" className="memorial-share" onClick={shareMemorial} aria-label="Compartilhar homenagem">↗</button>
      </header>

      <section className="memorial-cover" aria-label="Capa da homenagem">
        <img src={GABRIEL_MEMORIAL_POSTS[0].url} alt="Montagem em preto e branco com a mensagem Ame, Viva, Perdoe e A vida é um sopro" />
        <div className="memorial-cover-shade" />
        <span className="memorial-cover-tag">EM MEMÓRIA</span>
      </section>

      <section className="memorial-identity">
        <div className="memorial-avatar">{GABRIEL_MEMORIAL.avatar ? <img src={GABRIEL_MEMORIAL.avatar} alt="" /> : "GF"}</div>
        <div className="memorial-identity-copy">
          <h1>{GABRIEL_MEMORIAL.name}</h1>
          <p>@{GABRIEL_MEMORIAL.username}</p>
          <span className="memorial-status"><i /> Perfil de homenagem</span>
        </div>
      </section>

      <section className="memorial-message">
        <p>Uma página criada para guardar e compartilhar lembranças com carinho e respeito.</p>
        <small>{GABRIEL_MEMORIAL.disclosure}</small>
      </section>

      <div className="memorial-stats"><strong>{GABRIEL_MEMORIAL_POSTS.length}</strong><span>publicações reunidas</span></div>
      <div className="memorial-tabs"><span className="active">▦ <b>Publicações</b></span></div>

      <section className="memorial-grid" aria-label="Publicações da homenagem">
        {GABRIEL_MEMORIAL_POSTS.map((post, index) => (
          <article className={index === 0 ? "memorial-post memorial-featured" : "memorial-post"} key={post.id}>
            {post.type === "video" ? (
              <video src={post.url} controls playsInline preload="metadata" aria-label={post.title} />
            ) : (
              <img src={post.url} alt={post.title} loading="eager" />
            )}
            <div className="memorial-post-caption"><strong>{post.title}</strong><span>{post.caption}</span></div>
          </article>
        ))}
      </section>

      <footer className="memorial-footer">Feito com respeito. Que as boas lembranças permaneçam.</footer>
      <PrimaryNav active="perfil" />

      <style jsx>{`
        .memorial-page{min-height:100svh;padding:0 0 88px;background:#080811;color:#f7f5ff;max-width:900px;margin:0 auto}
        .memorial-topbar{height:64px;display:flex;align-items:center;gap:13px;padding:0 17px;position:sticky;top:0;z-index:8;background:rgba(8,8,17,.88);backdrop-filter:blur(18px);border-bottom:1px solid #ffffff10}
        .memorial-topbar>div{display:grid;gap:2px;flex:1}.memorial-topbar strong{font-size:14px}.memorial-topbar span{font-size:10px;color:#9ea0b7}
        .memorial-back,.memorial-share{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:#fff;text-decoration:none;background:#ffffff0c;border:1px solid #ffffff18;font-size:25px}
        .memorial-share{font-size:18px;cursor:pointer}
        .memorial-cover{height:clamp(150px,30vw,250px);position:relative;overflow:hidden;background:#171723}
        .memorial-cover img{width:100%;height:100%;object-fit:cover;object-position:center 28%;filter:grayscale(1);opacity:.82}
        .memorial-cover-shade{position:absolute;inset:0;background:linear-gradient(0deg,#080811 0%,transparent 65%)}
        .memorial-cover-tag{position:absolute;bottom:15px;left:18px;padding:7px 11px;border-radius:99px;border:1px solid #ffffff48;background:#080811a8;letter-spacing:1.8px;font-size:9px;font-weight:800}
        .memorial-identity{display:flex;align-items:center;gap:14px;padding:0 18px;margin-top:-2px;position:relative}
        .memorial-avatar{width:76px;height:76px;flex:0 0 76px;border-radius:50%;padding:3px;background:linear-gradient(135deg,#53ddff,#9a68ff,#e45bd9);box-shadow:0 0 24px #775aff33}
        .memorial-avatar img{width:100%;height:100%;border-radius:50%;display:block}
        .memorial-identity-copy{min-width:0}.memorial-identity h1{font-size:21px;margin:0 0 3px;font-weight:800;letter-spacing:-.5px}.memorial-identity p{font-size:12px;color:#a7a5bb;margin:0 0 7px}
        .memorial-status{display:inline-flex;align-items:center;gap:6px;color:#c5bfdc;font-size:10px}.memorial-status i{width:6px;height:6px;border-radius:50%;background:#b9a4ff;box-shadow:0 0 8px #b9a4ff}
        .memorial-message{margin:17px 18px 0;padding:14px 15px;border:1px solid #ffffff13;border-radius:15px;background:linear-gradient(130deg,#171426,#10101b)}
        .memorial-message p{font-size:13px;line-height:1.5;margin:0 0 8px}.memorial-message small{display:block;color:#9694aa;font-size:10px;line-height:1.55}
        .memorial-stats{display:flex;align-items:baseline;gap:7px;padding:18px 19px 13px}.memorial-stats strong{font-size:17px}.memorial-stats span{font-size:11px;color:#aaa8bd}
        .memorial-tabs{height:46px;display:flex;justify-content:center;border-top:1px solid #ffffff12;border-bottom:1px solid #ffffff12}
        .memorial-tabs span{height:100%;min-width:150px;display:flex;align-items:center;justify-content:center;gap:9px;color:#e8e4f6;font-size:13px;border-bottom:2px solid #9b77ff}.memorial-tabs b{font-size:11px}
        .memorial-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;padding:3px}
        .memorial-post{min-width:0;position:relative;overflow:hidden;background:#050508;aspect-ratio:4/5}
        .memorial-post video,.memorial-post>img{width:100%;height:100%;display:block;object-fit:contain;background:#000}
        .memorial-post-caption{position:absolute;left:0;right:0;bottom:0;padding:25px 9px 9px;background:linear-gradient(transparent,#000c);display:grid;gap:3px;pointer-events:none}
        .memorial-post-caption strong{font-size:10px;text-shadow:0 1px 4px #000}.memorial-post-caption span{font-size:9px;color:#e4e1eb;line-height:1.3;text-shadow:0 1px 4px #000}
        .memorial-featured{grid-column:1/-1;aspect-ratio:16/9}.memorial-featured>img{object-fit:contain}
        .memorial-footer{text-align:center;color:#89869f;font-size:10px;padding:24px 16px 8px}
        @media(min-width:700px){.memorial-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;padding:7px}.memorial-featured{grid-column:1/-1;aspect-ratio:16/6}.memorial-post{aspect-ratio:4/5}}
        @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
      `}</style>
    </main>
  );
}
