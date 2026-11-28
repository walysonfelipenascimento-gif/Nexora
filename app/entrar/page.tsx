"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signInNexora } from "../../lib/reelsRepository";
import "./auth.css";
export default function EntrarPage(){
 const router=useRouter();const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);setError("");try{await signInNexora(email,password);router.push("/");}catch(cause){setError(cause instanceof Error?cause.message:"Não foi possível entrar. Tente novamente.");}finally{setBusy(false);}}
 return <main className="nx-auth-page"><Link href="/" className="nx-auth-back">← Voltar à Nexora</Link><section className="nx-auth-card"><div className="nx-auth-mark">N</div><div className="nx-auth-brand">NEXORA</div><h1>Entre na sua conta</h1><p>Seu universo de conexões está esperando por você.</p><form onSubmit={submit}><label>E-mail</label><input type="email" autoComplete="email" placeholder="voce@exemplo.com" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Senha</label><input type="password" autoComplete="current-password" placeholder="Sua senha" value={password} onChange={e=>setPassword(e.target.value)} required/>{error&&<div className="nx-auth-error" role="alert">{error}</div>}<button disabled={busy}>{busy?"Entrando…":"Entrar"}</button></form><div className="nx-auth-or">ou</div><Link className="nx-auth-demo" href="/">Explorar sem conta</Link><div className="nx-auth-footer">Não tem uma conta? <Link href="/cadastro">Criar conta</Link></div></section></main>;
}
