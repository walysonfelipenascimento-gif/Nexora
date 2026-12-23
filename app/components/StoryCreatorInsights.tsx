"use client";

import { useMemo, useState, type CSSProperties } from "react";
import StoryStatistics from "./StoryStatistics";

type Viewer = { id: string; name: string; username?: string; avatar?: string | null; time?: string };
type Props = {
  storyName: string;
  image: string;
  likes: number;
  replies: number;
  viewers?: Viewer[];
  views?: number | null;
  shares?: number | null;
  followers?: number | null;
  nonFollowers?: number | null;
  onShare?: () => void | Promise<void>;
  onAddToHighlights?: (name: string) => void | Promise<void>;
  onSave?: () => void | Promise<void>;
  onDelete?: () => void | Promise<void>;
};

type Panel = "closed" | "views" | "stats" | "highlight" | "more";

const buttonStyle: CSSProperties = {
  position: "relative", minWidth: 0, border: "1px solid transparent", borderRadius: 15,
  background: "linear-gradient(135deg,rgba(18,27,49,.96),rgba(16,12,35,.96)) padding-box,linear-gradient(115deg,#43dcff,#786cff 55%,#d65bdc) border-box",
  color: "#f7f8ff", padding: "12px 10px", display: "flex", alignItems: "center", justifyContent: "center",
  gap: 7, fontSize: 11, fontWeight: 800, letterSpacing: ".1px",
  boxShadow: "0 7px 24px rgba(20,130,220,.13),inset 0 1px 0 rgba(255,255,255,.09)",
  cursor: "pointer", transition: "transform .18s ease,filter .18s ease,box-shadow .18s ease"
};

const unavailableStyle: CSSProperties = { ...buttonStyle, opacity: .48, cursor: "not-allowed", filter: "saturate(.45)" };

