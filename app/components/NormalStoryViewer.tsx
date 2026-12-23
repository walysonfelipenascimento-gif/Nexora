"use client";

import { useState } from "react";

export type NormalStoryViewerProps = {
  name: string;
  avatar: string;
  image: string;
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
  name, avatar, image, caption, verified, progress = 0, paused = false,
  onClose, onPrevious, onNext, onTogglePlayback, onLike, onReply, onMessage, onShare,
}: NormalStoryViewerProps) {
  const [reply, setReply] = useState("");
  const [reactionOpen, setReactionOpen] = useState(false);
  const reactions = ["❤️", "😍", "🔥", "👏", "🥹", "🫶"];

  function sendReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reply.trim()) return;
    onReply(reply.trim());
    setReply("");
  }

  return (
    <div className="nx-normal-story" role="dialog" aria-modal="true" aria-label={"Story de " + name}>
      <div className="nx-normal-story-media" style={{ backgroundImage: "url(" + JSON.stringify(image).slice(1, -1) + ")" }} />
      <div className="nx-normal-story-shade" />
      <div className="nx-normal-story-progress" aria-hidden="true"><span style={{ transform: "scaleX(" + Math.max(0, Math.min(1, progress)) + ")" }} /></div>
      <header className="nx-normal-story-header">
        <img src={avatar} alt="" />
        <div className="nx-normal-story-identity"><strong>{name}{verified && <span className="nx-normal-story-verified">✓</span>}</strong><small>Story · agora</small></div>
        <button type="button" onClick={onTogglePlayback} aria-label={paused ? "Continuar Story" : "Pausar Story"}>{paused ? "▶" : "Ⅱ"}</button>
        <button type="button" onClick={onClose} aria-label="Fechar Story">×</button>
      </header>
      <button className="nx-normal-story-zone nx-prev" type="button" onClick={onPrevious} aria-label="Story anterior" />
      <button className="nx-normal-story-zone nx-next" type="button" onClick={onNext} aria-label="Próximo Story" />
      {caption && <p className="nx-normal-story-caption">{caption}</p>}
      <aside className="nx-normal-story-actions" aria-label="Interações do Story">
        <div className="nx-normal-story-reactions">
          {reactionOpen && <div className="nx-normal-story-reaction-picker">{reactions.map((item) => <button type="button" key={item} onClick={() => { onLike(item); setReactionOpen(false); }}>{item}</button>)}</div>}
          <button type="button" aria-label="Curtir Story" onContextMenu={(event) => { event.preventDefault(); setReactionOpen((value) => !value); }} onClick={() => onLike("❤️")}>♡</button>
        </div>
        <button type="button" onClick={onMessage} aria-label="Enviar mensagem">▱</button>
        <button type="button" onClick={onShare} aria-label="Compartilhar Story">↗</button>
      </aside>
      <form className="nx-normal-story-reply" onSubmit={sendReply}>
        <input value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Responder a " aria-label={"Responder ao Story de " + name} maxLength={300}/>
        <button type="submit" disabled={!reply.trim()}>Enviar</button>
      </form>
      <style jsx>{`
        .nx-normal-story{position:fixed;inset:0;z-index:1200;overflow:hidden;background:#050507;color:#fff;font-family:inherit;isolation:isolate}
        .nx-normal-story-media{position:absolute;inset:0;background-position:center;background-size:cover;background-repeat:no-repeat;z-index:-2}
        .nx-normal-story-shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(0,0,0,.58),transparent 23%,transparent 62%,rgba(0,0,0,.55))}
        .nx-normal-story-progress{position:absolute;top:calc(env(safe-area-inset-top) + 8px);left:12px;right:12px;height:3px;border-radius:5px;background:#ffffff55;overflow:hidden}
        .nx-normal-story-progress span{display:block;width:100%;height:100%;transform-origin:left;background:linear-gradient(90deg,#54e5ff,#a17aff 65%,#ef78df);box-shadow:0 0 12px #80eaff;transition:transform .12s linear}
        .nx-normal-story-header{position:absolute;top:calc(env(safe-area-inset-top) + 22px);left:14px;right:12px;display:flex;align-items:center;gap:10px;min-height:43px}
        .nx-normal-story-header>img{width:37px;height:37px;border-radius:50%;object-fit:cover;border:1.5px solid #fff}
        .nx-normal-story-identity{display:flex;flex:1;flex-direction:column;gap:3px;text-shadow:0 1px 5px #000}.nx-normal-story-identity strong{font-size:13px;font-weight:800}.nx-normal-story-identity small{font-size:10px;color:#eee}
        .nx-normal-story-verified{display:inline-grid;place-items:center;width:13px;height:13px;margin-left:5px;border-radius:50%;background:#35cfff;color:#06121c;font-size:9px}
        .nx-normal-story-header>button{display:grid;place-items:center;width:37px;height:37px;border:1px solid #ffffff55;border-radius:50%;background:linear-gradient(145deg,rgba(20,34,57,.76),rgba(44,22,69,.72));color:#fff;font-size:21px;text-shadow:0 2px 8px #000;backdrop-filter:blur(12px);box-shadow:0 5px 18px #0004,inset 0 1px 0 #ffffff25;transition:transform .18s ease,border-color .18s ease}
        .nx-normal-story-zone{position:absolute;top:22%;bottom:22%;width:34%;border:0;background:transparent}.nx-prev{left:0}.nx-next{right:0}
        .nx-normal-story-caption{position:absolute;left:18px;right:76px;bottom:calc(105px + env(safe-area-inset-bottom));margin:0;font-size:15px;line-height:1.4;text-shadow:0 2px 8px #000;white-space:pre-wrap}
        .nx-normal-story-actions{position:absolute;right:13px;bottom:calc(104px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:17px;align-items:center}
        .nx-normal-story-actions>button,.nx-normal-story-reactions>button{display:grid;place-items:center;width:43px;height:43px;border:1px solid transparent;border-radius:50%;background:linear-gradient(145deg,rgba(18,38,59,.9),rgba(38,19,61,.9)) padding-box,linear-gradient(145deg,#52e5ff,#8b70ff 58%,#dc61d9) border-box;color:#fff;font-size:23px;backdrop-filter:blur(12px);box-shadow:0 7px 22px #0006,0 0 18px #617bff24,inset 0 1px 0 #ffffff35;transition:transform .18s ease,filter .18s ease}
        .nx-normal-story-reactions{position:relative}.nx-normal-story-reaction-picker{position:absolute;right:47px;bottom:-3px;display:flex;gap:5px;padding:7px;border:1px solid #ffffff35;border-radius:22px;background:#111827eF;box-shadow:0 8px 28px #0008}.nx-normal-story-reaction-picker button{display:grid;place-items:center;width:34px;height:34px;border:1px solid #ffffff20;border-radius:50%;background:linear-gradient(145deg,#17314a,#281a49);font-size:20px;padding:2px}
        .nx-normal-story-reply{position:absolute;left:13px;right:13px;bottom:calc(17px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:9px;padding:6px 7px 6px 16px;border:1px solid transparent;border-radius:28px;background:linear-gradient(115deg,rgba(8,16,31,.84),rgba(23,14,42,.84)) padding-box,linear-gradient(100deg,#52e5ff,#8870ff 58%,#d65bdc) border-box;backdrop-filter:blur(18px);box-shadow:0 9px 30px #0007,inset 0 1px 0 #ffffff1c}
        .nx-normal-story-reply input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:#fff;font-size:13px;padding:9px 0}.nx-normal-story-reply input::placeholder{color:#fff}.nx-normal-story-reply button{border:0;border-radius:22px;padding:10px 16px;background:linear-gradient(105deg,#54e5ff 0%,#8a79ff 56%,#d85fdc 100%);color:#080b16;font-size:11px;font-weight:900;letter-spacing:.15px;box-shadow:0 4px 16px #6c7dff55,inset 0 1px 0 #ffffff8a;transition:transform .18s ease,filter .18s ease}.nx-normal-story-reply button:disabled{opacity:.42;filter:saturate(.55);box-shadow:none}.nx-normal-story button:focus-visible{outline:2px solid #8deaff;outline-offset:3px}.nx-normal-story button:active{transform:scale(.94)}@media(hover:hover){.nx-normal-story button:hover{filter:brightness(1.14);transform:translateY(-1px)}}
        @media(min-width:700px){.nx-normal-story{width:min(100%,480px);left:50%;transform:translateX(-50%);border-left:1px solid #ffffff20;border-right:1px solid #ffffff20}.nx-normal-story-media{background-size:contain;background-color:#050507}}
      `}</style>
    </div>
  );
}
