"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getNexoraCameraStream } from "../../../lib/nexora/camera";
import "./live.css";

type CommentItem = { name: string; message: string; tag?: string; avatar: string };

const initialComments: CommentItem[] = [
  { name: "GamerPro", tag: "SUB", message: "Great stream!", avatar: "G" },
  { name: "StreamMod", tag: "MOD", message: "Welcome everyone! 👋", avatar: "S" },
  { name: "Cool Viewer", message: "This is awesome!", avatar: "C" },
  { name: "FanGirl238", tag: "SUB", message: "Been waiting for this!", avatar: "F" },
];

const summaryMetrics = [
  { label: "Stream Duration", delta: "+44m from last stream", value: "47m" },
  { label: "Average Viewers", delta: "+1 from last stream", value: "2" },
  { label: "Max Viewers", delta: "+2 from last stream", value: "3" },
  { label: "Unique Viewers", delta: "+3 from last stream", value: "4" },
  { label: "Unique Chatters", delta: "+0 from last stream", value: "0" },
  { label: "Live Views", delta: "+19 from last stream", value: "20" },
  { label: "Followers", delta: "+2 from last stream", value: "2" },
  { label: "Clips", delta: "+1 from last stream", value: "1" },
];

function SummaryChart({ title, subtitle, values, max }: { title: string; subtitle: string; values: number[]; max: number }) {
  return (
    <section className="nl-chart-card">
      <h3>{title}</h3>
      <p>{subtitle}</p>
      <div className="nl-chart" role="img" aria-label={title + ": gráfico demonstrativo"}>
        {values.map((value, index) => (
          <div className="nl-chart-column" key={index}>
            <span style={{ height: (value / max) * 100 + "%" }} />
            <small>{["2:25", "2:30", "2:35", "2:40", "2:45", "2:50", "2:55", "3:00", "3:05", "3:08"][index]}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function LiveIcon({ kind }: { kind: "heart" | "audience" | "gift" | "stats" }) {
  const paths = {
    heart: <path d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.8 2.6Z" />,
    audience: <><circle cx="12" cy="9" r="3.1"/><path d="M5.5 19c.6-3 2.9-4.7 6.5-4.7s5.9 1.7 6.5 4.7"/><path d="M3 7.5a10 10 0 0 1 0 9M21 7.5a10 10 0 0 1 0 9M6.5 4.5a14 14 0 0 1 0 15M17.5 4.5a14 14 0 0 1 0 15"/></>,
    gift: <><path d="M3 10h18v11H3zM2 6h20v4H2zM12 6v15"/><path d="M12 6H7.8a2.8 2.8 0 1 1 2.8-2.8C10.6 4.8 12 6 12 6Zm0 0h4.2A2.8 2.8 0 1 0 13.4 3.2C13.4 4.8 12 6 12 6Z"/></>,
    stats: <><path d="M3 20V12M9 20V8M15 20V4M21 20V2"/><path d="m3 9 6-4 6 2 6-6"/></>
  };
  return <svg className="nl-live-symbol" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="nl-live-symbol-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#54dcff"/><stop offset="52%" stopColor="#8a73ff"/><stop offset="100%" stopColor="#ed72d2"/></linearGradient></defs><g fill="none" stroke="url(#nl-live-symbol-gradient)" strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round">{paths[kind]}</g></svg>;
}

type GiftCategory = "Todos" | "Carinho" | "Reconhecimento" | "Natureza" | "Especiais";
const liveGifts: { id: string; name: string; category: Exclude<GiftCategory, "Todos">; meaning: string; tone: string }[] = [
  { id: "flor", name: "Flor de Luz", category: "Carinho", meaning: "Admiração e bom trabalho", tone: "pearl" },
  { id: "trofeu", name: "Troféu Nexora", category: "Reconhecimento", meaning: "Conquista e excelência", tone: "gold" },
  { id: "borboleta", name: "Borboleta Aurora", category: "Natureza", meaning: "Inspiração e criatividade", tone: "aurora" },
  { id: "coracao", name: "Coração Prisma", category: "Carinho", meaning: "Apoio e apreciação", tone: "prism" },
  { id: "estrela", name: "Estrela Cadente", category: "Especiais", meaning: "Você merece brilhar", tone: "starlight" },
  { id: "cegonha", name: "Cegonha da Sorte", category: "Natureza", meaning: "Novidades e boas notícias", tone: "pearl" },
  { id: "universo", name: "Universo", category: "Especiais", meaning: "Algo extraordinário", tone: "cosmos" },
  { id: "pomba", name: "Pomba da Paz", category: "Natureza", meaning: "Paz e boas energias", tone: "pearl" },
  { id: "orquidea", name: "Orquídea Rara", category: "Natureza", meaning: "Talento e singularidade", tone: "orchid" },
  { id: "diamante", name: "Diamante Estelar", category: "Reconhecimento", meaning: "Valor e reconhecimento", tone: "prism" },
];
const giftCategories: GiftCategory[] = ["Todos", "Carinho", "Reconhecimento", "Natureza", "Especiais"];

export default function NexoraLivePage() {
  const [screen, setScreen] = useState<"live" | "summary">("live");
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [message, setMessage] = useState("");
  const [comments, setComments] = useState(initialComments);
  const [likes, setLikes] = useState(25600);
  const [activePanel, setActivePanel] = useState<"audience" | "gifts" | "stats" | null>(null);
  const [giftCategory, setGiftCategory] = useState<GiftCategory>("Todos");
  const [selectedGift, setSelectedGift] = useState<string | null>(null);
  const [giftPreviewOpen, setGiftPreviewOpen] = useState(false);
  const [activeGiftAnimation, setActiveGiftAnimation] = useState<string | null>(null);
  const animationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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
        setCameraError("Microfone indisponível: a prévia da câmera continua funcionando sem áudio.");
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
    if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
  }, []);

  const giftAnimationDurations: Record<string, number> = {
  flor: 4600,
  trofeu: 4600,
  borboleta: 5000,
  coracao: 4400,
  estrela: 4900,
  cegonha: 5200,
  universo: 11500,
  pomba: 9500,
  orquidea: 5100,
  diamante: 5100,
};

function previewGiftAnimation(giftId: string) {
    if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
    setActiveGiftAnimation(giftId);
    animationTimerRef.current = setTimeout(
      () => setActiveGiftAnimation(current => current === giftId ? null : current),
      giftAnimationDurations[giftId] ?? 5000
    );
  }

  function finishLive() {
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
          <h1>Analytics</h1>
          <span className="nl-calendar-icon" aria-label="Calendário">▦</span>
        </header>
        <button className="nl-back" type="button" onClick={() => { window.location.href = "/creator-studio"; }} aria-label="Voltar">‹</button>
        <section className="nl-summary-heading">
          <h2>Stream Summary</h2>
          <p>Tue, Jun 17, 2025, 2:21 PM - 3:08 PM</p>
          <div className="nl-pagination-dots" aria-hidden="true"><i/><i className="active"/><i/><i/><i/><i/><i/><i/><i/></div>
        </section>
        <div className="nl-metric-grid">
          {summaryMetrics.map((metric, index) => (
            <article className="nl-metric-card" key={metric.label}>
              <h3>{metric.label}</h3>
              <p>{metric.delta}</p>
              <strong className={index === 4 ? "neutral" : ""}>{metric.value}{index !== 4 && <span> ↑</span>}</strong>
            </article>
          ))}
        </div>
        <div className="nl-chart-grid">
          <SummaryChart title="Average Viewers" subtitle="Peaked at 3 viewers at 2:55 PM" values={[1,1,1,1,1,1,1,2,1,1]} max={2}/>
          <SummaryChart title="Live Views" subtitle="20 live views for this stream" values={[4,3,2,1,1,2,2,2,1,2]} max={4}/>
        </div>
        <div className="nl-breakdown-grid">
          <article className="nl-breakdown-card">
            <h3>Views by Platform</h3><p>20 Views</p>
            <div className="nl-breakdown-line"><span>Mobile</span><strong>100%</strong></div>
            <div className="nl-breakdown-track"><i style={{width:"100%"}}/></div>
          </article>
          <article className="nl-breakdown-card">
            <h3>Views by Location</h3><p>20 Views</p>
            <div className="nl-breakdown-line"><span>Brazil</span><strong>100%</strong></div>
            <div className="nl-breakdown-track"><i style={{width:"100%"}}/></div>
          </article>
        </div>
        <p className="nl-demo-note">Dados demonstrativos da interface. A transmissão pública e as métricas reais ainda não estão conectadas.</p>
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
          <div className="nl-live-status"><span>◉</span> Live</div>
          <div className="nl-viewer-count"><span>◉</span> 100k</div>
          <button type="button" className="nl-close-live" onClick={finishLive} aria-label="Encerrar LIVE">×</button>
        </div>
        <div className="nl-live-actions" aria-label="Controles da LIVE">
          <button type="button" className="nl-live-action nl-heart-action" onClick={() => setLikes(value => value + 1)} aria-label="Curtir a LIVE"><LiveIcon kind="heart"/></button>
          <button type="button" className="nl-live-action nl-view-action" onClick={() => setActivePanel(current => current === "audience" ? null : "audience")} aria-label="Abrir audiência da LIVE"><LiveIcon kind="audience"/></button>
          <button type="button" className="nl-live-action nl-gift-action" onClick={() => setActivePanel(current => current === "gifts" ? null : "gifts")} aria-label="Abrir painel de presentes"><LiveIcon kind="gift"/></button>
          <button type="button" className="nl-live-action nl-stats-action" onClick={() => setActivePanel(current => current === "stats" ? null : "stats")} aria-label="Abrir estatísticas da LIVE"><LiveIcon kind="stats"/></button>
        </div>
        {activePanel && (
          <section className="nl-live-panel" aria-label={activePanel === "audience" ? "Audiência da LIVE" : activePanel === "gifts" ? "Presentes da LIVE" : "Estatísticas da LIVE"}>
            <div className="nl-live-panel-grabber"/>
            <header>
              <div>
                <strong>{activePanel === "audience" ? "Audiência" : activePanel === "gifts" ? "Presentes da LIVE" : "Estatísticas da LIVE"}</strong>
                <span>{activePanel === "audience" ? "Pessoas acompanhando agora" : activePanel === "gifts" ? "Catálogo de presentes" : "Resumo da transmissão"}</span>
              </div>
              <button type="button" onClick={() => setActivePanel(null)} aria-label="Fechar painel">×</button>
            </header>
            {activePanel === "audience" ? (
              <div className="nl-live-panel-list">
                {["GamerPro", "StreamMod", "Cool Viewer"].map((name, index) => (
                  <div className="nl-live-panel-person" key={name}>
                    <span>{name.slice(0, 1)}</span><strong>{name}</strong>
                    <small>{index === 0 ? "Curtiu e comentou" : index === 1 ? "Comentou" : "Assistindo"}</small>
                  </div>
                ))}
              </div>
            ) : activePanel === "gifts" ? (
              <div className="nl-live-gift-shop">
                <div className="nl-live-gift-tabs" role="tablist" aria-label="Categorias de presentes">
                  {giftCategories.map((category) => (
                    <button type="button" role="tab" aria-selected={giftCategory === category} key={category}
                      className={giftCategory === category ? "active" : ""}
                      onClick={() => setGiftCategory(category)}>{category}</button>
                  ))}
                </div>
                <div className="nl-live-gift-grid">
                  {liveGifts.filter(gift => giftCategory === "Todos" || gift.category === giftCategory).map(gift => (
                    <button type="button" key={gift.id}
                      className={`nl-live-gift-card tone-${gift.tone} ${selectedGift === gift.id ? "selected" : ""}`}
                      aria-label={`Selecionar presente ${gift.name}`} aria-pressed={selectedGift === gift.id} onClick={() => { setSelectedGift(gift.id); setGiftPreviewOpen(false); }}>
                      <span className="nl-live-gift-art"><img src={gift.id === "pomba" ? "/gifts/pomba-live.svg" : `/gifts/${gift.id}.svg`} alt="" loading="lazy" /></span>
                      <strong>{gift.name}</strong>
                      <small>{gift.meaning}</small>
                    </button>
                  ))}
                </div>
                <div className="nl-live-gift-footer">
                  <span>{selectedGift ? `${liveGifts.find(g => g.id === selectedGift)?.name} selecionado` : "Escolha um presente para visualizar"}</span>
                  <button type="button" disabled={!selectedGift} onClick={() => { setGiftPreviewOpen(true); if (selectedGift) previewGiftAnimation(selectedGift); }}>Testar animação</button>
                </div>
                {giftPreviewOpen && selectedGift && <div className="nl-live-gift-preview"><img src={`/gifts/${selectedGift}.svg`} alt="" /><span><strong>{liveGifts.find(g => g.id === selectedGift)?.name}</strong><small>{liveGifts.find(g => g.id === selectedGift)?.meaning}</small></span></div>}
                <p className="nl-live-gift-note">Catálogo inicial de demonstração. Envio, valores e pagamentos só serão ativados em uma etapa própria, com confirmação explícita.</p>
              </div>
            ) : (
              <div className="nl-live-panel-list">
                <div className="nl-live-panel-person"><span>♥</span><strong>Curtidas</strong><small>{(likes / 1000).toFixed(1)} mil</small></div>
                <div className="nl-live-panel-person"><span>◉</span><strong>Audiência atual</strong><small>100k</small></div>
                <div className="nl-live-panel-person"><span>▤</span><strong>Comentários</strong><small>Em andamento</small></div>
              </div>
            )}
          </section>
        )}
        {activeGiftAnimation && (() => {
          const gift = liveGifts.find(item => item.id === activeGiftAnimation);
          if (!gift) return null;
          const cinematic = gift.id === "pomba" || gift.id === "universo";
          return (
            <div
              className={`nl-gift-animation nl-gift-animation-${gift.id} ${cinematic ? "cinematic" : "compact"}`}
              role="status"
              aria-live="polite"
              aria-label={`Animação de presente: ${gift.name}`}
            >
              <div className="nl-gift-animation-atmosphere" aria-hidden="true">
                <i/><i/><i/><i/><i/><i/><i/><i/>
              </div>
              <div className="nl-gift-animation-art">
                <img src={`/gifts/${gift.id}.svg`} alt="" />
              </div>
              <div className="nl-gift-animation-caption">
                <strong>{gift.name}</strong>
                <span>Presente especial na Nexora LIVE</span>
              </div>
              {gift.id === "pomba" && (
                <div className="nl-gift-animation-wind" aria-hidden="true">
                  <i/><i/><i/><i/><i/><i/><i/>
                </div>
              )}
              {gift.id === "universo" && (
                <div className="nl-gift-animation-aurora" aria-hidden="true">
                  <i/><i/><i/>
                </div>
              )}
            </div>
          );
        })()}
        <div className="nl-live-comments">
          {comments.slice(-5).map((item, index) => (
            <div className="nl-live-comment" key={index}>
              <div className="nl-comment-avatar">{item.avatar}</div>
              <div className="nl-comment-copy">
                <div><b>{item.name}</b>{item.tag && <span className={"nl-comment-tag " + item.tag.toLowerCase()}>{item.tag}</span>}</div>
                <p>{item.message}</p>
              </div>
            </div>
          ))}
        </div>
        <form className="nl-live-input" onSubmit={sendComment}>
          <input value={message} onChange={event => setMessage(event.target.value)} placeholder="Say something nice..." aria-label="Escreva um comentário"/>
          <button type="submit" aria-label="Enviar comentário">➤</button>
          <span className="nl-gift" aria-label="Presentes"><LiveIcon kind="gift"/></span>
        </form>
        {cameraError && <p className="nl-camera-error" role="status">{cameraError}</p>}
        <div className="nl-home-indicator"/>
      </div>
      <p className="nl-implementation-note">Prévia local — a transmissão pública ainda não está conectada.</p>
    </main>
  );
}
