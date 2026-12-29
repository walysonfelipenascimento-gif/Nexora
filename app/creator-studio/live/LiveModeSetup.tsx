"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { getNexoraCameraStream } from "../../../lib/nexora/camera";
import "./live-modes.css";
import "./live-home.css";
import "./live-personalize.css";
export { LiveStageManager } from "./LiveStageManager";
export type NexoraLiveMode = "traditional" | "friendship" | "anonymous" | "community";
type SetupProps = { onStart: (mode: NexoraLiveMode, audience: "public" | "participants") => void };
const modes: { id: NexoraLiveMode; title: string; description: string }[] = [
 {id:"traditional",title:"LIVE tradicional",description:"Transmita para o público que você escolher."},
 {id:"friendship",title:"Encontro e amizade",description:"Converse em vídeo com telas divididas e convidados."},
 {id:"anonymous",title:"Modo anônimo",description:"Participe com um nome de exibição protegido."},
 {id:"community",title:"Comunidades",description:"Encontre pessoas por interesses em comum."}
];
function Glyph({name}:{name:"settings"|"camera"|"mic"|"switch"|"sliders"|"broadcast"|"key"|"user"|"chevron"}) {
 const common={fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
 const paths:Record<string,ReactNode>={
 settings:<><circle cx="12" cy="12" r="3.2"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1-.1 1.9Z"/></>,
 camera:<><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10 5-3v10l-5-3"/></>,
 mic:<><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-4 0h8"/></>,
 switch:<><rect x="3" y="6" width="14" height="12" rx="2"/><path d="m17 10 4-2v8l-4-2M8 3 6 5l2 2m8 12 2-2-2-2"/></>,
 sliders:<><path d="M4 6h9m4 0h3M4 12h3m4 0h9M4 18h9m4 0h3"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="18" r="2"/></>,
 broadcast:<><path d="M12 20v-8m-4 8h8M5 16a10 10 0 0 1 0-8m14 0a10 10 0 0 1 0 8M2 19a15 15 0 0 1 0-14m20 0a15 15 0 0 1 0 14"/><circle cx="12" cy="9" r="2"/></>,
 key:<><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9 2 2-2 2 2 2-3 3-2-2-3 3"/></>,
 user:<><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
 chevron:<path d="m9 5 7 7-7 7"/>
 };
 return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>{paths[name]}</svg>;
}
function ModeGlyph({mode}:{mode:NexoraLiveMode}) {
 const common={fill:"none",stroke:"currentColor",strokeWidth:2.15,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
 if(mode==="traditional")return <svg viewBox="0 0 32 32" aria-hidden="true" {...common}><path d="M16 5v22M5 16h22"/><circle cx="16" cy="16" r="10.5"/><circle cx="16" cy="16" r="4.2"/><path d="m8.5 8.5 2.2 2.2m10.6 10.6 2.2 2.2m0-15-2.2 2.2m-10.6 10.6-2.2 2.2"/></svg>;
 if(mode==="friendship")return <svg viewBox="0 0 32 32" aria-hidden="true" {...common}><circle cx="11" cy="11" r="5"/><circle cx="23" cy="12" r="4"/><path d="M2.8 27c.7-5.2 4-8 8.2-8s7.5 2.8 8.2 8M19 20c4.8-.8 8.6 1.8 9.3 6.5"/></svg>;
 if(mode==="anonymous")return <svg viewBox="0 0 32 32" aria-hidden="true" {...common}><circle cx="16" cy="10" r="6"/><path d="M5 28c.8-6.2 4.7-9.5 11-9.5S26.2 21.8 27 28M5 5l22 22"/></svg>;
 return <svg viewBox="0 0 32 32" aria-hidden="true" {...common}><circle cx="16" cy="16" r="4.2"/><circle cx="16" cy="4.5" r="2.5"/><circle cx="27.5" cy="16" r="2.5"/><circle cx="16" cy="27.5" r="2.5"/><circle cx="4.5" cy="16" r="2.5"/><path d="m16 8.7v3m4.3 4.3h3m-7.3 4.3v3m-4.3-7.3h-3m-1.2-7.2 3.2 3.2m9.2 9.2 3.2 3.2m0-15.6-3.2 3.2m-9.2 9.2-3.2 3.2"/></svg>;
}
function PrivacyGlyph({kind}:{kind:"public"|"restricted"}) {
 const common={fill:"none",stroke:"currentColor",strokeWidth:2.15,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
 return kind==="public"
  ? <svg viewBox="0 0 40 40" aria-hidden="true" {...common}><circle cx="20" cy="20" r="15"/><path d="M5 20h30M20 5c4.5 4.2 6.8 9.2 6.8 15S24.5 30.8 20 35c-4.5-4.2-6.8-9.2-6.8-15S15.5 9.2 20 5Z"/><path d="M8.5 11.5c3.2 2.1 7.1 3.2 11.5 3.2s8.3-1.1 11.5-3.2M8.5 28.5c3.2-2.1 7.1-3.2 11.5-3.2s8.3 1.1 11.5 3.2"/></svg>
  : <svg viewBox="0 0 40 40" aria-hidden="true" {...common}><rect x="8" y="17" width="24" height="18" rx="4"/><path d="M13 17v-5a7 7 0 0 1 14 0v5M20 24v5"/><circle cx="20" cy="23.5" r="1.5"/></svg>;
}
function CameraPreview(){
 const videoRef=useRef<HTMLVideoElement>(null);const streamRef=useRef<MediaStream|null>(null);
 const [cameraOn,setCameraOn]=useState(false);const [micOn,setMicOn]=useState(true);const [facing,setFacing]=useState<"user"|"environment">("user");const [settingsOpen,setSettingsOpen]=useState(false);const [error,setError]=useState("");
 useEffect(()=>()=>streamRef.current?.getTracks().forEach(track=>track.stop()),[]);
 async function startCamera(nextFacing=facing){
  setError("");streamRef.current?.getTracks().forEach(track=>track.stop());
  try{const stream=await getNexoraCameraStream({facingMode:nextFacing,audio:true});streamRef.current=stream;if(videoRef.current)videoRef.current.srcObject=stream;setCameraOn(true);stream.getAudioTracks().forEach(track=>{track.enabled=micOn;});}
  catch{try{const stream=await getNexoraCameraStream({facingMode:nextFacing,audio:false});streamRef.current=stream;if(videoRef.current)videoRef.current.srcObject=stream;setCameraOn(true);setError("Microfone indisponível. A prévia continua sem áudio.");}catch{setCameraOn(false);setError("Não foi possível acessar a câmera. Confira as permissões do navegador.");}}
 }
 function toggleMic(){const next=!micOn;setMicOn(next);streamRef.current?.getAudioTracks().forEach(track=>{track.enabled=next;});}
 function toggleCamera(){if(cameraOn){streamRef.current?.getTracks().forEach(track=>track.stop());streamRef.current=null;setCameraOn(false);if(videoRef.current)videoRef.current.srcObject=null;}else void startCamera();}
 async function switchCamera(){const next=facing==="user"?"environment":"user";setFacing(next);if(cameraOn)await startCamera(next);}
 return <section className="nlh-camera-card" aria-label="Prévia da câmera">
  <header><h2>Sua câmera</h2><span className="nlh-preview-status"><i/>Pré-visualização</span></header>
  <div className={`nlh-camera-view ${cameraOn?"is-active":""}`}><video ref={videoRef} autoPlay muted playsInline aria-label="Prévia da câmera"/>{!cameraOn&&<div className="nlh-camera-placeholder"><Glyph name="camera"/><span>Prévia da câmera</span><button type="button" onClick={()=>void startCamera()}>Ativar câmera</button></div>}{error&&<p className="nlh-camera-error" role="status">{error}</p>}</div>
  <footer className="nlh-camera-tools">
   <button type="button" className={!micOn?"is-off":""} aria-label={micOn?"Desativar microfone":"Ativar microfone"} aria-pressed={micOn} onClick={toggleMic}><Glyph name="mic"/></button>
   <button type="button" className={!cameraOn?"is-off":""} aria-label={cameraOn?"Desativar câmera":"Ativar câmera"} aria-pressed={cameraOn} onClick={toggleCamera}><Glyph name="camera"/></button>
   <button type="button" aria-label="Alternar câmera frontal e traseira" onClick={()=>void switchCamera()}><Glyph name="switch"/></button>
   <button type="button" className="nlh-settings-button" aria-label="Configurações da câmera" aria-expanded={settingsOpen} onClick={()=>setSettingsOpen(value=>!value)}><Glyph name="sliders"/></button>
  </footer>
  {settingsOpen&&<div className="nlh-camera-settings"><span>Orientação da câmera</span><button type="button" onClick={()=>void startCamera("user")}>Frontal</button><button type="button" onClick={()=>void startCamera("environment")}>Traseira</button></div>}
 </section>;
}
export function LiveModeSetup({onStart}:SetupProps){
 const [mode,setMode]=useState<NexoraLiveMode>("traditional");const [audience,setAudience]=useState<"public"|"participants">("public");const [personalizeOpen,setPersonalizeOpen]=useState(false);const [joinOpen,setJoinOpen]=useState(false);const [joinId,setJoinId]=useState("");const [notice,setNotice]=useState("");const [detailsOpen,setDetailsOpen]=useState<string|null>(null);
 useEffect(()=>{
  const root=document.documentElement;const body=document.body;
  const previous={rootOverflow:root.style.overflow,rootHeight:root.style.height,bodyOverflow:body.style.overflow,bodyHeight:body.style.height,bodyOverscroll:body.style.overscrollBehavior,bodyPosition:body.style.position,bodyWidth:body.style.width};
  window.scrollTo({top:0,left:0,behavior:"instant"});
  root.style.overflow="hidden";root.style.height="100%";
  body.style.overflow="hidden";body.style.height="100%";body.style.overscrollBehavior="none";
  body.style.position="fixed";body.style.width="100%";
  return ()=>{
   root.style.overflow=previous.rootOverflow;root.style.height=previous.rootHeight;
   body.style.overflow=previous.bodyOverflow;body.style.height=previous.bodyHeight;
   body.style.overscrollBehavior=previous.bodyOverscroll;body.style.position=previous.bodyPosition;body.style.width=previous.bodyWidth;
  };
 },[]);
 return <main className={`nlh-setup ${personalizeOpen?"is-personalizing":""}`}>
  <div className="nlh-aurora nlh-aurora-a"/><div className="nlh-aurora nlh-aurora-b"/>
  <header className="nlh-header"><div className="nlh-brand"><span className="nlh-brand-n">N</span><strong>NEXORA LIVE</strong></div><button type="button" aria-label="Configurações da Nexora LIVE" onClick={()=>setNotice("As configurações gerais da LIVE serão organizadas nesta área.")}><Glyph name="settings"/></button></header>
  {!personalizeOpen?<><CameraPreview/>
   <div className="nlh-primary-actions"><button type="button" className="nlh-start-button" onClick={()=>onStart(mode,audience)}><Glyph name="broadcast"/><strong>Iniciar LIVE</strong></button><button type="button" className="nlh-customize-button" onClick={()=>setPersonalizeOpen(true)}><Glyph name="sliders"/><strong>Personalizar</strong></button></div>
   <section className="nlh-join-section"><h2>Entrar em uma LIVE</h2>
    <button type="button" className="nlh-join-row" onClick={()=>{setJoinOpen(value=>!value);setNotice("");}}><Glyph name="key"/><span>Acessar por ID</span><Glyph name="chevron"/></button>
    {joinOpen&&<div className="nlh-join-form"><input value={joinId} onChange={event=>setJoinId(event.target.value)} placeholder="Digite o ID da LIVE" aria-label="ID da LIVE"/><button type="button" disabled={!joinId.trim()} onClick={()=>setNotice("A entrada por ID será ativada quando as sessões reais de transmissão estiverem conectadas.")}>Continuar</button></div>}
    <button type="button" className="nlh-join-row" onClick={()=>setNotice("A entrada anônima ficará disponível quando as sessões reais de transmissão estiverem conectadas.")}><Glyph name="user"/><span>Entrar anonimamente</span><Glyph name="chevron"/></button>
    {notice&&<p className="nlh-notice" role="status">{notice}</p>}
   </section>
  </>:<section className="nlh-personalize"><header className="nlh-personalize-heading"><button type="button" aria-label="Voltar" onClick={()=>setPersonalizeOpen(false)}>‹</button><div><small>FORMATO DA TRANSMISSÃO</small><h2>Personalizar LIVE</h2></div></header>
   <div className="nlh-mode-list">{modes.map(item=><div key={item.id} className={`nlh-mode-row nlh-mode-${item.id} ${mode===item.id?"is-selected":""}`}><button type="button" className="nlh-mode-select" aria-pressed={mode===item.id} onClick={()=>{setMode(item.id);setDetailsOpen(null);}}><span className="nlh-mode-copy"><small className="nlh-mode-number">{String(modes.findIndex(entry=>entry.id===item.id)+1).padStart(2,"0")}</small><strong>{item.title}</strong><small className="nlh-mode-description">{item.description}</small></span><span className="nlh-mode-divider"/><span className="nlh-mode-symbol"><ModeGlyph mode={item.id}/></span><span className="nlh-mode-check" aria-hidden="true">{mode===item.id?"✓":""}</span></button><button type="button" className="nlh-detail-trigger" aria-label={`Saiba mais sobre ${item.title}`} aria-expanded={detailsOpen===item.id} onClick={()=>setDetailsOpen(current=>current===item.id?null:item.id)}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg></button>{detailsOpen===item.id&&<p className="nlh-inline-detail">{item.description} <span>{item.id==="friendship"?"Os espaços e participantes serão organizados antes de iniciar.":item.id==="anonymous"?"A identidade de exibição terá proteção adicional.":item.id==="community"?"A organização dos espaços acompanha o formato da comunidade.":"Uma experiência individual com os controles essenciais."}</span></p>}</div>)}</div>
   <div className="nlh-personalize-options"><span>QUEM PODE ASSISTIR?</span><div><button type="button" className={`nlh-audience-choice ${audience==="public"?"active":""}`} aria-pressed={audience==="public"} onClick={()=>{setAudience("public");setDetailsOpen(null);}}><span className="nlh-audience-icon"><PrivacyGlyph kind="public"/></span><strong>Pública</strong><small>Aberta ao público</small><i>{audience==="public"?"Selecionada":""}</i></button><button type="button" className={`nlh-audience-choice nlh-audience-restricted ${audience==="participants"?"active":""}`} aria-pressed={audience==="participants"} onClick={()=>{setAudience("participants");setDetailsOpen(null);}}><span className="nlh-audience-icon"><PrivacyGlyph kind="restricted"/></span><strong>Restrita</strong><small>Acesso limitado</small><i>{audience==="participants"?"Selecionada":""}</i></button></div><button type="button" className="nlh-detail-trigger nlh-audience-info" aria-label="Saiba mais sobre privacidade" aria-expanded={detailsOpen==="audience"} onClick={()=>setDetailsOpen(current=>current==="audience"?null:"audience")}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg><span>Entenda as opções de privacidade</span></button>{detailsOpen==="audience"&&<p className="nlh-inline-detail">{audience==="public"?"Na opção pública, a audiência e os perfis de espectadores podem aparecer durante a transmissão.":"Na opção restrita, os perfis e o contador público de espectadores ficam ocultos."}</p>}</div>
   <div className={`nlh-selection-note nlh-note-${mode} nlh-note-${audience}`}><span className="nlh-note-icon">{audience==="public"?<PrivacyGlyph kind="public"/>:<PrivacyGlyph kind="restricted"/>}</span><div><strong>{audience==="public"?"Sua LIVE será pública":"Sua LIVE será restrita"}</strong><small>{mode==="traditional"?"Formato individual":mode==="friendship"?"Encontro em vídeo":mode==="anonymous"?"Identidade protegida":"Transmissão em comunidade"} · {audience==="public"?"Acesso aberto":"Acesso limitado"}</small></div><button type="button" className="nlh-detail-trigger" aria-label="Ver detalhes da configuração" aria-expanded={detailsOpen==="summary"} onClick={()=>setDetailsOpen(current=>current==="summary"?null:"summary")}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg></button>{detailsOpen==="summary"&&<p className="nlh-inline-detail">Você poderá revisar o formato e a privacidade antes de iniciar. As opções de audiência serão respeitadas durante a LIVE.</p>}</div>
   <button type="button" className="nlh-confirm-mode" onClick={()=>setPersonalizeOpen(false)}>Confirmar formato</button>
  </section>}
  <div className="nlh-toast" role="status" aria-live="polite">{notice}</div>
 </main>;
}
