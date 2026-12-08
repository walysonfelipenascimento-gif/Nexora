"use client";

import { useState } from "react";

type InstantPhoto = {
  id: string;
  author: string;
  handle: string;
  avatar: string;
  category: string;
  time: string;
  caption: string;
  image: string;
};

// Conteúdo visual de demonstração até a mídia dos Instants ter um contrato de publicação confirmado.
const photos: InstantPhoto[] = [
  { id: "travel", author: "Jenny Wilson", handle: "@jennywilson", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces", category: "Viagens", time: "Há 12 min", caption: "Um lugar novo para chamar de favorito. 🌊", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&auto=format&fit=crop&q=88" },
  { id: "nature", author: "Guy Hawkins", handle: "@guyhawkins", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994e43e?w=100&h=100&fit=crop&crop=faces", category: "Natureza", time: "Há 28 min", caption: "A beleza mora nos detalhes.", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200&auto=format&fit=crop&q=88" },
  { id: "art", author: "Kristin Watson", handle: "@kristinwatson", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&h=100&fit=crop&crop=faces", category: "Criatividade", time: "Há 45 min", caption: "Hoje foi dia de criar sem pressa. 🎨", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200&auto=format&fit=crop&q=88" },
  { id: "sunset", author: "Arlene McCoy", handle: "@arlenemccoy", avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100&h=100&fit=crop&crop=faces", category: "Momentos", time: "Há 1 h", caption: "Respirar, observar e recomeçar. 🌿", image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200&auto=format&fit=crop&q=88" },
  { id: "ocean", author: "Daniel Garcia", handle: "@danielgarcia", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=faces", category: "Lifestyle", time: "Há 2 h", caption: "Entre cores e memórias.", image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200&auto=format&fit=crop&q=88" },
];

