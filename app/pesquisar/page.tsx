"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "../../lib/supabase";

type DiscoverTab = "Para você" | "Reels" | "Posts" | "Pessoas";
type DiscoverPost = {
  id: string;
  caption: string;
  image_url: string;
  post_type: "post" | "reel";
  media_type: "image" | "video" | null;
  created_at: string;
  profile: { username: string; display_name: string } | null;
  editorial?: boolean;
};

const tabs: DiscoverTab[] = ["Para você", "Reels", "Posts", "Pessoas"];

const editorialDiscoveries: DiscoverPost[] = [
  { id: "editorial-villa-01", caption: "Arquitetura italiana entre o verde da floresta. Uma seleção de inspiração da Nexora.", image_url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=88", post_type: "post", media_type: "image", created_at: "", profile: null, editorial: true },
  { id: "editorial-coast-02", caption: "Paisagens costeiras e águas cristalinas para inspirar a próxima viagem.", image_url: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1000&q=88", post_type: "post", media_type: "image", created_at: "", profile: null, editorial: true },
  { id: "editorial-residence-03", caption: "Residência contemporânea integrada à paisagem. Inspiração de arquitetura e design.", image_url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=88", post_type: "post", media_type: "image", created_at: "", profile: null, editorial: true },
  { id: "editorial-beach-04", caption: "Um refúgio à beira-mar, com horizonte aberto e luz natural.", image_url: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1000&q=88", post_type: "post", media_type: "image", created_at: "", profile: null, editorial: true },
  { id: "editorial-villa-05", caption: "Linhas elegantes, jardim amplo e arquitetura que conversa com a natureza.", image_url: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=88", post_type: "post", media_type: "image", created_at: "", profile: null, editorial: true },
  { id: "editorial-lake-06", caption: "Paisagem de montanha e água tranquila: inspiração para descobrir novos lugares.", image_url: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=88", post_type: "post", media_type: "image", created_at: "", profile: null, editorial: true },
];

function BellIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-2.5 7-2.5 9h17C20.5 16 18 16 18 9Z"/><path d="M9.5 21h5"/></svg>;
}
function SendIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 3-7.2 18-3.7-7.1L3 10.2 21 3Z"/><path d="M10.1 13.9 15 9"/></svg>;
}
function SearchIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>;
}
function MicIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.8" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2M9 21.2h6"/></svg>;
}

export default function PesquisarPage() {
  const [activeTab, setActiveTab] = useState<DiscoverTab>("Para você");
  const [query, setQuery] = useState("");
  const [posts, setPosts] = useState<DiscoverPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [voiceActive, setVoiceActive] = useState(false);
  const [openedPost, setOpenedPost] = useState<DiscoverPost | null>(null);

  useEffect(() => {
    let alive = true;
    async function loadPosts() {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        if (alive) { setPosts([]); setLoading(false); }
        return;
      }
      const { data, error } = await supabase
        .from("posts")
        .select("id,caption,image_url,media_type,post_type,created_at,profiles!posts_user_id_fkey(username,display_name)")
        .in("post_type", ["post", "reel"])
        .not("image_url", "is", null)
        .order("created_at", { ascending: false })
        .limit(100);
      if (!alive) return;
      if (error) {
        setPosts([]);
      } else {
        setPosts((data || []).map((row: any) => ({
          id: String(row.id),
          caption: row.caption || "",
          image_url: row.image_url,
          post_type: row.post_type,
          media_type: row.media_type || "image",
          created_at: row.created_at,
          profile: Array.isArray(row.profiles) ? row.profiles[0] || null : row.profiles || null,
        })).filter((post: DiscoverPost) => Boolean(post.image_url)));
      }
      setLoading(false);
    }
    void loadPosts();
    return () => { alive = false; };
  }, []);

  const visiblePosts = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    const sourcePosts = activeTab === "Para você" || activeTab === "Posts"
      ? [...editorialDiscoveries, ...posts]
      : posts;
    return sourcePosts.filter(post => {
      const matchesTab = activeTab === "Para você" || activeTab === "Pessoas" ||
        (activeTab === "Posts" && post.post_type === "post") ||
        (activeTab === "Reels" && post.post_type === "reel");
      const matchesQuery = !term || [post.caption, post.profile?.username || "", post.profile?.display_name || ""]
        .join(" ").toLocaleLowerCase("pt-BR").includes(term);
      return matchesTab && matchesQuery;
    });
  }, [posts, activeTab, query]);

  function startVoiceSearch() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { setVoiceActive(false); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setVoiceActive(true);
    recognition.onend = () => setVoiceActive(false);
    recognition.onerror = () => setVoiceActive(false);
    recognition.onresult = (event: any) => setQuery(event.results?.[0]?.[0]?.transcript || "");
    recognition.start();
  }

  return (
    <main className="discover-page">
      <div className="discover-aurora" aria-hidden="true" />
      <header className="discover-header">
        <Link href="/" className="discover-wordmark" aria-label="Nexora, início">NEXORA</Link>
        <div className="discover-actions">
          <Link href="/notificacoes" className="discover-icon-link" aria-label="Notificações"><BellIcon /></Link>
          <Link href="/mensagens" className="discover-icon-link" aria-label="Mensagens"><SendIcon /></Link>
          <Link href="/nexi" className="discover-nexi-link">NEXI</Link>
        </div>
      </header>

      <label className="discover-search">
        <SearchIcon />
        <input
          type="search"
          value={query}
          maxLength={100}
          onChange={event => setQuery(event.target.value)}
          placeholder="Pesquisar na Nexora..."
          aria-label="Pesquisar na Nexora"
          autoComplete="off"
          enterKeyHint="search"
        />
        <button type="button" onClick={startVoiceSearch} aria-label={voiceActive ? "Pesquisa por voz ativa" : "Pesquisar por voz"} className={voiceActive ? "voice-active" : ""}><MicIcon /></button>
      </label>

      <nav className="discover-tabs" aria-label="Tipo de descoberta">
        {tabs.map(tab => (
          <button key={tab} type="button" className={activeTab === tab ? "active" : ""} aria-pressed={activeTab === tab} onClick={() => setActiveTab(tab)}>{tab}</button>
        ))}
      </nav>

      {activeTab === "Pessoas" ? (
        <section className="discover-empty" aria-live="polite">
          <span className="discover-empty-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.8M17 15a4.5 4.5 0 0 1 3.5 4.4"/></svg></span>
          <p>{query.trim() ? "Nenhum perfil público correspondente foi encontrado." : "Os perfis públicos aparecerão aqui."}</p>
        </section>
      ) : loading ? (
        <div className="discover-loading" role="status">Carregando publicações...</div>
      ) : visiblePosts.length ? (
        <section className="discover-grid" aria-label="Publicações para descobrir">
          {[0, 1].map(column => (
            <div className={column === 0 ? "discover-column discover-column-left" : "discover-column discover-column-right"} key={column}>
              {visiblePosts.filter((_, index) => index % 2 === column).map(post => (
                <button className="discover-tile" type="button" onClick={() => setOpenedPost(post)} key={post.id} aria-label={post.post_type === "reel" ? "Abrir Reel" : "Abrir publicação"}>
                  {post.media_type === "video" ? <video src={post.image_url} muted playsInline preload="metadata" tabIndex={-1} aria-hidden="true" onLoadedMetadata={event => { const video = event.currentTarget; try { video.currentTime = Math.min(0.12, Math.max(0, video.duration / 20)); } catch { video.pause(); } }} onSeeked={event => event.currentTarget.pause()} /> : <img src={post.image_url} alt={post.caption || "Publicação da Nexora"} loading="lazy" decoding="async" />}
                  {post.post_type === "reel" && <span className="discover-video-mark" aria-label="Reel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 9 6-9 6Z"/></svg></span>}
                </button>
              ))}
            </div>
          ))}
        </section>
      ) : (
        <section className="discover-empty" aria-live="polite">
          <span className="discover-empty-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg></span>
          <p>{query.trim() ? "Nenhuma publicação encontrada para essa pesquisa." : "As publicações aparecerão aqui quando houver conteúdo público disponível."}</p>
        </section>
      )}

      {openedPost && (
        <div className="discover-post-backdrop" role="presentation" onClick={() => setOpenedPost(null)}>
          <section className="discover-post-viewer" role="dialog" aria-modal="true" aria-label="Visualização da publicação" onClick={event => event.stopPropagation()}>
            <header className="discover-post-header">
              <div className="discover-post-author"><span className="discover-post-avatar">{(openedPost.profile?.display_name || openedPost.profile?.username || "N").slice(0,1).toUpperCase()}</span><div><strong>{openedPost.editorial ? "Nexora • Inspiração" : openedPost.profile?.display_name || "Criador Nexora"}</strong><small>{openedPost.editorial ? "Seleção editorial" : "@" + (openedPost.profile?.username || "perfil")}</small></div></div>
              <button type="button" className="discover-post-close" onClick={() => setOpenedPost(null)} aria-label="Fechar publicação">×</button>
            </header>
            <div className="discover-post-media">
              {openedPost.media_type === "video" ? <video src={openedPost.image_url} controls playsInline preload="metadata" /> : <img src={openedPost.image_url} alt={openedPost.caption || "Publicação da Nexora"} />}
            </div>
            <div className="discover-post-caption"><strong>{openedPost.editorial ? "NEXORA" : "@" + (openedPost.profile?.username || "perfil")}</strong>{openedPost.caption || "Publicação na Nexora."}</div>
            {!openedPost.editorial && openedPost.profile?.username && <Link className="discover-post-profile" href={"/perfil/" + openedPost.profile.username}>Ver perfil do criador <span>↗</span></Link>}
          </section>
        </div>
      )}

      <style jsx>{`
        .discover-page{position:relative;isolation:isolate;box-sizing:border-box;width:100%;min-height:100dvh;overflow-x:hidden;padding:calc(env(safe-area-inset-top) + 17px) 0 calc(28px + env(safe-area-inset-bottom));color:#f7f5fc;background:#090811}
        .discover-aurora{position:absolute;z-index:-1;top:-170px;left:10%;width:80%;height:340px;pointer-events:none;background:radial-gradient(ellipse at 18% 35%,#087f9c26,transparent 50%),radial-gradient(ellipse at 82% 20%,#a32ce02a,transparent 48%);filter:blur(34px)}
        .discover-header{height:45px;display:flex;align-items:center;justify-content:space-between;padding:0 26px;margin-bottom:22px}
        .discover-wordmark{color:#f7f5fc;text-decoration:none;font-size:23px;font-weight:850;letter-spacing:-.8px}
        .discover-actions{display:flex;align-items:center;gap:20px}
        .discover-icon-link{display:grid;place-items:center;width:36px;height:40px;color:#c5c0d1}
        .discover-icon-link svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
        .discover-nexi-link{color:#bca0f1;text-decoration:none;font-size:17px;font-weight:750;letter-spacing:.1px}
        .discover-search{height:54px;display:flex;align-items:center;gap:12px;margin:0 26px 16px;padding:0 17px;border:1px solid #ffffff08;border-radius:18px;background:#1a1926;color:#c9c2d8}
        .discover-search>svg{width:23px;height:23px;fill:none;stroke:#c2a6ff;stroke-width:1.8;stroke-linecap:round;flex:none}
        .discover-search input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:#fff;font:inherit;font-size:16px}
        .discover-search input::placeholder{color:#aaa5b5;opacity:1}
        .discover-search input::-webkit-search-cancel-button{display:none}
        .discover-search button{display:grid;place-items:center;width:40px;height:42px;padding:0;border:0;background:transparent;color:#c7c1d2}
        .discover-search button svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
        .discover-search button.voice-active{color:#83e5ff}
        .discover-tabs{display:flex;align-items:stretch;justify-content:space-between;gap:12px;height:56px;margin:0 26px 18px;border-bottom:1px solid #ffffff20;overflow-x:auto;scrollbar-width:none}
        .discover-tabs::-webkit-scrollbar{display:none}
        .discover-tabs button{position:relative;flex:0 0 auto;min-height:44px;padding:0 0 13px;cursor:pointer;border:0;background:transparent;color:#a9a5b1;font-size:16px;font-weight:500;white-space:nowrap}
        .discover-tabs button.active{color:#c7a7ff;font-weight:720}
        .discover-tabs button.active:after{position:absolute;right:0;bottom:-1px;left:0;height:3px;border-radius:3px;background:linear-gradient(90deg,#b58cff,#9560ef);content:""}
        .discover-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;gap:0;padding:0 clamp(0px,3.2vw,26px)}
        .discover-column{display:flex;flex-direction:column;gap:0;min-width:0}
        .discover-column-left{padding-top:clamp(72px,17vw,132px)}
        .discover-column-right{padding-top:0}
        .discover-tile{position:relative;display:block;width:100%;padding:0;border:0;aspect-ratio:3/4;min-width:0;overflow:hidden;background:#11101a;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
        .discover-tile img,.discover-tile video{display:block;width:100%;height:100%;object-fit:cover;object-position:center;transition:transform .45s cubic-bezier(.2,.7,.2,1)}
        .discover-tile:focus-visible{outline:2px solid #bda1fa;outline-offset:-3px}.discover-tile:active img,.discover-tile:active video{transform:scale(1.025)}
        .discover-post-backdrop{position:fixed;z-index:1000;inset:0;display:grid;place-items:center;padding:18px;background:#030208ef;backdrop-filter:blur(14px)}
        .discover-post-viewer{width:min(100%,560px);max-height:min(92dvh,900px);overflow:auto;overscroll-behavior:contain;border:1px solid #ffffff18;border-radius:18px;background:#11101b;box-shadow:0 24px 90px #000a}
        .discover-post-header{display:flex;align-items:center;justify-content:space-between;padding:13px 15px}
        .discover-post-author{display:flex;align-items:center;gap:10px;min-width:0}
        .discover-post-author>div{display:flex;flex-direction:column;gap:2px}.discover-post-author strong{font-size:13px;color:#f8f6ff}.discover-post-author small{font-size:11px;color:#a9a3b4}
        .discover-post-avatar{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#28c8e8,#9a65ef,#e35ac9);color:#fff;font-weight:800}
        .discover-post-close{width:40px;height:40px;border:0;border-radius:50%;background:#ffffff10;color:#fff;font-size:25px;cursor:pointer}
        .discover-post-media{display:grid;place-items:center;max-height:66dvh;background:#05050a}
        .discover-post-media img,.discover-post-media video{display:block;max-width:100%;max-height:66dvh;object-fit:contain;width:100%}
        .discover-post-caption{padding:14px 16px;color:#e7e2ef;font-size:13px;line-height:1.55;overflow-wrap:anywhere}
        .discover-post-caption strong{margin-right:8px;color:#fff}
        .discover-post-profile{display:flex;justify-content:space-between;align-items:center;margin:0 16px 15px;padding:12px 14px;border:1px solid #ffffff18;border-radius:12px;color:#c6a9ff;text-decoration:none;font-size:13px}
        .discover-video-mark{position:absolute;top:10px;right:10px;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#0908119c;color:#fff}
        .discover-video-mark svg{width:17px;height:17px;fill:currentColor}
        .discover-loading{padding:30px 26px;color:#9e98aa;font-size:12px}
        .discover-empty{display:flex;min-height:280px;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:25px 35px;text-align:center;color:#a9a3b4}
        .discover-empty p{max-width:320px;margin:0;font-size:13px;line-height:1.55}
        .discover-empty-symbol{display:grid;place-items:center;width:45px;height:45px;border-radius:14px;background:#a77cff16;color:#bda1fa}
        .discover-empty-symbol svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
        @media(min-width:700px){.discover-page{max-width:760px;margin:0 auto}.discover-grid{padding-inline:26px}}
        @media(prefers-reduced-motion:reduce){.discover-page *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
      `}</style>
    </main>
  );
}
