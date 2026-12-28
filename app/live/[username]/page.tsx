"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { loadNexoraWallet, sendNexoraGift, type NexoraWalletSnapshot } from "../../../lib/nexoraWallet";
import "./viewer.css";

type ViewerComment = { id: number; username: string; text: string; gift?: boolean };
const giftAssets: Record<string,string> = {
  rosa:"flor", "coracao-prisma":"coracao", "borboleta-aurora":"borboleta", "trofeu-nexora":"trofeu",
  "estrela-cadente":"estrela", "orquidea-rara":"orquidea", "diamante-estelar":"diamante",
  "cegonha-da-sorte":"cegonha", "pomba-da-paz":"pomba", universo:"universo"
};
const durations: Record<string,number> = {
  rosa:4600, "coracao-prisma":4400, "borboleta-aurora":5000, "trofeu-nexora":4600,
  "estrela-cadente":4900, "orquidea-rara":5100, "diamante-estelar":5100,
  "cegonha-da-sorte":5200, "pomba-da-paz":9500, universo:11500
};
const compact = (n:number) => n >= 1_000_000 ? (n/1_000_000).toLocaleString("pt-BR",{maximumFractionDigits:1})+"M" : n >= 1_000 ? (n/1_000).toLocaleString("pt-BR",{maximumFractionDigits:1})+"K" : String(n);

