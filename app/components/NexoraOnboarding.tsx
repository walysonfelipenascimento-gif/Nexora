"use client";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../lib/supabase";
import { signUpNexora } from "../../lib/reelsRepository";
import "./NexoraOnboarding.css";
import "./NexoraOnboardingExact.css";

type Stage="signup"|"creating"|"profile"|"interests"|"people"|"stores"|"contacts"|"notifications"|"preparing"|"welcome"|"verify";
const interestsList=[["Tecnologia","▦"],["Jogos","🎮"],["Música","♫"],["Esportes","⚽"],["Cinema e séries","▣"],["Moda","♧"],["Arte","✿"],["Educação","▤"],["Entretenimento","✧"],["Empreendedorismo","↗"],["Fotografia","◉"],["Ciência","⚛"]];
const people=[{name:"Neymar Jr.",handle:"@neymarjr",category:"Esporte",initials:"NJ"},{name:"Anitta",handle:"@anitta",category:"Música",initials:"A"},{name:"Felipe Neto",handle:"@felipeneto",category:"Criador",initials:"FN"},{name:"Whindersson Nunes",handle:"@whindersson",category:"Entretenimento",initials:"WN"},{name:"Rebeca Andrade",handle:"@rebecaandrade",category:"Esporte",initials:"RA"},{name:"Alok",handle:"@alok",category:"Música",initials:"AL"}];
const stores=[{name:"Nexora Store",category:"Tecnologia",symbol:"N"},{name:"Urban Style",category:"Moda",symbol:"U"},{name:"Play Universe",category:"Games",symbol:"P"},{name:"Casa & Design",category:"Decoração",symbol:"C"}];
export default function NexoraOnboarding(){
 const router=useRouter();
 const [stage,setStage]=useState<Stage>("signup");
 const [fullName,setFullName]=useState("");const [username,setUsername]=useState("");const [email,setEmail]=useState("");const [birthDate,setBirthDate]=useState("");const [password,setPassword]=useState("");const [confirmPassword,setConfirmPassword]=useState("");const [accepted,setAccepted]=useState(false);
 const [error,setError]=useState("");const [demoMode,setDemoMode]=useState(false);const [displayName,setDisplayName]=useState("");const [bio,setBio]=useState("");const [avatar,setAvatar]=useState("");
 const [interests,setInterests]=useState<string[]>([]);const [followed,setFollowed]=useState<string[]>([]);const [followedStores,setFollowedStores]=useState<string[]>([]);const [contacts,setContacts]=useState(false);const [notifications,setNotifications]=useState(false);const [progress,setProgress]=useState(0);
 const stageIndex=useMemo(()=>({signup:0,creating:0,verify:0,profile:1,interests:2,people:3,stores:4,contacts:5,notifications:5,preparing:6,welcome:6}[stage]),[stage]);
 const isDemo=demoMode||!getSupabaseBrowserClient();
 function go(next:Stage){setError("");setStage(next);}
 function toggle(value:string,list:string[],setter:(next:string[])=>void){setter(list.includes(value)?list.filter(item=>item!==value):[...list,value]);}
 async function submitSignup(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setError("");
  if(password.length<8){setError("Use uma senha com pelo menos 8 caracteres.");return;}
  if(password!==confirmPassword){setError("As senhas não coincidem.");return;}
  if(!accepted){setError("Aceite os Termos de Uso e a Política de Privacidade para continuar.");return;}
  if(!birthDate){setError("Informe sua data de nascimento.");return;}
  const born=new Date(birthDate+"T00:00:00");const now=new Date();let age=now.getFullYear()-born.getFullYear();if(now.getMonth()<born.getMonth()||(now.getMonth()===born.getMonth()&&now.getDate()<born.getDate()))age--;
  if(age<13||age>120){setError("Confira a data de nascimento. A Nexora está disponível a partir de 13 anos.");return;}
  if(username.trim().length<3){setError("O nome de usuário precisa ter pelo menos 3 caracteres.");return;}
  setStage("creating");
  try{
   if(getSupabaseBrowserClient()){
    const result=await signUpNexora(email,password,username,fullName);
    if(result.needsEmailConfirmation){setStage("verify");return;}
    setDemoMode(false);
   }else{
    setDemoMode(true);
    try{sessionStorage.setItem("nexora-onboarding-demo","1");sessionStorage.setItem("nexora-demo-name",fullName);sessionStorage.setItem("nexora-demo-username",username);}catch{}
   }
   setDisplayName(fullName);window.setTimeout(()=>setStage("profile"),1100);
  }catch(cause){setError(cause instanceof Error?cause.message:"Não foi possível criar a conta.");setStage("signup");}
 }
 function finish(){
  try{localStorage.setItem("nexora-onboarding-preferences",JSON.stringify({interests,followed,followedStores,contacts,notifications,displayName,username,bio,avatar,demoMode}));}catch{}
  setProgress(0);setStage("preparing");let value=0;
  const timer=window.setInterval(()=>{value=Math.min(100,value+10);setProgress(value);if(value>=100){window.clearInterval(timer);window.setTimeout(()=>setStage("welcome"),400);}},115);
 }
 return <main className="nx-onboarding"><div className="nx-nebula"/><div className="nx-stars"/>
  <header className="nx-onboarding-top"><Link href="/" className="nx-back">← <span>Voltar à Nexora</span></Link>{!["signup","creating","verify","preparing","welcome"].includes(stage)&&<span className="nx-step-count">{stageIndex+1} de 7</span>}</header>
  <section className="nx-onboarding-shell">
   {!["signup","creating","verify","preparing","welcome"].includes(stage)&&<div className="nx-progress"><div style={{width:((stageIndex+1)/7*100)+"%"}}/></div>}
   {stage==="signup"&&<div className="nx-signup-layout"><div className="nx-signup-brand"><div className="nx-logo">N</div><span>NEXORA</span><small>Conectando pessoas, marcas e oportunidades.</small><div className="nx-orbit"/></div><div className="nx-signup-form"><div className="nx-eyebrow">SEU UNIVERSO COMEÇA AQUI</div><h1>Criar conta</h1><p>Faça parte da Nexora.</p>
    <form onSubmit={submitSignup}>
     <label>Nome completo<input value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Seu nome completo" autoComplete="name" maxLength={80} required/></label>
     <label>Nome de usuário (@)<input value={username} onChange={e=>setUsername(e.target.value.replace(/[^a-zA-Z0-9_.]/g,"").slice(0,30))} placeholder="seuusuario" autoComplete="username" minLength={3} maxLength={30} required/></label>
     <label>E-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@exemplo.com" autoComplete="email" required/></label>
     <label>Senha<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo de 8 caracteres" autoComplete="new-password" minLength={8} required/></label>
     <label>Confirmar senha<input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Digite a senha novamente" autoComplete="new-password" required/></label>
     <label>Data de nascimento<input type="date" value={birthDate} onChange={e=>setBirthDate(e.target.value)} max={new Date().toISOString().slice(0,10)} required/></label>
     <label className="nx-consent"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/><span>Concordo com os <a href="/termos" target="_blank" rel="noreferrer">Termos de Uso</a> e a <a href="/privacidade" target="_blank" rel="noreferrer">Política de Privacidade</a>.</span></label>
     {error&&<div className="nx-error" role="alert">{error}</div>}
     <button className="nx-primary" type="submit">Criar conta <span>→</span></button>
    </form>
    <div className="nx-or"><span>ou</span></div><div className="nx-provider-row"><button type="button" disabled>G</button><button type="button" disabled>●</button><button type="button" disabled>✦</button></div>
    <div className="nx-auth-switch">Já tem uma conta? <Link href="/entrar">Entrar</Link></div><div className="nx-guest-note"><Link href="/">Explorar a Nexora sem criar conta</Link></div>
   </div></div>}
   {stage==="creating"&&<div className="nx-cinematic"><div className="nx-portal"><span>N</span></div><h1>Estamos preparando<br/>seu universo...</h1><div className="nx-loading-line"><i/></div><p>Conectando os primeiros pontos.</p></div>}
   {stage==="verify"&&<div className="nx-centered"><div className="nx-icon-orb">✉</div><div className="nx-eyebrow">QUASE LÁ</div><h1>Confirme seu e-mail</h1><p>Enviamos uma mensagem para <strong>{email}</strong>. Confirme o endereço e depois entre na Nexora.</p><Link className="nx-primary nx-link-button" href="/entrar">Ir para entrar</Link><Link className="nx-text-link" href="/">Explorar sem conta</Link></div>}
   {stage==="profile"&&<div className="nx-step-content"><div className="nx-eyebrow">ETAPA 02 · IDENTIDADE</div><h1>Personalize seu perfil</h1><p>Deixe sua conta ainda mais sua.</p><label className="nx-avatar-picker"><input type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];if(file)setAvatar(URL.createObjectURL(file));}}/>{avatar?<img src={avatar} alt="Prévia da foto de perfil"/>:<span>◎</span>}<b>Alterar foto</b></label><label>Nome de exibição<input value={displayName} onChange={e=>setDisplayName(e.target.value)} maxLength={80}/></label><label>Bio (opcional)<textarea value={bio} onChange={e=>setBio(e.target.value)} placeholder="Fale sobre você..." maxLength={160}/></label><label>Nome de usuário<input value={username} readOnly/></label><button className="nx-primary" onClick={()=>go("interests")}>Continuar <span>→</span></button><button className="nx-skip" onClick={()=>go("interests")}>Pular por enquanto</button></div>}
   {stage==="interests"&&<div className="nx-step-content"><div className="nx-eyebrow">ETAPA 03 · SEU MUNDO</div><h1>Escolha seus interesses</h1><p>O que você mais gosta? Selecione quantos quiser.</p><div className="nx-interest-grid">{interestsList.map(([name,icon])=><button key={name} className={interests.includes(name)?"selected":""} onClick={()=>toggle(name,interests,setInterests)}><span>{icon}</span><b>{name}</b>{interests.includes(name)&&<i>✓</i>}</button>)}</div><button className="nx-primary" onClick={()=>go("people")}>Continuar <span>→</span></button><button className="nx-skip" onClick={()=>go("people")}>Pular</button></div>}
   {stage==="people"&&<div className="nx-step-content nx-wide"><div className="nx-eyebrow">ETAPA 04 · COMUNIDADE</div><h1>Descubra pessoas incríveis</h1><p>Siga perfis que combinam com você.</p><div className="nx-category-pills"><span>Todos</span><span>Artistas</span><span>Criadores</span><span>Atletas</span></div><div className="nx-people-grid">{people.map(person=><article key={person.handle} className="nx-person"><div className="nx-avatar">{person.initials}</div><div className="nx-person-copy"><b>{person.name}</b><small>{person.handle}</small><small>{person.category} · perfil demonstrativo</small></div><button className={followed.includes(person.handle)?"following":""} onClick={()=>toggle(person.handle,followed,setFollowed)}>{followed.includes(person.handle)?"Seguindo":"Seguir"}</button></article>)}</div><button className="nx-primary" onClick={()=>go("stores")}>Continuar <span>→</span></button><button className="nx-skip" onClick={()=>go("stores")}>Pular</button></div>}
   {stage==="stores"&&<div className="nx-step-content"><div className="nx-eyebrow">ETAPA 05 · NEXORA LOJA</div><h1>Conheça a Nexora Loja</h1><p>Moda, tecnologia e tudo o que combina com você.</p><div className="nx-store-hero"><div className="nx-product-art">✦</div><div><small>DESTAQUE DE DEMONSTRAÇÃO</small><b>Descubra novas marcas</b><span>Produtos, lojas e oportunidades em um só lugar.</span></div></div><div className="nx-store-grid">{stores.map(store=><button key={store.name} className={followedStores.includes(store.name)?"selected":""} onClick={()=>toggle(store.name,followedStores,setFollowedStores)}><i>{store.symbol}</i><b>{store.name}</b><small>{store.category}</small><span>{followedStores.includes(store.name)?"Seguindo":"Conhecer +"}</span></button>)}</div><button className="nx-primary" onClick={()=>go("contacts")}>Continuar <span>→</span></button><button className="nx-skip" onClick={()=>go("contacts")}>Pular</button></div>}
   {stage==="contacts"&&<div className="nx-centered"><div className="nx-icon-orb">⌕</div><div className="nx-eyebrow">ETAPA 06 · CONEXÕES</div><h1>Encontre seus contatos</h1><p>Descubra quem você já conhece na Nexora. Você decide se deseja compartilhar seus contatos.</p><label className="nx-toggle"><input type="checkbox" checked={contacts} onChange={e=>setContacts(e.target.checked)}/><span>Quero receber sugestões de contatos</span></label><button className="nx-primary" onClick={()=>go("notifications")}>Continuar <span>→</span></button><button className="nx-skip" onClick={()=>go("notifications")}>Pular</button><small className="nx-privacy-note">Nenhum contato será acessado sem sua autorização no dispositivo.</small></div>}
   {stage==="notifications"&&<div className="nx-centered"><div className="nx-icon-orb">♧</div><div className="nx-eyebrow">ETAPA 06 · ATUALIZAÇÕES</div><h1>Notificações</h1><p>Fique por dentro de novidades, mensagens e interações importantes.</p><label className="nx-toggle"><input type="checkbox" checked={notifications} onChange={e=>setNotifications(e.target.checked)}/><span>Quero ativar notificações</span></label><button className="nx-primary" onClick={finish}>Concluir <span>→</span></button><button className="nx-skip" onClick={finish}>Agora não</button><small className="nx-privacy-note">A permissão do celular só será solicitada quando o recurso estiver conectado.</small></div>}
   {stage==="preparing"&&<div className="nx-cinematic"><div className="nx-portal"><span>N</span></div><h1>Preparando sua<br/>experiência...</h1><div className="nx-loading-line"><i style={{width:progress+"%"}}/></div><p>{progress}% · Organizando seu universo Nexora.</p></div>}
   {stage==="welcome"&&<div className="nx-centered nx-welcome"><div className="nx-logo">N</div><div className="nx-eyebrow">SEU UNIVERSO COMEÇA AGORA</div><h1>Olá, seja bem-vindo à<br/><strong>Nexora!</strong></h1><div className="nx-welcome-avatar">{displayName.trim().slice(0,1).toUpperCase()||"N"}</div><b>{displayName||fullName}</b><small>@{username}</small><p>Sua jornada começa agora.</p>{isDemo&&<div className="nx-demo-alert">Modo de demonstração: o fluxo foi testado, mas nenhuma conta real foi criada enquanto a autenticação estiver desativada.</div>}<button className="nx-primary" onClick={()=>router.push("/")}>Vamos lá! <span>→</span></button></div>}
  </section>
 </main>;
}
