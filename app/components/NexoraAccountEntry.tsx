"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./NexoraAccountEntry.css";
export default function NexoraAccountEntry() {
  const pathname = usePathname();
  if (pathname !== "/") return null;
  return <div className="nx-entry-strip"><span>Seu universo de conexões começa aqui.</span><div><Link href="/entrar">Entrar</Link><Link href="/cadastro" className="signup">Criar conta</Link></div></div>;
}
