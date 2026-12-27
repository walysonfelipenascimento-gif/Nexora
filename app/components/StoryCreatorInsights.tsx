"use client";

import { useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import StoryStatistics from "./StoryStatistics";

type Viewer = { id: string; name: string; username?: string; avatar?: string | null; time?: string; viewCount?: number; interactions?: string[] };
type Props = {
  storyName: string;
  image: string;
  likes?: number | null;
  replies?: number | null;
  viewers?: Viewer[];
  views?: number | null;
  shares?: number | null;
  followers?: number | null;
  nonFollowers?: number | null;
  onShare?: () => void | Promise<void>;
  onOpenComments?: () => void;
  onAddToHighlights?: (name: string) => void | Promise<void>;
  onSave?: () => void | Promise<void>;
  onDelete?: () => void | Promise<void>;
  onPanelChange?: (open: boolean) => void;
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
  followers = null, nonFollowers = null, onShare, onOpenComments, onAddToHighlights, onSave, onDelete, onPanelChange
}: Props) {
  const [panel, setPanel] = useState<Panel>("closed");
  const [panelExpanded, setPanelExpanded] = useState(false);
  const dragStartY = useRef<number | null>(null);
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
  const openPanel = (next: Panel) => { setPanel(next); setPanelExpanded(false); onPanelChange?.(next !== "closed"); };
  const close = () => { setPanel("closed"); onPanelChange?.(false); setSearchOpen(false); setQuery(""); setPanelExpanded(false); };
  const openActivity = () => { setPanelExpanded(false); openPanel("views"); };
  const onActivityDragStart = (event: PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    dragStartY.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onActivityDragEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (dragStartY.current === null) return;
    const delta = event.clientY - dragStartY.current;
    if (delta < -45) setPanelExpanded(true);
    else if (delta > 45) { if (panelExpanded) setPanelExpanded(false); else close(); }
    else setPanelExpanded(v => !v);
    dragStartY.current = null;
  };
  const runAction = async (action?: () => void | Promise<void>) => {
    if (!action || busy) return;
    setBusy(true);
    setActionNotice("");
    try { await action(); }
    catch { setActionNotice("Não foi possível concluir esta ação. Tente novamente."); }
    finally { setBusy(false); }
  };
  const formatMetric = (value: number | null | undefined) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? new Intl.NumberFormat("pt-BR").format(value) : "—";
  const formattedViews = formatMetric(views);

  return <>
    <svg aria-hidden="true" width="0" height="0" style={{position:"absolute",overflow:"hidden"}}>
      <defs><linearGradient id="nexora-owner-action-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#35e7ff"/><stop offset="52%" stopColor="#8270ff"/><stop offset="100%" stopColor="#ef59d2"/></linearGradient></defs>
    </svg>
    <div data-story-creator-controls className="story-owner-actions" onClick={e => e.stopPropagation()} aria-label="Ações do Story publicado">
      <button type="button" className="story-owner-action story-owner-views-trigger" aria-label={`Visualizações: ${formattedViews}`} title="Visualizações" onClick={openActivity}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.2 12s3.5-6.5 9.8-6.5 9.8 6.5 9.8 6.5-3.5 6.5-9.8 6.5S2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3.1"/></svg>
        <span className="story-owner-views-count">{formattedViews}</span>
      </button>
      <button type="button" className="story-owner-action" aria-label="Comentários" title="Comentários" onClick={() => onOpenComments?.()}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5a8 8 0 0 1-8 8H5l-2 2v-6a8 8 0 1 1 17.5-4Z"/></svg>
      </button>
      <button type="button" className="story-owner-action" aria-label="Compartilhar" title="Compartilhar" disabled={!onShare || busy} onClick={() => void runAction(onShare)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>
      </button>
      <button type="button" className="story-owner-action" aria-label="Configurações" title="Configurações" onClick={() => openPanel("more")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z"/><path d="m19.4 13.5 1.1.9-1.5 2.6-1.4-.5a7.8 7.8 0 0 1-1.7 1l-.2 1.5h-3l-.3-1.5a7.8 7.8 0 0 1-1.7-1l-1.4.5-1.5-2.6 1.1-.9a7.4 7.4 0 0 1 0-2l-1.1-.9 1.5-2.6 1.4.5a7.8 7.8 0 0 1 1.7-1l.3-1.5h3l.2 1.5a7.8 7.8 0 0 1 1.7 1l1.4-.5 1.5 2.6-1.1.9a7.4 7.4 0 0 1 0 2Z"/></svg>
      </button>
      {actionNotice && <span role="status" className="story-owner-action-notice">{actionNotice}</span>}
    </div>

    {panel !== "closed" && <div className="story-owner-panel-overlay" role="dialog" aria-modal="true" aria-label={panel === "views" ? "Atividade do Story" : panel === "stats" ? "Estatísticas do Story" : panel === "highlight" ? "Adicionar aos Destaques" : "Mais opções do Story"} onClick={close} style={{ position: "fixed", inset: 0, zIndex: 1400, background: panel === "views" ? "linear-gradient(180deg,transparent 38%,rgba(2,4,10,.12) 62%,rgba(2,4,10,.36))" : "#020308", color: "#f7f8ff", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      {panel === "views" ? <section className="story-owner-panel-content" data-expanded={panelExpanded ? "true" : "false"} onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 680, height: panelExpanded ? "min(83dvh, 900px)" : "min(58dvh, 620px)", minHeight: panelExpanded ? 420 : 300, overflow: "hidden", display: "flex", flexDirection: "column", padding: "0 17px calc(env(safe-area-inset-bottom) + 12px)", borderRadius: "25px 25px 0 0", border: "1px solid #ffffff24", borderBottom: 0, background: "radial-gradient(ellipse at 0 0,#0b2a5570,transparent 42%),radial-gradient(ellipse at 100% 95%,#55208055,transparent 36%),rgba(5,8,18,.97)", boxShadow: "0 -18px 65px rgba(0,0,0,.48)", backdropFilter: "blur(22px)", transition: dragStartY.current === null ? "height .28s cubic-bezier(.2,.8,.2,1)" : "none" }}>
        <div className="story-owner-panel-drag-handle" onPointerDown={onActivityDragStart} onPointerUp={onActivityDragEnd} onPointerCancel={onActivityDragEnd} role="button" tabIndex={0} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setPanelExpanded(v => !v); } }} aria-label={panelExpanded ? "Recolher painel" : "Expandir painel"} style={{height:28,flex:"0 0 28px",display:"grid",placeItems:"center",cursor:"grab",touchAction:"none",userSelect:"none"}}>
          <span style={{width:43,height:4,borderRadius:8,background:"#aebbd2",boxShadow:"0 1px 8px #0008"}}/>
        </div>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flex:"0 0 auto" }}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><b style={{ display: "grid", placeItems: "center", width: 36, height: 36, borderRadius: 11, background: "linear-gradient(140deg,#12384b,#241a48)", color: "#a7f3ff" }}>N</b><span><small style={{ display: "block", color: "#7deaff", letterSpacing: 2 }}>NEXORA</small><strong>Atividade do Story</strong></span></div></header>
        <div style={{minHeight:0,flex:1,overflowY:"auto",overscrollBehavior:"contain",paddingBottom:8}}>
        <div aria-label="Interações do Story" style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:7,margin:"16px 0 4px"}}>
          {[
            {label:"Pessoas",value:formatMetric(viewers.length),icon:"♙",color:"#70dcff"},
            {label:"Curtidas",value:formatMetric(likes),icon:"♡",color:"#ff82c8"},
            {label:"Respostas",value:formatMetric(replies),icon:"▱",color:"#b99aff"},
            {label:"Compartilhamentos",value:formatMetric(shares),icon:"↗",color:"#65e5d4"}
          ].map(metric=><div key={metric.label} style={{minWidth:0,padding:"10px 5px",textAlign:"center",border:"1px solid #ffffff18",borderRadius:12,background:"linear-gradient(145deg,#14243a,#17132b)"}}>
            <span aria-hidden="true" style={{display:"block",fontSize:17,color:metric.color}}>{metric.icon}</span>
            <strong style={{display:"block",fontSize:17,color:"#f5f7ff",fontVariantNumeric:"tabular-nums"}}>{metric.value}</strong>
            <small style={{display:"block",fontSize:9,lineHeight:1.25,color:"#9ba8c0",overflowWrap:"anywhere"}}>{metric.label}</small>
          </div>)}
        </div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,margin:"8px 0 0",padding:"10px 12px",border:"1px solid #54dfff35",borderRadius:12,background:"linear-gradient(110deg,#102b3b88,#24163b99)"}}>
          <span style={{fontSize:11,color:"#b8c7dc"}}>Visualizações totais <small style={{color:"#8392ac"}}>· vezes</small></span>
          <strong style={{fontSize:20,color:"#8beaff",fontVariantNumeric:"tabular-nums"}}>{formattedViews}</strong>
        </div>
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 2px 12px", borderBottom: "1px solid #ffffff17" }}><span><strong style={{ display: "block", fontSize: 19 }}>Visualizadores</strong><small style={{ color: "#929db4" }}>Contas diferentes que visualizaram · {formatMetric(viewers.length)} pessoas</small></span><b>{viewers.length ? viewers.length : "—"}</b></div>
        {filtered.length ? <div style={{ display: "grid", gap: 8, paddingTop: 12 }}>{filtered.map(v => <div key={v.id} style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 2px", borderBottom: "1px solid #ffffff12" }}>
          {v.avatar ? <img src={v.avatar} alt="" loading="lazy" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }}/> : <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: "50%", display: "grid", placeItems: "center", background: "#17243b" }}>{v.name.slice(0,1).toUpperCase()}</span>}
          <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", fontSize: 13 }}>{v.name}</b>{v.username && <small style={{ color: "#8995ad" }}>@{v.username}</small>}</span><span style={{display:"grid",justifyItems:"end",gap:4}}><small style={{ color: "#8995ad" }}>{v.time || (typeof v.viewCount === "number" ? `Visualizou ${formatMetric(v.viewCount)} vezes` : "Visualizou")}</small>{v.interactions?.length ? <span aria-label="Interações desta pessoa" style={{display:"flex",alignItems:"center",justifyContent:"flex-end",gap:9,color:"#a9dfff"}}>{v.interactions.map((interaction,index)=>{const value=interaction.toLocaleLowerCase("pt-BR");const kind=value.includes("curti")||value.includes("like")||value.includes("reag")?"like":value.includes("coment")||value.includes("respost")||value.includes("reply")?"comment":value.includes("compart")||value.includes("share")?"share":null;if(!kind)return null;const label=kind==="like"?"Curtiu o Story":kind==="comment"?"Comentou no Story":"Compartilhou o Story";return <svg key={kind+index} viewBox="0 0 24 24" width="16" height="16" role="img" aria-label={label} fill="none" stroke={kind==="like"?"#f078b8":kind==="comment"?"#62dfff":"#b28cff"} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{kind==="like"?<path d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/>:kind==="comment"?<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l-2 2v-6A7.5 7.5 0 1 1 20 11.5Z"/>:<><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4m-6.6 8.4 6.6 3.3"/></>}</svg>})}</span> : null}</span>
        </div>)}</div> : <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 9, textAlign: "center", padding: 22 }}>
          <span style={{ display: "grid", placeItems: "center", width: 56, height: 56, border: "1px solid #55dfff50", borderRadius: "50%", color: "#8beaff", fontSize: 24 }}>◉</span>
          <strong>{query ? "Nenhuma pessoa encontrada" : "Lista de visualizadores indisponível"}</strong>
          <p style={{ maxWidth: 290, margin: 0, color: "#929db5", fontSize: 11, lineHeight: 1.6 }}>{query ? "Tente pesquisar por outro nome ou usuário." : "Os perfis aparecerão aqui quando os eventos reais de visualização estiverem conectados. As métricas indisponíveis permanecem como traço, sem estimativas."}</p>
        </div>}
        <small style={{ display:"block",textAlign: "center", color: "#65728a",paddingTop:10 }}>Conectando pessoas, marcas e oportunidades.</small>
        </div>
      </section> : <section className="story-owner-panel-content" data-expanded={panelExpanded ? "true" : "false"} onClick={e => e.stopPropagation()} style={{ alignSelf: panel === "stats" ? "stretch" : "flex-end", width: "100%", maxWidth: 560, maxHeight: panel === "stats" ? "100%" : "86dvh", overflow: "auto", padding: "18px 20px calc(24px + env(safe-area-inset-bottom))", borderRadius: panel === "stats" ? 0 : "25px 25px 0 0", background: "linear-gradient(155deg,#151c2e,#080b14 76%)", border: "1px solid #ffffff20" }}>
        <div className="story-owner-panel-drag-handle" onPointerDown={onActivityDragStart} onPointerUp={onActivityDragEnd} onPointerCancel={onActivityDragEnd} role="button" tabIndex={0} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setPanelExpanded(v => !v); } }} aria-label={panelExpanded ? "Recolher painel" : "Expandir painel"}><span /></div>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}><span><small style={{ color: "#7fe6ff", letterSpacing: 1.5 }}>NEXORA · STORY</small><strong style={{ display: "block", fontSize: 21 }}>{panel === "stats" ? "Estatísticas" : panel === "highlight" ? "Adicionar aos Destaques" : "Mais opções"}</strong></span></header>
        {panel === "stats" && <StoryStatistics storyName={storyName} image={image} data={{ views, likes, replies, shares, followers, nonFollowers }} dataNote="Curtidas e respostas mostradas aqui refletem somente o estado local desta sessão. Visualizações, compartilhamentos e público dependem da integração de eventos do servidor."/>}
        {panel === "highlight" && <><img src={image} alt="" loading="lazy" style={{ width: 60, height: 82, objectFit: "cover", borderRadius: 9 }}/><label htmlFor="nx-story-highlight-name" style={{ display: "block", margin: "15px 0 7px", fontSize: 11 }}>Nome do destaque</label><input id="nx-story-highlight-name" value={highlightName} onChange={e => setHighlightName(e.target.value)} maxLength={24} style={{ width: "100%", padding: 12, borderRadius: 11, border: "1px solid #ffffff24", background: "#0a1020", color: "white" }}/><button type="button" disabled={!onAddToHighlights || !highlightName.trim() || busy} onClick={() => void runAction(() => onAddToHighlights?.(highlightName.trim()))} style={{ ...(onAddToHighlights ? buttonStyle : unavailableStyle), width: "100%", marginTop: 14, background: "linear-gradient(100deg,#51e5ff,#9170ff 58%,#e35bd3)", color: "#080b18" }}>{busy ? "Salvando…" : "Adicionar aos Destaques"}</button>{!onAddToHighlights && <small style={{ color: "#8995ad" }}>A integração de Destaques ainda não está disponível; nada será salvo por enquanto.</small>}</>}
        {panel === "more" && <div style={{ display: "grid", gap: 9 }}>
          <button type="button" disabled style={{ ...unavailableStyle, width: "100%", justifyContent: "flex-start", textAlign: "left", padding: "14px 13px" }}>
            <span aria-hidden="true" style={{fontSize:18,color:"#78ddff"}}>✎</span><span style={{flex:1}}>Editar</span><small style={{color:"#8995ad",fontWeight:600}}>Em breve</small>
          </button>
          <button type="button" disabled={!onSave || busy} onClick={() => void runAction(onSave)} style={{ ...(onSave ? buttonStyle : unavailableStyle), width: "100%", justifyContent: "flex-start", textAlign: "left", padding: "14px 13px" }}>
            <span aria-hidden="true" style={{fontSize:18,color:"#a9a0ff"}}>⇩</span><span style={{flex:1}}>Salvar</span>{!onSave && <small style={{color:"#8995ad",fontWeight:600}}>Indisponível</small>}
          </button>
          <button type="button" onClick={() => openPanel("stats")} style={{ ...buttonStyle, width: "100%", justifyContent: "flex-start", textAlign: "left", padding: "14px 13px" }}>
            <span aria-hidden="true" style={{fontSize:18,color:"#c49aff"}}>▥</span><span style={{flex:1}}>Dados</span><small style={{color:"#9ba8c0",fontWeight:600}}>Estatísticas e insights</small>
          </button>
          <button type="button" disabled={!onDelete || busy} onClick={() => { if (onDelete && window.confirm("Excluir este Story permanentemente?")) void runAction(onDelete); }} style={{ ...(onDelete ? buttonStyle : unavailableStyle), width: "100%", justifyContent: "flex-start", textAlign: "left", padding: "14px 13px", color: "#ff8296" }}>
            <span aria-hidden="true" style={{fontSize:18}}>⌫</span><span style={{flex:1}}>Excluir</span>{!onDelete && <small style={{color:"#8995ad",fontWeight:600}}>Indisponível</small>}
          </button>
          <button type="button" onClick={() => openPanel("highlight")} style={{ ...buttonStyle, width: "100%", justifyContent: "flex-start", textAlign: "left", padding: "14px 13px" }}>
            <span aria-hidden="true" style={{fontSize:18,color:"#ffd77a"}}>☆</span><span style={{flex:1}}>Destacar</span><small style={{color:"#9ba8c0",fontWeight:600}}>Adicionar aos destaques</small>
          </button>
          <div style={{padding:"12px 13px",border:"1px solid #ffffff20",borderRadius:14,background:"linear-gradient(120deg,#102239,#201536)"}}>
            <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:10}}>
              <span aria-hidden="true" style={{fontSize:18,color:"#83e8ff"}}>◈</span><strong style={{fontSize:13}}>Privacidade</strong>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              <button type="button" disabled style={{...unavailableStyle,padding:"11px 8px",borderRadius:11,background:"linear-gradient(135deg,#14283d,#211a3a) padding-box,linear-gradient(110deg,#43dcff,#786cff) border-box",opacity:1}}>
                <span aria-hidden="true">🔒</span> Privado
              </button>
              <button type="button" disabled style={{...unavailableStyle,padding:"11px 8px",borderRadius:11}}>
                <span aria-hidden="true">✦</span> Amigos íntimos
              </button>
            </div>
            <small style={{display:"block",marginTop:9,color:"#8995ad",fontSize:10,lineHeight:1.5}}>A troca entre Privado e Amigos íntimos aparecerá aqui, mas só poderá ser aplicada quando as permissões reais do Story estiverem conectadas.</small>
          </div>
        </div>}
      </section>}
      
    </div>}
  </>;
}
