"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";

type Instant = {
  id: string;
  author: string;
  handle: string;
  avatar: string;
  title: string;
  caption: string;
  image: string;
  category: string;
  createdAt: number;
  mine?: boolean;
};

const demoInstants: Instant[] = [
  { id: "travel", author: "Jenny Wilson", handle: "@jennywilson", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop&crop=faces", title: "Pé na estrada", caption: "Um lugar novo para chamar de favorito. 🌊", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&auto=format&fit=crop&q=85", category: "Viagens", createdAt: Date.now() - 1000 * 60 * 42 },
  { id: "food", author: "Guy Hawkins", handle: "@guyhawkins", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994e43e?w=120&h=120&fit=crop&crop=faces", title: "Hora de experimentar", caption: "Pequenas descobertas, grandes sabores. 🍜", image: "https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=1200&auto=format&fit=crop&q=85", category: "Culinária", createdAt: Date.now() - 1000 * 60 * 95 },
  { id: "art", author: "Kristin Watson", handle: "@kristinwatson", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&h=120&fit=crop&crop=faces", title: "Processo criativo", caption: "Hoje foi dia de criar sem pressa. 🎨", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200&auto=format&fit=crop&q=85", category: "Arte", createdAt: Date.now() - 1000 * 60 * 160 },
  { id: "wellness", author: "Arlene McCoy", handle: "@arlenemccoy", avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=120&h=120&fit=crop&crop=faces", title: "Pausa necessária", caption: "Respirar, observar e recomeçar. 🌿", image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1200&auto=format&fit=crop&q=85", category: "Bem-estar", createdAt: Date.now() - 1000 * 60 * 230 }
];

const categories = [
  { name: "Viagens", icon: "✦", color: "#e9d94c" },
  { name: "Culinária", icon: "♨", color: "#d9b64b" },
  { name: "Arte", icon: "✺", color: "#a88be9" },
  { name: "Bem-estar", icon: "❋", color: "#64c9b0" },
  { name: "Música", icon: "♫", color: "#5da9ee" }
];

function timeLabel(createdAt: number) {
  const minutes = Math.max(1, Math.floor((Date.now() - createdAt) / 60000));
  return minutes < 60 ? minutes + " min" : Math.floor(minutes / 60) + " h";
}

export default function NexoraInstants() {
  const [expanded, setExpanded] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [items, setItems] = useState<Instant[]>(demoInstants);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [activeGroup, setActiveGroup] = useState("Destaques");
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nexora-instants-demo-v1");
      if (saved) {
        const parsed = JSON.parse(saved) as Instant[];
        if (Array.isArray(parsed)) setItems([...parsed.filter(item => item.createdAt > Date.now() - 86400000), ...demoInstants]);
      }
    } catch {}
  }, []);

  const visibleItems = useMemo(() => activeCategory === "Todos" ? items : items.filter(item => item.category === activeCategory), [items, activeCategory]);

  function publish() {
    const text = draft.trim();
    if (!text) return;
    const created: Instant = {
      id: "mine-" + Date.now(),
      author: "Você",
      handle: "@seuperfil",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&h=120&fit=crop&crop=faces",
      title: "Seu instante",
      caption: text,
      image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200&auto=format&fit=crop&q=85",
      category: activeCategory === "Todos" ? "Viagens" : activeCategory,
      createdAt: Date.now(),
      mine: true
    };
    setItems(current => [created, ...current]);
    try {
      const previous = JSON.parse(localStorage.getItem("nexora-instants-demo-v1") || "[]") as Instant[];
      localStorage.setItem("nexora-instants-demo-v1", JSON.stringify([created, ...previous].slice(0, 30)));
    } catch {}
    setDraft("");
    setComposerOpen(false);
    setExpanded(true);
    setViewerIndex(0);
  }

  function openItem(item: Instant) {
    const index = visibleItems.findIndex(entry => entry.id === item.id);
    setViewerIndex(index >= 0 ? index : 0);
  }

  function moveViewer(direction: number) {
    setViewerIndex(current => current === null ? null : Math.max(0, Math.min(visibleItems.length - 1, current + direction)));
  }

  const activeItem = viewerIndex === null ? null : visibleItems[viewerIndex];

  return (
    <>
      <section className={"nexora-instants " + (expanded ? "is-expanded" : "")} aria-label="Nexora Instantes">
        <button className="instants-handle" onClick={() => setExpanded(value => !value)} onTouchStart={event => { touchStart.current = event.touches[0]?.clientY ?? null; }} onTouchEnd={event => { const end = event.changedTouches[0]?.clientY; if (touchStart.current !== null && end !== undefined && Math.abs(end - touchStart.current) > 28) setExpanded(end < touchStart.current); touchStart.current = null; }} aria-expanded={expanded}>
          <span className="instants-grabber" />
          <span className="instants-heading"><span><i className="instants-mark">N</i><b>Nexora Instantes</b><small>Momentos que aproximam</small></span><span className="instants-heading-actions"><span className="instants-live-dot" />{expanded ? "Recolher" : "Explorar"}<span className="instants-chevron">{expanded ? "⌄" : "⌃"}</span></span></span>
        </button>

        {!expanded && (
          <div className="instants-preview">
            <button className="instants-create-orb" onClick={() => setComposerOpen(true)} aria-label="Criar instante"><span>＋</span><small>Seu instante</small></button>
            {items.slice(0, 4).map(item => <button className="instants-preview-person" key={item.id} onClick={() => openItem(item)}><span className="instants-avatar-ring"><img src={item.avatar} alt="" loading="lazy" /></span><small>{item.author.split(" ")[0]}</small></button>)}
            <button className="instants-open-all" onClick={() => setExpanded(true)} aria-label="Abrir todos os instantes">•••</button>
          </div>
        )}

        {expanded && (
          <div className="instants-expanded-content">
            <div className="instants-people-row">
              <button className="instants-create-card" onClick={() => setComposerOpen(true)}><span>＋</span><b>Criar</b><small>Compartilhe agora</small></button>
              {items.slice(0, 5).map(item => <button className="instants-person-card" key={item.id} onClick={() => openItem(item)}><img src={item.avatar} alt="" loading="lazy"/><span>{item.author.split(" ")[0]}</span></button>)}
            </div>
            <div className="instants-section-title"><span>EXPLORE POR INTERESSE</span><button onClick={() => setActiveCategory("Todos")}>Ver tudo</button></div>
            <div className="instants-category-row">
              {categories.map(category => <button key={category.name} className={"instants-category " + (activeCategory === category.name ? "active" : "")} style={{ "--category-color": category.color } as CSSProperties} onClick={() => setActiveCategory(activeCategory === category.name ? "Todos" : category.name)}><span>{category.icon}</span><b>{category.name}</b></button>)}
            </div>
            <div className="instants-section-title"><span>{activeCategory === "Todos" ? "GRUPOS E MOMENTOS" : activeCategory.toUpperCase()}</span><button onClick={() => setComposerOpen(true)}>＋ Publicar</button></div>
            <div className="instants-cards-grid">
              {visibleItems.map((item, index) => <button className="instants-feature-card" key={item.id} onClick={() => openItem(item)} style={{ backgroundImage: "linear-gradient(180deg,transparent 35%,rgba(0,0,0,.88)),url(" + item.image + ")" }}><span className="instants-card-time">{timeLabel(item.createdAt)}</span><span className="instants-card-copy"><b>{item.title}</b><small>{item.author} · {item.category}</small><i>{index % 2 === 0 ? "✦" : "♡"} <span>{index === 0 ? "90%" : "Ao vivo no seu círculo"}</span></i></span></button>)}
              {visibleItems.length === 0 && <div className="instants-empty">Ainda não há Instantes nesta categoria. Que tal começar?</div>}
            </div>
            <div className="instants-bottom-nav"><button className={activeGroup === "Destaques" ? "active" : ""} onClick={() => setActiveGroup("Destaques")}>⌂<small>Destaques</small></button><button className={activeGroup === "Grupos" ? "active" : ""} onClick={() => setActiveGroup("Grupos")}>◉<small>Grupos</small></button><button onClick={() => setComposerOpen(true)} className="instants-nav-create">＋</button><button className={activeGroup === "Salvos" ? "active" : ""} onClick={() => setActiveGroup("Salvos")}>◇<small>Salvos</small></button><button className={activeGroup === "Perfil" ? "active" : ""} onClick={() => setActiveGroup("Perfil")}>◎<small>Perfil</small></button></div>
          </div>
        )}
      </section>

      {activeItem && <div className="instants-viewer" role="dialog" aria-modal="true" aria-label={"Instante de " + activeItem.author}>
        <div className="instants-viewer-backdrop" style={{ backgroundImage: "url(" + activeItem.image + ")" }} />
        <div className="instants-viewer-shade" />
        <header className="instants-viewer-header"><button onClick={() => setViewerIndex(null)} aria-label="Fechar">×</button><span><img src={activeItem.avatar} alt=""/><b>{activeItem.author}</b><small>{activeItem.handle} · {timeLabel(activeItem.createdAt)}</small></span><button onClick={() => setViewerIndex(null)} aria-label="Mais opções">•••</button></header>
        <div className="instants-viewer-content" onTouchStart={event => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={event => { const end = event.changedTouches[0]?.clientX; if (touchStart.current !== null && end !== undefined && Math.abs(end - touchStart.current) > 45) moveViewer(end < touchStart.current ? 1 : -1); touchStart.current = null; }}>
          <div className="instants-viewer-photo" style={{ backgroundImage: "url(" + activeItem.image + ")" }}><span className="instants-photo-category">{activeItem.category}</span></div>
          <div className="instants-viewer-caption"><h2>{activeItem.title}</h2><p>{activeItem.caption}</p></div>
        </div>
        <footer className="instants-viewer-footer"><button onClick={() => moveViewer(-1)} disabled={viewerIndex === 0}>‹</button><span>{(viewerIndex ?? 0) + 1} / {visibleItems.length}</span><button onClick={() => moveViewer(1)} disabled={(viewerIndex ?? 0) >= visibleItems.length - 1}>›</button><button className="instants-reply" onClick={() => setViewerIndex(null)}>Responder na conversa ↗</button></footer>
      </div>}

      {composerOpen && <div className="instants-composer-backdrop" onClick={() => setComposerOpen(false)}><section className="instants-composer" role="dialog" aria-modal="true" aria-label="Criar instante" onClick={event => event.stopPropagation()}><header><b>Criar um instante</b><button onClick={() => setComposerOpen(false)}>×</button></header><p>Compartilhe algo que está acontecendo agora.</p><textarea value={draft} maxLength={180} onChange={event => setDraft(event.target.value)} placeholder="O que está acontecendo? ✨"/><div className="instants-composer-meta"><span>⌛ Disponível por 24 horas</span><span>{draft.length}/180</span></div><button className="instants-publish" disabled={!draft.trim()} onClick={publish}>Publicar instante</button><small>Prévia demonstrativa: publicação salva neste dispositivo.</small></section></div>}

      <style jsx global>{`
        .nexora-instants{position:relative;z-index:4;flex:none;margin:0 0 10px;border:1px solid rgba(151,181,255,.17);border-radius:20px;background:linear-gradient(135deg,rgba(20,25,45,.96),rgba(7,12,26,.98));box-shadow:0 12px 30px rgba(0,0,0,.24);overflow:hidden;transition:height var(--sdac-motion-emphasis,260ms) var(--sdac-easing,cubic-bezier(.2,.75,.25,1)),border-color .2s ease}
        .instants-handle{width:100%;border:0;background:transparent;color:#f4f7ff;padding:8px 13px 5px;text-align:left;cursor:pointer}
        .instants-grabber{display:block;width:34px;height:3px;margin:0 auto 8px;border-radius:5px;background:#78839e;opacity:.65}
        .instants-heading{display:flex;align-items:center;justify-content:space-between;gap:8px}
        .instants-heading>span:first-child{display:grid;grid-template-columns:29px 1fr;align-items:center;column-gap:8px}
        .instants-mark{grid-row:span 2;display:grid;place-items:center;width:29px;height:29px;border-radius:10px;background:linear-gradient(135deg,#14c9e8,#6456ff 55%,#b53bdf);font-size:15px;font-style:normal;font-weight:950}
        .instants-heading b{font-size:12px;letter-spacing:.1px}.instants-heading small{font-size:9px;color:#8e9ab6}
        .instants-heading-actions{display:flex;align-items:center;gap:6px;color:#a8b9da;font-size:9px}
        .instants-live-dot{width:6px;height:6px;border-radius:50%;background:#4ce0bb;box-shadow:0 0 10px #4ce0bb}
        .instants-chevron{font-size:16px;color:#d9e6ff}
        .instants-preview{display:flex;align-items:center;gap:13px;padding:7px 13px 12px;overflow-x:auto;scrollbar-width:none}.instants-preview::-webkit-scrollbar{display:none}
        .instants-preview-person,.instants-create-orb{display:flex;flex:none;align-items:center;flex-direction:column;gap:4px;border:0;background:transparent;color:#dce7ff;font-size:9px}
        .instants-create-orb>span{display:grid;place-items:center;width:42px;height:42px;border:1px dashed #7b8db8;border-radius:50%;font-size:22px;color:#8beaff;background:linear-gradient(145deg,#162849,#101629)}
        .instants-avatar-ring{display:grid;place-items:center;width:44px;height:44px;padding:2px;border-radius:50%;background:conic-gradient(#19d6e8,#6c59ff,#c44ee8,#19d6e8)}
        .instants-avatar-ring img{width:100%;height:100%;border:2px solid #101426;border-radius:50%;object-fit:cover}
        .instants-preview-person small,.instants-create-orb small{max-width:55px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .instants-open-all{margin-left:auto;flex:none;width:34px;height:34px;border:1px solid #ffffff1c;border-radius:50%;background:#ffffff0b;color:#dbeaff}
        .instants-expanded-content{padding:2px 13px 12px;max-height:calc(100dvh - 140px);overflow-y:auto;overscroll-behavior:contain}
        .is-expanded{position:absolute;inset:0;z-index:30;margin:0;border-radius:0;border:0;background:radial-gradient(ellipse at 15% 0%,#282052 0,transparent 42%),#050811;box-shadow:0 0 0 100vmax rgba(0,0,0,.78)}
        .is-expanded .instants-handle{padding:10px 16px 8px;background:#090d1c;border-bottom:1px solid #ffffff12}
        .is-expanded .instants-expanded-content{height:calc(100% - 64px);max-height:none;padding:12px 15px 20px}
        .instants-people-row{display:flex;gap:9px;overflow-x:auto;padding:3px 0 15px;scrollbar-width:none}.instants-people-row::-webkit-scrollbar{display:none}
        .instants-create-card,.instants-person-card{position:relative;display:flex;flex:none;align-items:center;justify-content:flex-end;flex-direction:column;width:91px;height:116px;overflow:hidden;border:1px solid #ffffff20;border-radius:17px;background:linear-gradient(155deg,#273c63,#141a30 75%);color:white;padding:8px}
        .instants-create-card>span{display:grid;place-items:center;width:35px;height:35px;margin-bottom:5px;border:1px dashed #9bcfff;border-radius:50%;font-size:23px;color:#a7eaff}
        .instants-create-card b{font-size:10px}.instants-create-card small{font-size:8px;color:#aebbd7}
        .instants-person-card{justify-content:flex-end;background:#111827}
        .instants-person-card:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,#050711 100%)}
        .instants-person-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.76}
        .instants-person-card span{position:relative;z-index:1;font-size:10px;font-weight:750}
        .instants-section-title{display:flex;justify-content:space-between;align-items:center;margin:8px 0 9px;color:#aebbd4;font-size:9px;font-weight:900;letter-spacing:1.35px}
        .instants-section-title button{border:0;background:transparent;color:#8deaff;font-size:9px;font-weight:750}
        .instants-category-row{display:flex;gap:8px;overflow-x:auto;padding-bottom:14px;scrollbar-width:none}.instants-category-row::-webkit-scrollbar{display:none}
        .instants-category{display:flex;flex:none;align-items:center;gap:7px;padding:8px 12px;border:1px solid #ffffff20;border-radius:13px;background:#161b2a;color:#e9efff;font-size:10px}
        .instants-category span{display:grid;place-items:center;width:23px;height:23px;border-radius:8px;background:color-mix(in srgb,var(--category-color),transparent 78%);color:var(--category-color);font-size:16px}
        .instants-category.active{border-color:var(--category-color);background:color-mix(in srgb,var(--category-color),#111827 86%)}
        .instants-cards-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .instants-feature-card{position:relative;display:flex;align-items:flex-end;min-height:165px;padding:11px;border:1px solid #ffffff22;border-radius:19px;background-position:center;background-size:cover;color:white;text-align:left;overflow:hidden}
        .instants-card-time{position:absolute;top:9px;right:9px;padding:5px 7px;border:1px solid #ffffff35;border-radius:20px;background:#080b19a8;backdrop-filter:blur(10px);font-size:8px}
        .instants-card-copy{display:flex;flex-direction:column;gap:4px}.instants-card-copy b{font-size:12px}.instants-card-copy small{font-size:8px;color:#d4d9e6}.instants-card-copy i{display:flex;align-items:center;gap:5px;margin-top:3px;font-size:10px;color:#b8eaff;font-style:normal}.instants-card-copy i span{font-size:8px;color:#d7deef}
        .instants-empty{grid-column:1/-1;padding:30px 15px;border:1px dashed #ffffff2b;border-radius:16px;color:#9ba9c4;text-align:center;font-size:11px}
        .instants-bottom-nav{position:sticky;bottom:-20px;display:flex;align-items:center;justify-content:space-around;margin:15px -15px -20px;padding:10px 7px max(13px,env(safe-area-inset-bottom));border-top:1px solid #ffffff16;background:#090d1bf0;backdrop-filter:blur(18px)}
        .instants-bottom-nav button{display:flex;align-items:center;flex-direction:column;gap:3px;min-width:42px;border:0;background:transparent;color:#71809d;font-size:19px}.instants-bottom-nav button small{font-size:8px}.instants-bottom-nav button.active{color:#9beaff}.instants-bottom-nav .instants-nav-create{width:37px;height:37px;min-width:37px;border-radius:13px;background:linear-gradient(135deg,#13c8e8,#6555ff,#b43cda);color:white;font-size:23px}
        .instants-viewer{position:fixed;inset:0;z-index:120;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:max(18px,env(safe-area-inset-top)) 17px max(18px,env(safe-area-inset-bottom));overflow:hidden;background:#03050a;color:white}
        .instants-viewer-backdrop{position:absolute;inset:-35px;background-size:cover;background-position:center;filter:blur(34px) brightness(.38) saturate(1.2);transform:scale(1.12)}
        .instants-viewer-shade{position:absolute;inset:0;background:linear-gradient(180deg,#05071299,transparent 34%,#050712aa)}
        .instants-viewer-header,.instants-viewer-content,.instants-viewer-footer{position:relative;z-index:1;width:min(100%,520px)}
        .instants-viewer-header{display:flex;align-items:center;justify-content:space-between;gap:10px}
        .instants-viewer-header>button{display:grid;place-items:center;width:42px;height:42px;border:1px solid #ffffff28;border-radius:50%;background:#ffffff18;color:white;font-size:24px;backdrop-filter:blur(14px)}
        .instants-viewer-header>span{display:grid;grid-template-columns:37px 1fr;align-items:center;column-gap:9px;margin-right:auto}
        .instants-viewer-header img{grid-row:span 2;width:37px;height:37px;border:2px solid #d9caff;border-radius:50%;object-fit:cover}
        .instants-viewer-header b{font-size:11px}.instants-viewer-header small{font-size:9px;color:#d4d9e7}
        .instants-viewer-content{display:flex;flex:1;align-items:center;justify-content:center;flex-direction:column;gap:13px;min-height:0;padding:18px 0}
        .instants-viewer-photo{position:relative;width:min(100%,470px);height:min(65dvh,650px);min-height:250px;border:1px solid #ffffff35;border-radius:25px;background-position:center;background-size:cover;box-shadow:0 25px 80px #0009}
        .instants-photo-category{position:absolute;left:13px;top:13px;padding:7px 10px;border:1px solid #ffffff35;border-radius:20px;background:#090d1b99;backdrop-filter:blur(12px);font-size:9px}
        .instants-viewer-caption{width:min(100%,470px);text-align:left}.instants-viewer-caption h2{margin:0 0 6px;font-size:19px}.instants-viewer-caption p{margin:0;color:#e1e6f2;font-size:12px;line-height:1.55}
        .instants-viewer-footer{display:flex;align-items:center;gap:10px}.instants-viewer-footer>button{width:36px;height:36px;border:1px solid #ffffff35;border-radius:50%;background:#ffffff18;color:white;font-size:22px;backdrop-filter:blur(12px)}.instants-viewer-footer>button:disabled{opacity:.3}.instants-viewer-footer>span{font-size:9px;color:#dce4f4}.instants-viewer-footer .instants-reply{width:auto;margin-left:auto;padding:0 13px;border-radius:22px;font-size:9px}
        .instants-composer-backdrop{position:fixed;inset:0;z-index:130;display:grid;place-items:center;padding:18px;background:#02040bd9;backdrop-filter:blur(18px)}
        .instants-composer{width:min(100%,420px);padding:19px;border:1px solid #ffffff28;border-radius:24px;background:linear-gradient(145deg,#19213a,#090e1e);color:#f6f8ff;box-shadow:0 24px 90px #000b}
        .instants-composer header{display:flex;align-items:center;justify-content:space-between;font-size:15px}.instants-composer header button{border:0;background:transparent;color:white;font-size:25px}
        .instants-composer p{color:#aebbd5;font-size:11px}.instants-composer textarea{width:100%;min-height:115px;resize:vertical;padding:13px;border:1px solid #ffffff24;border-radius:15px;outline:none;background:#080d1b;color:white;font:inherit;font-size:13px}.instants-composer textarea:focus{border-color:#4dbde9}
        .instants-composer-meta{display:flex;justify-content:space-between;margin:9px 0 13px;color:#9cabc7;font-size:9px}
        .instants-publish{width:100%;padding:12px;border:0;border-radius:13px;background:linear-gradient(100deg,#12c7e5,#6754ff,#b23fdb);color:white;font-size:11px;font-weight:850}.instants-publish:disabled{opacity:.45}
        .instants-composer>small{display:block;margin-top:9px;color:#8794b0;font-size:8px;text-align:center}
        @media(min-width:700px){.instants-cards-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.instants-feature-card{min-height:190px}}
        @media(prefers-reduced-motion:reduce){.nexora-instants,.nexora-instants *{scroll-behavior:auto!important;transition:none!important}}
      `}</style>
    </>
  );
}
