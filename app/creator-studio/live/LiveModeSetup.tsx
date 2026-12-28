"use client";

import { useEffect, useRef, useState } from "react";
import { getNexoraCameraStream } from "../../../lib/nexora/camera";
import "./live-modes.css";

export type NexoraLiveMode = "traditional" | "friendship" | "anonymous" | "community";

type SetupProps = { onStart: (mode: NexoraLiveMode, audience: "public" | "participants") => void };

const modes: { id: NexoraLiveMode; title: string; description: string; icon: string; tag: string }[] = [
  { id: "traditional", title: "LIVE tradicional", description: "Abra sua transmissão para o público que você escolher.", icon: "◉", tag: "Clássica" },
  { id: "friendship", title: "Encontro e amizade", description: "Conversa em vídeo com telas divididas e convidados.", icon: "▣", tag: "Telas divididas" },
  { id: "anonymous", title: "Modo anônimo", description: "Use um nome de exibição protegido nas salas temáticas.", icon: "◌", tag: "Privacidade" },
  { id: "community", title: "Comunidades", description: "Música, games, estudos, cultura, criatividade e diversidade.", icon: "✳", tag: "Interesses" },
];

const categories = ["Papo livre", "Música", "Games", "Estudos", "Cultura", "LGBTQIA+", "Diversidade", "Criatividade", "Entretenimento"];


function LiveCameraPreview() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
  }, []);

  async function enableCamera() {
    setError("");
    try {
      const stream = await getNexoraCameraStream({ facingMode: "user", audio: false });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setActive(true);
    } catch {
      setError("Não foi possível acessar a câmera. Confira a permissão do navegador.");
    }
  }

  return (
    <div className={`nlm-camera-stage ${active ? "is-active" : ""}`}>
      <video ref={videoRef} autoPlay muted playsInline aria-label="Prévia da câmera" />
      {!active && <div className="nlm-camera-empty">
        <span className="nlm-camera-live-dot" />
        <strong>Prepare seu enquadramento</strong>
        <span>A prévia aparece aqui antes de iniciar sua LIVE.</span>
        <button type="button" onClick={() => void enableCamera()}><span>◉</span> Ativar câmera</button>
        {error && <small role="alert">{error}</small>}
      </div>}
      {active && <span className="nlm-camera-preview-label"><i /> PRÉVIA DA CÂMERA</span>}
    </div>
  );
}

