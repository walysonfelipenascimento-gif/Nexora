"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getNexoraCameraStream } from "../../../lib/nexora/camera";
import { loadNexoraWallet, type NexoraWalletSnapshot } from "../../../lib/nexoraWallet";
import "./live.css";
import { LiveModeSetup, LiveStageManager, type NexoraLiveMode } from "./LiveModeSetup";

type CommentItem = { name: string; message: string; avatar: string; gift?: boolean; teptep?: boolean };

const giftAssetIds: Record<string,string> = {
  rosa:"flor", "coracao-prisma":"coracao", "borboleta-aurora":"borboleta", "trofeu-nexora":"trofeu",
  "estrela-cadente":"estrela", "orquidea-rara":"orquidea", "diamante-estelar":"diamante",
  "cegonha-da-sorte":"cegonha", "pomba-da-paz":"pomba", universo:"universo"
};
const giftAnimationDurations: Record<string,number> = {
  rosa:4600, "coracao-prisma":4400, "borboleta-aurora":5000, "trofeu-nexora":4600,
  "estrela-cadente":4900, "orquidea-rara":5100, "diamante-estelar":5100,
  "cegonha-da-sorte":5200, "pomba-da-paz":9500, universo:11500
};

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map(value => String(value).padStart(2, "0")).join(":");
}