export default function NexoraLiveViewerPage() {
  const params = useParams<{ username:string }>();
  const router = useRouter();
  const owner = decodeURIComponent(params.username || "").replace(/^@/,"").toLowerCase();
  const [wallet,setWallet] = useState<NexoraWalletSnapshot|null>(null);
  const [giftOpen,setGiftOpen] = useState(false);
  const [giftCode,setGiftCode] = useState("");
  const [quantity,setQuantity] = useState(1);
  const [giftBusy,setGiftBusy] = useState(false);
  const [giftError,setGiftError] = useState("");
  const [giftNotice,setGiftNotice] = useState("");
  const [activeGift,setActiveGift] = useState<string|null>(null);
  const [comments,setComments] = useState<ViewerComment[]>([]);
  const [comment,setComment] = useState("");
  const [likes,setLikes] = useState(0);
  const [liked,setLiked] = useState(false);
  const [panel,setPanel] = useState<"comments"|"people"|"more"|null>(null);
  const [muted,setMuted] = useState(false);
  const [following,setFollowing] = useState(false);
  const [shareNotice,setShareNotice] = useState("");
  const timer=useRef<number|null>(null);
  const nextId=useRef(0);

  const refreshWallet=useCallback(async()=>{
    const snapshot=await loadNexoraWallet();
    setWallet(snapshot);
    setGiftCode(current=>current || snapshot.gifts[0]?.code || "");
  },[]);
  useEffect(()=>{ void refreshWallet().catch(error=>setGiftError(error instanceof Error?error.message:"Não foi possível carregar a carteira.")); return()=>{if(timer.current)window.clearTimeout(timer.current)}; },[refreshWallet]);

  function openGifts(){
    setGiftOpen(true);setGiftError("");setGiftNotice("");
    void refreshWallet().catch(error=>setGiftError(error instanceof Error?error.message:"Não foi possível carregar os presentes."));
  }
  async function sendGift(){
    if(!giftCode || !wallet || giftBusy)return;
    const gift=wallet.gifts.find(item=>item.code===giftCode);
    if(!gift)return;
    const total=gift.coin_cost*quantity;
    if(total>wallet.balance){setGiftError("Saldo insuficiente para esse presente.");return;}
    setGiftBusy(true);setGiftError("");setGiftNotice("");
    try{
      await sendNexoraGift(owner,giftCode,quantity);
      const updated=await loadNexoraWallet();setWallet(updated);
      setGiftNotice(gift.name+" enviado para @"+owner+".");
      setComments(items=>[...items,{id:++nextId.current,username:"Você",text:"enviou "+quantity+"x "+gift.name,gift:true}]);
      if(timer.current)window.clearTimeout(timer.current);
      setActiveGift(giftCode);
      timer.current=window.setTimeout(()=>setActiveGift(null),durations[giftCode]||5000);
    }catch(error){setGiftError(error instanceof Error?error.message:"Não foi possível enviar o presente.");}
    finally{setGiftBusy(false);}
  }
  function sendComment(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();const clean=comment.trim();if(!clean)return;
    setComments(items=>[...items,{id:++nextId.current,username:"Você",text:clean}]);setComment("");
  }
  async function shareLive(){
    const url=window.location.href;
    try{if(navigator.share)await navigator.share({title:"Nexora LIVE",url});else{await navigator.clipboard.writeText(url);setShareNotice("Link copiado");}}
    catch{/* O usuário pode cancelar o compartilhamento. */}
  }
  const selected=wallet?.gifts.find(item=>item.code===giftCode);
  const total=(selected?.coin_cost||0)*quantity;
  const asset=activeGift?(giftAssets[activeGift]||"universo"):null;
  const cinematic=activeGift==="pomba-da-paz"||activeGift==="universo";

  return <main className="nvl-page">
    <section className="nvl-stage" aria-label="Visualizador da Nexora LIVE">
      <div className="nvl-video-placeholder"><span className="nvl-video-orbit">N</span><strong>Transmissão ao vivo</strong><small>Aguardando sinal de vídeo da sala</small></div>
      <header className="nvl-top">
        <button className="nvl-back" onClick={()=>router.back()} aria-label="Voltar">‹</button>
        <div className="nvl-owner"><span className="nvl-avatar">N</span><span><b>@{owner||"perfil"}</b><small>{following?"Seguindo":"Nexora LIVE"}</small></span></div>
        <button className={"nvl-follow"+(following?" active":"")} onClick={()=>setFollowing(v=>!v)}>{following?"Seguindo":"Seguir"}</button>
        <span className="nvl-live-mark">AO VIVO</span>
      </header>
      <div className="nvl-viewer-count"><span className="nvl-viewer-dots"><i/><i/><i/></span><b>—</b><small>assistindo</small></div>
      <div className="nvl-description"><b>LIVE de @{owner}</b><span>Conectando pessoas, marcas e oportunidades.</span></div>
      <div className="nvl-chat">
        {comments.slice(-5).map(item=><div className={"nvl-chat-line"+(item.gift?" gift":"")} key={item.id}><b>{item.username}</b><span>{item.text}</span></div>)}
      </div>
      {asset&&<div className={"nl-gift-animation nl-gift-animation-"+asset+(cinematic?" cinematic":" compact")} role="status" aria-live="polite">
        <div className="nl-gift-animation-atmosphere" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/></div>
        <div className="nl-gift-animation-art"><img src={activeGift==="pomba-da-paz"?"/gifts/pomba.svg":"/gifts/"+asset+".svg"} alt=""/></div>
        <div className="nl-gift-animation-caption"><strong>{wallet?.gifts.find(g=>g.code===activeGift)?.name||"Presente especial"}</strong><span>Enviado na Nexora LIVE</span></div>
        {asset==="pomba"&&<div className="nl-gift-animation-wind" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></div>}
        {asset==="universo"&&<div className="nl-gift-animation-aurora" aria-hidden="true"><i/><i/><i/></div>}
      </div>}
      <aside className="nvl-actions" aria-label="Ações do visualizador">
        <button onClick={()=>setLiked(v=>{setLikes(n=>n+(v?-1:1));return !v})} aria-label="Curtir LIVE"><Icon name="heart" active={liked}/><small>{compact(likes)}</small></button>
        <button onClick={()=>setPanel("comments")} aria-label="Comentários"><Icon name="message"/><small>Comentar</small></button>
        <button onClick={openGifts} aria-label="Enviar presente"><Icon name="gift"/><small>Presentes</small></button>
        <button onClick={()=>void shareLive()} aria-label="Compartilhar LIVE"><Icon name="share"/><small>Compartilhar</small></button>
        <button onClick={()=>setPanel("people")} aria-label="Pessoas assistindo"><Icon name="users"/><small>Pessoas</small></button>
        <button onClick={()=>setPanel("more")} aria-label="Mais opções"><Icon name="more"/><small>Mais</small></button>
      </aside>
      <form className="nvl-composer" onSubmit={sendComment}><input value={comment} onChange={e=>setComment(e.target.value)} placeholder="Diga algo na LIVE…" aria-label="Escrever comentário"/><button type="submit" aria-label="Enviar comentário">➤</button></form>
      <button className="nvl-mute" onClick={()=>setMuted(v=>!v)} aria-label={muted?"Ativar som":"Silenciar"}><Icon name={muted?"volume-off":"volume"}/></button>
      {shareNotice&&<span className="nvl-share-notice" role="status">{shareNotice}</span>}
    </section>

    {giftOpen&&<div className="nvl-sheet-backdrop" onClick={()=>setGiftOpen(false)}><section className="nvl-gift-sheet" role="dialog" aria-modal="true" aria-label="Presentes da LIVE" onClick={e=>e.stopPropagation()}>
      <div className="nvl-sheet-grabber"/><header><div><b>Presentes</b><small>Para @{owner} · {wallet?wallet.balance.toLocaleString("pt-BR")+" moedas":"carregando carteira…"}</small></div><button onClick={()=>setGiftOpen(false)} aria-label="Fechar">×</button></header>
      <div className="nvl-gift-grid">{(wallet?.gifts||[]).map(gift=><button key={gift.code} className={giftCode===gift.code?"selected":""} aria-pressed={giftCode===gift.code} onClick={()=>setGiftCode(gift.code)}><span className="nvl-gift-art"><img src={gift.code==="pomba-da-paz"?"/gifts/pomba-live.svg":"/gifts/"+(giftAssets[gift.code]||"universo")+".svg"} alt=""/></span><b>{gift.name}</b><small>{gift.coin_cost.toLocaleString("pt-BR")} moedas</small></button>)}</div>
      <div className="nvl-quantity"><span>Quantidade</span><div>{[1,5,10,20].map(n=><button key={n} className={quantity===n?"selected":""} onClick={()=>setQuantity(n)}>{n}×</button>)}</div></div>
      <div className="nvl-total"><span>Total</span><b>{total.toLocaleString("pt-BR")} moedas</b></div>
      <button className="nvl-send-gift" disabled={!wallet||!selected||giftBusy||total>wallet.balance} onClick={()=>void sendGift()}>{giftBusy?"Enviando…": "Enviar presente"}</button>
      <small className="nvl-gift-foot">O envio transfere moedas da sua carteira para o perfil anfitrião. Confira o total antes de confirmar.</small>
      {giftError&&<p className="nvl-error" role="alert">{giftError}</p>}{giftNotice&&<p className="nvl-success" role="status">{giftNotice}</p>}
    </section></div>}

    {panel&&<div className="nvl-sheet-backdrop" onClick={()=>setPanel(null)}><section className="nvl-info-sheet" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><div className="nvl-sheet-grabber"/><header><b>{panel==="comments"?"Comentários":panel==="people"?"Pessoas assistindo":"Opções da LIVE"}</b><button onClick={()=>setPanel(null)} aria-label="Fechar">×</button></header>
      {panel==="comments"?<><div className="nvl-sheet-comments">{comments.map(item=><p key={item.id}><b>{item.username}</b> {item.text}</p>)}</div><form className="nvl-sheet-composer" onSubmit={sendComment}><input value={comment} onChange={e=>setComment(e.target.value)} placeholder="Escreva um comentário…"/><button>Enviar</button></form></>:panel==="people"?<div className="nvl-empty-state"><Icon name="users"/><b>Lista de espectadores</b><span>Os perfis aparecem quando a sala fornecer participantes conectados.</span></div>:<div className="nvl-more-options"><button onClick={()=>void shareLive()}><Icon name="share"/> Compartilhar LIVE</button><button onClick={()=>setMuted(v=>!v)}><Icon name={muted?"volume":"volume-off"}/> {muted?"Ativar som":"Silenciar"}</button><button onClick={()=>router.back()}><Icon name="flag"/> Sair da LIVE</button></div>}
    </section></div>}
  </main>;
}

