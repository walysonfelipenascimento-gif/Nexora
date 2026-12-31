"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import PrimaryNav from "../components/PrimaryNav";

type Section = "Para você" | "Reels" | "Posts" | "Pessoas";

const sections: Section[] = ["Para você", "Reels", "Posts", "Pessoas"];
const topics = ["Viagens", "Fotografia", "Tecnologia", "Inspiração"];

export default function PesquisarPage() {
  const [section, setSection] = useState<Section>("Para você");
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("Tudo");
  const normalizedQuery = useMemo(() => query.trim().toLocaleLowerCase("pt-BR"), [query]);

  return (
    <main className="discover-shell">
      <div className="discover-aurora" aria-hidden="true" />
      <header className="discover-header">
        <div className="discover-brandline">
          <Link href="/" className="discover-wordmark" aria-label="Nexora, início">NEXORA<span>✦</span></Link>
          <span className="discover-kicker">EXPLORE</span>
        </div>
        <h1>Descubra algo novo</h1>
        <p>Ideias, pessoas e conteúdos que aproximam você do mundo.</p>
        <label className="discover-search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4.5 4.5"/></svg>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Pesquise na Nexora..." aria-label="Pesquisar na Nexora" />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Limpar pesquisa">×</button>}
        </label>
      </header>

      <nav className="discover-tabs" aria-label="Tipos de descoberta">
        {sections.map(item => <button key={item} type="button" className={section === item ? "active" : ""} onClick={() => setSection(item)} aria-pressed={section === item}>{item}</button>)}
      </nav>

      {section !== "Pessoas" && (
        <section className="discover-topics" aria-label="Categorias">
          <button type="button" className={topic === "Tudo" ? "selected" : ""} onClick={() => setTopic("Tudo")}>Tudo</button>
          {topics.map(item => <button key={item} type="button" className={topic === item ? "selected" : ""} onClick={() => setTopic(item)}>{item}</button>)}
        </section>
      )}

      <section className="discover-content" aria-live="polite">
        {normalizedQuery ? (
          <div className="discover-empty">
            <span className="discover-empty-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4.5 4.5"/></svg></span>
            <h2>Pesquisa pronta para conectar</h2>
            <p>Buscando por <strong>“{query.trim()}”</strong> em {section.toLocaleLowerCase("pt-BR")}. Os resultados serão exibidos quando as fontes públicas de conteúdo estiverem conectadas.</p>
          </div>
        ) : section === "Pessoas" ? (
          <div className="discover-empty">
            <span className="discover-empty-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.8M17 15a4.5 4.5 0 0 1 3.5 4.4"/></svg></span>
            <h2>Pessoas na Nexora</h2>
            <p>Perfis públicos aparecerão aqui, com nome, @usuário e acesso direto ao perfil. Nenhum perfil fictício será exibido.</p>
          </div>
        ) : (
          <>
            <div className="discover-section-heading">
              <div><span>SELEÇÃO NEXORA</span><h2>{section === "Para você" ? "Descobertas para você" : section === "Reels" ? "Reels em destaque" : "Publicações em destaque"}</h2></div>
              <span className="discover-spark">✧</span>
            </div>
            <div className="discover-empty discover-empty-feed">
              <span className="discover-empty-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg></span>
              <h2>Seu próximo conteúdo favorito começa aqui</h2>
              <p>A grade será preenchida com publicações originais já disponíveis na Nexora. Não usamos conteúdo de demonstração nem alteramos a autoria.</p>
              {topic !== "Tudo" && <button className="discover-reset" type="button" onClick={() => setTopic("Tudo")}>Limpar categoria · {topic}</button>}
            </div>
          </>
        )}
      </section>

      <div className="discover-nexi">
        <span className="discover-nexi-mark">N✦</span>
        <div><strong>Descubra com a Nexi</strong><p>Encontre temas e explore novas ideias.</p></div>
        <span className="discover-nexi-arrow">↗</span>
      </div>
      <PrimaryNav active={"inicio"} />
      <style jsx>{`
        .discover-shell{position:relative;isolation:isolate;min-height:100dvh;overflow:hidden;background:#080711;color:#f8f5ff;padding:calc(env(safe-area-inset-top) + 20px) 18px calc(env(safe-area-inset-bottom) + 112px);font-family:inherit}
        .discover-aurora{position:absolute;z-index:-1;inset:-130px -80px auto;height:430px;pointer-events:none;background:radial-gradient(ellipse at 13% 18%,#087f9c44,transparent 45%),radial-gradient(ellipse at 83% 4%,#a32ce044,transparent 42%),radial-gradient(ellipse at 48% 70%,#2638a533,transparent 48%);filter:blur(34px)}
        .discover-header{max-width:760px;margin:0 auto}
        .discover-brandline{display:flex;align-items:center;justify-content:space-between;margin-bottom:27px}
        .discover-wordmark{color:#fff;text-decoration:none;font-size:17px;font-weight:850;letter-spacing:3px}
        .discover-wordmark span{margin-left:5px;color:#70e7ff;text-shadow:0 0 14px #5b9dff}
        .discover-kicker,.discover-section-heading>div>span{font-size:9px;letter-spacing:2.4px;color:#8fa4c6;font-weight:800}
        .discover-header h1{margin:0;font-size:clamp(27px,7vw,38px);letter-spacing:-1.3px;line-height:1.1;font-weight:780}
        .discover-header>p{margin:10px 0 23px;color:#aaa5bb;font-size:13px;line-height:1.55}
        .discover-search{height:54px;display:flex;align-items:center;gap:12px;padding:0 16px;border:1px solid #ffffff1c;border-radius:17px;background:linear-gradient(115deg,#ffffff0d,#ffffff06);box-shadow:0 12px 32px #0003;transition:border-color .2s,box-shadow .2s}
        .discover-search:focus-within{border-color:#62d9ff99;box-shadow:0 0 0 3px #49cfff18,0 12px 32px #0003}
        .discover-search svg,.discover-empty-icon svg{width:20px;height:20px;fill:none;stroke:#8cdfff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
        .discover-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:#fff;font:inherit;font-size:14px}
        .discover-search input::placeholder{color:#938da5}
        .discover-search button{width:30px;height:30px;border:0;border-radius:50%;background:#ffffff12;color:#ddd;font-size:22px;line-height:1;cursor:pointer}
        .discover-tabs{display:flex;gap:25px;overflow-x:auto;max-width:760px;margin:24px auto 0;border-bottom:1px solid #ffffff13;scrollbar-width:none}
        .discover-tabs::-webkit-scrollbar,.discover-topics::-webkit-scrollbar{display:none}
        .discover-tabs button{position:relative;flex:none;min-height:48px;padding:0 2px;border:0;background:transparent;color:#918b9f;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}
        .discover-tabs button.active{color:#fff}
        .discover-tabs button.active:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;border-radius:3px;background:linear-gradient(90deg,#37d9ff,#a45bff,#ed5bc5);box-shadow:0 0 12px #8b5cff88}
        .discover-topics{display:flex;gap:9px;overflow-x:auto;max-width:760px;margin:17px auto 0;padding-bottom:2px;scrollbar-width:none}
        .discover-topics button{flex:none;border:1px solid #ffffff18;border-radius:999px;padding:8px 14px;background:#ffffff08;color:#aaa5bb;font-size:11px;font-weight:650;cursor:pointer}
        .discover-topics button.selected{border-color:#69dfff66;background:linear-gradient(110deg,#1b9ab52c,#8752c52b);color:#e8faff}
        .discover-content{max-width:760px;margin:27px auto 0;min-height:280px}
        .discover-section-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:17px}
        .discover-section-heading h2{margin:6px 0 0;font-size:19px;letter-spacing:-.4px}
        .discover-spark{font-size:29px;color:#8bdfff;text-shadow:0 0 18px #8d57ff}
        .discover-empty{min-height:245px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px 18px;border:1px solid #ffffff12;border-radius:22px;background:linear-gradient(145deg,#ffffff08,#ffffff03)}
        .discover-empty-icon{width:48px;height:48px;display:grid;place-items:center;margin-bottom:13px;border-radius:16px;background:linear-gradient(140deg,#25c8e51e,#a84de51c);border:1px solid #8edcff25}
        .discover-empty-icon svg{width:23px;height:23px}
        .discover-empty h2{margin:0;font-size:16px;font-weight:760}
        .discover-empty p{max-width:440px;margin:9px 0 0;color:#a49eb2;font-size:12px;line-height:1.65}
        .discover-empty p strong{color:#e7e0f5}
        .discover-reset{margin-top:16px;padding:8px 12px;border:1px solid #63d9ff44;border-radius:999px;background:#55cfff12;color:#a8eaff;font-size:11px}
        .discover-nexi{max-width:760px;display:flex;align-items:center;gap:13px;margin:24px auto 0;padding:15px;border:1px solid #8c5dff35;border-radius:18px;background:linear-gradient(105deg,#14243b99,#27143b99);box-shadow:inset 0 1px #ffffff0b}
        .discover-nexi-mark{width:38px;height:38px;display:grid;place-items:center;flex:none;border-radius:13px;background:linear-gradient(135deg,#12c9e8,#8654e8 58%,#e65ab8);font-size:13px;font-weight:900;color:white;box-shadow:0 0 20px #8d50d833}
        .discover-nexi strong{font-size:12px}
        .discover-nexi p{margin:3px 0 0;color:#aaa5bb;font-size:11px}
        .discover-nexi-arrow{margin-left:auto;color:#b9a2ff;font-size:20px}
        @media(min-width:700px){.discover-shell{padding-left:34px;padding-right:34px}.discover-tabs{gap:32px}}
        @media(prefers-reduced-motion:reduce){.discover-search{transition:none}}
      `}</style>
    </main>
  );
}
