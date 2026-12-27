"use client";

import { useMemo, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent, type ReactNode } from "react";
import StoryStatistics from "./StoryStatistics";

type Viewer = { id: string; name: string; username?: string; avatar?: string | null; time?: string; viewCount?: number; interactions?: string[] };
type Panel = "views" | "comments" | "settings" | "stats" | "highlight";
type Props = {
  storyName: string; image: string; likes?: number | null; replies?: number | null;
  viewers?: Viewer[]; views?: number | null; shares?: number | null;
  followers?: number | null; nonFollowers?: number | null; comments?: string[];
  onShare?: () => void | Promise<void>;
  onAddComment?: (comment: string) => void | Promise<void>;
  onAddToHighlights?: (name: string) => void | Promise<void>;
  onSave?: () => void | Promise<void>; onDelete?: () => void | Promise<void>;
  onEdit?: () => void | Promise<void>;
  onPrivacyChange?: (value: "private" | "close-friends") => void | Promise<void>;
  onPanelChange?: (open: boolean) => void;
};

const actionStyle: CSSProperties = {
  border: "1px solid transparent", borderRadius: 13, padding: "13px 14px",
  background: "linear-gradient(135deg,#14243a,#17132b) padding-box,linear-gradient(115deg,#43dcff,#786cff 55%,#d65bdc) border-box",
  color: "#f7f8ff", fontWeight: 750, display: "flex", alignItems: "center", gap: 11,
  width: "100%", textAlign: "left", cursor: "pointer"
};
const mutedStyle: CSSProperties = { ...actionStyle, opacity: .45, cursor: "not-allowed" };
type SymbolKind = "heart" | "comment" | "share" | "eye" | "users" | "reply" | "chart" | "edit" | "download" | "trash" | "star" | "lock";
function SymbolIcon({ kind, size = 18 }: { kind: SymbolKind; size?: number }) {
  const common = { fill: "none", stroke: "url(#nexora-owner-action-gradient)", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<SymbolKind, ReactNode> = {
    heart: <path d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/>,
    comment: <path d="M20.5 11.5a8 8 0 0 1-8 8H5l-2 2v-6a8 8 0 1 1 17.5-4Z"/>,
    share: <><path d="M12 16V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></>,
    eye: <><path d="M2.2 12s3.5-6.5 9.8-6.5 9.8 6.5 9.8 6.5-3.5 6.5-9.8 6.5S2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3.1"/></>,
    users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1.2A4.8 4.8 0 0 1 7.8 14h2.4a4.8 4.8 0 0 1 4.8 4.8V20"/><path d="M16 5.3a3 3 0 0 1 0 5.8M17 14h.7a3.8 3.8 0 0 1 3.8 3.8V20"/></>,
    reply: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l-2 2v-6A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8 11h8m-4-3 4 3-4 3"/></>,
    chart: <><path d="M4 19V5m0 14h17"/><path d="m7 15 4-4 3 2 5-6"/></>,
    edit: <><path d="m4 16.5-.8 4.3 4.3-.8L19 8.5 15.5 5 4 16.5Z"/><path d="m13.8 6.7 3.5 3.5"/></>,
    download: <><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5"/><path d="M4 17v3h16v-3"/></>,
    trash: <><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></>,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></>
  };
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" {...common}>{paths[kind]}</svg>;
}
const number = (v: number | null | undefined) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? new Intl.NumberFormat("pt-BR").format(v) : "—";

export default function StoryCreatorInsights({
  storyName, image, likes, replies, viewers = [], views = null, shares = null,
  followers = null, nonFollowers = null, comments = [], onShare, onAddComment,
  onAddToHighlights, onSave, onDelete, onEdit, onPrivacyChange, onPanelChange
}: Props) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [highlightName, setHighlightName] = useState("Novo destaque");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [privacy, setPrivacy] = useState<"private" | "close-friends">("private");
  const dragStart = useRef<number | null>(null);
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("pt-BR");
    return q ? viewers.filter(v => v.name.toLocaleLowerCase("pt-BR").includes(q) || (v.username || "").toLocaleLowerCase("pt-BR").includes(q)) : viewers;
  }, [viewers, query]);
  const open = (next: Panel) => { setPanel(next); setExpanded(false); setNotice(""); onPanelChange?.(true); };
  const close = () => { setPanel(null); setExpanded(false); onPanelChange?.(false); };
  const run = async (fn?: () => void | Promise<void>) => {
    if (!fn || busy) return;
    setBusy(true); setNotice("");
    try { await fn(); } catch { setNotice("Não foi possível concluir. Tente novamente."); }
    finally { setBusy(false); }
  };
  const dragDown = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation(); dragStart.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId);
  };
  const dragUp = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (dragStart.current === null) return;
    const delta = e.clientY - dragStart.current;
    if (delta < -45) setExpanded(true);
    else if (delta > 45) { if (expanded) setExpanded(false); else close(); }
    dragStart.current = null;
  };
  const submitComment = (e: FormEvent) => {
    e.preventDefault();
    const value = draft.trim();
    if (!value || !onAddComment) return;
    void run(async () => { await onAddComment(value); setDraft(""); });
  };
  const interactionIcons = (items?: string[]) => {
    const kinds = (items || []).map(item => item.toLocaleLowerCase("pt-BR"));
    return <span className="story-owner-interaction-symbols" aria-label="Interações">
      {kinds.some(v => v.includes("curti") || v.includes("like") || v.includes("reag")) && <span title="Curtiu"><SymbolIcon kind="heart" size={15}/></span>}
      {kinds.some(v => v.includes("coment") || v.includes("respost") || v.includes("reply")) && <span title="Comentou"><SymbolIcon kind="comment" size={15}/></span>}
      {kinds.some(v => v.includes("compart") || v.includes("share")) && <span title="Compartilhou"><SymbolIcon kind="share" size={15}/></span>}
    </span>;
  };
  const heading: Record<Panel, string> = { views: "Visualizações", comments: "Comentários", settings: "Configurações", stats: "Dados do Story", highlight: "Destacar Story" };
  const panelContent: Record<Panel, ReactNode> = {
    views: <div style={{display:"grid",gap:12}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:7}}>
        {([["Pessoas",number(viewers.length),"users"],["Curtidas",number(likes),"heart"],["Respostas",number(replies),"reply"],["Compart.",number(shares),"share"]] as const).map(([label,value,kind])=><div className="story-owner-metric" key={label}><span><SymbolIcon kind={kind} size={17}/></span><b>{value}</b><small>{label}</small></div>)}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><strong>Quem visualizou</strong><span style={{color:"#9ba8c0",fontSize:11}}>{viewers.length} perfis</span></div>
      <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Pesquisar nome ou @usuário" aria-label="Pesquisar visualizadores" style={{padding:12,borderRadius:11,border:"1px solid #ffffff24",background:"#101727",color:"white"}}/>
      {filtered.length ? filtered.map(v=><div key={v.id} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 2px",borderBottom:"1px solid #ffffff12"}}>
        {v.avatar?<img src={v.avatar} alt="" style={{width:39,height:39,borderRadius:"50%",objectFit:"cover"}}/>:<span style={{width:39,height:39,borderRadius:"50%",display:"grid",placeItems:"center",background:"#1b2940"}}>{v.name.slice(0,1).toUpperCase()}</span>}
        <span style={{flex:1,minWidth:0}}><b style={{display:"block",fontSize:13}}>{v.name}</b>{v.username&&<small style={{color:"#8995ad"}}>@{v.username}</small>}</span>
        <span style={{display:"grid",justifyItems:"end",gap:4}}><small style={{fontSize:10,color:"#8995ad"}}>{v.time||"Visualizou"}</small>{interactionIcons(v.interactions)}</span>
      </div>) : <p style={{textAlign:"center",padding:22,color:"#9ba8c0",fontSize:12}}>{query?"Nenhum perfil encontrado.":"Os perfis aparecerão aqui quando os registros de visualização estiverem disponíveis."}</p>}
    </div>,
    comments: <div style={{display:"flex",flexDirection:"column",gap:12,minHeight:180}}>
      <div style={{display:"grid",gap:10,overflowY:"auto",maxHeight:expanded?"48dvh":"25dvh"}}>
        {comments.length ? comments.map((comment,i)=><div key={i} style={{display:"flex",gap:10,padding:"10px 2px",borderBottom:"1px solid #ffffff12"}}><span style={{width:34,height:34,flex:"0 0 34px",borderRadius:"50%",display:"grid",placeItems:"center",background:"#20304b"}}>N</span><span style={{fontSize:13,lineHeight:1.5}}><b style={{display:"block",fontSize:11,color:"#9deaff"}}>Licinhosz.bb</b>{comment}</span></div>) : <p style={{textAlign:"center",padding:20,color:"#9ba8c0",fontSize:12}}>Ainda não há comentários neste Story.</p>}
      </div>
      <form onSubmit={submitComment} style={{display:"flex",gap:8,marginTop:"auto"}}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Adicionar comentário..." maxLength={300} aria-label="Adicionar comentário" style={{minWidth:0,flex:1,padding:12,borderRadius:12,border:"1px solid #ffffff24",background:"#101727",color:"white"}}/><button type="submit" disabled={!draft.trim()||!onAddComment||busy} style={{...actionStyle,width:"auto",opacity:!draft.trim()||!onAddComment ? .45:1}}>Enviar</button></form>
      {!onAddComment&&<small style={{color:"#9ba8c0"}}>O envio de comentários ainda não está conectado.</small>}
    </div>,
    settings: <div style={{display:"grid",gap:9}}>
      <button type="button" disabled={!onEdit||busy} onClick={()=>void run(onEdit)} style={onEdit?actionStyle:mutedStyle}><SymbolIcon kind="edit"/><span style={{flex:1}}>Editar Story</span>{!onEdit&&<small>Indisponível</small>}</button>
      <button type="button" disabled={!onSave||busy} onClick={()=>void run(onSave)} style={onSave?actionStyle:mutedStyle}><SymbolIcon kind="download"/><span style={{flex:1}}>Salvar no dispositivo</span>{!onSave&&<small>Indisponível</small>}</button>
      <button type="button" onClick={()=>open("stats")} style={actionStyle}><SymbolIcon kind="chart"/><span style={{flex:1}}>Dados e estatísticas</span>›</button>
      <button type="button" disabled={!onDelete||busy} onClick={()=>{if(onDelete&&window.confirm("Excluir este Story permanentemente?"))void run(onDelete);}} style={onDelete?actionStyle:mutedStyle}><SymbolIcon kind="trash"/><span style={{flex:1}}>Excluir Story</span>{!onDelete&&<small>Indisponível</small>}</button>
      <button type="button" onClick={()=>open("highlight")} style={actionStyle}><SymbolIcon kind="star"/><span style={{flex:1}}>Adicionar aos Destaques</span>›</button>
      <div style={{padding:13,border:"1px solid #ffffff20",borderRadius:13,background:"#111d31"}}><b style={{display:"block",marginBottom:10}}>Privacidade do Story</b><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>{(["private","close-friends"] as const).map(value=><button key={value} type="button" disabled={!onPrivacyChange||busy} aria-pressed={privacy===value} onClick={()=>void run(async()=>{await onPrivacyChange?.(value);setPrivacy(value);})} style={{...actionStyle,justifyContent:"center",padding:"11px 5px",opacity:!onPrivacyChange ? .48:1,borderColor:privacy===value?"#62dcff":"transparent"}}><SymbolIcon kind={value==="private"?"lock":"users"} size={15}/>{value==="private"?"Privado":"Amigos íntimos"}</button>)}</div>{!onPrivacyChange&&<small style={{display:"block",marginTop:8,color:"#9ba8c0"}}>A alteração de privacidade depende da integração de permissões do Story.</small>}</div>
    </div>,
    stats: <StoryStatistics storyName={storyName} image={image} data={{views,likes,replies,shares,followers,nonFollowers}} dataNote="Os indicadores aparecem somente quando existem dados disponíveis; nenhum número é estimado."/>,
    highlight: <div style={{display:"grid",gap:12}}><img src={image} alt="Prévia do Story" style={{width:72,height:104,objectFit:"cover",borderRadius:11}}/><label htmlFor="nx-story-highlight-name">Nome do destaque</label><input id="nx-story-highlight-name" value={highlightName} onChange={e=>setHighlightName(e.target.value)} maxLength={24} style={{padding:12,borderRadius:11,border:"1px solid #ffffff24",background:"#101727",color:"white"}}/><button type="button" disabled={!onAddToHighlights||!highlightName.trim()||busy} onClick={()=>void run(()=>onAddToHighlights?.(highlightName.trim()))} style={onAddToHighlights?actionStyle:mutedStyle}>Adicionar aos Destaques</button>{!onAddToHighlights&&<small style={{color:"#9ba8c0"}}>A integração para salvar destaques ainda não está conectada.</small>}</div>
  };

  return <>
    <svg aria-hidden="true" width="0" height="0" style={{position:"absolute",overflow:"hidden"}}><defs><linearGradient id="nexora-owner-action-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#35e7ff"/><stop offset="52%" stopColor="#8270ff"/><stop offset="100%" stopColor="#ef59d2"/></linearGradient></defs></svg>
    <div data-story-creator-controls className="story-owner-actions" onClick={e=>e.stopPropagation()} aria-label="Ações do Story publicado">
      <button type="button" className="story-owner-action story-owner-views-trigger" aria-label={`Visualizações: ${number(views)}`} title="Visualizações" onClick={()=>open("views")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.2 12s3.5-6.5 9.8-6.5 9.8 6.5 9.8 6.5-3.5 6.5-9.8 6.5S2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3.1"/></svg><span className="story-owner-views-count">{number(views)}</span></button>
      <button type="button" className="story-owner-action" aria-label="Comentários" title="Comentários" onClick={()=>open("comments")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5a8 8 0 0 1-8 8H5l-2 2v-6a8 8 0 1 1 17.5-4Z"/></svg></button>
      <button type="button" className="story-owner-action" aria-label="Compartilhar" title="Compartilhar" disabled={!onShare||busy} onClick={()=>void run(onShare)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></button>
      <button type="button" className="story-owner-action" aria-label="Configurações" title="Configurações" onClick={()=>open("settings")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z"/><path d="m19.4 13.5 1.1.9-1.5 2.6-1.4-.5a7.8 7.8 0 0 1-1.7 1l-.2 1.5h-3l-.3-1.5a7.8 7.8 0 0 1-1.7-1l-1.4.5-1.5-2.6 1.1-.9a7.4 7.4 0 0 1 0-2l-1.1-.9 1.5-2.6 1.4.5a7.8 7.8 0 0 1 1.7-1l.3-1.5h3l.2 1.5a7.8 7.8 0 0 1 1.7 1l1.4-.5 1.5 2.6-1.1.9a7.4 7.4 0 0 1 0 2Z"/></svg></button>
    </div>
    {panel&&<div role="dialog" aria-modal="true" aria-label={heading[panel]} className="story-owner-panel-overlay" onClick={close} style={{position:"fixed",inset:0,zIndex:1400,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"flex-end",gap:10,padding:"max(env(safe-area-inset-top),12px) 12px calc(env(safe-area-inset-bottom) + 8px)",background:"linear-gradient(180deg,rgba(0,0,0,.12),rgba(2,4,12,.72))",color:"#f7f8ff"}}>
      <div onClick={e=>e.stopPropagation()} style={{width:"auto",height:expanded?"19dvh":"27dvh",maxHeight:260,maxWidth:"min(100%,420px)",aspectRatio:"9 / 16",flex:"0 0 auto",position:"relative",overflow:"hidden",borderRadius:17,border:"1px solid #8b83ff88",boxShadow:"0 0 28px #5c7dff25",background:"#080b14"}}>
        {image?<img src={image} alt={`Story de ${storyName}`} style={{width:"100%",height:"100%",objectFit:"cover"}}/>:null}
        <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,rgba(0,0,0,.25),transparent 40%,rgba(0,0,0,.45))"}}/>
        <strong style={{position:"absolute",left:12,bottom:11,fontSize:12,textShadow:"0 1px 5px #000"}}>{storyName}</strong>
      </div>
      <section onClick={e=>e.stopPropagation()} data-expanded={expanded?"true":"false"} className="story-owner-panel-sheet" style={{width:"min(100%,680px)",height:expanded?"min(72dvh,760px)":"min(49dvh,500px)",minHeight:230,flex:"0 1 auto",display:"flex",flexDirection:"column",overflow:"hidden",border:"1px solid #ffffff22",borderBottom:0,borderRadius:"24px 24px 0 0",padding:"0 17px calc(env(safe-area-inset-bottom) + 12px)",background:"radial-gradient(ellipse at 0 0,#0b2a5570,transparent 42%),radial-gradient(ellipse at 100% 95%,#55208055,transparent 36%),rgba(5,8,18,.98)",boxShadow:"0 -18px 65px #0008",backdropFilter:"blur(22px)"}}>
        <div onPointerDown={dragDown} onPointerUp={dragUp} onPointerCancel={dragUp} role="button" tabIndex={0} aria-label={expanded?"Recolher painel":"Expandir painel"} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setExpanded(v=>!v);}}} style={{height:30,flex:"0 0 30px",display:"grid",placeItems:"center",cursor:"grab",touchAction:"none"}}><span className="story-owner-panel-grabber"/></div>
        <header style={{display:"flex",alignItems:"center",gap:10,padding:"3px 0 13px",borderBottom:"1px solid #ffffff17"}}><b style={{width:34,height:34,display:"grid",placeItems:"center",borderRadius:10,background:"linear-gradient(140deg,#12384b,#241a48)",color:"#a7f3ff"}}>N</b><span><small style={{display:"block",fontSize:9,letterSpacing:2,color:"#7deaff"}}>NEXORA · STORY</small><strong>{heading[panel]}</strong></span></header>
        <div style={{flex:1,minHeight:0,overflowY:"auto",overscrollBehavior:"contain",padding:"14px 0 8px"}}>{panelContent[panel]}</div>
        {notice&&<small role="status" style={{color:"#ffb7c9",paddingTop:7}}>{notice}</small>}
      </section>
    </div>}
  </>;
}
