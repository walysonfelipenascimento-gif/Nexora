"use client";

import { useState } from "react";

type ManagerProps = { onClose: () => void; count: number; setCount: (value: number | ((current: number) => number)) => void; layout: "split" | "grid" | "focus"; setLayout: (value: "split" | "grid" | "focus") => void };

export function LiveStageManager({ onClose, count, setCount, layout, setLayout }: ManagerProps) {
  const [guestPreview, setGuestPreview] = useState(false);
  const [guestChoice, setGuestChoice] = useState("stay");
  const guestActions = [
    { id: "stay", title: "Continuar nesta LIVE", detail: "Permanecer como convidado ou voltar a acompanhar como espectador." },
    { id: "next", title: "Próxima LIVE", detail: "Procurar outra transmissão compatível com o tema escolhido." },
    { id: "create", title: "Sair e criar minha LIVE", detail: "Encerrar sua participação e abrir a preparação da sua transmissão." },
    { id: "exit", title: "Somente sair", detail: "Sair da experiência e voltar à Nexora." },
  ];
  return <div className="nlm-manager-backdrop" role="presentation" onClick={onClose}>
    <section className="nlm-manager" role="dialog" aria-modal="true" aria-label="Gerenciar telas da LIVE" onClick={event => event.stopPropagation()}>
      <header><div><span className="nlm-eyebrow">CONTROLE DO ANFITRIÃO</span><h2>{guestPreview ? "Minha participação" : "Gerenciar telas"}</h2><p>{guestPreview ? "Prévia das escolhas disponíveis para um convidado." : "Organize a disposição dos participantes."}</p></div><button type="button" onClick={onClose} aria-label="Fechar">×</button></header>
      {guestPreview ? <>
        <div className="nlm-guest-options">{guestActions.map(item => <button type="button" key={item.id} className={guestChoice === item.id ? "active" : ""} onClick={() => setGuestChoice(item.id)}><strong>{item.title}</strong><small>{item.detail}</small><span>{guestChoice === item.id ? "✓" : "›"}</span></button>)}</div>
        <p className="nlm-manager-note">Esta é uma prévia de interface. A troca de LIVE e a saída de sessões dependem da conexão de transmissão.</p>
        <button className="nlm-manager-primary" type="button" onClick={() => setGuestPreview(false)}>Voltar ao gerenciamento</button>
      </> : <>
        <div className="nlm-manager-stats"><span>Espaços no layout</span><strong>{count} <small>/ 6</small></strong></div>
        <div className={`nlm-stage-preview nlm-stage-${layout} nlm-stage-count-${count}`}>{Array.from({ length: count }, (_, index) => <div key={index} className={index === 0 ? "host" : ""}><span>{index === 0 ? "ANFITRIÃO" : `ESPAÇO ${index + 1}`}</span><small>{index === 0 ? "Sua câmera" : "Aguardando participante"}</small></div>)}</div>
        <div className="nlm-layout-options"><button type="button" className={layout === "split" ? "active" : ""} onClick={() => setLayout("split")}>▥ <span>Dividida</span></button><button type="button" className={layout === "grid" ? "active" : ""} onClick={() => setLayout("grid")}>▦ <span>Grade</span></button><button type="button" className={layout === "focus" ? "active" : ""} onClick={() => setLayout("focus")}>▣ <span>Destaque</span></button></div>
        <div className="nlm-manager-actions"><button type="button" onClick={() => setCount(value => Math.max(2, value - 1))} disabled={count <= 2}>− Remover espaço</button><button type="button" onClick={() => setCount(value => Math.min(6, value + 1))} disabled={count >= 6}>＋ Adicionar espaço</button></div>
        <p className="nlm-manager-note">Os espaços adicionais são apenas uma prévia visual. Convites, câmeras de convidados e áudio simultâneo exigem infraestrutura de transmissão em tempo real.</p>
        <button className="nlm-manager-secondary" type="button" onClick={() => setGuestPreview(true)}>Ver opções de quem participa <span>→</span></button>
      </>}
    </section>
  </div>;
}
