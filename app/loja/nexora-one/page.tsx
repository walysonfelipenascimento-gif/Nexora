"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

const gallery = [
  { src: "https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=1500&q=90", alt: "Jato executivo em voo sobre as nuvens" },
  { src: "https://images.unsplash.com/photo-1474302770737-173ee21bab63?auto=format&fit=crop&w=1200&q=85", alt: "Interior de cabine de aeronave executiva" },
  { src: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=85", alt: "Aeronave executiva no céu ao entardecer" },
];

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function NexoraOnePage() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [passengers, setPassengers] = useState("2");
  const [hours, setHours] = useState("2");
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const estimate = useMemo(() => Number(hours || 0) * 95000, [hours]);

  function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className="one-page">
      <style jsx global>{`
        .one-page{min-height:100dvh;background:#05070d;color:#f5f7ff;padding:18px 16px 60px;font-family:Inter,system-ui,sans-serif}
        .one-wrap{width:min(1120px,100%);margin:0 auto}
        .one-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
        .one-brand{font-size:18px;font-weight:900;letter-spacing:1.8px;background:linear-gradient(90deg,#e7faff,#5bdcff,#a98aff);background-clip:text;color:transparent}
        .one-back{color:#b9c8dc;text-decoration:none;font-size:12px}
        .one-hero{position:relative;overflow:hidden;min-height:410px;border:1px solid #b9dfff38;border-radius:26px;padding:clamp(24px,5vw,54px);display:flex;flex-direction:column;justify-content:flex-end;background:radial-gradient(ellipse at 78% 8%,#7e55ff55,transparent 32%),radial-gradient(ellipse at 15% 100%,#00c9e855,transparent 42%),linear-gradient(130deg,#101827,#070b14 55%,#171126)}
        .one-hero:after{content:"N";position:absolute;right:7%;top:4%;font-size:clamp(170px,38vw,390px);font-weight:1000;font-style:italic;line-height:1;color:#ffffff09;pointer-events:none}
        .one-eyebrow{position:relative;z-index:1;color:#8deaff;font-size:10px;font-weight:900;letter-spacing:3px}
        .one-hero h1{position:relative;z-index:1;font-size:clamp(44px,9vw,86px);line-height:.94;letter-spacing:-4px;margin:14px 0}
        .one-hero h1 span{background:linear-gradient(100deg,#f4fbff,#72dfff 45%,#b18aff);background-clip:text;color:transparent}
        .one-hero p{position:relative;z-index:1;max-width:540px;color:#c1ccdc;font-size:14px;line-height:1.8}
        .one-jet{position:relative;z-index:1;margin-top:24px;width:100%;height:180px;object-fit:cover;object-position:center 54%;border-radius:17px;border:1px solid #d5eaff35;filter:saturate(.72) contrast(1.08)}
        .one-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0 28px}
        .one-stat{padding:17px;border:1px solid #ffffff18;border-radius:15px;background:linear-gradient(145deg,#131d2c,#0b101b)}
        .one-stat b{display:block;font-size:20px;color:#9cecff}.one-stat small{color:#9baac0;font-size:10px}
        .one-section{margin:30px 0}.one-heading{font-size:23px;margin:0 0 8px;letter-spacing:-.6px}.one-muted{color:#aab8ca;font-size:12px;line-height:1.75}
        .one-gallery{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:10px}
        .one-gallery img{width:100%;height:190px;object-fit:cover;border-radius:15px;border:1px solid #ffffff20}
        .one-card{padding:20px;border:1px solid #ffffff1c;border-radius:19px;background:linear-gradient(145deg,#131c2a,#0b101b)}
        .one-form{display:grid;grid-template-columns:1fr 1fr;gap:13px;margin-top:18px}
        .one-field{display:grid;gap:7px;color:#d7e2f1;font-size:11px;font-weight:750}
        .one-field input,.one-field select,.one-field textarea{width:100%;box-sizing:border-box;border:1px solid #ffffff24;border-radius:10px;padding:12px;background:#080e18;color:#f5f7ff;font:inherit;font-size:12px;outline:none}
        .one-field input:focus,.one-field select:focus,.one-field textarea:focus{border-color:#66dcff;box-shadow:0 0 0 3px #49cfff18}
        .one-wide{grid-column:1/-1}
        .one-price{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:16px 0;border-top:1px solid #ffffff18;margin-top:12px}
        .one-price strong{font-size:23px;color:#c6a6ff}
        .one-submit{width:100%;border:0;border-radius:12px;padding:15px;background:linear-gradient(100deg,#00c8ed,#425bff 55%,#a12cff);color:white;font-weight:900;font-size:13px;cursor:pointer}
        .one-notice{margin-top:14px;padding:14px;border:1px solid #4fdcff55;border-radius:12px;background:#102337;color:#c8f6ff;font-size:12px;line-height:1.7}
        .one-foot{border-top:1px solid #ffffff16;margin-top:32px;padding-top:18px;color:#7f8da3;font-size:10px;line-height:1.7}
        @media(max-width:650px){.one-hero{min-height:350px;padding:22px}.one-hero h1{letter-spacing:-2px}.one-jet{height:145px}.one-stats{gap:7px}.one-stat{padding:12px}.one-stat b{font-size:16px}.one-stat small{font-size:9px}.one-gallery{grid-template-columns:1fr 1fr}.one-gallery img:first-child{grid-column:1/-1;height:190px}.one-gallery img{height:130px}.one-form{grid-template-columns:1fr}.one-wide{grid-column:auto}}
      `}</style>

      <div className="one-wrap">
        <header className="one-top">
          <div className="one-brand">NEXORA ONE</div>
          <Link className="one-back" href="/loja">← Voltar à Nexora Loja</Link>
        </header>

        <section className="one-hero">
          <span className="one-eyebrow">NEXORA EXCLUSIVE · PRIVATE AVIATION</span>
          <h1>Seu próximo destino.<br /><span>Seu próprio céu.</span></h1>
          <p>Uma experiência de aviação executiva com solicitação de fretamento exclusivo, planejamento de rota e atendimento dedicado.</p>
          <img className="one-jet" src="https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=1800&q=90" alt="Aeronave executiva em voo" />
        </section>

        <section className="one-stats" aria-label="Características da experiência">
          <div className="one-stat"><b>Até 14</b><small>passageiros · capacidade planejada</small></div>
          <div className="one-stat"><b>100%</b><small>fretamento da aeronave</small></div>
          <div className="one-stat"><b>ONE</b><small>atendimento exclusivo</small></div>
        </section>

        <section className="one-section">
          <h2 className="one-heading">Uma experiência Nexora</h2>
          <p className="one-muted">A identidade visual prevista é preta, com pintura externa inspirada na aurora Nexora em tons de ciano, azul, violeta e magenta. As imagens abaixo são referências ilustrativas de aviação executiva, não fotografias de uma aeronave Nexora já contratada.</p>
          <div className="one-gallery" style={{ marginTop: 15 }}>
            {gallery.map((item) => <img key={item.src} src={item.src} alt={item.alt} loading="lazy" />)}
          </div>
        </section>

        <section className="one-section one-card">
          <h2 className="one-heading">Solicitar cotação exclusiva</h2>
          <p className="one-muted">Informe os dados iniciais da viagem. A estimativa é apenas ilustrativa; disponibilidade, aeronave, rota, taxas e valor final dependem de cotação e confirmação operacional.</p>
          <form className="one-form" onSubmit={submitRequest}>
            <label className="one-field">Origem<input required value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="Cidade ou aeroporto" /></label>
            <label className="one-field">Destino<input required value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Cidade ou aeroporto" /></label>
            <label className="one-field">Data pretendida<input required type="date" min={new Date().toISOString().slice(0,10)} value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label className="one-field">Passageiros<select value={passengers} onChange={(e) => setPassengers(e.target.value)}>{Array.from({ length: 14 }, (_, i) => <option key={i + 1} value={String(i + 1)}>{i + 1} {i === 0 ? "passageiro" : "passageiros"}</option>)}</select></label>
            <label className="one-field">Horas estimadas de voo<input required type="number" min="1" max="24" step="1" value={hours} onChange={(e) => setHours(e.target.value)} /></label>
            <label className="one-field">Contato para retorno<input required value={contact} onChange={(e) => setContact(e.target.value)} placeholder="E-mail ou telefone" /></label>
            <label className="one-field one-wide">Observações<textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Bagagens, horários flexíveis, necessidades de acessibilidade..." /></label>
            <div className="one-price one-wide"><span className="one-muted">Referência ilustrativa · R$ 95.000 por hora</span><strong>{money(estimate)}</strong></div>
            <div className="one-wide"><button className="one-submit" type="submit">Preparar solicitação de cotação →</button></div>
          </form>
          {submitted && <div className="one-notice" role="status"><b>Solicitação preparada nesta tela.</b><br />Rota: {origin} → {destination}<br />Data: {date} · Passageiros: {passengers} · Horas estimadas: {hours}<br />Estimativa ilustrativa: {money(estimate)}<br />Contato informado: {contact}<br />{notes ? "Observações: " + notes : ""}<br /><br />Esta etapa ainda não envia a solicitação para uma empresa de aviação nem confirma reserva, pagamento ou disponibilidade. O pedido está apenas organizado para revisão.</div>}
        </section>

        <footer className="one-foot">NEXORA ONE · Parte do universo Nexora Loja. Serviço sujeito à contratação de operador aéreo autorizado, disponibilidade, regras de segurança e confirmação formal. Não há aeronave, voo ou reserva confirmados por esta demonstração.</footer>
      </div>
    </main>
  );
}