function formatCompactCount(value: number) {
  if (value >= 1_000_000) return (value / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "M";
  if (value >= 1_000) return (value / 1_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "K";
  return value.toLocaleString("pt-BR");
}

export default function NexoraLivePage() {
  const [screen, setScreen] = useState<"live" | "summary">("live");
  const [setupOpen, setSetupOpen] = useState(true);
  const [liveMode, setLiveMode] = useState<NexoraLiveMode>("traditional");
  const [liveAudienceScope, setLiveAudienceScope] = useState<"public" | "participants">("public");
  const [callMicEnabled, setCallMicEnabled] = useState(true);
  const [callCameraEnabled, setCallCameraEnabled] = useState(true);
  const [callNotice, setCallNotice] = useState("");
  const [stageManagerOpen, setStageManagerOpen] = useState(false);
  const [stageCount, setStageCount] = useState(2);
  const [stageLayout, setStageLayout] = useState<"split" | "grid" | "focus">("split");
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [message, setMessage] = useState("");
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [likes, setLikes] = useState(0);
  const [myLikes, setMyLikes] = useState(0);
  const myLikesRef = useRef(0);
  const [giftOpen, setGiftOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<"audience" | "analytics" | null>(null);
  const [giftSnapshot, setGiftSnapshot] = useState<NexoraWalletSnapshot | null>(null);
  const [giftSelected, setGiftSelected] = useState("");
  const [giftQuantity, setGiftQuantity] = useState(1);
  const [giftBusy, setGiftBusy] = useState(false);
  const [giftError, setGiftError] = useState("");
  const [giftNotice, setGiftNotice] = useState("");
  const [activeGiftAnimation, setActiveGiftAnimation] = useState<string | null>(null);
  const giftAnimationTimer = useRef<number | null>(null);
  const [previewStartedAt] = useState(() => Date.now());
  const [previewDuration, setPreviewDuration] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Mantém a transmissão dentro da viewport e restaura o documento ao sair.
  useEffect(() => {
    if (setupOpen || screen !== "live") return;
    const root = document.documentElement;
    const body = document.body;
    const previous = {
      rootOverflow: root.style.overflow,
      rootHeight: root.style.height,
      bodyOverflow: body.style.overflow,
      bodyHeight: body.style.height,
      bodyPosition: body.style.position,
      bodyWidth: body.style.width,
      bodyTop: body.style.top,
      bodyOverscroll: body.style.overscrollBehavior,
    };
    const scrollY = window.scrollY;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    root.style.overflow = "hidden";
    root.style.height = "100%";
    body.style.overflow = "hidden";
    body.style.height = "100%";
    body.style.position = "fixed";
    body.style.width = "100%";
    body.style.top = "0";
    body.style.overscrollBehavior = "none";
    return () => {
      root.style.overflow = previous.rootOverflow;
      root.style.height = previous.rootHeight;
      body.style.overflow = previous.bodyOverflow;
      body.style.height = previous.bodyHeight;
      body.style.position = previous.bodyPosition;
      body.style.width = previous.bodyWidth;
      body.style.top = previous.bodyTop;
      body.style.overscrollBehavior = previous.bodyOverscroll;
      window.scrollTo({ top: scrollY, left: 0, behavior: "instant" });
    };
  }, [setupOpen, screen]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("A câmera não está disponível neste navegador.");
      return;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await getNexoraCameraStream({ facingMode: "user", audio: true });
      } catch {
        stream = await getNexoraCameraStream({ facingMode: "user", audio: false });
        setCameraError("Microfone indisponível: a prévia continua funcionando sem áudio.");
      }
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraReady(true);
    } catch {
      setCameraError("Não foi possível acessar a câmera. Verifique a permissão do navegador.");
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - previewStartedAt) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [previewStartedAt]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    if (giftAnimationTimer.current) window.clearTimeout(giftAnimationTimer.current);
  }, []);

  async function openGiftPanel() {
    setGiftOpen(true);
    setGiftError("");
    setGiftNotice("");
    try {
      const wallet = await loadNexoraWallet();
      setGiftSnapshot(wallet);
      setGiftSelected(current => current || wallet.gifts[0]?.code || "");
      setGiftQuantity(1);
    } catch (error) {
      setGiftError(error instanceof Error ? error.message : "Não foi possível abrir os presentes.");
    }
  }

  async function confirmGift() {
    if (!giftSelected || !giftSnapshot || giftBusy) return;
    const gift = giftSnapshot.gifts.find(item => item.code === giftSelected);
    if (!gift) return;
    const total = gift.coin_cost * giftQuantity;
    if (total > giftSnapshot.balance) {
      setGiftError("Saldo insuficiente para esta quantidade.");
      return;
    }
    setGiftBusy(true);
    setGiftError("");
    setGiftNotice("");
    try {
      const giftLabel = gift.name || "Presente";
      setComments(current => [...current, { name: "Você", message: "enviou " + giftQuantity + "x " + giftLabel, avatar: "V", gift: true }]);
      setGiftNotice(giftLabel + " exibido na prévia. Nenhum crédito foi debitado.");
      if (giftAnimationTimer.current) window.clearTimeout(giftAnimationTimer.current);
      setActiveGiftAnimation(giftSelected);
      giftAnimationTimer.current = window.setTimeout(() => setActiveGiftAnimation(null), giftAnimationDurations[giftSelected] || 5000);
    } catch (error) {
      setGiftError(error instanceof Error ? error.message : "Não foi possível exibir o presente.");
    } finally {
      setGiftBusy(false);
    }
  }

  function handleLike() {
    setLikes(current => current + 1);
    const nextMyLikes = myLikesRef.current + 1;
    myLikesRef.current = nextMyLikes;
    setMyLikes(nextMyLikes);

    // Um aviso no chat por marco individual, sem gerar spam a cada curtida.
    if (nextMyLikes % 500 === 0) {
      setComments(current => [...current, {
        name: "Você",
        message: "Tep tep na telinha! • " + nextMyLikes.toLocaleString("pt-BR") + " curtidas",
        avatar: "V",
        teptep: true
      }]);
    }
  }

  function finishLive() {
    setPreviewDuration(Math.max(0, Math.floor((Date.now() - previewStartedAt) / 1000)));
    stopCamera();
    setScreen("summary");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function sendComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = message.trim();
    if (!clean) return;
    setComments(current => [...current, { name: "Você", message: clean, avatar: "V" }]);
    setMessage("");
  }

  if (setupOpen) {
    return <LiveModeSetup onStart={(mode, audience) => { setLiveMode(mode); setLiveAudienceScope(audience); setSetupOpen(false); }} />;
  }

  if (screen === "summary") {
    return (
      <main className="nl-summary-page">
        <header className="nl-analytics-header">
          <div className="nl-analytics-avatar">N</div>
          <div><h1>Analytics da LIVE</h1><p>Resumo da prévia local</p></div>
          <span className="nl-analytics-live-mark">NEXORA</span>
        </header>
        <button className="nl-back" type="button" onClick={() => setScreen("live")} aria-label="Voltar à prévia">‹</button>
        <section className="nl-summary-heading">
          <span className="nl-summary-kicker">SESSÃO ENCERRADA</span>
          <h2>Resumo da sua prévia</h2>
          <p>{new Date(previewStartedAt).toLocaleString("pt-BR", { dateStyle: "medium", timeStyle: "short" })}</p>
          <p className="nl-summary-explainer">Estes dados são apenas desta execução no seu aparelho. Ainda não representam uma transmissão pública.</p>
        </section>
        <div className="nl-metric-grid">
          <article className="nl-metric-card"><span className="nl-metric-icon">◷</span><h3>Duração da prévia</h3><strong>{formatDuration(previewDuration)}</strong><p>Tempo entre abrir e encerrar esta tela.</p></article>
          <article className="nl-metric-card"><span className="nl-metric-icon">♡</span><h3>Curtidas locais</h3><strong>{likes.toLocaleString("pt-BR")}</strong><p>Curtidas enviadas por você nesta prévia.</p></article>
          <article className="nl-metric-card"><span className="nl-metric-icon">☷</span><h3>Comentários locais</h3><strong>{comments.length.toLocaleString("pt-BR")}</strong><p>Mensagens escritas nesta prévia.</p></article>
          <article className="nl-metric-card nl-metric-unavailable"><span className="nl-metric-icon">◉</span><h3>Espectadores</h3><strong>—</strong><p>Indisponível sem transmissão conectada.</p></article>
        </div>
        <section className="nl-analytics-section">
          <div className="nl-section-heading"><div><h3>Audiência e alcance</h3><p>Indicadores que dependem de espectadores reais.</p></div><span className="nl-data-state">AGUARDANDO INTEGRAÇÃO</span></div>
          <div className="nl-empty-analytics"><div className="nl-empty-orbit">◉</div><strong>Sem dados de audiência ainda</strong><p>Visualizações, espectadores únicos, média e pico só aparecerão quando a LIVE estiver conectada a uma sessão real.</p></div>
        </section>
        <section className="nl-analytics-section">
          <div className="nl-section-heading"><div><h3>Interações e comunidade</h3><p>O que esta prévia consegue medir localmente.</p></div></div>
          <div className="nl-local-breakdown">
            <div><span>Suas curtidas</span><strong>{likes.toLocaleString("pt-BR")}</strong></div>
            <div><span>Comentários locais</span><strong>{comments.length.toLocaleString("pt-BR")}</strong></div>
            <div><span>Presentes associados à LIVE</span><strong>—</strong></div>
          </div>
          <p className="nl-analytics-footnote">Envios feitos pelo atalho de presentes são transferências entre carteiras e não entram nas métricas desta prévia.</p>
        </section>
        <button className="nl-summary-return" type="button" onClick={() => { setScreen("live"); setLiveMode("traditional"); setLiveAudienceScope("public"); setSetupOpen(true); }}>Voltar à preparação da LIVE</button>
      </main>
    );
  }

  return (
    <main className="nl-live-page">
      <div className={`nl-live-video ${liveMode !== "traditional" ? `nl-live-video-multi nl-live-layout-${stageLayout} nl-live-stage-count-${stageCount}` : ""}`}>
        <video ref={videoRef} autoPlay muted playsInline className={cameraReady ? "ready" : ""} aria-label="Vídeo do anfitrião"/>
        {!cameraReady && (
          <div className="nl-camera-placeholder">
            <div className="nl-camera-orb">N</div>
            <button type="button" onClick={() => void startCamera()}>Ativar câmera</button>
            <p>Prévia local da Nexora LIVE</p>
          </div>
        )}
        {liveMode !== "traditional" && Array.from({ length: Math.max(1, stageCount - 1) }, (_, index) => (
          <div
            className="nl-live-stage-slot"
            key={index}
            data-slot-index={index}
            data-slot-state="available"
            aria-label={`Tela ${index + 2}: disponível, aguardando participante`}
          >
            <span className="nl-live-stage-slot-state">DISPONÍVEL</span>
            <span className="nl-live-stage-slot-symbol" aria-hidden="true">＋</span>
            <strong>{index === 0 ? "Aguardando participante" : `Espaço ${index + 2} · disponível`}</strong>
            <small>{index === 0 ? "Este espaço permanece reservado até alguém entrar." : "Este espaço está livre para receber alguém."}</small>
            <button type="button" onClick={() => setStageManagerOpen(true)}>Gerenciar participantes</button>
          </div>
        ))}
        <div className="nl-live-top nl-live-top-reworked">
          <div className="nl-live-status nl-live-status-reworked" aria-label={"Ao Vivo, duração " + formatDuration(elapsedSeconds)}>
            <span className="nl-live-status-word">AO VIVO</span>
            <small className="nl-live-duration">{formatDuration(elapsedSeconds)}</small>
          </div>
          <div className={`nl-live-audience-summary ${liveAudienceScope === "public" ? "is-public" : "is-private"}`} aria-label={liveAudienceScope === "public" ? "Resumo público da LIVE" : "Curtidas da LIVE privada"}>
            {liveAudienceScope === "public" && (
              <>
                <div className="nl-live-viewer-avatars" aria-label="Perfis em destaque da audiência">
                  {[0, 1, 2].map(item => <span className="nl-live-viewer-avatar nl-live-viewer-avatar-idle" key={item} />)}
                </div>
                <span className="nl-live-viewer-row" aria-label="Pessoas assistindo">
                  <strong>0</strong>
                </span>
              </>
            )}
            <span className="nl-live-total-likes" aria-label={likes + " curtidas gerais na LIVE"}>
              <span aria-hidden="true">♥</span><strong>{formatCompactCount(likes)}</strong>
            </span>
          </div>
          <button type="button" className="nl-close-live" onClick={finishLive} aria-label="Encerrar prévia">×</button>
        </div>
        <div className="nl-live-side" aria-label="Interações da LIVE">
          <button type="button" className="nl-live-action nl-heart-action" onClick={handleLike} aria-label={"Enviar tep tep. Total pessoal: " + formatCompactCount(myLikes)}><svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="nexora-heart-gradient" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#42e8ff"/><stop offset=".52" stopColor="#8875ff"/><stop offset="1" stopColor="#f078dc"/></linearGradient></defs><path fill="url(#nexora-heart-gradient)" stroke="url(#nexora-heart-gradient)" d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.7Z"/></svg><small className="nl-live-personal-count">{formatCompactCount(myLikes)}</small></button>
          <button type="button" className="nl-live-action" onClick={() => setActivePanel("audience")} aria-label="Participantes"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="nexora-people-gradient" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#42e8ff"/><stop offset=".52" stopColor="#8875ff"/><stop offset="1" stopColor="#f078dc"/></linearGradient></defs><g stroke="url(#nexora-people-gradient)"><circle cx="9" cy="8" r="3.2"/><path d="M2.8 20c.4-4 2.6-6 6.2-6s5.8 2 6.2 6M16 5.2a3 3 0 0 1 0 5.8M17 14c2.7.6 4.1 2.5 4.3 5"/></g></svg></button>
          <button type="button" className="nl-live-action" onClick={() => void openGiftPanel()} aria-label="Presentes"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="nexora-gift-gradient" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#42e8ff"/><stop offset=".52" stopColor="#8875ff"/><stop offset="1" stopColor="#f078dc"/></linearGradient></defs><path stroke="url(#nexora-gift-gradient)" d="M3 10h18v11H3zM2 6h20v4H2zM12 6v15M12 6H7.5a2.5 2.5 0 1 1 2.5-2.5C10 5 12 6 12 6Zm0 0h4.5A2.5 2.5 0 1 0 14 3.5C14 5 12 6 12 6Z"/></svg></button>
          <button type="button" className="nl-live-action" onClick={() => setStageManagerOpen(true)} aria-label="Gerenciar telas e participantes"><span className="nl-stage-manager-glyph">▦</span></button>
          <button type="button" className="nl-live-action" onClick={() => setActivePanel("analytics")} aria-label="Estatísticas"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="nexora-stats-gradient" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#42e8ff"/><stop offset=".52" stopColor="#8875ff"/><stop offset="1" stopColor="#f078dc"/></linearGradient></defs><path stroke="url(#nexora-stats-gradient)" d="M4 19V5M4 19h17M8 16v-4M13 16V8M18 16V4"/></svg></button>
        </div>
        {activeGiftAnimation && (() => {
          const gift = giftSnapshot?.gifts.find(item => item.code === activeGiftAnimation);
          if (!gift) return null;
          const assetId = giftAssetIds[activeGiftAnimation] || "universo";
          const cinematic = activeGiftAnimation === "pomba-da-paz" || activeGiftAnimation === "universo";
          return <div className={`nl-gift-animation nl-gift-animation-${assetId} ${cinematic ? "cinematic" : "compact"}`} role="status" aria-live="polite" aria-label={`Animação de presente: ${gift.name}`}>
            <div className="nl-gift-animation-atmosphere" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/></div>
            <div className="nl-gift-animation-art"><img src={`/gifts/${assetId}.svg`} alt="" /></div>
            <div className="nl-gift-animation-caption"><strong>{gift.name}</strong><span>Presente especial na Nexora LIVE</span></div>
            {assetId === "pomba" && <div className="nl-gift-animation-wind" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></div>}
            {assetId === "universo" && <div className="nl-gift-animation-aurora" aria-hidden="true"><i/><i/><i/></div>}
          </div>;
        })()}
        {liveMode !== "traditional" && <div className="nl-call-controls-wrap">
          <div className="nl-call-controls" aria-label="Controles da chamada">
            <button type="button" className="nl-call-add" onClick={() => setStageManagerOpen(true)} aria-label="Adicionar tela ou participante"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><small>Adicionar</small></button>
            <button type="button" onClick={() => void openGiftPanel()} aria-label="Enviar presente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h18v11H3zM2 6h20v4H2zM12 6v15M12 6H7.5a2.5 2.5 0 1 1 2.5-2.5C10 5 12 6 12 6Zm0 0h4.5A2.5 2.5 0 1 0 14 3.5C14 5 12 6 12 6Z"/></svg><small>Presente</small></button>
            <button type="button" className={!callMicEnabled ? "is-off" : ""} onClick={() => { const next = !callMicEnabled; setCallMicEnabled(next); streamRef.current?.getAudioTracks().forEach(track => { track.enabled = next; }); }} aria-label={callMicEnabled ? "Silenciar microfone" : "Ativar microfone"}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/></svg><small>Microfone</small></button>
            <button type="button" className={!callCameraEnabled ? "is-off" : ""} onClick={() => { const next = !callCameraEnabled; setCallCameraEnabled(next); streamRef.current?.getVideoTracks().forEach(track => { track.enabled = next; }); }} aria-label={callCameraEnabled ? "Desligar câmera" : "Ligar câmera"}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg><small>Câmera</small></button>
            <button type="button" onClick={() => setStageManagerOpen(true)} aria-label="Mais opções do proprietário"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg><small>Mais</small></button>
            <button type="button" className="nl-call-leave" onClick={finishLive} aria-label="Encerrar LIVE e sair do modo personalizado"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14c4-4 12-4 16 0l-2 4-4-2-2-3-2 3-4 2z"/></svg><small>Encerrar</small></button>
            {callNotice && <div className="nl-call-notice" role="status">{callNotice}<button type="button" onClick={() => setCallNotice("")}>×</button></div>}
          </div>
        </div>}
        {liveMode !== "traditional" && <div className="nl-call-audience-badge">{liveAudienceScope === "public" ? "PÚBLICA · espectadores podem assistir sem ocupar uma tela" : "RESTRITA · somente convidados e participantes"}</div>}
        <div className="nl-live-comments">
          {comments.slice(-5).map((item, index) => (
            <div className={"nl-live-comment" + (item.gift ? " nl-live-gift-comment" : "") + (item.teptep ? " nl-live-teptep-comment" : "")} key={index}>
              <div className="nl-comment-avatar">{item.avatar}</div>
              <div className="nl-comment-copy"><b>{item.name}</b><p>{item.message}</p></div>
            </div>
          ))}
          {!comments.length && <p className="nl-comments-empty">Os comentários escritos nesta prévia aparecerão aqui.</p>}
        </div>
        <form className="nl-live-input" onSubmit={sendComment}>
          <input value={message} onChange={event => setMessage(event.target.value)} placeholder="Escreva um comentário…" aria-label="Escreva um comentário"/>
          <button type="submit" aria-label="Enviar comentário">➤</button>

        </form>
        {cameraError && <p className="nl-camera-error" role="status">{cameraError}</p>}
        <div className="nl-home-indicator"/>
      </div>
      {stageManagerOpen && <LiveStageManager count={stageCount} setCount={setStageCount} layout={stageLayout} setLayout={setStageLayout} onClose={() => setStageManagerOpen(false)} />}
      {activePanel && <div className="nl-live-panel-backdrop" onClick={() => setActivePanel(null)}><section className="nl-live-info-panel" role="dialog" aria-modal="true" onClick={event => event.stopPropagation()}><header><div><strong>{activePanel === "audience" ? "Audiência da prévia" : "Estatísticas da prévia"}</strong><small>{activePanel === "audience" ? "Sem participantes conectados" : "Indicadores locais e pendências"}</small></div><button type="button" onClick={() => setActivePanel(null)} aria-label="Fechar">×</button></header>{activePanel === "audience" ? <div className="nl-live-panel-empty"><span className="nl-panel-symbol">♙</span><strong>Aguardando participantes</strong><p>Os perfis e a quantidade de pessoas aparecerão aqui quando houver uma transmissão conectada a uma sessão real.</p></div> : <div className="nl-live-panel-empty"><span className="nl-panel-symbol">⌁</span><strong>Dados ainda indisponíveis</strong><p>Visualizações, alcance, média de espectadores e presentes por LIVE serão exibidos quando os eventos reais da transmissão estiverem conectados.</p></div>}</section></div>}
      {giftOpen && <div className="nl-gift-backdrop" role="presentation" onClick={() => setGiftOpen(false)}><section className="nl-gift-panel" role="dialog" aria-modal="true" aria-label="Presentes da LIVE" onClick={event => event.stopPropagation()}><header><div><strong>Presentes da LIVE</strong><small>Seu saldo · {giftSnapshot ? new Intl.NumberFormat("pt-BR").format(giftSnapshot.balance) + " moedas" : "carregando…"}</small></div><button type="button" onClick={() => setGiftOpen(false)} aria-label="Fechar">×</button></header><div className="nl-gift-options">{(giftSnapshot?.gifts || []).map(gift => <button type="button" key={gift.code} aria-pressed={giftSelected === gift.code} onClick={() => setGiftSelected(gift.code)}><span className="nl-gift-art"><img src={gift.code === "pomba-da-paz" ? "/gifts/pomba-live.svg" : `/gifts/${giftAssetIds[gift.code] || "universo"}.svg`} alt="" loading="lazy" /></span><b>{gift.name}</b><small>{new Intl.NumberFormat("pt-BR").format(gift.coin_cost)} moedas</small></button>)}{!giftSnapshot && !giftError && <p className="nl-gift-loading">Carregando presentes da sua carteira…</p>}{giftSnapshot?.gifts.length === 0 && <p className="nl-gift-loading">Nenhum presente disponível no catálogo.</p>}</div><div className="nl-gift-quantity"><span>Quantidade</span><div>{[1,5,10,20].map(quantity => <button type="button" key={quantity} aria-pressed={giftQuantity===quantity} onClick={() => setGiftQuantity(quantity)}>{quantity}x</button>)}</div></div><div className="nl-gift-total"><span>Total</span><strong>{(giftSnapshot?.gifts.find(g => g.code === giftSelected)?.coin_cost || 0) * giftQuantity} moedas</strong></div><button className="nl-gift-send" type="button" disabled={giftBusy || !giftSelected || !giftSnapshot || ((giftSnapshot.gifts.find(g => g.code === giftSelected)?.coin_cost || 0) * giftQuantity) > giftSnapshot.balance} onClick={() => void confirmGift()}>{giftBusy ? "Preparando…" : "Exibir na prévia"}</button><p className="nl-gift-preview-note">Prévia local: o presente aparece apenas nesta tela. Não há débito de moedas, transferência para outro perfil ou envio a espectadores.</p>{giftError && <p className="nl-gift-error" role="alert">{giftError}</p>}{giftNotice && <p className="nl-gift-success" role="status">{giftNotice}</p>}<p className="nl-gift-footnote">Moedas internas da Nexora, sem valor monetário.</p></section></div>}
      <p className="nl-implementation-note">Prévia local — modo: {liveMode === "traditional" ? "tradicional" : liveMode === "friendship" ? "encontro e amizade" : liveMode === "anonymous" ? "anônimo protegido" : "comunidades"}. Não há transmissão pública nem convidados conectados.</p>
    </main>
  );
}
