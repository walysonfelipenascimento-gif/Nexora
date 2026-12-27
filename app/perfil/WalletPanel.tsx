"use client";

import { useState } from "react";

type WalletSection = "overview" | "history" | "gifts";

// Créditos fictícios para validar a interface e o fluxo visual de presentes.
const DEMO_COINS = 10_000;

function NexoraCoin({ size = 58 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Moeda Nexora">
      <defs>
        <linearGradient id="nexora-coin-rim" x1="8%" y1="8%" x2="92%" y2="92%">
          <stop offset="0%" stopColor="#39DFFF" />
          <stop offset="30%" stopColor="#347BFF" />
          <stop offset="58%" stopColor="#9B55FF" />
          <stop offset="82%" stopColor="#F05AD8" />
          <stop offset="100%" stopColor="#39DFFF" />
        </linearGradient>
        <linearGradient id="nexora-coin-core" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#202B4D" />
          <stop offset="55%" stopColor="#11152B" />
          <stop offset="100%" stopColor="#24143D" />
        </linearGradient>
        <linearGradient id="nexora-coin-mark" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#75F0FF" />
          <stop offset="48%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#F18CEB" />
        </linearGradient>
        <filter id="nexora-coin-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <circle cx="50" cy="50" r="46" fill="#090D1C" stroke="url(#nexora-coin-rim)" strokeWidth="5" />
      <circle cx="50" cy="50" r="39" fill="url(#nexora-coin-core)" stroke="#FFFFFF" strokeOpacity=".16" strokeWidth="1.2" />
      <circle cx="50" cy="50" r="34" fill="none" stroke="url(#nexora-coin-rim)" strokeOpacity=".42" strokeWidth="1.2" />
      <path d="M17 32 Q30 7 55 7" fill="none" stroke="#6DEBFF" strokeWidth="2.3" strokeLinecap="round" opacity=".9" filter="url(#nexora-coin-glow)" />
      <path d="M83 68 Q70 93 45 93" fill="none" stroke="#D66BFF" strokeWidth="2.3" strokeLinecap="round" opacity=".85" filter="url(#nexora-coin-glow)" />
      <path d="M34 28 V72 L66 28 V72" fill="none" stroke="url(#nexora-coin-mark)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 19 Q29 13 37 11 M78 81 Q71 87 63 89" fill="none" stroke="#FFFFFF" strokeOpacity=".55" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

const sections: { id: WalletSection; label: string }[] = [
  { id: "overview", label: "Visão geral" },
  { id: "history", label: "Histórico" },
  { id: "gifts", label: "Presentes" },
];

function WalletSectionIcon({ section, size = 15 }: { section: WalletSection; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  if (section === "overview") return <svg {...common}><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>;
  if (section === "history") return <svg {...common}><path d="M4 16.5 9 11.5l3.5 3.5L20 7.5"/><path d="M14.5 7.5H20V13"/></svg>;
  return <svg {...common}><path d="M3 10h18v10H3z"/><path d="M2 6h20v4H2z"/><path d="M12 6v14"/><path d="M12 6H8.5a2.5 2.5 0 1 1 2.5-2.5V6Zm0 0h3.5A2.5 2.5 0 1 0 13 3.5V6Z"/></svg>;
}

export default function WalletPanel() {
  const [section, setSection] = useState<WalletSection>("overview");
  const demoBalance = DEMO_COINS;

  return (
    <section className="nex-wallet" aria-label="Carteira privada Nexora">
      <style jsx>{`
        .nex-wallet{--wallet-cyan:#55e8ff;--wallet-violet:#a66cff;--wallet-pink:#e65cff;color:#f7f7ff;display:grid;gap:15px}
        .wallet-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}
        .wallet-heading h2{font-size:17px;letter-spacing:-.3px;margin:0}
        .wallet-private{display:inline-flex;align-items:center;gap:6px;border:1px solid #a78bfa38;background:#9b7aff10;color:#cfc3ff;border-radius:999px;padding:6px 9px;font-size:9px;font-weight:800;white-space:nowrap}
        .wallet-hero{position:relative;overflow:hidden;border:1px solid #7d78ff50;border-radius:22px;padding:19px;background:radial-gradient(ellipse at 90% 0%,#9d5cff35,transparent 38%),radial-gradient(ellipse at 0% 100%,#24cfff25,transparent 45%),linear-gradient(125deg,#111d37,#17112f 58%,#1d1232);box-shadow:0 16px 42px #0004,inset 0 1px #ffffff12}
        .wallet-hero:after{content:"";position:absolute;width:180px;height:180px;right:-78px;bottom:-112px;border-radius:50%;border:1px solid #9c82ff38;box-shadow:0 0 0 15px #9c82ff08,0 0 0 31px #48dfff08;pointer-events:none}
        .wallet-hero-top{display:flex;align-items:center;gap:13px;position:relative;z-index:1}
        .wallet-eyebrow{font-size:9px;letter-spacing:1.7px;text-transform:uppercase;color:#aeb8d8;font-weight:850}
        .wallet-balance{font-size:clamp(29px,7vw,39px);line-height:1.1;font-weight:900;letter-spacing:-1.5px;margin:6px 0 4px;font-variant-numeric:tabular-nums}
        .wallet-balance small{font-size:13px;letter-spacing:0;color:#b8c4e4;font-weight:700;margin-left:6px}
        .wallet-real-value{font-size:10px;color:#9da9c9;line-height:1.5}
        .wallet-status{display:inline-flex;align-items:center;gap:6px;margin-top:14px;padding:7px 9px;border:1px solid #55e8ff30;background:#55e8ff0d;border-radius:10px;color:#a9edff;font-size:9px;font-weight:750}
        .wallet-status i{width:6px;height:6px;border-radius:50%;background:#55e8ff;box-shadow:0 0 9px #55e8ff}
        .wallet-breakdown{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        .wallet-stat{border:1px solid #ffffff14;background:linear-gradient(145deg,#111625,#0c0e19);border-radius:16px;padding:13px;min-width:0}
        .wallet-stat-label{display:flex;align-items:center;gap:7px;color:#a5abc3;font-size:10px}
        .wallet-stat strong{display:block;font-size:21px;letter-spacing:-.5px;margin-top:8px;font-variant-numeric:tabular-nums}
        .wallet-stat small{display:block;font-size:9px;color:#858da9;margin-top:3px;line-height:1.4}
        .wallet-dot{width:7px;height:7px;border-radius:50%;background:linear-gradient(135deg,#55e8ff,#a66cff)}
        .wallet-dot.pending{background:linear-gradient(135deg,#b18cff,#ec75d7)}
        .wallet-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:5px;border:1px solid #ffffff12;background:#ffffff05;border-radius:14px}
        .wallet-tab{border:0;border-radius:10px;padding:10px 5px;background:transparent;color:#969bb5;font-size:10px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}
        .wallet-tab[aria-pressed="true"]{color:#fff;background:linear-gradient(110deg,#287eff3d,#8a52ff45);box-shadow:inset 0 0 0 1px #8b71ff55}
        .wallet-empty{border:1px dashed #ffffff24;background:linear-gradient(145deg,#111421,#0b0d17);border-radius:18px;padding:22px 16px;text-align:center}
        .wallet-empty-icon{width:43px;height:43px;display:grid;place-items:center;margin:0 auto 10px;border-radius:15px;background:linear-gradient(135deg,#55e8ff20,#a66cff24,#e65cff20);border:1px solid #9b8cff35;color:#d9ceff;font-size:20px}
        .wallet-empty strong{font-size:12px;display:block}
        .wallet-empty p{font-size:10px;color:#9ca4bf;line-height:1.6;max-width:310px;margin:7px auto 0}
        .wallet-note{display:flex;align-items:flex-start;gap:9px;padding:11px 12px;border:1px solid #55e8ff20;border-radius:13px;background:#55e8ff08;color:#aebbd5;font-size:9px;line-height:1.55}
        .wallet-note b{color:#d5eaff}
        @media(max-width:420px){.wallet-hero{padding:16px}.wallet-heading h2{font-size:15px}.wallet-private{font-size:8px}.wallet-stat{padding:11px}.wallet-stat strong{font-size:19px}}
        @media(prefers-reduced-motion:reduce){.wallet-coin,.coin-rim{animation:none!important}}
        @media(prefers-reduced-motion:no-preference){.wallet-coin{animation:wallet-float 4.5s ease-in-out infinite}@keyframes wallet-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}}
      `}</style>

      <div className="wallet-heading">
        <h2>Minha carteira</h2>
        <span className="wallet-private"><span aria-hidden="true">⌑</span> PRIVADA</span>
      </div>

      <div className="wallet-hero">
        <div className="wallet-hero-top">
          <div className="wallet-coin"><NexoraCoin size={62} /></div>
          <div>
            <div className="wallet-eyebrow">Saldo de teste</div>
            <div className="wallet-balance">{demoBalance.toLocaleString("pt-BR")} <small>moedas</small></div>
            <div className="wallet-real-value">R$ 100,00 em créditos demonstrativos · sem valor monetário real.</div>
          </div>
        </div>
        <div className="wallet-status"><i /> CRÉDITO DE TESTE · SEM PAGAMENTOS</div>
      </div>

      <div className="wallet-breakdown">
        <div className="wallet-stat">
          <div className="wallet-stat-label"><span className="wallet-dot" /> Disponíveis</div>
          <strong>{demoBalance.toLocaleString("pt-BR")}</strong>
          <small>Créditos fictícios para testes visuais</small>
        </div>
        <div className="wallet-stat">
          <div className="wallet-stat-label"><span className="wallet-dot pending" /> Pendentes</div>
          <strong>0</strong>
          <small>Nenhum crédito pendente</small>
        </div>
      </div>

      <div className="wallet-tabs" role="tablist" aria-label="Seções da carteira">
        {sections.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={section === item.id} aria-pressed={section === item.id} className="wallet-tab" onClick={() => setSection(item.id)}>
            <WalletSectionIcon section={item.id} />{item.label}
          </button>
        ))}
      </div>

      {section === "overview" ? (
        <div className="wallet-empty">
          <div className="wallet-empty-icon"><WalletSectionIcon section="overview" size={21} /></div>
          <strong>Sua carteira está sendo preparada</strong>
          <p>Os 10.000 créditos atuais são apenas demonstrativos para testar a apresentação dos presentes. Nenhuma compra ou transação real foi realizada.</p>
        </div>
      ) : section === "history" ? (
        <div className="wallet-empty">
          <div className="wallet-empty-icon"><WalletSectionIcon section="history" size={21} /></div>
          <strong>Nenhuma movimentação ainda</strong>
          <p>Este histórico está vazio. Os créditos demonstrativos não geram movimentações financeiras reais.</p>
        </div>
      ) : (
        <div className="wallet-empty">
          <div className="wallet-empty-icon"><WalletSectionIcon section="gifts" size={21} /></div>
          <strong>Seus presentes aparecerão aqui</strong>
          <p>Esta área será ligada ao fluxo de presentes de teste. Nenhum presente ou pagamento real será enviado.</p>
        </div>
      )}

      <div className="wallet-note">
        <span aria-hidden="true">◈</span>
        <span><b>Privacidade protegida.</b> Esta aba existe somente no perfil do titular. Os 10.000 créditos são fictícios e não podem ser sacados ou convertidos em dinheiro.</span>
      </div>
    </section>
  );
}