export function LiveModeSetup({ onStart }: SetupProps) {
  const [mode, setMode] = useState<NexoraLiveMode>("traditional");
  const [category, setCategory] = useState("Papo livre");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [joinId, setJoinId] = useState("");
  const [showJoin, setShowJoin] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [audience, setAudience] = useState<"public" | "participants">("public");

  return (
    <main className="nlm-setup">
      <div className="nlm-aurora nlm-aurora-one" />
      <div className="nlm-aurora nlm-aurora-two" />
      <header className="nlm-brand">
        <span className="nlm-brand-mark">N</span>
        <div><strong>Nexora <span>LIVE</span></strong><small>Conectando pessoas, marcas e oportunidades.</small></div>
      </header>

      <section className="nlm-intro">
        <span className="nlm-eyebrow">ESTÚDIO DE TRANSMISSÃO</span>
        <h1>Prepare sua <em>LIVE</em></h1>
        <p>Confira sua preparação e comece uma transmissão. Se quiser, personalize o formato antes de iniciar.</p>
      </section>

      <LiveCameraPreview />

      <div className="nlm-selected-summary">
        <span>Formato selecionado</span>
        <strong>{modes.find(item => item.id === mode)?.title}</strong>
        {mode !== "traditional" && <small>{category}{title.trim() ? " · " + title.trim() : ""}</small>}
      </div>

      <div className="nlm-actions">
        <button type="button" className="nlm-start" onClick={() => onStart(mode, audience)}><span>Iniciar LIVE</span><b>→</b></button>
        <button type="button" className="nlm-secondary" onClick={() => setPersonalizeOpen(true)}><span>☷</span> Personalizar</button>
      </div>
      <button type="button" className="nlm-join-link" onClick={() => { setShowJoin(value => !value); setNotice(""); }}>Entrar em uma LIVE por ID <span>→</span></button>

      {showJoin && <section className="nlm-join">
        <div><strong>Participar de uma transmissão</strong><small>Insira o identificador compartilhado pelo anfitrião.</small></div>
        <div className="nlm-join-row"><input value={joinId} onChange={event => { setJoinId(event.target.value); setNotice(""); }} placeholder="Digite o ID da LIVE" aria-label="ID da LIVE" /><button type="button" disabled={!joinId.trim()} onClick={() => setNotice("A entrada por ID ficará disponível quando as sessões reais de transmissão forem conectadas. Nenhuma sala foi aberta.")}>Continuar</button></div>
        <p>O acesso anônimo protegido também será oferecido quando as sessões estiverem conectadas. A conta continuará disponível para moderação e segurança.</p>
        {notice && <div className="nlm-notice" role="status">{notice}</div>}
      </section>}

      {personalizeOpen && <div className="nlm-personalize-backdrop" role="presentation" onClick={() => setPersonalizeOpen(false)}>
        <section className="nlm-personalize-panel" role="dialog" aria-modal="true" aria-label="Personalizar LIVE" onClick={event => event.stopPropagation()}>
          <header><div><span className="nlm-eyebrow">OPÇÕES DA TRANSMISSÃO</span><h2>Personalizar LIVE</h2><p>Escolha um formato. O tradicional continua sendo o padrão.</p></div><button type="button" onClick={() => setPersonalizeOpen(false)} aria-label="Fechar">×</button></header>
          <section className="nlm-mode-grid" aria-label="Formatos de transmissão">
            {modes.map(item => <button key={item.id} type="button" className={`nlm-mode-card ${mode === item.id ? "is-selected" : ""}`} onClick={() => setMode(item.id)}>
              <span className="nlm-mode-icon" aria-hidden="true">{item.icon}</span>
              <span className="nlm-mode-copy"><strong>{item.title}</strong><small>{item.description}</small></span>
              <span className="nlm-mode-check" aria-hidden="true">{mode === item.id ? "✓" : "›"}</span>
            </button>)}
          </section>
          {mode !== "traditional" && <section className="nlm-customize">
            <div className="nlm-section-title"><div><span className="nlm-eyebrow">PERSONALIZAÇÃO</span><h2>Monte sua experiência</h2></div><span className="nlm-selected-mode">{modes.find(item => item.id === mode)?.title}</span></div>
            {mode === "friendship" && <div className="nlm-format-note"><strong>Encontro e amizade</strong><span>Duas telas começam uma acima da outra. Durante a LIVE, o anfitrião poderá administrar os espaços e escolher o layout.</span><div className="nlm-split-preview"><div>ANFITRIÃO</div><div>ESPAÇO DO CONVIDADO</div></div></div>}
            {mode === "anonymous" && <div className="nlm-format-note"><strong>Modo anônimo protegido</strong><span>Use um nome de exibição temporário. A conta continua identificável pelos sistemas de segurança e moderação.</span></div>}
            <label className="nlm-field-label">Tema da transmissão</label>
            <div className="nlm-category-list">{categories.map(item => <button key={item} type="button" className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div>
            <div className="nlm-audience-choice"><div><strong>Quem pode assistir?</strong><small>Espectadores não ocupam as telas reservadas aos participantes.</small></div><div className="nlm-audience-options"><button type="button" className={audience === "public" ? "active" : ""} onClick={() => setAudience("public")}><strong>Pública</strong><small>Outras pessoas podem assistir.</small></button><button type="button" className={audience === "participants" ? "active" : ""} onClick={() => setAudience("participants")}><strong>Restrita</strong><small>Somente convidados e participantes.</small></button></div></div>
            <div className="nlm-fields">
              <label><span>Título <small>(opcional)</small></span><input value={title} maxLength={70} onChange={event => setTitle(event.target.value)} placeholder="Dê um nome à sua LIVE" /></label>
              <label><span>Descrição <small>(opcional)</small></span><textarea value={description} maxLength={180} onChange={event => setDescription(event.target.value)} placeholder="Conte um pouco sobre o assunto…" rows={2} /></label>
            </div>
          </section>}
          <button type="button" className="nlm-manager-primary nlm-apply" onClick={() => setPersonalizeOpen(false)}>Aplicar personalização</button>
        </section>
      </div>}

      <footer className="nlm-footer"><span>◈</span> Sua privacidade e segurança fazem parte da experiência Nexora.</footer>
    </main>
  );
}

type ManagerProps = { onClose: () => void };

export function LiveStageManager({ onClose }: ManagerProps) {
  const [count, setCount] = useState(2);
  const [layout, setLayout] = useState<"split" | "grid" | "focus">("split");
  const [guestPreview, setGuestPreview] = useState(false);
  const [guestChoice, setGuestChoice] = useState("stay");

  const guestActions = [
    { id: "stay", title: "Continuar nesta LIVE", detail: "Permanecer como convidado ou voltar a acompanhar como espectador." },
    { id: "next", title: "Próxima LIVE", detail: "Procurar outra transmissão compatível com o tema escolhido." },
    { id: "create", title: "Sair e criar minha LIVE", detail: "Encerrar sua participação e abrir a preparação da sua transmissão." },
    { id: "exit", title: "Somente sair", detail: "Sair da experiência e voltar à Nexora." },
  ];

  return (
    <div className="nlm-manager-backdrop" role="presentation" onClick={onClose}>
      <section className="nlm-manager" role="dialog" aria-modal="true" aria-label="Gerenciar telas da LIVE" onClick={event => event.stopPropagation()}>
        <header><div><span className="nlm-eyebrow">CONTROLE DO ANFITRIÃO</span><h2>{guestPreview ? "Minha participação" : "Gerenciar telas"}</h2><p>{guestPreview ? "Prévia das escolhas disponíveis para um convidado." : "Organize a disposição dos participantes."}</p></div><button type="button" onClick={onClose} aria-label="Fechar">×</button></header>
        {guestPreview ? <>
          <div className="nlm-guest-options">{guestActions.map(item => <button type="button" key={item.id} className={guestChoice === item.id ? "active" : ""} onClick={() => setGuestChoice(item.id)}><strong>{item.title}</strong><small>{item.detail}</small><span>{guestChoice === item.id ? "✓" : "›"}</span></button>)}</div>
          <p className="nlm-manager-note">Esta é uma prévia de interface. A troca de LIVE e a saída de sessões dependem da conexão de transmissão.</p>
          <button className="nlm-manager-primary" type="button" onClick={() => setGuestPreview(false)}>Voltar ao gerenciamento</button>
        </> : <>
          <div className="nlm-manager-stats"><span>Espaços no layout</span><strong>{count} <small>/ 6</small></strong></div>
          <div className={`nlm-stage-preview nlm-stage-${layout} nlm-stage-count-${count}`}>
            {Array.from({ length: count }, (_, index) => <div key={index} className={index === 0 ? "host" : ""}><span>{index === 0 ? "ANFITRIÃO" : `ESPAÇO ${index}`}</span><small>{index === 0 ? "Sua transmissão" : "Aguardando convidado"}</small></div>)}
          </div>
          <div className="nlm-layout-options"><button type="button" className={layout === "split" ? "active" : ""} onClick={() => setLayout("split")}>▥ <span>Dividida</span></button><button type="button" className={layout === "grid" ? "active" : ""} onClick={() => setLayout("grid")}>▦ <span>Grade</span></button><button type="button" className={layout === "focus" ? "active" : ""} onClick={() => setLayout("focus")}>▣ <span>Destaque</span></button></div>
          <div className="nlm-manager-actions"><button type="button" onClick={() => setCount(value => Math.max(2, value - 1))} disabled={count <= 2}>− Remover espaço</button><button type="button" onClick={() => setCount(value => Math.min(6, value + 1))} disabled={count >= 6}>＋ Adicionar espaço</button></div>
          <p className="nlm-manager-note">Os espaços adicionais são apenas uma prévia visual. Convites, câmeras de convidados e áudio simultâneo exigem infraestrutura de transmissão em tempo real.</p>
          <button className="nlm-manager-secondary" type="button" onClick={() => setGuestPreview(true)}>Ver opções de quem participa <span>→</span></button>
        </>}
      </section>
    </div>
  );
}