export default function StoryCreatorInsights({
  storyName, image, likes, replies, viewers = [], views = null, shares = null,
  followers = null, nonFollowers = null, onShare, onAddToHighlights, onSave, onDelete
}: Props) {
  const [panel, setPanel] = useState<Panel>("closed");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightName, setHighlightName] = useState("Novo destaque");
  const [busy, setBusy] = useState(false);
  const [actionNotice, setActionNotice] = useState("");
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    if (!term) return viewers;
    return viewers.filter(v => v.name.toLocaleLowerCase("pt-BR").includes(term) || (v.username || "").toLocaleLowerCase("pt-BR").includes(term));
  }, [viewers, query]);
  const close = () => { setPanel("closed"); setSearchOpen(false); setQuery(""); };
  const runAction = async (action?: () => void | Promise<void>) => {
    if (!action || busy) return;
    setBusy(true);
    setActionNotice("");
    try { await action(); }
    catch { setActionNotice("Não foi possível concluir esta ação. Tente novamente."); }
    finally { setBusy(false); }
  };
  const icon = (symbol: string) => <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1 }}>{symbol}</span>;
  const formattedViews = typeof views === "number" ? new Intl.NumberFormat("pt-BR").format(views) : "—";

  return <>
    <div data-story-creator-controls onClick={e => e.stopPropagation()} style={{ position:"absolute", zIndex:13, top:"calc(env(safe-area-inset-top) + 88px)", right:14, display:"flex", gap:10 }}>
      <button type="button" aria-label="Ver visualizações" title="Visualizações" onClick={() => setPanel("views")} style={{...buttonStyle,width:44,height:44,padding:0,borderRadius:"50%",fontSize:20}}>◉</button>
      <button type="button" aria-label="Configurações do Story" title="Configurações" onClick={() => setPanel("more")} style={{...buttonStyle,width:44,height:44,padding:0,borderRadius:"50%",fontSize:20}}>⚙</button>
    </div>
    <div data-story-creator-controls onClick={e => e.stopPropagation()} style={{ position: "absolute", zIndex: 12, left: 12, right: 12, bottom: "calc(18px + env(safe-area-inset-bottom))", display: "grid", gap: 10, color: "white" }}>
      <button type="button" onClick={() => setPanel("views")} style={{ ...buttonStyle, justifyContent: "flex-start", padding: 13, background: "linear-gradient(110deg,rgba(8,17,34,.96),rgba(28,15,54,.96)) padding-box,linear-gradient(105deg,#43dcff,#786cff 58%,#d65bdc) border-box" }}>
        {icon("◉")}<span style={{ flex: 1, textAlign: "left" }}><strong style={{ display: "block", fontSize: 12 }}>Atividade</strong><small style={{ color: "#9ca9c1" }}>Ver quem visualizou seu Story</small></span><b style={{ color: "#8beaff", fontSize: 22 }}>{formattedViews}</b>
      </button>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 7 }}>
        <button type="button" onClick={() => setPanel("stats")} style={buttonStyle}>{icon("▥")}<span>Estatísticas</span></button>
        <button type="button" disabled={!onShare || busy} onClick={() => void runAction(onShare)} style={onShare ? buttonStyle : unavailableStyle}>{icon("↗")}<span>Compartilhar</span></button>
        <button type="button" disabled={busy} onClick={() => setPanel("highlight")} style={buttonStyle}>{icon("☆")}<span>Destaque</span></button>
        <button type="button" onClick={() => setPanel("more")} style={buttonStyle}>{icon("•••")}<span>Mais</span></button>
      </div>
      {!onShare || !onAddToHighlights ? <small style={{ color: "#a2aec4", textAlign: "center", fontSize: 10 }}>Ações que dependem do servidor serão habilitadas após a integração.</small> : null}
      {actionNotice && <small role="status" style={{ color: "#ffb4c0", textAlign: "center", fontSize: 10 }}>{actionNotice}</small>}
    </div>

    {panel !== "closed" && <div role="dialog" aria-modal="true" aria-label={panel === "views" ? "Atividade do Story" : panel === "stats" ? "Estatísticas do Story" : panel === "highlight" ? "Adicionar aos Destaques" : "Mais opções do Story"} onClick={close} style={{ position: "fixed", inset: 0, zIndex: 1400, background: "#020308", color: "#f7f8ff", display: "flex", justifyContent: "center" }}>
      {panel === "views" ? <section onClick={e => e.stopPropagation()} style={{ width: "100%", height: "100dvh", overflow: "auto", display: "flex", flexDirection: "column", padding: "calc(env(safe-area-inset-top) + 12px) 17px calc(env(safe-area-inset-bottom) + 12px)", background: "radial-gradient(ellipse at 0 0,#0b2a555c,transparent 42%),radial-gradient(ellipse at 100% 95%,#55208040,transparent 36%),#030408" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><b style={{ display: "grid", placeItems: "center", width: 36, height: 36, borderRadius: 11, background: "linear-gradient(140deg,#12384b,#241a48)", color: "#a7f3ff" }}>N</b><span><small style={{ display: "block", color: "#7deaff", letterSpacing: 2 }}>NEXORA</small><strong>Atividade do Story</strong></span></div><button type="button" onClick={close} style={buttonStyle} aria-label="Fechar atividade">×</button></header>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, minHeight: 166 }}>
          <div style={{ width: 98, height: 154, overflow: "hidden", border: "1px solid #6b8cff70", borderRadius: 13, background: "#0b0d15" }}><img src={image} alt={"Story de " + storyName} loading="lazy" style={{ width: "100%", height: 115, objectFit: "cover" }}/><div style={{ display: "flex", justifyContent: "center", gap: 8, padding: 9 }}>◉ <b>{formattedViews}</b></div></div>
          <div style={{ width: 100, minHeight: 94, display: "grid", placeItems: "center", textAlign: "center", border: "1px dashed #ffffff30", borderRadius: 13, color: "#9aa7bf", padding: 10 }}><span style={{ fontSize: 22 }}>☆</span><small>Destaques indisponíveis</small></div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, padding: 7, border: "1px solid #ffffff20", borderRadius: 14, background: "linear-gradient(120deg,#101d30,#17112c)" }}>
          <b style={{ flex: 1, paddingLeft: 8 }}>◉ {formattedViews} <small style={{ color: "#8995ad" }}>visualizações</small></b>
          <button type="button" onClick={() => setSearchOpen(v => !v)} style={buttonStyle} aria-label="Pesquisar visualizadores">⌕</button>
          <button type="button" disabled={!onShare || busy} onClick={() => void runAction(onShare)} style={onShare ? buttonStyle : unavailableStyle} aria-label="Compartilhar Story">⇧</button>
        </div>
        {searchOpen && <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Pesquisar nome ou @usuário" aria-label="Pesquisar visualizadores" style={{ marginTop: 12, padding: 12, borderRadius: 11, border: "1px solid #ffffff24", background: "#111522", color: "white" }}/>}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 2px 12px", borderBottom: "1px solid #ffffff17" }}><span><strong style={{ display: "block", fontSize: 19 }}>Visualizadores</strong><small style={{ color: "#929db4" }}>Pessoas que viram este Story</small></span><b>{viewers.length ? viewers.length : "—"}</b></div>
        {filtered.length ? <div style={{ display: "grid", gap: 8, paddingTop: 12 }}>{filtered.map(v => <div key={v.id} style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 2px", borderBottom: "1px solid #ffffff12" }}>
          {v.avatar ? <img src={v.avatar} alt="" loading="lazy" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }}/> : <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: "50%", display: "grid", placeItems: "center", background: "#17243b" }}>{v.name.slice(0,1).toUpperCase()}</span>}
          <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", fontSize: 13 }}>{v.name}</b>{v.username && <small style={{ color: "#8995ad" }}>@{v.username}</small>}</span><small style={{ color: "#8995ad" }}>{v.time || ""}</small>
        </div>)}</div> : <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 9, textAlign: "center", padding: 22 }}>
          <span style={{ display: "grid", placeItems: "center", width: 56, height: 56, border: "1px solid #55dfff50", borderRadius: "50%", color: "#8beaff", fontSize: 24 }}>◉</span>
          <strong>{query ? "Nenhuma pessoa encontrada" : "Lista de visualizadores indisponível"}</strong>
          <p style={{ maxWidth: 290, margin: 0, color: "#929db5", fontSize: 11, lineHeight: 1.6 }}>{query ? "Tente pesquisar por outro nome ou usuário." : "Os visualizadores serão exibidos aqui quando os eventos reais estiverem conectados."}</p>
        </div>}
        <small style={{ textAlign: "center", color: "#65728a" }}>Conectando pessoas, marcas e oportunidades.</small>
      </section> : <section onClick={e => e.stopPropagation()} style={{ alignSelf: panel === "stats" ? "stretch" : "flex-end", width: "100%", maxWidth: 560, maxHeight: panel === "stats" ? "100%" : "86dvh", overflow: "auto", padding: "18px 20px calc(24px + env(safe-area-inset-bottom))", borderRadius: panel === "stats" ? 0 : "25px 25px 0 0", background: "linear-gradient(155deg,#151c2e,#080b14 76%)", border: "1px solid #ffffff20" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}><span><small style={{ color: "#7fe6ff", letterSpacing: 1.5 }}>NEXORA · STORY</small><strong style={{ display: "block", fontSize: 21 }}>{panel === "stats" ? "Estatísticas" : panel === "highlight" ? "Adicionar aos Destaques" : "Mais opções"}</strong></span><button type="button" onClick={close} style={buttonStyle} aria-label="Fechar painel">×</button></header>
        {panel === "stats" && <StoryStatistics storyName={storyName} image={image} data={{ views, likes, replies, shares, followers, nonFollowers }} dataNote="Curtidas e respostas mostradas aqui refletem somente o estado local desta sessão. Visualizações, compartilhamentos e público dependem da integração de eventos do servidor."/>}
        {panel === "highlight" && <><img src={image} alt="" loading="lazy" style={{ width: 60, height: 82, objectFit: "cover", borderRadius: 9 }}/><label htmlFor="nx-story-highlight-name" style={{ display: "block", margin: "15px 0 7px", fontSize: 11 }}>Nome do destaque</label><input id="nx-story-highlight-name" value={highlightName} onChange={e => setHighlightName(e.target.value)} maxLength={24} style={{ width: "100%", padding: 12, borderRadius: 11, border: "1px solid #ffffff24", background: "#0a1020", color: "white" }}/><button type="button" disabled={!onAddToHighlights || !highlightName.trim() || busy} onClick={() => void runAction(() => onAddToHighlights?.(highlightName.trim()))} style={{ ...(onAddToHighlights ? buttonStyle : unavailableStyle), width: "100%", marginTop: 14, background: "linear-gradient(100deg,#51e5ff,#9170ff 58%,#e35bd3)", color: "#080b18" }}>{busy ? "Salvando…" : "Adicionar aos Destaques"}</button>{!onAddToHighlights && <small style={{ color: "#8995ad" }}>A integração de Destaques ainda não está disponível; nada será salvo por enquanto.</small>}</>}
        {panel === "more" && <div style={{ display: "grid", gap: 10 }}>
          <button type="button" disabled={!onSave || busy} onClick={() => void runAction(onSave)} style={{ ...(onSave ? buttonStyle : unavailableStyle), width: "100%", justifyContent: "flex-start" }}>⇩　Salvar Story{!onSave ? " · indisponível" : ""}</button>
          <div style={{ padding: 13, border: "1px solid #ffffff18", borderRadius: 12, color: "#9ba8c0", fontSize: 11, lineHeight: 1.6 }}>A privacidade é definida no momento da publicação. A alteração posterior só será liberada quando estiver conectada às permissões reais da conta.</div>
          <button type="button" disabled={!onDelete || busy} onClick={() => { if (onDelete && window.confirm("Excluir este Story permanentemente?")) void runAction(onDelete); }} style={{ ...(onDelete ? buttonStyle : unavailableStyle), width: "100%", color: "#ff8296" }}>Excluir Story{!onDelete ? " · indisponível" : ""}</button>
        </div>}
      </section>}
    </div>}
  </>;
}
