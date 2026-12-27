"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getNexoraCameraStream } from "../../../lib/nexora/camera";
import { loadNexoraWallet, sendNexoraGift, type NexoraWalletSnapshot } from "../../../lib/nexoraWallet";
import "./live.css";

type CommentItem = { name: string; message: string; avatar: string; gift?: boolean };

const giftEmojis: Record<string,string> = {
  rosa:"🌹", "coracao-prisma":"💗", "borboleta-aurora":"🦋", "trofeu-nexora":"🏆",
  "estrela-cadente":"🌠", "orquidea-rara":"🌺", "diamante-estelar":"💎",
  "cegonha-da-sorte":"🪽", "pomba-da-paz":"🕊️", universo:"🌌"
};

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map(value => String(value).padStart(2, "0")).join(":");
}

export default function NexoraLivePage() {
  const [screen, setScreen] = useState<"live" | "summary">("live");
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [message, setMessage] = useState("");
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [likes, setLikes] = useState(0);
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftSnapshot, setGiftSnapshot] = useState<NexoraWalletSnapshot | null>(null);
  const [giftSelected, setGiftSelected] = useState("");
  const [giftRecipient, setGiftRecipient] = useState("");
  const [giftQuantity, setGiftQuantity] = useState(1);
  const [giftBusy, setGiftBusy] = useState(false);
  const [giftError, setGiftError] = useState("");
  const [giftNotice, setGiftNotice] = useState("");
  const [giftAnimation, setGiftAnimation] = useState<{emoji:string;quantity:number;name:string}|null>(null);
  const [previewStartedAt] = useState(() => Date.now());
  const [previewDuration, setPreviewDuration] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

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

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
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
    if (!giftSelected || !giftRecipient.trim() || giftBusy) return;
    setGiftBusy(true);
    setGiftError("");
    setGiftNotice("");
    try {
      const gift = giftSnapshot?.gifts.find(item => item.code === giftSelected);
      await sendNexoraGift(giftRecipient, giftSelected, giftQuantity);
      const giftLabel = gift?.name || "Presente";
      const giftMessage = giftQuantity + "x " + giftLabel + " enviado para @" + giftRecipient.replace(/^@/, "") + ".";
      setGiftNotice(giftMessage + " A transferência foi registrada na Carteira; não é um evento desta prévia de LIVE.");
      setGiftAnimation({ emoji: giftEmojis[giftSelected] || "🎁", quantity: giftQuantity, name: giftLabel });
      window.setTimeout(() => setGiftAnimation(null), 2600);
      setGiftSnapshot(await loadNexoraWallet());
    } catch (error) {
      setGiftError(error instanceof Error ? error.message : "Não foi possível enviar o presente.");
    } finally {
      setGiftBusy(false);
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
          <article className="nl-metric-card"><span className="nl-metric-icon">♡</span><h3>Curtidas locais</h3><strong>{likes.toLocaleString("pt-BR")}</strong><p>Toques no botão de curtir neste aparelho.</p></article>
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
            <div><span>Curtidas locais</span><strong>{likes.toLocaleString("pt-BR")}</strong></div>
            <div><span>Comentários locais</span><strong>{comments.length.toLocaleString("pt-BR")}</strong></div>
            <div><span>Presentes associados à LIVE</span><strong>—</strong></div>
          </div>
          <p className="nl-analytics-footnote">Envios feitos pelo atalho de presentes são transferências entre carteiras e não entram nas métricas desta prévia.</p>
        </section>
        <button className="nl-summary-return" type="button" onClick={() => setScreen("live")}>Voltar à prévia da LIVE</button>
      </main>
    );
  }

  return (
    <main className="nl-live-page">
      <div className="nl-live-video">
        <video ref={videoRef} autoPlay muted playsInline className={cameraReady ? "ready" : ""}/>
        {!cameraReady && (
          <div className="nl-camera-placeholder">
            <div className="nl-camera-orb">N</div>
            <button type="button" onClick={() => void startCamera()}>Ativar câmera</button>
            <p>Prévia local da Nexora LIVE</p>
          </div>
        )}
        <div className="nl-live-top">
          <div className="nl-live-status"><span>◉</span> PRÉVIA</div>
          
          <button type="button" className="nl-close-live" onClick={finishLive} aria-label="Encerrar prévia">×</button>
        </div>
        <div className="nl-supporter-strip" aria-label="Ranking de apoiadores aguardando dados da transmissão">
          <div className="nl-supporter-title"><strong>Top apoiadores</strong><span>Por esta LIVE</span></div>
          {[1,2,3].map(rank => <div className="nl-supporter-slot" key={rank}><span className={"nl-supporter-rank rank-" + rank}>{rank}</span><span className="nl-supporter-avatar">—</span><small>Aguardando</small></div>)}
          <div className="nl-supporter-audience"><strong>—</strong><small>pessoas</small><span>ao vivo</span></div>
          <p>O ranking será preenchido quando houver eventos de presentes vinculados a uma sessão real.</p>
        </div>
        <div className="nl-live-side">
          <button type="button" className="nl-heart-action" onClick={() => setLikes(value => value + 1)} aria-label="Curtir prévia">♡</button>
          <span className="nl-like-count">{likes.toLocaleString("pt-BR")}</span>
        </div>
        {giftAnimation && <div className="nl-gift-burst" aria-live="polite"><span>{giftAnimation.emoji}</span><strong>{giftAnimation.quantity}x {giftAnimation.name}</strong></div>}
        <div className="nl-live-comments">
          {comments.slice(-5).map((item, index) => (
            <div className={"nl-live-comment" + (item.gift ? " nl-live-gift-comment" : "")} key={index}>
              <div className="nl-comment-avatar">{item.avatar}</div>
              <div className="nl-comment-copy"><b>{item.name}</b><p>{item.message}</p></div>
            </div>
          ))}
          {!comments.length && <p className="nl-comments-empty">Os comentários escritos nesta prévia aparecerão aqui.</p>}
        </div>
        <form className="nl-live-input" onSubmit={sendComment}>
          <input value={message} onChange={event => setMessage(event.target.value)} placeholder="Escreva um comentário…" aria-label="Escreva um comentário"/>
          <button type="submit" aria-label="Enviar comentário">➤</button>
          <button type="button" className="nl-gift" onClick={() => void openGiftPanel()} aria-label="Abrir carteira e presentes">✧</button>
        </form>
        {cameraError && <p className="nl-camera-error" role="status">{cameraError}</p>}
        <div className="nl-home-indicator"/>
      </div>
      {giftOpen && <div className="nl-gift-backdrop" role="presentation" onClick={() => setGiftOpen(false)}><section className="nl-gift-panel" role="dialog" aria-modal="true" aria-label="Enviar presente para perfil" onClick={event => event.stopPropagation()}><header><div><strong>Presentes Nexora</strong><small>Saldo: {giftSnapshot ? new Intl.NumberFormat("pt-BR").format(giftSnapshot.balance) + " moedas" : "carregando…"}</small></div><button type="button" onClick={() => setGiftOpen(false)} aria-label="Fechar">×</button></header><p className="nl-gift-context">Envio direto para um perfil. Esta transferência não é contabilizada como presente de uma LIVE.</p><div className="nl-gift-options">{(giftSnapshot?.gifts || []).map(gift => <button type="button" key={gift.code} aria-pressed={giftSelected === gift.code} onClick={() => setGiftSelected(gift.code)}><span>{giftEmojis[gift.code] || "🎁"}</span><b>{gift.name}</b><small>{gift.coin_cost} moedas</small></button>)}</div><div className="nl-gift-quantity"><span>Quantidade</span><div>{[1,5,10,20].map(quantity => <button type="button" key={quantity} aria-pressed={giftQuantity===quantity} onClick={() => setGiftQuantity(quantity)}>{quantity}x</button>)}</div></div><div className="nl-gift-total">Total <strong>{(giftSnapshot?.gifts.find(g => g.code === giftSelected)?.coin_cost || 0) * giftQuantity} moedas</strong></div><label className="nl-gift-recipient">Enviar para @usuário<input value={giftRecipient} onChange={event => setGiftRecipient(event.target.value)} placeholder="nome.de.usuario"/></label><button className="nl-gift-send" type="button" disabled={giftBusy || !giftSelected || !giftRecipient.trim() || !giftSnapshot || ((giftSnapshot.gifts.find(g => g.code === giftSelected)?.coin_cost || 0) * giftQuantity) > giftSnapshot.balance} onClick={() => void confirmGift()}>{giftBusy ? "Enviando…" : "Enviar " + giftQuantity + "x presente · " + ((giftSnapshot?.gifts.find(g => g.code === giftSelected)?.coin_cost || 0) * giftQuantity) + " moedas"}</button>{giftError && <p className="nl-gift-error" role="alert">{giftError}</p>}{giftNotice && <p className="nl-gift-success" role="status">{giftNotice}</p>}<p className="nl-gift-footnote">Moedas internas da Nexora, sem valor monetário.</p></section></div>}
      <p className="nl-implementation-note">Prévia local — não há transmissão pública nem espectadores conectados.</p>
    </main>
  );
}
