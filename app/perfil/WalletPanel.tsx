"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { loadNexoraWallet, sendNexoraGift, subscribeNexoraWallet, type NexoraWalletSnapshot } from "../../lib/nexoraWallet";

type WalletSection = "overview" | "history" | "gifts";
const emojis: Record<string,string> = {
  rosa:"🌹","coracao-prisma":"💗","borboleta-aurora":"🦋","trofeu-nexora":"🏆",
  "estrela-cadente":"🌠","orquidea-rara":"🌺","diamante-estelar":"💎",
  "cegonha-da-sorte":"🪽","pomba-da-paz":"🕊️",universo:"🌌"
};
const coins = (value:number) => new Intl.NumberFormat("pt-BR").format(value);

function NexoraCoin({ size = 62 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Moeda Nexora">
    <defs>
      <linearGradient id="nexora-wallet-rim" x1="8%" y1="8%" x2="92%" y2="92%"><stop offset="0%" stopColor="#39DFFF"/><stop offset="30%" stopColor="#347BFF"/><stop offset="58%" stopColor="#9B55FF"/><stop offset="82%" stopColor="#F05AD8"/><stop offset="100%" stopColor="#39DFFF"/></linearGradient>
      <linearGradient id="nexora-wallet-core" x1="15%" y1="0%" x2="85%" y2="100%"><stop offset="0%" stopColor="#202B4D"/><stop offset="55%" stopColor="#11152B"/><stop offset="100%" stopColor="#24143D"/></linearGradient>
      <linearGradient id="nexora-wallet-mark" x1="20%" y1="0%" x2="80%" y2="100%"><stop offset="0%" stopColor="#75F0FF"/><stop offset="48%" stopColor="#A78BFA"/><stop offset="100%" stopColor="#F18CEB"/></linearGradient>
    </defs>
    <circle cx="50" cy="50" r="46" fill="#090D1C" stroke="url(#nexora-wallet-rim)" strokeWidth="5"/>
    <circle cx="50" cy="50" r="39" fill="url(#nexora-wallet-core)" stroke="#FFFFFF" strokeOpacity=".16" strokeWidth="1.2"/>
    <circle cx="50" cy="50" r="34" fill="none" stroke="url(#nexora-wallet-rim)" strokeOpacity=".42" strokeWidth="1.2"/>
    <path d="M34 28 V72 L66 28 V72" fill="none" stroke="url(#nexora-wallet-mark)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export default function WalletPanel() {
  const [section,setSection] = useState<WalletSection>("overview");
  const [snapshot,setSnapshot] = useState<NexoraWalletSnapshot|null>(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [username,setUsername] = useState("");
  const [selectedGift,setSelectedGift] = useState("");
  const [quantity,setQuantity] = useState(1);
  const [sending,setSending] = useState(false);
  const [notice,setNotice] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const data = await loadNexoraWallet();
      setSnapshot(data);
      setSelectedGift(current => current || data.gifts[0]?.code || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível carregar a carteira.");
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  useEffect(() => {
    const userId = snapshot?.userId;
    if (!userId) return;
    let active = true;
    const sync = () => {
      if (document.visibilityState !== "visible") return;
      void loadNexoraWallet().then(data => {
        if (active) setSnapshot(data);
      }).catch(() => undefined);
    };
    const unsubscribe = subscribeNexoraWallet(userId, sync);
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [snapshot?.userId]);

  const selected = useMemo(() => snapshot?.gifts.find(g => g.code===selectedGift) || null,[snapshot,selectedGift]);
  const send = async () => {
    if (!selected) return;
    setSending(true); setNotice(""); setError("");
    try {
      await sendNexoraGift(username,selected.code,quantity);
      setUsername("");
      setNotice(quantity + "x " + selected.name + " enviado! O saldo e o histórico foram atualizados.");
      setQuantity(1);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível enviar o presente.");
    } finally { setSending(false); }
  };

  return <section className="nex-wallet" aria-label="Carteira privada Nexora">
    <style jsx>{`
      .nex-wallet{color:#f7f7ff;display:grid;gap:15px}
      .wallet-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}
      .wallet-heading h2{font-size:17px;letter-spacing:-.3px;margin:0}.wallet-refresh{border:1px solid #7b8cff45;border-radius:10px;padding:7px 10px;background:#8b7cff12;color:#c9d8ff;font-size:9px;font-weight:850;cursor:pointer}.wallet-refresh:disabled{opacity:.5;cursor:wait}
      .wallet-private{border:1px solid #a78bfa38;background:#9b7aff10;color:#cfc3ff;border-radius:999px;padding:6px 9px;font-size:9px;font-weight:800}
      .wallet-hero{position:relative;overflow:hidden;border:1px solid #7d78ff50;border-radius:22px;padding:19px;background:radial-gradient(ellipse at 90% 0%,#9d5cff35,transparent 38%),radial-gradient(ellipse at 0% 100%,#24cfff25,transparent 45%),linear-gradient(125deg,#111d37,#17112f 58%,#1d1232);box-shadow:0 16px 42px #0004,inset 0 1px #ffffff12}
      .wallet-hero-top{display:flex;align-items:center;gap:13px}
      .wallet-eyebrow{font-size:9px;letter-spacing:1.7px;text-transform:uppercase;color:#aeb8d8;font-weight:850}
      .wallet-balance{font-size:clamp(29px,7vw,39px);line-height:1.1;font-weight:900;letter-spacing:-1.5px;margin:6px 0 4px;font-variant-numeric:tabular-nums}
      .wallet-balance small{font-size:13px;letter-spacing:0;color:#b8c4e4;font-weight:700;margin-left:6px}
      .wallet-sub{font-size:10px;color:#a9b4d0;line-height:1.5}
      .wallet-status{display:inline-flex;align-items:center;gap:6px;margin-top:14px;padding:7px 9px;border:1px solid #55e8ff30;background:#55e8ff0d;border-radius:10px;color:#a9edff;font-size:9px;font-weight:750}
      .wallet-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:5px;border:1px solid #ffffff12;background:#ffffff05;border-radius:14px}
      .wallet-tab{border:0;border-radius:10px;padding:10px 5px;background:transparent;color:#969bb5;font-size:10px;font-weight:800;cursor:pointer}
      .wallet-tab[aria-pressed="true"]{color:#fff;background:linear-gradient(110deg,#287eff3d,#8a52ff45);box-shadow:inset 0 0 0 1px #8b71ff55}
      .wallet-panel{border:1px solid #ffffff16;background:linear-gradient(145deg,#111421,#0b0d17);border-radius:18px;padding:15px}
      .wallet-panel h3{font-size:13px;margin:0 0 10px}
      .wallet-muted{font-size:10px;color:#9ca4bf;line-height:1.6}
      .wallet-stats{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .wallet-stat{border:1px solid #ffffff14;background:#101421;border-radius:15px;padding:13px}
      .wallet-stat small{font-size:10px;color:#a5abc3}.wallet-stat strong{display:block;font-size:21px;margin-top:7px}
      .gift-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .gift-option{display:flex;align-items:center;gap:9px;text-align:left;border:1px solid #ffffff17;border-radius:13px;background:#ffffff06;color:#fff;padding:10px;cursor:pointer}
      .gift-option[aria-pressed="true"]{border-color:#8d7bff;background:linear-gradient(120deg,#347bff20,#a45bff25);box-shadow:0 0 0 1px #8d7bff22,inset 0 0 20px #8b67ff12}.gift-option{transition:border-color .2s ease,background .2s ease,transform .2s ease}.gift-option:active{transform:scale(.98)}.wallet-send{transition:filter .2s ease,transform .2s ease}.wallet-send:not(:disabled):active{transform:scale(.99);filter:brightness(1.12)}
      .gift-emoji{font-size:25px}.gift-option b{display:block;font-size:10px}.gift-option small{display:block;color:#aeb6d0;font-size:9px;margin-top:3px}
      .wallet-field{display:grid;gap:6px;margin:12px 0}.wallet-field label{font-size:10px;color:#b9c0d8}
      .wallet-field input{width:100%;box-sizing:border-box;background:#090d18;border:1px solid #ffffff24;border-radius:11px;padding:12px;color:#fff;font:inherit;font-size:12px;outline:none}
      .wallet-send{width:100%;border:0;border-radius:12px;padding:13px;background:linear-gradient(100deg,#267dff,#8954ff 65%,#d34fd2);color:white;font-weight:850;font-size:11px;cursor:pointer}
      .wallet-send:disabled{opacity:.45;cursor:not-allowed}
      .wallet-feedback{font-size:10px;line-height:1.5;margin-top:10px;color:#a7e9ff}.wallet-feedback:not(.wallet-error){font-weight:850;background:linear-gradient(90deg,#55ddff,#9a82ff,#e879df);-webkit-background-clip:text;background-clip:text;color:transparent}.wallet-error{color:#ff9caa}
      .wallet-history{display:grid;gap:8px}.wallet-row{display:flex;justify-content:space-between;gap:10px;padding:11px;border:1px solid #ffffff12;border-radius:12px;background:#ffffff05}
      .wallet-row b{font-size:10px;display:block}.wallet-row small{font-size:9px;color:#9ca4bf}.wallet-row strong{font-size:11px;white-space:nowrap}
      .gift-quantity{display:flex;gap:7px;margin-top:12px}.gift-quantity button{flex:1;border:1px solid #ffffff20;border-radius:9px;padding:9px 4px;background:#ffffff08;color:#dce5ff;font-size:10px;font-weight:800}.gift-quantity button[aria-pressed="true"]{border-color:#61dfff;background:linear-gradient(110deg,#287eff55,#9453ff66,#d34fcb55)}.gift-total{display:flex;justify-content:space-between;margin-top:10px;padding:10px;border-radius:10px;background:#ffffff08;color:#bfc9e3;font-size:10px}.gift-total strong{background:linear-gradient(90deg,#55ddff,#9a82ff,#e879df);-webkit-background-clip:text;background-clip:text;color:transparent}
      .wallet-note{padding:11px 12px;border:1px solid #55e8ff20;border-radius:13px;background:#55e8ff08;color:#aebbd5;font-size:9px;line-height:1.55}
      @media(max-width:420px){.wallet-hero{padding:16px}.wallet-heading h2{font-size:15px}}
      @media(prefers-reduced-motion:no-preference){.wallet-coin{animation:wallet-float 4.5s ease-in-out infinite}@keyframes wallet-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}}
      @media(prefers-reduced-motion:reduce){.wallet-coin{animation:none}}
    `}</style>
    <div className="wallet-heading"><h2>Minha carteira</h2><div style={{display:"flex",alignItems:"center",gap:7}}><button className="wallet-refresh" type="button" onClick={()=>void refresh()} disabled={loading}>{loading?"Atualizando…":"Atualizar"}</button><span className="wallet-private">PRIVADA</span></div></div>
    <div className="wallet-hero">
      <div className="wallet-hero-top"><div className="wallet-coin"><NexoraCoin/></div><div>
        <div className="wallet-eyebrow">Saldo Nexora</div>
        <div className="wallet-balance">{loading&&!snapshot?"…":coins(snapshot?.balance??0)} <small>moedas</small></div>
        <div className="wallet-sub">Créditos internos da plataforma · sem conversão em dinheiro.</div>
      </div></div>
      <div className="wallet-status">◈ CARTEIRA DIGITAL NEXORA</div>
    </div>
    {error&&<p className="wallet-feedback wallet-error" role="alert">{error}</p>}
    <div className="wallet-stats">
      <div className="wallet-stat"><small>Unidades recebidas · recentes</small><strong>{loading&&!snapshot?"…":snapshot?.transfers.reduce((sum,t)=>sum+(t.recipient_id===snapshot.userId&&t.sender_id!==null?t.quantity:0),0)??0}</strong></div>
      <div className="wallet-stat"><small>Unidades enviadas · recentes</small><strong>{loading&&!snapshot?"…":snapshot?.transfers.reduce((sum,t)=>sum+(t.sender_id===snapshot.userId?t.quantity:0),0)??0}</strong></div>
    </div>
    <div className="wallet-tabs" role="tablist" aria-label="Seções da carteira">
      {(["overview","history","gifts"] as WalletSection[]).map(id=><button key={id} type="button" role="tab" aria-selected={section===id} aria-pressed={section===id} className="wallet-tab" onClick={()=>setSection(id)}>{id==="overview"?"Visão geral":id==="history"?"Histórico":"Presentes"}</button>)}
    </div>
    {section==="overview"&&<div className="wallet-panel"><h3>Bem-vindo à sua carteira Nexora</h3><p className="wallet-muted">Seu saldo é carregado diretamente da sua conta Nexora. Você pode acompanhar os presentes enviados e recebidos e consultar cada movimentação. As moedas são créditos internos da plataforma, sem valor monetário e sem opção de compra, saque ou conversão em dinheiro.</p></div>}
    {section==="history"&&<div className="wallet-panel"><h3>Movimentações recentes</h3>{!snapshot?.transfers.length?<p className="wallet-muted">Nenhuma movimentação registrada ainda. Quando você enviar ou receber presentes, eles aparecerão aqui com o perfil envolvido, a quantidade e o total de moedas.</p>:<div className="wallet-history">{snapshot.transfers.map(t=><div className="wallet-row" key={t.id}><div><b>{t.gift_name} · {t.quantity}x</b><small>{t.sender_id===null?"Crédito da plataforma":t.sender_id===snapshot.userId?"Para @"+(t.recipient_username||"perfil"):"De @"+(t.sender_username||"perfil")} · {new Date(t.created_at).toLocaleString("pt-BR")}</small></div><strong>{t.sender_id===snapshot.userId?"−":"+"}{coins(t.coin_amount)}</strong></div>)}</div>}</div>}
    {section==="gifts"&&<div className="wallet-panel"><h3>Enviar um presente</h3><p className="wallet-muted">Escolha um presente e informe o @usuário que vai receber. O envio é registrado na carteira dos dois perfis.</p>
      <div className="gift-grid">{(snapshot?.gifts||[]).map(g=><button type="button" key={g.code} className="gift-option" aria-pressed={selectedGift===g.code} onClick={()=>setSelectedGift(g.code)}><span className="gift-emoji">{emojis[g.code]||"🎁"}</span><span><b>{g.name}</b><small>{coins(g.coin_cost)} moedas</small></span></button>)}</div>
      <div className="gift-quantity" aria-label="Quantidade de presentes">{[1,5,10,20].map(n=><button key={n} type="button" aria-pressed={quantity===n} onClick={()=>setQuantity(n)}>{n}x</button>)}</div><div className="gift-total"><span>Total</span><strong>{coins((selected?.coin_cost||0)*quantity)} moedas</strong></div><div className="wallet-field"><label htmlFor="nexora-gift-recipient">Destinatário (@usuário)</label><input id="nexora-gift-recipient" value={username} onChange={e=>setUsername(e.target.value)} placeholder="@usuario"/></div>
      <button className="wallet-send" type="button" disabled={loading||sending||!selected||!username.trim()||!snapshot||snapshot.balance<((selected?.coin_cost||0)*quantity)} onClick={()=>void send()}>{sending?"Enviando…":selected?"Enviar "+quantity+"x "+selected.name+" · "+coins(selected.coin_cost*quantity)+" moedas":"Escolha um presente"}</button>
      {notice&&<p className="wallet-feedback" role="status">{notice}</p>}
      {snapshot&&selected&&snapshot.balance<(selected.coin_cost*quantity)&&<p className="wallet-feedback wallet-error">Saldo insuficiente para este presente.</p>}
    </div>}
    <div className="wallet-note">A carteira usa créditos internos sem valor monetário real. O saldo e os presentes são protegidos por autenticação e regras do banco de dados.</div>
  </section>;
}
