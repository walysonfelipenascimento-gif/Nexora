"use client";
import { useEffect, useRef } from "react";
import type { NexoraGift } from "../../lib/nexoraWallet";
import "./gift-panel.css";
type Props={gifts:NexoraGift[];balance:number;selectedCode:string;onSelect:(code:string)=>void;quantity:number;onQuantityChange:(quantity:number)=>void;variant:"preview"|"send";actionDisabled?:boolean;actionNote?:string;freeTest?:boolean;busy?:boolean;loading?:boolean;error?:string;notice?:string;onAction:()=>void;onClose:()=>void};
const assets:Record<string,string>={rosa:"flor","coracao-prisma":"coracao","borboleta-aurora":"borboleta","trofeu-nexora":"trofeu","estrela-cadente":"estrela","orquidea-rara":"orquidea","diamante-estelar":"diamante","cegonha-da-sorte":"cegonha","pomba-da-paz":"pomba-live",universo:"universo"};
const formatCoins=(value:number)=>new Intl.NumberFormat("pt-BR").format(value);
export default function GiftPanel({gifts,balance,selectedCode,onSelect,quantity,onQuantityChange,variant,actionDisabled=false,actionNote,freeTest=false,busy=false,loading=false,error,notice,onAction,onClose}:Props){
 const selected=gifts.find(gift=>gift.code===selectedCode);
 const total=freeTest?0:(selected?.coin_cost||0)*quantity;
 const closeButton=useRef<HTMLButtonElement>(null);
 const insufficientBalance=variant==="send"&&!freeTest&&total>balance;
 useEffect(()=>{
  const previousFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;
  closeButton.current?.focus();
  const onKeyDown=(event:KeyboardEvent)=>{if(event.key==="Escape")onClose();};
  document.addEventListener("keydown",onKeyDown);
  return ()=>{document.removeEventListener("keydown",onKeyDown);previousFocus?.focus();};
 },[onClose]);
 return <div className="nexora-gift-backdrop" onClick={onClose}><section className="nexora-gift-panel" role="dialog" aria-modal="true" aria-label="Presentes da Nexora" onClick={event=>event.stopPropagation()}>
  <div className="nexora-gift-grabber"/>
  <header className="nexora-gift-header"><div><span className="nexora-gift-eyebrow">NEXORA • PRESENTES</span><h2>Escolha um presente</h2><p>Um gesto especial merece uma animação à altura.</p></div><button type="button" className="nexora-gift-close" ref={closeButton} onClick={onClose} aria-label="Fechar painel">×</button></header>
  <div className="nexora-gift-grid" aria-label="Catálogo de presentes">{gifts.map(gift=>{const asset=assets[gift.code]||gift.visual_key||"universo";return <button type="button" key={gift.code} className={selectedCode===gift.code?"is-selected":""} aria-pressed={selectedCode===gift.code} onClick={()=>onSelect(gift.code)}><span className="nexora-gift-art"><img src={"/gifts/"+asset+".svg"} alt="" loading="lazy"/></span><strong>{gift.name}</strong></button>})}{loading&&<p className="nexora-gift-state">Carregando presentes…</p>}{!loading&&gifts.length===0&&<p className="nexora-gift-state">Nenhum presente disponível no momento.</p>}</div>
  {selected&&<section className="nexora-gift-detail" aria-live="polite"><div className="nexora-gift-detail-main"><span className="nexora-gift-detail-art"><img src={"/gifts/"+(assets[selected.code]||selected.visual_key||"universo")+".svg"} alt=""/></span><div className="nexora-gift-detail-copy"><span>SELECIONADO</span><strong>{selected.name}</strong><b>{freeTest?"Grátis para teste":formatCoins(selected.coin_cost)+" moedas"}</b></div><div className="nexora-gift-quantity" aria-label="Quantidade do presente"><button type="button" disabled={quantity<=1} onClick={()=>onQuantityChange(Math.max(1,quantity-1))} aria-label="Diminuir quantidade">−</button><strong>{quantity}</strong><button type="button" disabled={quantity>=100} onClick={()=>onQuantityChange(Math.min(100,quantity+1))} aria-label="Aumentar quantidade">+</button></div></div><div className="nexora-gift-total"><span>Total</span><strong>{freeTest?"Grátis":<>{formatCoins(total)} <small>moedas</small></>}</strong></div><button type="button" className="nexora-gift-action" disabled={busy||actionDisabled||!selected||insufficientBalance} onClick={onAction}>{busy?"Enviando…":variant==="send"?"Presentear":"Experimentar animação"}</button>{insufficientBalance&&<p className="nexora-gift-action-note">Saldo insuficiente para esta quantidade.</p>}{actionNote&&<p className="nexora-gift-action-note">{actionNote}</p>}</section>}
  <footer className="nexora-gift-footer"><span className="nexora-coin-mark" aria-hidden="true">N</span><span><small>SALDO DISPONÍVEL</small><strong>{loading?"Carregando…":formatCoins(balance)+" moedas"}</strong></span></footer>
  {error&&<p className="nexora-gift-message is-error" role="alert">{error}</p>}{notice&&<p className="nexora-gift-message" role="status">{notice}</p>}
 </section></div>;
}