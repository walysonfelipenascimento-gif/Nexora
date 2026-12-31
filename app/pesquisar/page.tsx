"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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

function DiscoverMark() {
  return <svg viewBox="0 0 48 48" aria-hidden="true">
    <defs><linearGradient id="discover-mark-gradient" x1="5" y1="5" x2="43" y2="43" gradientUnits="userSpaceOnUse"><stop stopColor="#54DDF4"/><stop offset=".52" stopColor="#9B79FF"/><stop offset="1" stopColor="#E77BD9"/></linearGradient></defs>
    <path d="M24 3.8 29.1 16l12.2 5.1-12.2 5.1L24 38.4l-5.1-12.2L6.7 21.1 18.9 16 24 3.8Z" fill="none" stroke="url(#discover-mark-gradient)" strokeWidth="2.1" strokeLinejoin="round"/>
    <path d="M35.4 31.1 39 39l-7.9-3.6M12.6 9 9 1.8" fill="none" stroke="url(#discover-mark-gradient)" strokeWidth="1.7" strokeLinecap="round"/>
    <circle cx="24" cy="21.1" r="3.1" fill="url(#discover-mark-gradient)"/>
  </svg>;
}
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
  const [selectedPost, setSelectedPost] = useState<DiscoverPost | null>(null);
  const [profiles, setProfiles] = useState<{username:string;display_name:string|null}[]>([]);
  const [profilesLoading, setProfilesLoading] = useState(false);
  const [profilesError, setProfilesError] = useState(false);
  const [postsError, setPostsError] = useState(false);
  const [postsRetry, setPostsRetry] = useState(0);
  const [likedDiscovery, setLikedDiscovery] = useState<string[]>([]);
  const [discoverComments, setDiscoverComments] = useState<Record<string,string[]>>({});
  const [commentDraft, setCommentDraft] = useState("");
  const [commentsExpanded, setCommentsExpanded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let alive = true;
    async function loadPosts() {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        if (alive) { setPosts([]); setPostsError(true); setLoading(false); }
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
        setPostsError(true);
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
  }, [postsRetry]);

  useEffect(() => {
    if (activeTab !== "Pessoas") return;
    let alive = true;
    async function loadProfiles() {
      setProfilesLoading(true);
      const supabase = getSupabaseBrowserClient();
      if (!supabase) { if (alive) { setProfiles([]); setProfilesError(true); setProfilesLoading(false); } return; }
      const { data, error } = await supabase.from("profiles").select("username,display_name").order("username", { ascending: true }).limit(100);
      if (!alive) return;
      setProfiles(error ? [] : (data || []).filter((profile: any) => Boolean(profile.username)));
      setProfilesError(Boolean(error));
      setProfilesLoading(false);
    }
    void loadProfiles();
    return () => { alive = false; };
  }, [activeTab]);

  const visibleProfiles = useMemo(() => {
    const term = query.trim().replace(/^@/, "").toLocaleLowerCase("pt-BR");
    return profiles.filter(profile => !term || (profile.username + " " + (profile.display_name || "")).toLocaleLowerCase("pt-BR").includes(term));
  }, [profiles, query]);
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

  function openDiscoveryPost(post: DiscoverPost) {
    if (post.post_type === "reel") {
      const reelIds = [post.id, ...posts.filter(item => item.post_type === "reel" && item.id !== post.id).map(item => item.id)].slice(0, 40);
      router.push(`/reels?scope=discover&ids=${encodeURIComponent(reelIds.join(","))}#reel-${encodeURIComponent(post.id)}`);
      return;
    }
    setCommentDraft("");
    setCommentsExpanded(false);
    try {
      const likes = JSON.parse(window.localStorage.getItem("nexora-discover-likes-v1") || "[]");
      setLikedDiscovery(Array.isArray(likes) ? likes.filter((id: unknown): id is string => typeof id === "string") : []);
      const comments = JSON.parse(window.localStorage.getItem("nexora-discover-comments-v1") || "{}");
      setDiscoverComments(comments && typeof comments === "object" ? comments : {});
    } catch { setLikedDiscovery([]); setDiscoverComments({}); }
    setSelectedPost(post);
  }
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
        <Link href="/" className="discover-mark" aria-label="Ir para o início"><DiscoverMark /></Link>
        <div className="discover-heading-brand"><h1>Descobrir</h1><span>Novas ideias, novos encontros</span></div>
        <div className="discover-actions">
          <Link href="/notificacoes" className="discover-icon-link" aria-label="Notificações"><BellIcon /></Link>
          <Link href="/mensagens" className="discover-icon-link" aria-label="Mensagens"><SendIcon /></Link>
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
        profilesLoading ? <div className="discover-loading" role="status">Carregando pessoas...</div> : profilesError ? <section className="discover-empty" role="alert"><p>Não foi possível carregar os perfis agora. Tente novamente mais tarde.</p></section> : visibleProfiles.length ? (
          <section className="discover-people" aria-label="Pessoas na Nexora">
            {visibleProfiles.map(profile => (
              <Link className="discover-person" href={`/perfil/${encodeURIComponent(profile.username)}`} key={profile.username}>
                <span className="discover-avatar">{(profile.display_name || profile.username).slice(0,1).toLocaleUpperCase("pt-BR")}</span>
                <span><strong>{profile.display_name || profile.username}</strong><small>@{profile.username}</small></span>
              </Link>
            ))}
          </section>
        ) : <section className="discover-empty"><p>{query.trim() ? "Nenhum perfil público encontrado." : "Ainda não há perfis públicos para exibir."}</p></section>
      ) : loading ? (
        <div className="discover-loading" role="status">Carregando publicações...</div>
      ) : visiblePosts.length ? (
        <>
        {postsError && <div className="discover-data-notice" role="status"><span>Exibindo a seleção editorial enquanto as publicações da comunidade não carregam.</span><button type="button" onClick={() => { setLoading(true); setPostsError(false); setPostsRetry(value => value + 1); }}>Tentar novamente</button></div>}
        <section className="discover-grid" aria-label="Publicações para descobrir">
          {[0, 1].map(column => (
            <div className={column === 0 ? "discover-column discover-column-left" : "discover-column discover-column-right"} key={column}>
              {visiblePosts.filter((_, index) => index % 2 === column).map(post => (
                <button className="discover-tile" type="button" onClick={() => openDiscoveryPost(post)} key={post.id} aria-label={post.post_type === "reel" ? "Abrir Reel" : "Abrir publicação"}>
                  {post.media_type === "video" ? <video src={post.image_url} muted playsInline preload="metadata" tabIndex={-1} aria-hidden="true" onLoadedMetadata={event => { const video = event.currentTarget; try { video.currentTime = Math.min(0.12, Math.max(0, video.duration / 20)); } catch { video.pause(); } }} onSeeked={event => event.currentTarget.pause()} /> : <img src={post.image_url} alt={post.caption || "Publicação da Nexora"} loading="lazy" decoding="async" />}
                  {post.post_type === "reel" && <span className="discover-video-mark" aria-label="Reel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 9 6-9 6Z"/></svg></span>}
                </button>
              ))}
            </div>
          ))}
        </section>
        </>
      ) : postsError ? (
        <section className="discover-empty" role="alert"><p>Não foi possível carregar as publicações agora.</p><button type="button" onClick={() => { setLoading(true); setPostsError(false); setPostsRetry(value => value + 1); }}>Tentar novamente</button></section>
      ) : (
        <section className="discover-empty" aria-live="polite">
          <span className="discover-empty-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg></span>
          <p>{query.trim() ? "Nenhuma publicação encontrada para essa pesquisa." : "As publicações aparecerão aqui quando houver conteúdo público disponível."}</p>
        </section>
      )}

      {selectedPost && (
        <section className="discover-post-viewer" role="dialog" aria-modal="true" aria-label="Publicação em Descobrir">
          <header className="discover-viewer-header">
            <button type="button" onClick={() => setSelectedPost(null)}>‹ Voltar a Descobrir</button>
            <span>{selectedPost.editorial ? "Inspiração Nexora" : "Publicação"}</span>
          </header>
          <article className="discover-viewer-card">
            <header className="discover-viewer-author">
              {selectedPost.profile?.username ? <Link href={`/perfil/${encodeURIComponent(selectedPost.profile.username)}`} className="discover-viewer-author-link"><span className="discover-avatar">{(selectedPost.profile.display_name || selectedPost.profile.username).slice(0,1).toLocaleUpperCase("pt-BR")}</span><span><strong>{selectedPost.profile.display_name || selectedPost.profile.username}</strong><small>@{selectedPost.profile.username}</small></span></Link> : <span className="discover-viewer-author-link"><span className="discover-avatar">N</span><span><strong>Nexora · Inspiração</strong><small>Conteúdo editorial</small></span></span>}
            </header>
            <div className="discover-viewer-media">
              {selectedPost.media_type === "video" ? <video src={selectedPost.image_url} controls playsInline preload="metadata" /> : <img src={selectedPost.image_url} alt={selectedPost.caption || "Publicação"} /> }
            </div>
            <div className="discover-viewer-actions">
              <button type="button" className={likedDiscovery.includes(selectedPost.id) ? "is-liked" : ""} onClick={() => setLikedDiscovery(current => { const next = current.includes(selectedPost.id) ? current.filter(id => id !== selectedPost.id) : [...current, selectedPost.id]; try { window.localStorage.setItem("nexora-discover-likes-v1", JSON.stringify(next)); } catch {} return next; })} aria-pressed={likedDiscovery.includes(selectedPost.id)}>♡ Curtir</button>
              <button type="button" onClick={() => setCommentsExpanded(value => !value)} aria-expanded={commentsExpanded}>Comentar ({discoverComments[selectedPost.id]?.length || 0})</button>
              <button type="button" onClick={() => { if (navigator.share) void navigator.share({title:"Nexora · Descobrir",text:selectedPost.caption,url:window.location.href}).catch(()=>undefined); else void navigator.clipboard?.writeText(selectedPost.image_url); }}>Compartilhar</button>
            </div>
            <div className="discover-viewer-caption">{selectedPost.caption}</div>
            {commentsExpanded && <section className="discover-viewer-comments" aria-label="Comentários da publicação">
              {(discoverComments[selectedPost.id] || []).map((comment,index) => <p key={`${selectedPost.id}-${index}`}>{comment}</p>)}
              <form onSubmit={event => { event.preventDefault(); const value=commentDraft.trim(); if(!value)return; setDiscoverComments(current => { const next={...current,[selectedPost.id]:[...(current[selectedPost.id]||[]),value]}; try { window.localStorage.setItem("nexora-discover-comments-v1",JSON.stringify(next)); } catch {} return next; }); setCommentDraft(""); }}>
                <input value={commentDraft} onChange={event=>setCommentDraft(event.target.value)} maxLength={500} placeholder="Escreva um comentário..." aria-label="Escreva um comentário" />
                <button type="submit" disabled={!commentDraft.trim()}>Publicar</button>
              </form>
            </section>}
          </article>
        </section>
      )}
      <style jsx>{`
        /* Descobrir is isolated: legacy global overlays must never cover its search field. */
        :global(body:has(.discover-page) .nexora-brand-intro),
        :global(body:has(.discover-page) .nexora-pulse-float),
        :global(body:has(.discover-page) .overlay),
        :global(body:has(.discover-page) .story-overlay),
        :global(body:has(.discover-page) .notes-viewer-backdrop),
        :global(body:has(.discover-page) .notes-composer-backdrop),
        :global(body:has(.discover-page) .nexora-call-overlay),
        :global(body:has(.discover-page) .messages-app),
        :global(body:has(.discover-page) .pulse-toast){display:none!important;visibility:hidden!important;pointer-events:none!important}
        .discover-page{position:relative;isolation:isolate;box-sizing:border-box;width:100%;min-height:100dvh;overflow-x:hidden;padding:calc(env(safe-area-inset-top) + 17px) 0 calc(28px + env(safe-area-inset-bottom));color:#f7f5fc;background:#090811}
        .discover-aurora{position:absolute;z-index:-1;top:-170px;left:10%;width:80%;height:340px;pointer-events:none;background:radial-gradient(ellipse at 18% 35%,#087f9c26,transparent 50%),radial-gradient(ellipse at 82% 20%,#a32ce02a,transparent 48%);filter:blur(34px)}
        .discover-header{min-height:54px;display:flex;align-items:center;gap:13px;padding:0 20px;margin-bottom:18px}
        .discover-mark{display:grid;place-items:center;width:43px;height:43px;flex:0 0 43px;border:1px solid #a98cff27;border-radius:15px;background:linear-gradient(145deg,#1b1830d9,#11101b);box-shadow:0 5px 22px #0003}
        .discover-mark svg{display:block;width:31px;height:31px}
        .discover-heading-brand{display:flex;flex:1;flex-direction:column;gap:3px;min-width:0}
        .discover-heading-brand h1{margin:0;color:#f7f4ff;font-size:20px;line-height:1.1;font-weight:780;letter-spacing:-.45px}
        .discover-heading-brand span{color:#9d96ad;font-size:10px;letter-spacing:.15px}
        .discover-actions{display:flex;align-items:center;gap:9px}
        .discover-icon-link{display:grid;place-items:center;width:38px;height:40px;border:1px solid #ffffff0b;border-radius:13px;background:#ffffff05;color:#c5c0d1;text-decoration:none}
        .discover-icon-link svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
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
        .discover-data-notice{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:2px 26px 14px;padding:11px 13px;border:1px solid #a987ff24;border-radius:13px;background:linear-gradient(110deg,#171326dd,#10101bdd);color:#bcb4cb;font-size:11px;line-height:1.4}
        .discover-data-notice button,.discover-empty button{flex:none;border:1px solid #9d79e955;border-radius:10px;padding:8px 10px;background:#a77cff18;color:#d4bdff;font:inherit;font-weight:700;cursor:pointer}
        .discover-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;gap:0;padding:0 clamp(0px,3.2vw,26px)}
        .discover-column{display:flex;flex-direction:column;gap:0;min-width:0}
        .discover-column-left{padding-top:clamp(72px,17vw,132px)}
        .discover-column-right{padding-top:0}
        .discover-tile{position:relative;display:block;width:100%;padding:0;border:0;aspect-ratio:3/4;min-width:0;overflow:hidden;background:#11101a;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
        .discover-tile img,.discover-tile video{display:block;width:100%;height:100%;object-fit:cover;object-position:center;transition:transform .45s cubic-bezier(.2,.7,.2,1)}
        .discover-tile:focus-visible{outline:2px solid #bda1fa;outline-offset:-3px}.discover-tile:active img,.discover-tile:active video{transform:scale(1.025)}
        .discover-video-mark{position:absolute;top:10px;right:10px;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#0908119c;color:#fff}
        .discover-video-mark svg{width:17px;height:17px;fill:currentColor}
        .discover-loading{padding:30px 26px;color:#9e98aa;font-size:12px}
        .discover-people{display:grid;gap:9px;padding:0 14px}
        .discover-person{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #ffffff12;border-radius:15px;background:#151321;color:#fff;text-decoration:none}
        .discover-avatar{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#22d6f5,#805dff 60%,#e65bd8);color:#090611;font-weight:850}
        .discover-person strong,.discover-person small{display:block}.discover-person small{margin-top:3px;color:#aaa2b7;font-size:11px}
        .discover-tile video{object-fit:contain;background:#080811}
        .discover-post-viewer{position:fixed;z-index:1000;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 16px) 16px calc(env(safe-area-inset-bottom) + 20px);background:rgba(5,4,10,.97);backdrop-filter:blur(18px)}
        .discover-viewer-header{display:flex;align-items:center;justify-content:space-between;width:min(100%,620px);padding:0 2px 14px;color:#fff}
        .discover-viewer-header button{border:0;background:transparent;color:#fff;font:inherit;padding:10px 4px}
        .discover-viewer-card{width:min(100%,620px);max-height:calc(100dvh - 125px);overflow-y:auto;border:1px solid #ffffff16;border-radius:18px;background:#11101b;box-shadow:0 18px 70px #0009}
        .discover-viewer-author{display:flex;align-items:center;padding:13px 15px}
        .discover-viewer-author-link{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none}
        .discover-viewer-author-link>span:last-child{display:flex;flex-direction:column;gap:3px}
        .discover-viewer-author-link strong{font-size:13px}.discover-viewer-author-link small{font-size:11px;color:#aaa2b7}
        .discover-viewer-media{display:grid;place-items:center;width:100%;max-height:68dvh;overflow:hidden;background:#080811}
        .discover-viewer-media img,.discover-viewer-media video{display:block;width:100%;max-height:68dvh;object-fit:contain}
        .discover-viewer-caption{padding:13px 15px;color:#f4f0fb;font-size:13px;line-height:1.55}
        .discover-viewer-actions{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #ffffff12}
        .discover-viewer-actions button{border:0;background:transparent;color:#e9e4f1;font-size:12px;padding:7px 4px}
        .discover-viewer-actions button.is-liked{color:#ff6d9b}
        .discover-viewer-comments{padding:0 14px 14px}
        .discover-viewer-comments p{margin:8px 0;color:#ddd6e8;font-size:12px}
        .discover-viewer-comments form{display:flex;gap:8px;margin-top:10px}
        .discover-viewer-comments input{flex:1;min-width:0;border:1px solid #ffffff20;border-radius:12px;padding:10px;background:#090811;color:#fff;font:inherit;font-size:12px}
        .discover-viewer-comments form button{border:0;border-radius:10px;padding:0 12px;background:linear-gradient(100deg,#9c50ef,#4c8fff);color:#fff;font-weight:700;font-size:11px}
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