export default function NexoraInstants({ note = "" }: { note?: string }) {
  const [active, setActive] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const displayPhotos = photos.map((photo, index) => index === 0 && note.trim() ? { ...photo, caption: note.trim() } : photo);
  const move = (direction: number) => setActive(current => (current + direction + displayPhotos.length) % displayPhotos.length);
  const stack = [-1, 0, 1].map(offset => ({ photo: displayPhotos[(active + offset + displayPhotos.length) % displayPhotos.length], offset }));

  return (
    <section className="nexora-instants" aria-label="Nexora Instants">
      <div className="ni-aurora" aria-hidden="true">
        <div className="ni-stars" />
        <div className="ni-curtain ni-curtain-one" />
        <div className="ni-curtain ni-curtain-two" />
        <div className="ni-curtain ni-curtain-three" />
        <div className="ni-horizon" />
      </div>
      <header className="ni-heading">
        <div><span className="ni-eyebrow">NEXORA · MOMENTOS</span><h2>Instants</h2><p>Pequenos instantes, grandes histórias.</p></div>
        <span className="ni-mark">N</span>
      </header>
      <div className="ni-stage" onTouchStart={event => setTouchStart(event.touches[0]?.clientX ?? null)} onTouchEnd={event => {
        if (touchStart === null) return;
        const delta = (event.changedTouches[0]?.clientX ?? touchStart) - touchStart;
        if (Math.abs(delta) > 35) move(delta < 0 ? 1 : -1);
        setTouchStart(null);
      }}>
        <div className="ni-stack" aria-live="polite">
          {stack.map(({ photo, offset }) => (
            <button type="button" key={photo.id} className={`ni-photo-card ${offset === 0 ? "is-front" : offset < 0 ? "is-left" : "is-right"}`} onClick={() => offset !== 0 && move(offset)} tabIndex={offset === 0 ? 0 : -1} aria-label={offset === 0 ? `Instant atual: ${photo.category}` : `Ver fotografia de ${photo.category}`}>
              <span className="ni-card-frame">
                <img className="ni-photo" src={photo.image} alt={photo.caption} draggable={false} />
                <span className="ni-photo-shade" />
                <span className="ni-card-top"><span className="ni-category"><i />{photo.category}</span><span className="ni-time">{photo.time}</span></span>
                <span className="ni-card-bottom">
                  <span className="ni-author"><img src={photo.avatar} alt="" /><span><b>{photo.author}</b><small>{photo.handle}</small></span></span>
                  <strong>{photo.caption}</strong>
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="ni-controls">
        <button type="button" className="ni-arrow" onClick={() => move(-1)} aria-label="Instant anterior">‹</button>
        <div className="ni-pagination">{displayPhotos.map((photo, index) => <button key={photo.id} type="button" onClick={() => setActive(index)} className={index === active ? "active" : ""} aria-label={`Abrir instant ${index + 1}`} />)}</div>
        <button type="button" className="ni-arrow" onClick={() => move(1)} aria-label="Próximo instant">›</button>
      </div>
      <p className="ni-hint">Deslize as fotografias para explorar</p>
      <style jsx>{`
        .nexora-instants{position:relative;isolation:isolate;display:flex;min-height:570px;flex-direction:column;align-items:center;overflow:hidden;margin:12px 0 16px;padding:23px 13px 18px;border:1px solid rgba(135,195,255,.16);border-radius:24px;background:#030713;color:#f5f8ff;box-shadow:0 20px 55px rgba(0,0,0,.34),inset 0 1px rgba(255,255,255,.04)}
        .ni-aurora{position:absolute;z-index:-2;inset:0;overflow:hidden;background:radial-gradient(ellipse at 48% 89%,rgba(0,89,180,.52),transparent 58%),linear-gradient(180deg,#030611 0%,#080c27 45%,#061b3d 100%)}
        .ni-aurora:before{content:"";position:absolute;inset:-22% -18% 4%;background:radial-gradient(ellipse at 18% 66%,rgba(0,238,204,.56),transparent 32%),radial-gradient(ellipse at 43% 54%,rgba(32,100,255,.45),transparent 36%),radial-gradient(ellipse at 74% 58%,rgba(156,56,255,.53),transparent 34%),radial-gradient(ellipse at 96% 70%,rgba(0,178,255,.45),transparent 30%);filter:blur(31px);opacity:.9;animation:ni-aurora-drift 19s ease-in-out infinite alternate}
        .ni-stars{position:absolute;inset:0;background-image:radial-gradient(1px 1px at 8% 14%,#e8ffffbb 99%,transparent),radial-gradient(1px 1px at 18% 35%,#a9d9ff99 99%,transparent),radial-gradient(1.5px 1.5px at 33% 17%,#fff9 99%,transparent),radial-gradient(1px 1px at 54% 27%,#b9eaffaa 99%,transparent),radial-gradient(1px 1px at 68% 12%,#fff9 99%,transparent),radial-gradient(1px 1px at 87% 32%,#d5d5ffbb 99%,transparent),radial-gradient(1px 1px at 92% 18%,#fff9 99%,transparent);opacity:.55}
        .ni-curtain{position:absolute;top:-28%;width:46%;height:82%;border-radius:50%;filter:blur(25px);mix-blend-mode:screen;transform-origin:50% 0;opacity:.6}
        .ni-curtain-one{left:-5%;background:linear-gradient(180deg,transparent 0%,rgba(0,205,194,.02) 20%,rgba(0,239,210,.26) 55%,rgba(0,105,255,.05) 100%);transform:rotate(18deg);animation:ni-curtain-wave 13s ease-in-out infinite alternate}
        .ni-curtain-two{left:31%;width:38%;background:linear-gradient(180deg,transparent 0%,rgba(42,111,255,.03) 15%,rgba(99,91,255,.38) 55%,rgba(0,226,216,.08) 100%);transform:rotate(-13deg);animation:ni-curtain-wave 17s ease-in-out -5s infinite alternate-reverse}
        .ni-curtain-three{right:-8%;width:42%;background:linear-gradient(180deg,transparent 0%,rgba(22,123,255,.05) 20%,rgba(0,194,255,.34) 60%,rgba(142,63,255,.2) 100%);transform:rotate(12deg);animation:ni-curtain-wave 15s ease-in-out -3s infinite alternate}
        .ni-horizon{position:absolute;left:-15%;right:-15%;bottom:3%;height:35%;border-radius:50%;background:radial-gradient(ellipse at 25% 50%,rgba(0,244,205,.53),transparent 44%),radial-gradient(ellipse at 67% 56%,rgba(142,53,255,.5),transparent 43%),radial-gradient(ellipse at 50% 90%,rgba(0,92,255,.53),transparent 56%);filter:blur(27px);animation:ni-horizon-breathe 11s ease-in-out infinite alternate}
        .ni-heading{z-index:1;display:flex;width:100%;align-items:flex-start;justify-content:space-between;gap:8px}
        .ni-eyebrow{color:#a4eaff;font-size:8px;font-weight:850;letter-spacing:2px}
        .ni-heading h2{margin:5px 0 2px;font-size:25px;font-weight:800;letter-spacing:-.8px;text-shadow:0 2px 16px #05091b}
        .ni-heading p{margin:0;color:rgba(225,239,255,.76);font-size:10px}
        .ni-mark{display:grid;place-items:center;width:34px;height:34px;border:1px solid #b8edff55;border-radius:12px;background:linear-gradient(135deg,#10cce2aa,#7956ff99,#cb54e799);box-shadow:0 0 22px #5eaeff40;color:white;font-size:17px;font-weight:900}
        .ni-stage{display:grid;place-items:center;width:100%;flex:1;min-height:390px;touch-action:pan-y}
        .ni-stack{position:relative;width:min(76vw,286px);height:360px;perspective:1100px}
        .ni-photo-card{position:absolute;inset:0;width:100%;height:100%;padding:2px;border:0;border-radius:25px;background:linear-gradient(145deg,#e4f477 0%,#45e9d1 43%,#6b7fff 73%,#ed72d1 100%);box-shadow:0 18px 50px rgba(0,0,0,.4),0 0 19px rgba(75,231,218,.15);transition:transform .72s cubic-bezier(.2,.78,.2,1),opacity .72s ease,filter .72s ease;cursor:pointer}
        .ni-photo-card:before{content:"";position:absolute;inset:-2px;border-radius:27px;background:inherit;filter:blur(11px);opacity:.26;z-index:-1}
        .ni-photo-card.is-front{z-index:3;transform:translate3d(0,0,0) rotateY(0) scale(1);opacity:1}
        .ni-photo-card.is-left{z-index:1;transform:translate3d(-43px,9px,-100px) rotateY(12deg) rotateZ(-5deg) scale(.91);opacity:.78;filter:saturate(.85)}
        .ni-photo-card.is-right{z-index:2;transform:translate3d(43px,6px,-80px) rotateY(-12deg) rotateZ(5deg) scale(.94);opacity:.88;filter:saturate(.9)}
        .ni-card-frame{position:relative;display:block;width:100%;height:100%;overflow:hidden;border:1px solid rgba(255,255,255,.2);border-radius:23px;background:#10182d}
        .ni-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;user-select:none}
        .ni-photo-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(2,7,20,.42),transparent 25%,transparent 48%,rgba(2,5,17,.12) 64%,rgba(2,5,17,.91) 100%)}
        .ni-card-top{position:absolute;top:13px;left:12px;right:12px;display:flex;align-items:center;justify-content:space-between;gap:6px}
        .ni-category{display:flex;align-items:center;gap:6px;padding:6px 9px;border:1px solid rgba(235,250,255,.26);border-radius:20px;background:rgba(5,12,26,.55);backdrop-filter:blur(13px);color:#fff;font-size:9px;font-weight:750;box-shadow:inset 0 1px rgba(255,255,255,.08)}
        .ni-category i{width:6px;height:6px;border-radius:50%;background:#c9f56b;box-shadow:0 0 9px #c9f56b}
        .ni-time{padding:5px 8px;border:1px solid rgba(255,255,255,.16);border-radius:18px;background:rgba(5,12,26,.46);backdrop-filter:blur(12px);color:rgba(255,255,255,.9);font-size:8px}
        .ni-card-bottom{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;gap:12px;padding:48px 15px 17px;background:linear-gradient(180deg,transparent,rgba(2,6,18,.69) 28%,rgba(2,6,18,.94))}
        .ni-author{display:flex;align-items:center;gap:8px}
        .ni-author>img{width:31px;height:31px;object-fit:cover;border:1.5px solid rgba(255,255,255,.84);border-radius:50%}
        .ni-author span{display:flex;flex-direction:column;gap:2px;text-align:left}
        .ni-author b{color:#fff;font-size:9px}.ni-author small{color:rgba(225,240,255,.74);font-size:8px}
        .ni-card-bottom>strong{color:#fff;font-size:13px;font-weight:650;line-height:1.4;text-align:left;text-shadow:0 2px 12px #000}
        .ni-controls{z-index:1;display:flex;align-items:center;justify-content:center;gap:17px;width:100%}
        .ni-arrow{display:grid;place-items:center;width:34px;height:34px;border:1px solid rgba(194,230,255,.32);border-radius:50%;background:rgba(7,15,34,.44);color:#fff;font-size:25px;line-height:1;backdrop-filter:blur(10px)}
        .ni-pagination{display:flex;align-items:center;gap:6px}
        .ni-pagination button{width:6px;height:6px;padding:0;border:0;border-radius:10px;background:rgba(225,239,255,.38);transition:width .25s ease,background .25s ease}
        .ni-pagination button.active{width:20px;background:linear-gradient(90deg,#b9ef69,#4fe7d2,#9b7cff)}
        .ni-hint{z-index:1;margin:10px 0 0;color:rgba(226,240,255,.64);font-size:8px;letter-spacing:.3px}
        @keyframes ni-aurora-drift{0%{transform:translate3d(-3%,1%,0) scale(1)}100%{transform:translate3d(4%,-3%,0) scale(1.12)}}
        @keyframes ni-curtain-wave{0%{translate:-3% -1%;scale:1 .94;opacity:.38}50%{opacity:.72}100%{translate:4% 2%;scale:1.1 1.08;opacity:.52}}
        @keyframes ni-horizon-breathe{0%{transform:translateX(-3%) scaleX(.94);opacity:.55}100%{transform:translateX(4%) scaleX(1.08);opacity:.9}}
        @media(min-width:520px){.nexora-instants{min-height:650px;padding:28px 22px 20px}.ni-stack{width:290px;height:385px}.ni-photo-card.is-left{transform:translate3d(-52px,10px,-100px) rotateY(12deg) rotateZ(-5deg) scale(.91)}.ni-photo-card.is-right{transform:translate3d(52px,7px,-80px) rotateY(-12deg) rotateZ(5deg) scale(.94)}}
        @media(max-width:360px){.nexora-instants{padding-inline:9px}.ni-stack{width:72vw;height:340px}.ni-photo-card.is-left{transform:translate3d(-31px,8px,-100px) rotateY(10deg) rotateZ(-4deg) scale(.9)}.ni-photo-card.is-right{transform:translate3d(31px,6px,-80px) rotateY(-10deg) rotateZ(4deg) scale(.93)}}
        @media(prefers-reduced-motion:reduce){.ni-aurora:before,.ni-curtain,.ni-horizon{animation:none!important}.ni-photo-card,.ni-pagination button{transition:none!important}}
      `}</style>
    </section>
  );
}
