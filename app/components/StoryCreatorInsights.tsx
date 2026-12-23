"use client";

import { useState, type ReactNode } from "react";

type Props = {
  storyName: string;
  image: string;
  likes: number;
  replies: number;
};

function Icon({ name }: { name: "eye" | "search" | "download" | "share" | "trash" | "more" | "send" | "settings" }) {
  const paths: Record<string, ReactNode> = {
    eye: <><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 17v4h16v-4"/></>,
    share: <><path d="M12 15V3m-5 5 5-5 5 5"/><path d="M5 13v7h14v-7"/></>,
    trash: <><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></>,
    more: <><circle cx="12" cy="5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="19" r="1" fill="currentColor"/></>,
    send: <path d="m22 2-7 20-4-9-9-4Z M22 2 11 13"/>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" transform="translate(-1 -1)"/></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function StoryCreatorInsights({ storyName, image, likes, replies }: Props) {
  const [screen, setScreen] = useState<"none" | "views" | "stats" | "more" | "highlight">("none");
  const [privacy, setPrivacy] = useState<"everyone" | "close">("everyone");
  const [saved, setSaved] = useState(false);

  return (
    <>
      <div className="nx-story-owner-tools" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="nx-story-owner-metrics" onClick={() => setScreen("views")} aria-label="Abrir visualizações do Story">
          <span><Icon name="eye"/> <strong>Visualizações</strong></span>
          <i>Ver lista <b>↗</b></i>
        </button>
        <div className="nx-story-owner-actions">
          <button type="button" onClick={() => setScreen("views")}><Icon name="eye"/> Visualizações</button>
          <button type="button" onClick={() => setScreen("stats")}>Estatísticas</button>
          <button type="button" onClick={() => setScreen("highlight")}>Destaque</button>
          <button type="button" onClick={() => setScreen("more")} aria-label="Mais opções">•••</button>
        </div>
      </div>

      {screen !== "none" && (
        <div className={`nx-story-owner-backdrop ${screen === "views" || screen === "stats" ? "is-fullscreen" : ""}`} role="dialog" aria-modal="true" aria-label={screen === "views" ? "Visualizadores do Story" : screen === "stats" ? "Estatísticas do Story" : screen === "highlight" ? "Adicionar aos Destaques" : "Opções do Story"} onClick={() => setScreen("none")}>
          {screen === "views" ? (
            <section className="nx-story-viewers-screen" onClick={(event) => event.stopPropagation()}>
              <header className="nx-story-viewers-top">
                <button type="button" className="nx-story-viewers-settings" aria-label="Configurações"><Icon name="settings"/></button>
                <button type="button" className="nx-story-viewers-close" onClick={() => setScreen("none")} aria-label="Fechar">×</button>
              </header>
              <div className="nx-story-viewers-preview">
                <div className="nx-story-viewers-thumb"><img src={image} alt={`Prévia do Story: ${storyName}`}/><div><Icon name="eye"/> <strong>—</strong></div></div>
                <button type="button" className="nx-story-viewers-add" aria-label="Adicionar Story aos Destaques">＋</button>
              </div>
              <nav className="nx-story-viewers-toolbar" aria-label="Ações das visualizações">
                <button type="button" className="nx-story-viewers-count"><Icon name="eye"/> <strong>—</strong></button>
                <button type="button" aria-label="Pesquisar visualizadores"><Icon name="search"/></button>
                <button type="button" aria-label="Baixar Story"><Icon name="download"/></button>
                <button type="button" aria-label="Compartilhar Story"><Icon name="share"/></button>
                <button type="button" aria-label="Excluir Story"><Icon name="trash"/></button>
              </nav>
              <div className="nx-story-viewers-heading"><h2>Visualizadores</h2><span>Lista de pessoas</span></div>
              <div className="nx-story-viewers-empty">
                <span className="nx-story-viewers-empty-icon"><Icon name="eye"/></span>
                <strong>As visualizações aparecerão aqui</strong>
                <p>Quando alguém visualizar seu Story, a pessoa aparecerá nesta lista.</p>
              </div>
              <div className="nx-story-viewers-bottom-glow" aria-hidden="true"/>
            </section>
          ) : screen === "stats" ? (
            <section className="nx-story-stats-screen" onClick={(event) => event.stopPropagation()}>
              <header className="nx-story-stats-header">
                <button type="button" onClick={() => setScreen("none")} aria-label="Voltar">‹</button>
                <div><small>NEXORA · INSIGHTS</small><h2>Estatísticas</h2></div>
                <button type="button" onClick={() => setScreen("none")} aria-label="Fechar">×</button>
              </header>
              <div className="nx-story-stats-story">
                <img src={image} alt={`Prévia do Story: ${storyName}`}/>
                <div><strong>{storyName}</strong><span>Desempenho deste Story</span></div>
              </div>
              <div className="nx-story-stats-section-title">Visão geral</div>
              <div className="nx-story-stats-grid">
                <article className="primary"><span><Icon name="eye"/> Visualizações</span><strong>—</strong><small>Dados ainda não conectados</small></article>
                <article><span>♡ Curtidas</span><strong>{likes}</strong><small>Interações recebidas</small></article>
                <article><span>↩ Respostas</span><strong>{replies}</strong><small>Respostas ao Story</small></article>
                <article><span>⇧ Compartilhamentos</span><strong>—</strong><small>Dados ainda não conectados</small></article>
              </div>
              <div className="nx-story-stats-section-title">Interações</div>
              <div className="nx-story-stats-panel">
                <div className="nx-story-stats-panel-heading"><strong>Atividade do público</strong><span>Este Story</span></div>
                <div className="nx-story-stats-bars">
                  <div><span>Curtidas</span><div><i style={{width: likes > 0 ? "100%" : "0%"}}/></div><b>{likes}</b></div>
                  <div><span>Respostas</span><div><i style={{width: replies > 0 ? "100%" : "0%"}}/></div><b>{replies}</b></div>
                  <div><span>Compartilhamentos</span><div><i className="muted"/></div><b>—</b></div>
                </div>
              </div>
              <div className="nx-story-stats-note">As métricas indisponíveis serão preenchidas quando a integração de Insights estiver conectada. Nenhum valor estimado é exibido.</div>
              <div className="nx-story-stats-bottom-glow" aria-hidden="true"/>
            </section>
          ) : (
            <section className="nx-story-owner-sheet" onClick={(event) => event.stopPropagation()}>
              <div className="nx-story-owner-handle" />
              <header>
                <div><small>NEXORA · STORY</small><h2>{screen === "stats" ? "Estatísticas" : screen === "highlight" ? "Adicionar aos Destaques" : "Opções do Story"}</h2></div>
                <button type="button" onClick={() => setScreen("none")} aria-label="Fechar">×</button>
              </header>


              {screen === "highlight" && <>
                <div className="nx-story-owner-highlight-preview"><img src={image} alt="" /><div><strong>{storyName}</strong><span>Adicionar este Story a um Destaque do perfil</span></div></div>
                <button type="button" className="nx-story-owner-primary" onClick={() => setScreen("none")}>Continuar para Destaques do perfil</button>
              </>}

              {screen === "more" && <>
                <button type="button" className="nx-story-owner-option" onClick={() => setSaved(value => !value)}><span>⇩</span><span><strong>{saved ? "Salvo nesta sessão" : "Salvar Story"}</strong><small>{saved ? "Toque para desfazer" : "Salvar uma cópia no dispositivo"}</small></span><b>{saved ? "✓" : "›"}</b></button>
                <div className="nx-story-owner-section-title">Quem pode ver este Story?</div>
                <button type="button" className="nx-story-owner-option" onClick={() => setPrivacy("everyone")}><span>◎</span><span><strong>Todos os seguidores</strong><small>Visibilidade padrão</small></span><b>{privacy === "everyone" ? "✓" : "›"}</b></button>
                <button type="button" className="nx-story-owner-option" onClick={() => setPrivacy("close")}><span>✦</span><span><strong>Amigos próximos</strong><small>Somente sua lista selecionada</small></span><b>{privacy === "close" ? "✓" : "›"}</b></button>
              </>}
            </section>
          )}
        </div>
      )}

      <style jsx>{`
        .nx-story-owner-tools{position:absolute;z-index:12;left:12px;right:12px;bottom:calc(70px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;pointer-events:auto}
        .nx-story-owner-metrics{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 13px;border:1px solid #ffffff28;border-radius:15px;background:linear-gradient(110deg,#090e1bdc,#17112bdc);backdrop-filter:blur(18px);color:#f5f7ff;text-align:left;font-size:11px}
        .nx-story-owner-metrics span{display:flex;align-items:center;gap:8px}.nx-story-owner-metrics svg{width:18px;height:18px;color:#8feaff}.nx-story-owner-metrics strong{font-size:12px}.nx-story-owner-metrics i{color:#80eaff;font-style:normal;font-weight:800;white-space:nowrap}.nx-story-owner-metrics i b{font-size:15px}
        .nx-story-owner-actions{display:flex;align-items:center;justify-content:space-between;gap:6px}
        .nx-story-owner-actions button{min-width:0;display:flex;align-items:center;justify-content:center;gap:5px;padding:9px 11px;border:1px solid #ffffff24;border-radius:22px;background:#0b1020d9;color:#f7f8ff;font-size:10px;font-weight:750;backdrop-filter:blur(14px)}
        .nx-story-owner-actions svg{width:14px;height:14px;color:#8deaff}
        .nx-story-owner-backdrop{position:fixed;inset:0;z-index:1300;display:flex;align-items:flex-end;justify-content:center;padding:12px;background:#02030bc9;backdrop-filter:blur(12px)}
        .nx-story-owner-backdrop.is-fullscreen{padding:0;align-items:stretch;background:#02030b}
        .nx-story-viewers-screen{--nx-blue:#00cfff;--nx-violet:#8b48ff;position:relative;isolation:isolate;width:100%;height:100dvh;min-height:100%;overflow:hidden;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 8px) 16px calc(env(safe-area-inset-bottom) + 18px);background:radial-gradient(ellipse at 8% 0%,#09265a55,transparent 42%),radial-gradient(ellipse at 100% 90%,#40107844,transparent 36%),#020308;color:#f6f7ff}
        .nx-story-viewers-top{height:42px;flex:0 0 42px;display:flex;align-items:center;justify-content:space-between}
        .nx-story-viewers-top button{display:grid;place-items:center;width:40px;height:40px;border:0;background:transparent;color:#f7f8ff}
        .nx-story-viewers-top svg{width:24px;height:24px}
        .nx-story-viewers-close{font-size:32px;line-height:1}
        .nx-story-viewers-preview{height:190px;flex:0 0 190px;display:flex;align-items:center;justify-content:center;gap:18px}
        .nx-story-viewers-thumb{width:104px;height:166px;overflow:hidden;border:1px solid #3156b8;border-radius:17px;background:#070a14;box-shadow:0 0 24px #2144aa22}
        .nx-story-viewers-thumb img{width:100%;height:125px;display:block;object-fit:cover}
        .nx-story-viewers-thumb>div{height:40px;display:flex;align-items:center;justify-content:center;gap:9px;background:#05060c}
        .nx-story-viewers-thumb svg{width:19px;height:19px}.nx-story-viewers-thumb strong{font-size:18px}
        .nx-story-viewers-add{width:72px;height:108px;border:1px solid #ffffff16;border-radius:18px;background:#05060b;color:#e9edff;font-size:32px}
        .nx-story-viewers-toolbar{height:58px;flex:0 0 58px;display:flex;align-items:center;justify-content:space-around;gap:5px;margin:10px 0 24px;padding:0 7px;border:1px solid #ffffff18;border-radius:18px;background:#070911b8}
        .nx-story-viewers-toolbar button{display:flex;align-items:center;justify-content:center;gap:9px;min-width:38px;height:42px;border:0;background:transparent;color:#f4f6ff}
        .nx-story-viewers-toolbar svg{width:24px;height:24px}.nx-story-viewers-toolbar strong{font-size:15px}
        .nx-story-viewers-count{flex:1;justify-content:flex-start!important;padding-left:10px}
        .nx-story-viewers-heading{display:flex;align-items:center;justify-content:space-between;padding:0 5px 14px;border-bottom:1px solid #ffffff12}
        .nx-story-viewers-heading h2{margin:0;font-size:21px;font-weight:750;letter-spacing:-.4px}
        .nx-story-viewers-heading span{font-size:10px;color:#8390ae;letter-spacing:.05em}
        .nx-story-viewers-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:20px;text-align:center}
        .nx-story-viewers-empty-icon{display:grid;place-items:center;width:58px;height:58px;border:1px solid #39dfff55;border-radius:50%;background:linear-gradient(135deg,#1bcfff20,#8d52ff25);color:#8beaff;box-shadow:0 0 30px #3a8bff20}
        .nx-story-viewers-empty-icon svg{width:26px;height:26px}
        .nx-story-viewers-empty strong{font-size:14px}.nx-story-viewers-empty p{max-width:270px;margin:0;color:#929db5;font-size:11px;line-height:1.6}
        .nx-story-viewers-bottom-glow{position:absolute;z-index:-1;left:-10%;right:-10%;bottom:-34px;height:100px;border-radius:50%;background:linear-gradient(90deg,#00cfff55,#5d4cff44,#a52cff55);filter:blur(30px)}
        .nx-story-stats-screen{position:relative;isolation:isolate;width:100%;height:100dvh;overflow:auto;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 12px) 18px calc(env(safe-area-inset-bottom) + 24px);background:radial-gradient(ellipse at 0% 0%,#09265a66,transparent 42%),radial-gradient(ellipse at 100% 72%,#4010784d,transparent 38%),#03050b;color:#f6f7ff}
        .nx-story-stats-header{display:flex;align-items:center;justify-content:space-between;min-height:54px}
        .nx-story-stats-header>button{width:42px;height:42px;border:1px solid #ffffff1a;border-radius:50%;background:#ffffff08;color:#fff;font-size:27px}
        .nx-story-stats-header>div{flex:1;text-align:center}.nx-story-stats-header small{font-size:9px;letter-spacing:1.8px;color:#78dfff;font-weight:850}.nx-story-stats-header h2{margin:3px 0 0;font-size:21px}
        .nx-story-stats-story{display:flex;align-items:center;gap:13px;margin:22px 0 24px;padding:11px;border:1px solid #ffffff18;border-radius:18px;background:linear-gradient(110deg,#ffffff0c,#ffffff04)}
        .nx-story-stats-story img{width:56px;height:76px;border-radius:10px;object-fit:cover;background:#101522}
        .nx-story-stats-story div{display:flex;flex-direction:column;gap:6px}.nx-story-stats-story strong{font-size:13px}.nx-story-stats-story span{font-size:11px;color:#95a1ba}
        .nx-story-stats-section-title{margin:4px 0 12px;font-size:14px;font-weight:850}
        .nx-story-stats-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .nx-story-stats-grid article{display:flex;flex-direction:column;gap:8px;min-height:112px;padding:14px;border:1px solid #ffffff17;border-radius:17px;background:linear-gradient(145deg,#151a2a,#0b0e18)}
        .nx-story-stats-grid article.primary{border-color:#28cfff55;background:linear-gradient(145deg,#10243a,#101326)}
        .nx-story-stats-grid article span{display:flex;align-items:center;gap:6px;color:#c4cce0;font-size:11px}.nx-story-stats-grid article span svg{width:15px;height:15px;color:#78eaff}
        .nx-story-stats-grid article strong{font-size:27px;line-height:1;background:linear-gradient(90deg,#65eaff,#b18aff);background-clip:text;color:transparent}
        .nx-story-stats-grid article small{font-size:9px;color:#78859f}
        .nx-story-stats-panel{padding:16px;border:1px solid #ffffff17;border-radius:18px;background:#0c101c}
        .nx-story-stats-panel-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:17px}.nx-story-stats-panel-heading strong{font-size:12px}.nx-story-stats-panel-heading span{font-size:10px;color:#7f8ba5}
        .nx-story-stats-bars{display:flex;flex-direction:column;gap:16px}.nx-story-stats-bars>div{display:grid;grid-template-columns:88px 1fr 24px;align-items:center;gap:9px}.nx-story-stats-bars span{font-size:10px;color:#aeb8ce}.nx-story-stats-bars>div>div{height:7px;overflow:hidden;border-radius:8px;background:#ffffff12}.nx-story-stats-bars i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#20d5ff,#9b64ff)}.nx-story-stats-bars i.muted{width:0}.nx-story-stats-bars b{font-size:10px;text-align:right;color:#e9edff}
        .nx-story-stats-note{margin:17px 2px 0;color:#78859d;font-size:10px;line-height:1.6}
        .nx-story-stats-bottom-glow{position:fixed;z-index:-1;left:-10%;right:-10%;bottom:-50px;height:100px;border-radius:50%;background:linear-gradient(90deg,#00cfff44,#5d4cff44,#a52cff44);filter:blur(32px);pointer-events:none}
        .nx-story-owner-sheet{width:min(520px,100%);max-height:min(78dvh,720px);overflow:auto;padding:10px 18px calc(22px + env(safe-area-inset-bottom));border:1px solid #ffffff20;border-radius:26px 26px 18px 18px;background:linear-gradient(155deg,#141b2c,#0a0d18 72%);color:#f7f8ff;box-shadow:0 20px 80px #0009}
        .nx-story-owner-handle{width:42px;height:4px;margin:0 auto 17px;border-radius:8px;background:#ffffff45}
        .nx-story-owner-sheet header{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
        .nx-story-owner-sheet header small{color:#80dfff;font-size:9px;letter-spacing:1.5px;font-weight:800}
        .nx-story-owner-sheet h2{margin:4px 0 0;font-size:22px}
        .nx-story-owner-sheet header button{width:36px;height:36px;border:1px solid #ffffff20;border-radius:50%;background:#ffffff0b;color:#fff;font-size:24px}
        .nx-story-owner-summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
        .nx-story-owner-summary div{display:flex;flex-direction:column;gap:5px;padding:15px;border:1px solid #ffffff16;border-radius:16px;background:linear-gradient(135deg,#ffffff0b,#ffffff03)}
        .nx-story-owner-summary strong{font-size:25px;background:linear-gradient(90deg,#5deaff,#b18aff);background-clip:text;color:transparent}
        .nx-story-owner-summary span{color:#9da9c2;font-size:11px;line-height:1.5}
        .nx-story-owner-section-title{margin:20px 0 10px;font-size:12px;font-weight:850;color:#e9f2ff}
        .nx-story-owner-empty{display:flex;flex-direction:column;align-items:center;gap:7px;padding:22px 16px;border:1px solid #ffffff13;border-radius:18px;background:#ffffff05;text-align:center}
        .nx-story-owner-empty>span{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#42dfff18;color:#77eaff;font-size:22px}
        .nx-story-owner-empty strong{font-size:13px}.nx-story-owner-empty p{max-width:270px;margin:0;color:#9da9c2;font-size:11px;line-height:1.5}
        .nx-story-owner-highlight-preview{display:flex;align-items:center;gap:13px;margin:12px 0 18px;padding:10px;border:1px solid #ffffff16;border-radius:16px;background:#ffffff08}
        .nx-story-owner-highlight-preview img{width:58px;height:78px;border-radius:10px;object-fit:cover}
        .nx-story-owner-highlight-preview div{display:flex;flex-direction:column;gap:5px}
        .nx-story-owner-highlight-preview span{color:#9da9c2;font-size:11px}
        .nx-story-owner-primary{width:100%;padding:13px;border:0;border-radius:14px;background:linear-gradient(100deg,#51e5ff,#9170ff 65%,#e35bd3);color:#090b18;font-weight:900}
        .nx-story-owner-option{display:flex;align-items:center;gap:12px;width:100%;padding:13px 3px;border:0;border-bottom:1px solid #ffffff12;background:transparent;color:#f7f8ff;text-align:left}
        .nx-story-owner-option>span:first-child{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#ffffff0c;color:#7deaff;font-size:19px}
        .nx-story-owner-option>span:nth-child(2){display:flex;flex:1;flex-direction:column;gap:5px}.nx-story-owner-option strong{font-size:12px}.nx-story-owner-option small{color:#9da9c2;font-size:11px}.nx-story-owner-option>b{color:#83eaff}
        @media(max-width:380px){.nx-story-owner-actions button{padding:8px 7px;font-size:9px}.nx-story-owner-metrics{font-size:10px}.nx-story-viewers-toolbar{margin-bottom:18px}}
      `}</style>
    </>
  );
}