function Icon({name,active=false}:{name:"heart"|"message"|"gift"|"share"|"users"|"more"|"volume"|"volume-off"|"flag";active?:boolean}){
 const paths:Record<string,React.ReactNode>={
 heart:<path d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.7Z"/>,
 message:<path d="M4 5h16v12H9l-5 4z"/>,gift:<path d="M3 10h18v11H3zM2 6h20v4H2zM12 6v15M12 6H7.5a2.5 2.5 0 1 1 2.5-2.5C10 5 12 6 12 6Zm0 0h4.5A2.5 2.5 0 1 0 14 3.5C14 5 12 6 12 6Z"/>,
 share:<><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.1M8.7 13.3l6.6 4.1"/></>,users:<><circle cx="9" cy="8" r="3"/><path d="M2.5 20c.4-4 2.7-6 6.5-6s6.1 2 6.5 6M16 5.2a3 3 0 0 1 0 5.8M17 14c2.7.6 4.1 2.5 4.3 5"/></>,more:<><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,volume:<><path d="M3 9v6h4l5 4V5L7 9zM16 9a5 5 0 0 1 0 6M18.5 6a9 9 0 0 1 0 12"/></>, "volume-off":<><path d="M3 9v6h4l5 4V5L7 9zM16 9l5 6M21 9l-5 6"/></>,flag:<path d="M5 21V4m0 0c5-4 9 4 14 0v11c-5 4-9-4-14 0"/>
 };
 return <svg viewBox="0 0 24 24" aria-hidden="true" className={active?"active":""} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
