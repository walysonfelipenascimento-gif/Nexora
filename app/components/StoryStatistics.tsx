"use client";

import { useMemo, type CSSProperties } from "react";

export type StoryStatisticsData = {
  views?: number | null;
  likes?: number | null;
  replies?: number | null;
  shares?: number | null;
  followers?: number | null;
  nonFollowers?: number | null;
};

type Props = {
  storyName: string;
  image: string;
  data: StoryStatisticsData;
  dataNote?: string;
};

function Metric({ label, value }: { label: string; value: number | null | undefined }) {
  const available = typeof value === "number" && Number.isFinite(value) && value >= 0;
  return <article className="nx-story-stat-metric">
    <strong>{available ? new Intl.NumberFormat("pt-BR").format(value) : "—"}</strong>
    <span>{label}</span>
  </article>;
}

export default function StoryStatistics({ storyName, image, data, dataNote = "Os indicadores são exibidos somente quando há dados disponíveis." }: Props) {
  const audience = useMemo(() => {
    const followers = data.followers;
    const nonFollowers = data.nonFollowers;
    if (typeof followers !== "number" || typeof nonFollowers !== "number" || followers < 0 || nonFollowers < 0 || followers + nonFollowers <= 0) return null;
    const total = followers + nonFollowers;
    return { followers: Math.round(followers / total * 100), nonFollowers: Math.round(nonFollowers / total * 100) };
  }, [data.followers, data.nonFollowers]);

  return <section className="nx-story-statistics" aria-label="Estatísticas do Story">
    <style jsx>{`
      .nx-story-statistics{display:grid;gap:20px;color:#f7f8ff}
      .nx-story-stat-intro{display:flex;align-items:center;gap:13px;min-width:0}
      .nx-story-stat-intro img{width:58px;height:78px;flex:none;object-fit:cover;border-radius:12px;background:#101522;border:1px solid #ffffff22}
      .nx-story-stat-intro strong{display:block;font-size:15px;overflow-wrap:anywhere}
      .nx-story-stat-intro small,.nx-story-stat-note{color:#9ba8c0;font-size:11px;line-height:1.55}
      .nx-story-stat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      .nx-story-stat-metric{min-width:0;padding:15px;border:1px solid #ffffff18;border-radius:15px;background:linear-gradient(145deg,#14243a,#17132b)}
      .nx-story-stat-metric strong{display:block;color:#a4f1ff;font-size:25px;line-height:1.2;font-variant-numeric:tabular-nums}
      .nx-story-stat-metric span{display:block;margin-top:5px;color:#cbd5e8;font-size:11px}
      .nx-story-stat-section h3{margin:0 0 11px;font-size:14px}
      .nx-story-stat-audience{display:flex;align-items:center;gap:16px;padding:15px;border:1px solid #ffffff18;border-radius:16px;background:linear-gradient(145deg,#101d30,#17132b)}
      .nx-story-stat-donut{width:88px;height:88px;flex:none;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#50dfff 0 var(--followers),#a47bff var(--followers) 100%)}
      .nx-story-stat-donut.is-empty{background:conic-gradient(#ffffff20 0 100%)}
      .nx-story-stat-donut span{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;background:#111426;color:#aab7ce;font-size:11px}
      .nx-story-stat-legend{display:grid;gap:8px;min-width:0;font-size:11px;color:#cbd5e8}
      .nx-story-stat-legend span{display:flex;align-items:center;gap:7px}
      .nx-story-stat-dot{width:8px;height:8px;border-radius:50%;background:#50dfff;flex:none}
      .nx-story-stat-dot.purple{background:#a47bff}
      @media(min-width:600px){.nx-story-stat-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
      @media(prefers-reduced-motion:no-preference){.nx-story-stat-metric{transition:border-color .18s ease,transform .18s ease}.nx-story-stat-metric:hover{transform:translateY(-2px);border-color:#68dfff55}}
    `}</style>
    <div className="nx-story-stat-intro">
      {image ? <img src={image} alt={`Miniatura do Story de ${storyName}`} loading="lazy" /> : <div aria-hidden="true" />}
      <div><strong>{storyName}</strong><small>Desempenho deste Story</small></div>
    </div>
    <section className="nx-story-stat-section">
      <h3>Visão geral</h3>
      <div className="nx-story-stat-grid">
        <Metric label="Visualizações" value={data.views} />
        <Metric label="Curtidas" value={data.likes} />
        <Metric label="Respostas" value={data.replies} />
        <Metric label="Compartilhamentos" value={data.shares} />
      </div>
    </section>
    <section className="nx-story-stat-section">
      <h3>Público alcançado</h3>
      <div className="nx-story-stat-audience">
        <div className={`nx-story-stat-donut${audience ? "" : " is-empty"}`} style={audience ? { "--followers": audience.followers + "%" } as CSSProperties : undefined}>
          <span>{audience ? "100%" : "—"}</span>
        </div>
        <div className="nx-story-stat-legend">
          <b>Seguidores e não seguidores</b>
          {audience ? <>
            <span><i className="nx-story-stat-dot" /> Seguidores · {audience.followers}%</span>
            <span><i className="nx-story-stat-dot purple" /> Não seguidores · {audience.nonFollowers}%</span>
          </> : <small>Distribuição ainda não disponível para este Story.</small>}
        </div>
      </div>
    </section>
    <p className="nx-story-stat-note">{dataNote}</p>
  </section>;
}
