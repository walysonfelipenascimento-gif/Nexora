"use client";

import { useMemo, useState } from "react";

type Props = { storyName: string; image: string; likes: number; replies: number };
type Panel = "closed" | "views" | "stats" | "highlight" | "more";

const buttonStyle: React.CSSProperties = { position: "relative", border: "1px solid transparent", borderRadius: 15, background: "linear-gradient(135deg,rgba(18,27,49,.96),rgba(16,12,35,.96)) padding-box,linear-gradient(115deg,#43dcff,#786cff 55%,#d65bdc) border-box", color: "#f7f8ff", padding: "12px 13px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 11, fontWeight: 800, letterSpacing: ".15px", boxShadow: "0 7px 24px rgba(20,130,220,.13),inset 0 1px 0 rgba(255,255,255,.09)", cursor: "pointer", transition: "transform .18s ease,filter .18s ease,box-shadow .18s ease" };

export default function StoryCreatorInsights({ storyName, image, likes, replies }: Props) {
  const [panel, setPanel] = useState<Panel>("closed");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(false);
  const [privacy, setPrivacy] = useState<"all" | "close">("all");
  const [highlightName, setHighlightName] = useState("Novo destaque");
  const viewers = useMemo(() => [] as { id: string; name: string; avatar: string; time: string }[], []);
  const filtered = viewers.filter((v) => v.name.toLowerCase().includes(query.toLowerCase()));
  const close = () => { setPanel("closed"); setSearchOpen(false); setQuery(""); };
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Story na Nexora", url: image });
      else await navigator.clipboard?.writeText(image);
    } catch { /* compartilhamento cancelado */ }
  };
  const icon = (symbol: string) => <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1 }}>{symbol}</span>;

  return <>
    <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", zIndex: 12, left: 12, right: 12, bottom: "calc(18px + env(safe-area-inset-bottom))", display: "grid", gap: 10, color: "white" }}>
      <button type="button" onClick={() => setPanel("views")} style={{ ...buttonStyle, justifyContent: "flex-start", padding: 13, background: "linear-gradient(110deg,rgba(8,17,34,.96),rgba(28,15,54,.96)) padding-box,linear-gradient(105deg,#43dcff,#786cff 58%,#d65bdc) border-box" }}>
        {icon("◉")}<span style={{ flex: 1, textAlign: "left" }}><strong style={{ display: "block", fontSize: 12 }}>Atividade</strong><small style={{ color: "#9ca9c1" }}>Ver quem visualizou seu Story</small></span><b style={{ color: "#8beaff", fontSize: 22 }}>›</b>
      </button>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 7 }}>
        <button type="button" onClick={() => setPanel("stats")} style={buttonStyle}>{icon("▥")}Estatísticas</button>
        <button type="button" onClick={share} style={buttonStyle}>{icon("↗")}Compartilhar</button>
        <button type="button" onClick={() => setPanel("highlight")} style={buttonStyle}>{icon("☆")}Destaque</button>
        <button type="button" onClick={() => setPanel("more")} style={buttonStyle}>{icon("•••")}Mais</button>
      </div>
    </div>

    {panel !== "closed" && <div role="dialog" aria-modal="true" onClick={close} style={{ position: "fixed", inset: 0, zIndex: 1400, background: "#020308", color: "#f7f8ff", display: "flex", justifyContent: "center" }}>
      {panel === "views" ? <section onClick={(e) => e.stopPropagation()} style={{ width: "100%", height: "100dvh", overflow: "auto", display: "flex", flexDirection: "column", padding: "calc(env(safe-area-inset-top) + 12px) 17px calc(env(safe-area-inset-bottom) + 12px)", background: "radial-gradient(ellipse at 0 0,#0b2a555c,transparent 42%),radial-gradient(ellipse at 100% 95%,#55208040,transparent 36%),#030408" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><b style={{ display: "grid", placeItems: "center", width: 36, height: 36, borderRadius: 11, background: "linear-gradient(140deg,#12384b,#241a48)", color: "#a7f3ff" }}>N</b><span><small style={{ display: "block", color: "#7deaff", letterSpacing: 2 }}>NEXORA</small><strong>Atividade do Story</strong></span></div><button onClick={close} style={buttonStyle}>×</button></header>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, minHeight: 180 }}>
          <div style={{ width: 98, height: 154, overflow: "hidden", border: "1px solid #6b8cff70", borderRadius: 13, background: "#0b0d15" }}><img src={image} alt={"Story de " + storyName} style={{ width: "100%", height: 115, objectFit: "cover" }}/><div style={{ display: "flex", justifyContent: "center", gap: 8, padding: 9 }}>◉ <b>{viewers.length || "—"}</b></div></div>
          <button onClick={() => setPanel("highlight")} style={{ ...buttonStyle, width: 100, height: 110, display: "grid", alignContent: "center", background: "linear-gradient(145deg,#142b42,#21163e) padding-box,linear-gradient(135deg,#4ce4ff,#8a70ff,#dc60d7) border-box" }}>{icon("+")}<small>Adicionar aos destaques</small></button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, padding: 7, border: "1px solid #ffffff20", borderRadius: 14, background: "linear-gradient(120deg,#101d30,#17112c) padding-box,linear-gradient(100deg,#43dcff66,#8a70ff66,#d65bdc66) border-box" }}>
          <b style={{ flex: 1, paddingLeft: 8 }}>◉ {viewers.length || "—"} <small style={{ color: "#8995ad" }}>visualizações</small></b>
          <button onClick={() => setSearchOpen((v) => !v)} style={buttonStyle}>⌕</button><button onClick={share} style={buttonStyle}>⇧</button><button onClick={() => setPanel("more")} style={buttonStyle}>•••</button>
        </div>
        {searchOpen && <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pesquisar visualizadores" style={{ marginTop: 12, padding: 12, borderRadius: 11, border: "1px solid #ffffff24", background: "#111522", color: "white" }}/>}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 2px 12px", borderBottom: "1px solid #ffffff17" }}><span><strong style={{ display: "block", fontSize: 19 }}>Visualizadores</strong><small style={{ color: "#929db4" }}>Pessoas que viram este Story</small></span><b>{viewers.length}</b></div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 9, textAlign: "center", padding: 22 }}>
          {filtered.length ? filtered.map((v) => <div key={v.id}>{v.name}</div>) : <><span style={{ display: "grid", placeItems: "center", width: 56, height: 56, border: "1px solid #55dfff50", borderRadius: "50%", color: "#8beaff", fontSize: 24 }}>◉</span><strong>{query ? "Nenhuma pessoa encontrada" : "As visualizações aparecerão aqui"}</strong><p style={{ maxWidth: 270, margin: 0, color: "#929db5", fontSize: 11, lineHeight: 1.6 }}>{query ? "Tente pesquisar por outro nome." : "Quando alguém visualizar seu Story, essa pessoa será exibida nesta lista."}</p></>}
        </div>
        <small style={{ textAlign: "center", color: "#65728a" }}>Conectando pessoas, marcas e oportunidades.</small>
      </section> : <section onClick={(e) => e.stopPropagation()} style={{ alignSelf: panel === "stats" ? "stretch" : "flex-end", width: "100%", maxWidth: 520, maxHeight: panel === "stats" ? "100%" : "86dvh", overflow: "auto", padding: "18px 20px calc(24px + env(safe-area-inset-bottom))", borderRadius: panel === "stats" ? 0 : "25px 25px 0 0", background: "linear-gradient(155deg,#151c2e,#080b14 76%)", border: "1px solid #ffffff20" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}><span><small style={{ color: "#7fe6ff", letterSpacing: 1.5 }}>NEXORA · STORY</small><strong style={{ display: "block", fontSize: 21 }}>{panel === "stats" ? "Estatísticas" : panel === "highlight" ? "Adicionar aos Destaques" : "Mais opções"}</strong></span><button onClick={close} style={buttonStyle}>×</button></header>
        {panel === "stats" && <><div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 20 }}><img src={image} alt="" style={{ width: 55, height: 75, objectFit: "cover", borderRadius: 9 }}/><span><b>{storyName}</b><small style={{ display: "block", color: "#9da9c2" }}>Desempenho deste Story</small></span></div><h3>Visão geral</h3><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>{[["—","Visualizações"],[String(likes),"Curtidas"],[String(replies),"Respostas"],["—","Compartilhamentos"]].map(([n,l]) => <div key={l} style={{ padding: 15, border: "1px solid #ffffff18", borderRadius: 15, background: "linear-gradient(145deg,#14243a,#17132b)" }}><b style={{ display: "block", fontSize: 25, color: "#a4f1ff" }}>{n}</b><small>{l}</small></div>)}</div><h3 style={{ marginTop: 24 }}>Público alcançado</h3><div style={{ display: "flex", alignItems: "center", gap: 16, padding: 16, border: "1px solid #ffffff18", borderRadius: 16, background: "linear-gradient(145deg,#101d30,#17132b)" }}><div style={{ width: 82, height: 82, flex: "0 0 82px", borderRadius: "50%", background: "conic-gradient(#55dfff 0 25%,#8b70ff 25% 50%,#ffffff18 50% 100%)", display: "grid", placeItems: "center" }}><div style={{ width: 58, height: 58, borderRadius: "50%", background: "#111426", display: "grid", placeItems: "center", fontSize: 10, color: "#aab7ce" }}>—</div></div><div><b>Seguidores e não seguidores</b><small style={{ display: "block", color: "#9da9c2", lineHeight: 1.5, marginTop: 5 }}>Distribuição ainda não disponível para este Story.</small></div></div><h3 style={{ marginTop: 24 }}>Interações</h3><div style={{ display: "grid", gap: 9 }}>{[["Curtidas", likes],["Respostas", replies],["Compartilhamentos", null]].map(([label, value]) => <div key={String(label)} style={{ display: "flex", justifyContent: "space-between", padding: "12px 3px", borderBottom: "1px solid #ffffff12" }}><span style={{ color: "#d9e1f2" }}>{label}</span><b style={{ color: "#a4f1ff" }}>{value === null ? "—" : value}</b></div>)}</div><p style={{ color: "#8995ad", fontSize: 11, lineHeight: 1.6, marginTop: 18 }}>Somente curtidas e respostas disponíveis nesta tela são exibidas como números. Visualizações, compartilhamentos e distribuição do público aguardam conexão com os eventos reais do Story.</p></>}
        {panel === "highlight" && <><img src={image} alt="" style={{ width: 60, height: 82, objectFit: "cover", borderRadius: 9 }}/><label style={{ display: "block", margin: "15px 0 7px", fontSize: 11 }}>Nome do destaque</label><input value={highlightName} onChange={(e) => setHighlightName(e.target.value)} maxLength={24} style={{ width: "100%", padding: 12, borderRadius: 11, border: "1px solid #ffffff24", background: "#0a1020", color: "white" }}/><button onClick={() => setHighlightName((v) => v.trim() || "Novo destaque")} style={{ ...buttonStyle, width: "100%", marginTop: 14, background: "linear-gradient(100deg,#51e5ff,#9170ff 58%,#e35bd3)", color: "#080b18", boxShadow: "0 8px 28px #6d75ff35" }}>Continuar</button><small style={{ color: "#8995ad" }}>A gravação definitiva depende da integração com os Destaques do perfil.</small></>}
        {panel === "more" && <><button onClick={() => setSaved((v) => !v)} style={{ ...buttonStyle, width: "100%", justifyContent: "flex-start" }}>⇩　{saved ? "Story marcado como salvo" : "Salvar Story"}</button><h4>Privacidade do Story</h4>{(["all","close"] as const).map((v) => <button key={v} onClick={() => setPrivacy(v)} style={{ ...buttonStyle, width: "100%", justifyContent: "space-between", marginBottom: 8 }}>{v === "all" ? "Todos os seguidores" : "Amigos próximos"}<b>{privacy === v ? "✓" : ""}</b></button>)}<button onClick={close} style={{ ...buttonStyle, width: "100%", color: "#ff8296" }}>Excluir Story</button><p style={{ color: "#8995ad", fontSize: 10 }}>Ações que alteram a publicação precisam ser confirmadas pelo serviço de Stories.</p></>}
      </section>}
    </div>}
  </>;
}
