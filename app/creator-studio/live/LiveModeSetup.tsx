"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { getNexoraCameraStream } from "../../../lib/nexora/camera";
import "./live-modes.css";
import "./live-home.css";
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
 const common={fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
 if(mode==="traditional")return <svg viewBox="0 0 32 32" aria-hidden="true" {...common}><path d="M16 3v5m0 16v5M3 16h5m16 0h5"/><circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="4"/></svg>;
 if(mode==="friendship")return <svg viewBox="0 0 32 32" aria-hidden="true" {...common}><rect x="2.5" y="4" width="12" height="24" rx="3"/><rect x="17.5" y="4" width="12" height="24" rx="3"/><circle cx="8.5" cy="12" r="2.5"/><circle cx="23.5" cy="12" r="2.5"/><path d="M5 22c.7-3 6.3-3 7 0m8 0c.7-3 6.3-3 7 0"/></svg>;
 if(mode==="anonymous")return <svg viewBox="0 0 32 32" aria-hidden="true" {...common}><path d="M4 13c2-5.5 6-8.5 12-8.5S26 7.5 28 13l-2 2H6z"/><path d="M7 15v4a9 9 0 0 0 18 0v-4M11 19h.01M21 19h.01M13 24h6"/></svg>;
 return <svg viewBox="0 0 32 32" aria-hidden="true" {...common}><circle cx="16" cy="16" r="4"/><circle cx="16" cy="5" r="2.2"/><circle cx="27" cy="16" r="2.2"/><circle cx="16" cy="27" r="2.2"/><circle cx="5" cy="16" r="2.2"/><path d="m9 9 4 4m6 6 4 4m0-14-4 4m-6 6-4 4"/></svg>;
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
 const [mode,setMode]=useState<NexoraLiveMode>("traditional");const [audience,setAudience]=useState<"public"|"participants">("public");const [personalizeOpen,setPersonalizeOpen]=useState(false);const [joinOpen,setJoinOpen]=useState(false);const [joinId,setJoinId]=useState("");const [notice,setNotice]=useState("");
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
   <div className="nlh-mode-list">{modes.map(item=><button type="button" key={item.id} className={mode===item.id?"is-selected":""} onClick={()=>setMode(item.id)}><span className="nlh-mode-symbol"><ModeGlyph mode={item.id}/></span><span className="nlh-mode-copy"><strong>{item.title}</strong><small>{item.description}</small></span><span className="nlh-mode-check">{mode===item.id?"✓":""}</span></button>)}</div>
   <div className="nlh-personalize-options"><span>QUEM PODE ASSISTIR?</span><div><button type="button" className={audience==="public"?"active":""} onClick={()=>setAudience("public")}>◎ Pública</button><button type="button" className={audience==="participants"?"active":""} onClick={()=>setAudience("participants")}>♙ Restrita</button></div></div>
   <button type="button" className="nlh-confirm-mode" onClick={()=>setPersonalizeOpen(false)}>Confirmar formato</button>
  </section>}
  <div className="nlh-toast" role="status" aria-live="polite">{notice}</div>
 </main>;
}
