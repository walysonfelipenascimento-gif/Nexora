"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

export type NormalStoryViewerProps = {
  name: string;
  avatar: string;
  image: string;
  mediaType?: "image" | "video";
  caption?: string;
  verified?: boolean;
  progress?: number;
  paused?: boolean;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onTogglePlayback: () => void;
  onLike: (reaction?: string) => void;
  onReply: (message: string) => void;
  onMessage: () => void;
  onShare: () => void;
};

export default function NormalStoryViewer({
  name, avatar, image, mediaType = "image", caption, verified, progress = 0, paused = false,
  onClose, onPrevious, onNext, onTogglePlayback, onLike, onReply, onMessage, onShare,
}: NormalStoryViewerProps) {
  const [reply, setReply] = useState("");
  const [reactionOpen, setReactionOpen] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reactions = ["❤️", "😍", "🔥", "👏", "🥹", "🫶"];
  const safeProgress = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;

  useEffect(() => { setMediaFailed(false); }, [image, mediaType]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const syncPlayback = () => {
      if (paused || document.visibilityState === "hidden") {
        video.pause();
        return;
      }
      void video.play().catch(() => {
        // Autoplay can be denied by the browser; the pause control remains available.
      });
    };
    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => document.removeEventListener("visibilitychange", syncPlayback);
  }, [image, mediaType, paused]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input,textarea,select,[contenteditable='true']")) return;
      if (event.key === "Escape") { event.preventDefault(); onClose(); }
      else if (event.key === "ArrowLeft") { event.preventDefault(); onPrevious(); }
      else if (event.key === "ArrowRight") { event.preventDefault(); onNext(); }
      else if (event.code === "Space") { event.preventDefault(); onTogglePlayback(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, onNext, onPrevious, onTogglePlayback]);

  function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = reply.trim();
    if (!message) return;
    onReply(message);
    setReply("");
  }

  return (
    <div className="nx-normal-story" role="dialog" aria-modal="true" aria-label={"Story de " + name}>
      <div className="nx-normal-story-media">
        {!mediaFailed && (mediaType === "video"
          ? <video ref={videoRef} src={image} autoPlay={!paused} playsInline preload="metadata" onEnded={onNext} onError={() => setMediaFailed(true)} aria-label={caption || "Vídeo do Story"} />
          : <img src={image} alt={caption || "Imagem do Story"} fetchPriority="high" onError={() => setMediaFailed(true)} />)}
        {mediaFailed && <div className="nx-normal-story-error" role="status"><span>Não foi possível carregar esta mídia.</span><button type="button" onClick={() => setMediaFailed(false)}>Tentar novamente</button></div>}
      </div>
      <div className="nx-normal-story-shade" />
      <div className="nx-normal-story-progress" role="progressbar" aria-label="Progresso do Story" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(safeProgress * 100)}>
        <span style={{ transform: "scaleX(" + safeProgress + ")" }} />
      </div>
      <header className="nx-normal-story-header">
        <img src={avatar} alt="" />
        <div className="nx-normal-story-identity"><strong>{name}{verified && <span className="nx-normal-story-verified" aria-label="Verificado">✓</span>}</strong><small>Story</small></div>
        <button type="button" onClick={onTogglePlayback} aria-label={paused ? "Continuar Story" : "Pausar Story"}>{paused ? "▶" : "Ⅱ"}</button>
        <button type="button" onClick={onClose} aria-label="Fechar Story">×</button>
      </header>
      <button className="nx-normal-story-zone nx-prev" type="button" onClick={onPrevious} aria-label="Story anterior" />
      <button className="nx-normal-story-zone nx-next" type="button" onClick={onNext} aria-label="Próximo Story" />
      {caption && <p className="nx-normal-story-caption">{caption}</p>}
      <aside className="nx-normal-story-actions" aria-label="Interações do Story">
        <div className="nx-normal-story-reactions">
          {reactionOpen && <div className="nx-normal-story-reaction-picker" role="group" aria-label="Escolher reação">{reactions.map(item => <button type="button" key={item} onClick={() => { onLike(item); setReactionOpen(false); }}>{item}</button>)}</div>}
          <button type="button" aria-label="Curtir Story" onClick={() => onLike("❤️")}>♡</button>
          <button type="button" className="nx-normal-story-more-reactions" aria-label="Mais reações" aria-expanded={reactionOpen} onClick={() => setReactionOpen(value => !value)}>＋</button>
        </div>
        <button type="button" onClick={onMessage} aria-label="Enviar mensagem">▱</button>
        <button type="button" onClick={onShare} aria-label="Compartilhar Story">↗</button>
      </aside>
      <form className="nx-normal-story-reply" onSubmit={sendReply}>
        <input value={reply} onChange={event => setReply(event.target.value)} placeholder={"Responder a " + name} aria-label={"Responder ao Story de " + name} maxLength={300}/>
        <button type="submit" disabled={!reply.trim()}>Enviar</button>
      </form>
      <style jsx>{`
        .nx-normal-story{position:fixed;inset:0;z-index:1200;overflow:hidden;background:#050507;color:#fff;font-family:inherit;isolation:isolate}
        .nx-normal-story-media{position:absolute;inset:0;z-index:-2;display:grid;place-items:center;background:#050507}
        .nx-normal-story-media img,.nx-normal-story-media video{width:100%;height:100%;object-fit:cover;object-position:center}
        .nx-normal-story-error{display:grid;gap:12px;place-items:center;padding:24px;text-align:center;color:#d9e4f7}
        .nx-normal-story-error button{border:1px solid #ffffff35;border-radius:20px;background:#18243a;color:#fff;padding:9px 15px}
        .nx-normal-story-shade{position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.58),transparent 23%,transparent 62%,rgba(0,0,0,.55))}
        .nx-normal-story-progress{position:absolute;top:calc(env(safe-area-inset-top) + 8px);left:12px;right:12px;height:3px;border-radius:5px;background:#ffffff55;overflow:hidden}
        .nx-normal-story-progress span{display:block;width:100%;height:100%;transform-origin:left;background:linear-gradient(90deg,#54e5ff,#a17aff 65%,#ef78df);box-shadow:0 0 12px #80eaff;transition:transform .12s linear}
        .nx-normal-story-header{position:absolute;z-index:4;top:calc(env(safe-area-inset-top) + 22px);left:14px;right:12px;display:flex;align-items:center;gap:10px;min-height:43px}
        .nx-normal-story-header>img{width:37px;height:37px;border-radius:50%;object-fit:cover;border:1.5px solid #fff}
        .nx-normal-story-identity{display:flex;flex:1;flex-direction:column;gap:3px;text-shadow:0 1px 5px #000}.nx-normal-story-identity strong{font-size:13px;font-weight:800}.nx-normal-story-identity small{font-size:10px;color:#eee}
        .nx-normal-story-verified{display:inline-grid;place-items:center;width:13px;height:13px;margin-left:5px;border-radius:50%;background:#35cfff;color:#06121c;font-size:9px}
        .nx-normal-story-header>button,.nx-normal-story-actions>button,.nx-normal-story-reactions>button{display:grid;place-items:center;width:39px;height:39px;border:1px solid transparent;border-radius:50%;background:linear-gradient(145deg,rgba(18,38,59,.9),rgba(38,19,61,.9)) padding-box,linear-gradient(145deg,#52e5ff,#8b70ff 58%,#dc61d9) border-box;color:#fff;font-size:21px;backdrop-filter:blur(12px);box-shadow:0 7px 22px #0006,inset 0 1px 0 #ffffff35;transition:transform .18s ease,filter .18s ease}
        .nx-normal-story-zone{position:absolute;z-index:1;top:22%;bottom:22%;width:32%;border:0;background:transparent;padding:0}.nx-prev{left:0}.nx-next{right:0}
        .nx-normal-story-caption{position:absolute;z-index:2;left:18px;right:76px;bottom:calc(105px + env(safe-area-inset-bottom));margin:0;font-size:15px;line-height:1.4;text-shadow:0 2px 8px #000;white-space:pre-wrap;pointer-events:none}
        .nx-normal-story-actions{position:absolute;z-index:4;right:13px;bottom:calc(104px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:13px;align-items:center}
        .nx-normal-story-reactions{position:relative;display:grid;gap:7px}.nx-normal-story-more-reactions{width:30px!important;height:30px!important;font-size:16px!important;justify-self:center}
        .nx-normal-story-reaction-picker{position:absolute;right:45px;bottom:0;display:flex;gap:5px;padding:7px;border:1px solid #ffffff35;border-radius:22px;background:#111827ef;box-shadow:0 8px 28px #0008}.nx-normal-story-reaction-picker button{display:grid;place-items:center;width:34px;height:34px;border:1px solid #ffffff20;border-radius:50%;background:linear-gradient(145deg,#17314a,#281a49);font-size:20px;padding:2px}
        .nx-normal-story-reply{position:absolute;z-index:4;left:13px;right:13px;bottom:calc(17px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:9px;padding:6px 7px 6px 16px;border:1px solid transparent;border-radius:28px;background:linear-gradient(115deg,rgba(8,16,31,.84),rgba(23,14,42,.84)) padding-box,linear-gradient(100deg,#52e5ff,#8870ff 58%,#d65bdc) border-box;backdrop-filter:blur(18px);box-shadow:0 9px 30px #0007,inset 0 1px 0 #ffffff1c}
        .nx-normal-story-reply input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:#fff;font-size:13px;padding:9px 0}.nx-normal-story-reply input::placeholder{color:#fff}.nx-normal-story-reply button{border:0;border-radius:22px;padding:10px 16px;background:linear-gradient(105deg,#54e5ff 0%,#8a79ff 56%,#d85fdc 100%);color:#080b16;font-size:11px;font-weight:900;box-shadow:0 4px 16px #6c7dff55}.nx-normal-story-reply button:disabled{opacity:.42;filter:saturate(.55);box-shadow:none}
        .nx-normal-story button:focus-visible{outline:2px solid #8deaff;outline-offset:3px}.nx-normal-story button:active{transform:scale(.94)}@media(hover:hover){.nx-normal-story button:hover{filter:brightness(1.14);transform:translateY(-1px)}}
        @media(min-width:700px){.nx-normal-story{width:min(100%,480px);left:50%;transform:translateX(-50%);border-left:1px solid #ffffff20;border-right:1px solid #ffffff20}.nx-normal-story-media img,.nx-normal-story-media video{object-fit:contain}}
        @media(prefers-reduced-motion:reduce){.nx-normal-story-progress span,.nx-normal-story button{transition:none}}
      `}</style>
    </div>
  );
}
