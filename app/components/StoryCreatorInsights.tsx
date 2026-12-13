"use client";

import { useState } from "react";

type Props = {
  storyName: string;
  image: string;
  likes: number;
  replies: number;
};

export default function StoryCreatorInsights({ storyName, image, likes, replies }: Props) {
  const [screen, setScreen] = useState<"none" | "stats" | "more" | "highlight">("none");
  const [privacy, setPrivacy] = useState<"everyone" | "close">("everyone");
  const [saved, setSaved] = useState(false);

  return (
    <>
      <div className="nx-story-owner-tools" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="nx-story-owner-metrics" onClick={() => setScreen("stats")} aria-label="Abrir estatísticas do Story">
          <span>◉ <strong>0</strong> visualizações</span>
          <span>♡ <strong>{likes}</strong> curtidas</span>
          <i>Ver estatísticas ↗</i>
        </button>
        <div className="nx-story-owner-actions">
          <button type="button" onClick={() => setScreen("stats")}>Estatísticas</button>
          <button type="button" onClick={() => setScreen("highlight")}>Destaque</button>
          <button type="button" onClick={() => { void navigator.clipboard?.writeText(image).catch(() => undefined); }}>Compartilhar</button>
          <button type="button" onClick={() => setScreen("more")} aria-label="Mais opções">•••</button>
        </div>
      </div>

      {screen !== "none" && (
        <div className="nx-story-owner-backdrop" role="dialog" aria-modal="true" aria-label={screen === "stats" ? "Estatísticas do Story" : screen === "highlight" ? "Adicionar aos Destaques" : "Opções do Story"} onClick={() => setScreen("none")}>
          <section className="nx-story-owner-sheet" onClick={(event) => event.stopPropagation()}>
            <div className="nx-story-owner-handle" />
            <header>
              <div><small>NEXORA · STORY</small><h2>{screen === "stats" ? "Estatísticas" : screen === "highlight" ? "Adicionar aos Destaques" : "Opções do Story"}</h2></div>
              <button type="button" onClick={() => setScreen("none")} aria-label="Fechar">×</button>
            </header>

            {screen === "stats" && <>
              <div className="nx-story-owner-summary">
                <div><strong>0</strong><span>Visualizações</span></div>
                <div><strong>{likes}</strong><span>Curtidas</span></div>
                <div><strong>{replies}</strong><span>Respostas</span></div>
                <div><strong>0</strong><span>Compartilhamentos</span></div>
              </div>
              <div className="nx-story-owner-section-title">Atividade do Story</div>
              <div className="nx-story-owner-empty"><span>◉</span><strong>As visualizações aparecerão aqui</strong><p>A lista detalhada será preenchida quando a contagem compartilhada de visualizações estiver conectada.</p></div>
              <p className="nx-story-owner-footnote">Curtidas e respostas exibidas são as interações disponíveis nesta sessão. A contagem global ainda depende da integração de métricas.</p>
            </>}

            {screen === "highlight" && <>
              <div className="nx-story-owner-highlight-preview"><img src={image} alt="" /><div><strong>{storyName}</strong><span>Adicionar este Story a um Destaque do perfil</span></div></div>
              <button type="button" className="nx-story-owner-primary" onClick={() => setScreen("none")}>Continuar para Destaques do perfil</button>
              <p className="nx-story-owner-footnote">A organização final dos Destaques permanece na área de Perfil.</p>
            </>}

            {screen === "more" && <>
              <button type="button" className="nx-story-owner-option" onClick={() => setSaved(value => !value)}><span>⇩</span><span><strong>{saved ? "Salvo nesta sessão" : "Salvar Story"}</strong><small>{saved ? "Toque para desfazer" : "Marcar para salvar neste dispositivo"}</small></span><b>{saved ? "✓" : "›"}</b></button>
              <div className="nx-story-owner-section-title">Quem pode ver este Story?</div>
              <button type="button" className="nx-story-owner-option" onClick={() => setPrivacy("everyone")}><span>◎</span><span><strong>Todos os seguidores</strong><small>Visibilidade padrão</small></span><b>{privacy === "everyone" ? "✓" : "›"}</b></button>
              <button type="button" className="nx-story-owner-option" onClick={() => setPrivacy("close")}><span>✦</span><span><strong>Amigos próximos</strong><small>Somente sua lista selecionada</small></span><b>{privacy === "close" ? "✓" : "›"}</b></button>
              <p className="nx-story-owner-footnote">A seleção é apenas uma prévia local; a privacidade efetiva exige integração com as regras de acesso do Story.</p>
            </>}
          </section>
        </div>
      )}

      <style jsx>{`
        .nx-story-owner-tools{position:absolute;z-index:12;left:12px;right:12px;bottom:calc(70px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;pointer-events:auto}
        .nx-story-owner-metrics{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 13px;border:1px solid #ffffff28;border-radius:15px;background:linear-gradient(110deg,#090e1bdc,#17112bdc);backdrop-filter:blur(18px);color:#f5f7ff;text-align:left;font-size:11px}
        .nx-story-owner-metrics span{white-space:nowrap}.nx-story-owner-metrics strong{font-size:13px}.nx-story-owner-metrics i{color:#80eaff;font-style:normal;font-weight:800;white-space:nowrap}
        .nx-story-owner-actions{display:flex;align-items:center;justify-content:space-between;gap:6px}
        .nx-story-owner-actions button{min-width:0;padding:9px 11px;border:1px solid #ffffff24;border-radius:22px;background:#0b1020d9;color:#f7f8ff;font-size:10px;font-weight:750;backdrop-filter:blur(14px)}
        .nx-story-owner-backdrop{position:fixed;inset:0;z-index:1300;display:flex;align-items:flex-end;justify-content:center;padding:12px;background:#02030bc9;backdrop-filter:blur(12px)}
        .nx-story-owner-sheet{width:min(520px,100%);max-height:min(78dvh,720px);overflow:auto;padding:10px 18px calc(22px + env(safe-area-inset-bottom));border:1px solid #ffffff20;border-radius:26px 26px 18px 18px;background:linear-gradient(155deg,#141b2c,#0a0d18 72%);color:#f7f8ff;box-shadow:0 20px 80px #0009}
        .nx-story-owner-handle{width:42px;height:4px;margin:0 auto 17px;border-radius:8px;background:#ffffff45}
        .nx-story-owner-sheet header{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
        .nx-story-owner-sheet header small{color:#80dfff;font-size:9px;letter-spacing:1.5px;font-weight:800}
        .nx-story-owner-sheet h2{margin:4px 0 0;font-size:22px}
        .nx-story-owner-sheet header button{width:36px;height:36px;border:1px solid #ffffff20;border-radius:50%;background:#ffffff0b;color:#fff;font-size:24px}
        .nx-story-owner-summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
        .nx-story-owner-summary div{display:flex;flex-direction:column;gap:5px;padding:15px;border:1px solid #ffffff16;border-radius:16px;background:linear-gradient(135deg,#ffffff0b,#ffffff03)}
        .nx-story-owner-summary strong{font-size:25px;background:linear-gradient(90deg,#5deaff,#b18aff);background-clip:text;color:transparent}
        .nx-story-owner-summary span,.nx-story-owner-footnote{color:#9da9c2;font-size:11px;line-height:1.5}
        .nx-story-owner-section-title{margin:20px 0 10px;font-size:12px;font-weight:850;color:#e9f2ff}
        .nx-story-owner-empty{display:flex;flex-direction:column;align-items:center;gap:7px;padding:22px 16px;border:1px solid #ffffff13;border-radius:18px;background:#ffffff05;text-align:center}
        .nx-story-owner-empty>span{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#42dfff18;color:#77eaff;font-size:22px}
        .nx-story-owner-empty strong{font-size:13px}.nx-story-owner-empty p{max-width:270px;margin:0;color:#9da9c2;font-size:11px;line-height:1.5}
        .nx-story-owner-footnote{margin:13px 2px 0}
        .nx-story-owner-highlight-preview{display:flex;align-items:center;gap:13px;margin:12px 0 18px;padding:10px;border:1px solid #ffffff16;border-radius:16px;background:#ffffff08}
        .nx-story-owner-highlight-preview img{width:58px;height:78px;border-radius:10px;object-fit:cover}
        .nx-story-owner-highlight-preview div,.nx-story-owner-option span:nth-child(2){display:flex;flex-direction:column;gap:5px}
        .nx-story-owner-highlight-preview span,.nx-story-owner-option small{color:#9da9c2;font-size:11px}
        .nx-story-owner-primary{width:100%;padding:13px;border:0;border-radius:14px;background:linear-gradient(100deg,#51e5ff,#9170ff 65%,#e35bd3);color:#090b18;font-weight:900}
        .nx-story-owner-option{display:flex;align-items:center;gap:12px;width:100%;padding:13px 3px;border:0;border-bottom:1px solid #ffffff12;background:transparent;color:#f7f8ff;text-align:left}
        .nx-story-owner-option>span:first-child{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#ffffff0c;color:#7deaff;font-size:19px}
        .nx-story-owner-option>span:nth-child(2){flex:1}.nx-story-owner-option strong{font-size:12px}.nx-story-owner-option>b{color:#83eaff}
        @media(max-width:380px){.nx-story-owner-actions button{padding:8px 8px;font-size:9px}.nx-story-owner-metrics{font-size:10px}}
      `}</style>
    </>
  );
}
