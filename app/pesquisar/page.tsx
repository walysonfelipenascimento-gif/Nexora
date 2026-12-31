"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "../../lib/supabase";
import { GABRIEL_MEMORIAL, GABRIEL_MEMORIAL_POSTS } from "../../lib/nexora/gabriel-memorial";

type Profile = { id: string; username: string; display_name: string | null; bio: string | null; avatar_url: string | null };
type Post = { id: string; user_id: string; caption: string | null; image_url: string | null; created_at: string; media_type?: "image" | "video" | null; post_type?: "post" | "reel" | null };
const memorialAuthorId = "memorial-gabriel-felix";
const memorialProfile: Profile = { id: memorialAuthorId, username: GABRIEL_MEMORIAL.username, display_name: GABRIEL_MEMORIAL.name, bio: GABRIEL_MEMORIAL.disclosure, avatar_url: GABRIEL_MEMORIAL.avatar };
const feedFallbackPosts: Post[] = GABRIEL_MEMORIAL_POSTS.map((item) => ({ id: String(item.id), user_id: memorialAuthorId, caption: item.caption, image_url: item.url, created_at: "", media_type: item.type, post_type: item.type === "video" ? "reel" : "post" }));
type Kind = "todos" | "pessoas" | "posts" | "reels" | "comentarios" | "musicas" | "hashtags";
type MusicResult = { title: string; artist: string; sourceUrl: string; imageUrl?: string | null; notice?: string };
type LocalComment = { postId: number; text: string };


function Magnifier({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>;
}
function BackIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>; }
function NexoraMark() { return <svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="nexora-mark-gradient" x1="3" y1="29" x2="29" y2="3" gradientUnits="userSpaceOnUse"><stop stopColor="#20D8FF"/><stop offset=".52" stopColor="#9361FF"/><stop offset="1" stopColor="#F05AE8"/></linearGradient></defs><path d="M7 25V7l18 18V7" fill="none" stroke="url(#nexora-mark-gradient)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function ReelMark() { return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="m10 8.5 5.5 3.5-5.5 3.5z" fill="currentColor"/><path d="m7 4.5 3 4M14 4.5l3 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>; }
function VerifiedMark() { return <span className="discover-verified" aria-label="Verificado">✓</span>; }
function Avatar({ profile }: { profile: Profile }) {
  return profile.avatar_url
    ? <img className="discover-avatar" src={profile.avatar_url} alt="" />
    : <span className="discover-avatar discover-avatar-fallback">{(profile.display_name || profile.username || "N").slice(0,1).toUpperCase()}</span>;
}

export default function PesquisarPage() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind>("todos");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [postAuthors, setPostAuthors] = useState<Record<string, Profile>>({});
  const [musicResults, setMusicResults] = useState<MusicResult[]>([]);
  const [musicNotice, setMusicNotice] = useState("");
  const [localComments, setLocalComments] = useState<LocalComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [supabase, setSupabase] = useState<ReturnType<typeof getSupabaseBrowserClient>>(null);

  useEffect(() => {
    setSupabase(getSupabaseBrowserClient());
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get("q");
    if (initialQuery) setQuery(initialQuery.slice(0, 100));
  }, []);

  useEffect(() => {
    let active = true;
    if (query.trim().length < 2 && (kind === "pessoas" || kind === "hashtags")) {
      setProfiles([]); setPosts([]); setPostAuthors({}); setMusicResults([]); setLocalComments([]); setMusicNotice(""); setLoading(false); setError(""); setSearched(false);
      return () => { active = false; };
    }
    const timer = window.setTimeout(async () => {
      setLoading(true); setError(""); setSearched(true);
      try {
        const term = query.trim().length >= 2 ? query.trim().replace(/[,%()]/g, " ") : "";
        const profileTerm = term.replace(/^@/, "");
        const shouldFindPeople = Boolean(term) && (kind === "todos" || kind === "pessoas");
        const shouldFindPosts = kind === "todos" || kind === "posts" || kind === "reels" || kind === "hashtags";
        const shouldFindMusic = Boolean(term) && kind === "todos";
        const shouldFindComments = Boolean(term) && kind === "todos";
        const [profileResult, postResult] = await Promise.all([
          shouldFindPeople && supabase ? supabase.from("profiles").select("id,username,display_name,bio,avatar_url").or(`username.ilike.%${profileTerm}%,display_name.ilike.%${profileTerm}%`).order("display_name").limit(30) : Promise.resolve({ data: [], error: null }),
          shouldFindPosts && supabase ? (term ? supabase.from("posts").select("id,user_id,caption,image_url,created_at,media_type,post_type").ilike("caption", `%${term}%`).order("created_at", { ascending: false }).limit(40) : supabase.from("posts").select("id,user_id,caption,image_url,created_at,media_type,post_type").order("created_at", { ascending: false }).limit(40)) : Promise.resolve({ data: [], error: null })
        ]);
        if (!active) return;
        if (profileResult.error || postResult.error) throw new Error("Não foi possível consultar os resultados agora. Verifique a conexão e as permissões públicas de leitura.");
        const foundPosts = (postResult.data || []) as Post[];
        let foundMusic: MusicResult[] = [];
        let foundMusicNotice = "";
        if (shouldFindMusic) {
          try {
            const musicResponse = await fetch(`/api/musicas/jamendo?q=${encodeURIComponent(query.trim())}`, { cache: "no-store" });
            const musicPayload = await musicResponse.json().catch(() => ({}));
            if (musicResponse.ok && Array.isArray(musicPayload.tracks)) foundMusic = musicPayload.tracks as MusicResult[];
            else foundMusicNotice = musicPayload.message || "O catálogo musical não está disponível neste momento.";
          } catch { foundMusicNotice = "Não foi possível consultar o catálogo musical agora."; }
        }
        let foundComments: LocalComment[] = [];
        if (shouldFindComments) {
          try {
            const stored = JSON.parse(window.localStorage.getItem("nexora-comments-v1") || "{}");
            if (stored && typeof stored === "object") {
              foundComments = Object.entries(stored).flatMap(([key, value]) => {
                if (!key.startsWith("feed-") || !Array.isArray(value)) return [];
                const postId = Number(key.slice(5));
                return (value as unknown[]).filter((comment): comment is string => typeof comment === "string" && comment.toLowerCase().includes(query.trim().toLowerCase())).map(text => ({ postId, text }));
              }).slice(0, 30);
            }
          } catch { foundComments = []; }
        }
        const fallbackMatches = (post: Post) => !term || [post.caption || "", GABRIEL_MEMORIAL.name, GABRIEL_MEMORIAL.username].join(" ").toLowerCase().includes(term.toLowerCase());
        const sourcePosts = [...foundPosts, ...feedFallbackPosts.filter(post => fallbackMatches(post) && !foundPosts.some(remote => remote.id === post.id))];
        const authorIds = [...new Set(sourcePosts.map(post => post.user_id).filter(id => id !== memorialAuthorId))];
        let authorMap: Record<string, Profile> = { [memorialAuthorId]: memorialProfile };
        if (authorIds.length && supabase) {
          const authors = await supabase.from("profiles").select("id,username,display_name,bio,avatar_url").in("id", authorIds);
          if (authors.error) throw new Error("Não foi possível carregar os perfis das publicações.");
          authorMap = { ...authorMap, ...Object.fromEntries(((authors.data || []) as Profile[]).map(profile => [profile.id, profile])) };
        }
        setProfiles((profileResult.data || []) as Profile[]);
        setPosts(kind === "reels" ? sourcePosts.filter(post => post.post_type === "reel" && post.media_type === "video") : kind === "posts" ? sourcePosts.filter(post => post.post_type !== "reel") : sourcePosts);
        setPostAuthors(authorMap);
        setMusicResults(foundMusic);
        setMusicNotice(foundMusicNotice);
        setLocalComments(foundComments);
      } catch (caught) {
        if (active) { setError(caught instanceof Error ? caught.message : "Ocorreu um erro na pesquisa."); setProfiles([]); setPosts([]); }
      } finally { if (active) setLoading(false); }
    }, 260);
    return () => { active = false; window.clearTimeout(timer); };
  }, [query, kind, supabase]);

  const showPeople = kind === "todos" || kind === "pessoas";
  const showPosts = kind === "todos" || kind === "posts" || kind === "reels" || kind === "hashtags";
  const showMusic = kind === "todos" || kind === "musicas";
  const showComments = kind === "todos" || kind === "comentarios";
  const hashtags = [...new Set(posts.flatMap(post => (post.caption || "").match(/#[\p{L}\p{N}_]+/gu) || []))].filter(tag => tag.toLowerCase().includes(query.trim().toLowerCase().replace(/^#/, ""))).slice(0, 20);
  const hasResults = (showPeople && profiles.length > 0) || (showPosts && posts.length > 0) || (showMusic && musicResults.length > 0) || (showComments && localComments.length > 0) || ((kind === "hashtags" || kind === "todos") && hashtags.length > 0);
  const heading = useMemo(() => query.trim() ? `Resultados para “${query.trim()}”` : "Descubra", [query]);

  return <main className="discover-page">
    <header className="discover-header">
      <Link href="/" className="discover-back" aria-label="Voltar ao início"><BackIcon/></Link>
      <div><p className="discover-eyebrow">NEXORA</p><h1>Descobrir</h1></div>
      <span className="discover-brand-mark"><NexoraMark/></span>
    </header>

    <section className="discover-search-wrap" aria-label="Pesquisar na Nexora">
      <div className="discover-search"><Magnifier size={22}/><input value={query} onChange={event => { const value = event.target.value; if (value.startsWith("@")) { setKind("pessoas"); setQuery(value); } else if (value.startsWith("#")) { setKind("hashtags"); setQuery(value); } else if (/^(música|musica):/i.test(value)) { setKind("musicas"); setQuery(value.replace(/^(música|musica):/i, "").trim()); } else if (/^coment[aá]rio:/i.test(value)) { setKind("comentarios"); setQuery(value.replace(/^coment[aá]rio:/i, "").trim()); } else if (/^legenda:/i.test(value)) { setKind("posts"); setQuery(value.replace(/^legenda:/i, "").trim()); } else { setQuery(value); } }} placeholder="Pesquisar na Nexora..." aria-label="Pesquisar na Nexora" autoComplete="off"/>{query && <button onClick={() => setQuery("")} aria-label="Limpar pesquisa">×</button>}</div>
      
    </section>

    <div className="discover-tabs" role="tablist" aria-label="Tipo de resultado">
      {([{id:"todos",label:"Para você"},{id:"reels",label:"Reels"},{id:"posts",label:"Posts"},{id:"pessoas",label:"Pessoas"}] as {id:Kind;label:string}[]).map(tab =>
        <button key={tab.id} role="tab" aria-selected={kind === tab.id} className={kind === tab.id ? "selected" : ""} onClick={() => setKind(tab.id)}>{tab.label}</button>
      )}
    </div>

    <section className="discover-content">
      <div className="discover-section-title"><div><span className="discover-spark">✦</span><h2>{heading}</h2></div>{query.trim().length >= 2 && <span className="discover-count">{loading ? "Buscando…" : hasResults ? "Encontrado" : ""}</span>}</div>


{showComments && localComments.length > 0 && <section className="discover-results-section"><h3 className="discover-subheading">Comentários neste dispositivo <span>{localComments.length}</span></h3><p className="discover-note">Estes comentários estão salvos apenas neste navegador. A busca global de comentários será ativada quando os comentários tiverem armazenamento compartilhado na Nexora.</p><div className="discover-people-list">{localComments.map((comment, index) => <Link key={comment.postId + "-" + index} className="discover-person" href={"/?commentPost=" + comment.postId}><span className="discover-person-copy"><strong>Comentário na publicação #{comment.postId}</strong><span>{comment.text}</span></span><span className="discover-view-profile">Abrir publicação</span></Link>)}</div></section>}
      {showMusic && musicResults.length > 0 && <section className="discover-results-section"><h3 className="discover-subheading">Descoberta musical <span>{musicResults.length}</span></h3><p className="discover-note">Resultados do catálogo Jamendo. Encontrar uma faixa não significa que ela esteja licenciada para publicação na Nexora.</p><div className="discover-people-list">{musicResults.map((track, index) => <a key={track.sourceUrl || index} className="discover-person" href={track.sourceUrl} target="_blank" rel="noreferrer">{track.imageUrl ? <img className="discover-avatar" src={track.imageUrl} alt=""/> : <span className="discover-avatar discover-avatar-fallback">♫</span>}<span className="discover-person-copy"><strong>{track.title}</strong><span>{track.artist}</span></span><span className="discover-view-profile">Ouvir / ver</span></a>)}</div></section>}
      {showMusic && musicNotice && <p className="discover-note">{musicNotice}</p>}
      {(kind === "hashtags" || kind === "todos") && hashtags.length > 0 && <section className="discover-results-section"><h3 className="discover-subheading">Hashtags encontradas <span>{hashtags.length}</span></h3><div className="discover-shortcuts">{hashtags.map(tag => <Link key={tag} href={"/pesquisar?q=" + encodeURIComponent(tag)} className="discover-hashtag">{tag}</Link>)}</div></section>}
            {loading && <div className="discover-loading"><span/><span/><span/></div>}
      {error && <div className="discover-state"><h3>Não conseguimos pesquisar</h3><p>{error}</p></div>}
      {supabase && searched && !loading && !error && !hasResults && <div className="discover-state"><span className="discover-state-icon">⌕</span><h3>Nenhum resultado por enquanto</h3><p>Tente outro nome, @usuário ou palavra da publicação.</p></div>}

      {supabase && !loading && !error && showPeople && profiles.length > 0 && <section className="discover-results-section"><h3 className="discover-subheading">Pessoas <span>{profiles.length}</span></h3><div className="discover-people-list">{profiles.map(profile => <article className="discover-person" key={profile.id}><Link href={`/perfil?username=${encodeURIComponent(profile.username)}`} className="discover-person-main"><Avatar profile={profile}/><span className="discover-person-copy"><strong>{profile.display_name || profile.username}</strong><span>@{profile.username}</span>{profile.bio && <small>{profile.bio}</small>}</span></Link><Link className="discover-view-profile" href={`/perfil?username=${encodeURIComponent(profile.username)}`}>Ver perfil</Link></article>)}</div></section>}

      {!loading && !error && showPosts && posts.length > 0 && <section className="discover-results-section"><h3 className="discover-subheading">{kind === "reels" ? "Reels e mídias" : "Publicações"} <span>{posts.length}</span></h3><div className="discover-post-grid" aria-label="Grade de publicações em duas colunas desencontradas">{[0,1].map((column) => <div className={`discover-post-column ${column === 0 ? "discover-post-column-left" : "discover-post-column-right"}`} key={column}>{posts.filter((_, index) => index % 2 === column).map((post) => { const author = postAuthors[post.user_id]; const profileHref = author?.username === GABRIEL_MEMORIAL.username ? GABRIEL_MEMORIAL.profilePath : `/perfil?username=${encodeURIComponent(author?.username || "")}`; return <Link href={profileHref} aria-label={`${post.post_type === "reel" ? "Reel" : "Publicação"} de ${author?.username || "criador"}`} className="discover-post" key={post.id}>{post.media_type === "video" && post.image_url ? <video src={post.image_url} muted playsInline loop autoPlay preload="metadata" aria-hidden="true"/> : post.image_url ? <img src={post.image_url} alt="" loading="lazy"/> : <div className="discover-text-post"><p>{post.caption}</p></div>}{post.media_type === "video" && <span className="discover-media-mark" aria-hidden="true"><ReelMark/></span>}</Link>; })}</div>)}</div></section>}
    </section>
    <style jsx>{`
      .discover-page{min-height:100dvh;padding:0 0 28px;color:#faf7ff;background:radial-gradient(ellipse at 50% -10%,#2b0748 0,transparent 48%),#080313}
      .discover-header{display:flex;align-items:center;gap:14px;padding:24px 20px 18px;border-bottom:1px solid #8f28c52b}
      .discover-back{display:grid;place-items:center;width:44px;height:44px;border:1px solid #a000ff65;border-radius:15px;color:#fff;text-decoration:none;font-size:32px;line-height:1;background:#160923}
      .discover-eyebrow{margin:0 0 4px;color:#b68bff;font-size:10px;font-weight:800;letter-spacing:2px}
      h1{margin:0;font-size:27px;letter-spacing:-.8px;font-weight:850}
      .discover-brand-mark{display:grid;place-items:center;margin-left:auto;width:38px;height:38px;border-radius:13px;font-size:23px;font-weight:900;background:linear-gradient(140deg,#17cfff,#a000ff 55%,#f41cce);box-shadow:0 0 22px #a000ff40}
      .discover-search-wrap{padding:20px 18px 14px}
      .discover-search{display:flex;align-items:center;gap:11px;padding:0 14px;height:58px;border:1px solid #a000ff80;border-radius:19px;background:linear-gradient(110deg,#170a26,#0d0717);box-shadow:0 0 26px #8200ff12,inset 0 1px #ffffff09;color:#d9b7ff}
      .discover-search input{min-width:0;flex:1;border:0;outline:none;background:transparent;color:#fff;font-size:14px}
      .discover-search input::placeholder{color:#a997b8}
      .discover-search button{border:0;background:transparent;color:#dfc8ff;font-size:26px}
      .discover-hint{margin:10px 3px 0;color:#aa9ab9;font-size:12px}
      .discover-tabs{display:flex;gap:8px;overflow-x:auto;padding:5px 18px 17px;scrollbar-width:none}
      .discover-tabs button{flex:0 0 auto;padding:10px 17px;border:1px solid #6c318c70;border-radius:999px;background:#13091f;color:#bca9ce;font-size:13px;font-weight:700}
      .discover-tabs button.selected{border-color:#a000ff;background:linear-gradient(110deg,#7d18bd,#a11ce0);color:#fff;box-shadow:0 5px 18px #8b00ff2b}
      .discover-content{padding:0 18px}
      .discover-section-title,.discover-section-title>div{display:flex;align-items:center;justify-content:space-between;gap:10px}
      .discover-section-title{margin:6px 0 17px}
      .discover-section-title>div{justify-content:flex-start}
      .discover-spark{color:#d48aff;font-size:19px}
      .discover-section-title h2{margin:0;font-size:17px;font-weight:800;letter-spacing:-.3px}
      .discover-count{color:#b6a1c8;font-size:11px}
      .discover-welcome,.discover-state{display:flex;align-items:center;flex-direction:column;text-align:center;padding:36px 20px 32px;border:1px solid #7927a04d;border-radius:24px;background:linear-gradient(150deg,#14091f,#0d0617);box-shadow:0 16px 36px #0003}
      .discover-orbit{display:grid;place-items:center;width:76px;height:76px;border:1px solid #b042ff;border-radius:25px;background:radial-gradient(circle,#7925ba55,transparent 72%),#150823;color:#e9c7ff;box-shadow:0 0 28px #a000ff28}
      .discover-welcome h3,.discover-state h3{margin:18px 0 7px;font-size:18px}
      .discover-welcome p,.discover-state p{max-width:360px;margin:0;color:#b7a7c6;font-size:13px;line-height:1.6}
      .discover-shortcuts{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:20px}
      .discover-shortcuts span{padding:8px 10px;border:1px solid #6b3a8c80;border-radius:999px;background:#1b0c2b;color:#d9c5ec;font-size:11px}
      .discover-state-icon{display:grid;place-items:center;width:48px;height:48px;border-radius:17px;background:#221032;color:#d5a0ff;font-size:31px}
      .discover-results-section{margin:20px 0 28px}
      .discover-note{margin:0 0 12px;color:#ad9cbd;font-size:11px;line-height:1.5}
      .discover-hashtag{padding:9px 12px;border:1px solid #6b3a8c80;border-radius:999px;background:#1b0c2b;color:#d9c5ec;text-decoration:none;font-size:12px;font-weight:700}
      .discover-subheading{display:flex;align-items:center;gap:9px;margin:0 0 12px;font-size:15px;font-weight:800}
      .discover-subheading span{display:grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:#291039;color:#d9a8ff;font-size:11px}
      .discover-people-list{display:grid;gap:10px}
      .discover-person{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid #65258b65;border-radius:19px;background:linear-gradient(110deg,#170a25,#100819)}
      .discover-person-main{display:flex;align-items:center;gap:11px;min-width:0;flex:1;text-decoration:none;color:inherit}
      .discover-avatar{flex:0 0 52px;width:52px;height:52px;border-radius:50%;border:2px solid #bc48ff;padding:2px;object-fit:cover;background:#160820}
      .discover-avatar-fallback{display:grid;place-items:center;background:linear-gradient(145deg,#1d8dcb,#8e1bda);font-size:21px;font-weight:800}
      .discover-person-copy{display:flex;flex-direction:column;min-width:0;gap:3px}
      .discover-person-copy strong{display:flex;align-items:center;gap:5px;font-size:13px}
      .discover-person-copy>span{color:#b8a3ca;font-size:12px}
      .discover-person-copy small{max-width:200px;overflow:hidden;color:#d4c7df;font-size:11px;text-overflow:ellipsis;white-space:nowrap}
      .discover-view-profile{flex:0 0 auto;padding:9px 11px;border:1px solid #a000ff80;border-radius:12px;background:#241032;color:#f6eaff;text-decoration:none;font-size:11px;font-weight:750}
      .discover-verified{display:inline-grid;place-items:center;width:15px;height:15px;border-radius:50%;background:#149de8;color:white;font-size:10px}
      .discover-post-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      .discover-post{position:relative;display:flex;min-width:0;flex-direction:column;gap:5px;overflow:hidden;padding:0 0 11px;border:1px solid #67268c65;border-radius:17px;background:#12091d;color:inherit;text-decoration:none}
      .discover-post>img,.discover-post>video{display:block;width:100%;height:100%;aspect-ratio:1/1;object-fit:cover;background:#1a0d27}
      .discover-text-post{display:flex;flex-direction:column;justify-content:center;gap:12px;min-height:180px;padding:15px;background:radial-gradient(circle at 100% 0,#6325a65c,transparent 50%),linear-gradient(145deg,#190d2b,#0b1325)}
      .discover-text-post span{font-size:9px;letter-spacing:2px;color:#c994ff;font-weight:900}
      .discover-text-post p{display:-webkit-box;overflow:hidden;margin:0;color:#fff;font-size:13px;font-weight:750;line-height:1.4;-webkit-box-orient:vertical;-webkit-line-clamp:5}
      .discover-post-caption{display:-webkit-box;overflow:hidden;margin:5px 10px 0;font-size:12px;line-height:1.4;-webkit-box-orient:vertical;-webkit-line-clamp:2}
      .discover-post-author{margin:0 10px;color:#b9a2cf;font-size:11px}
      .discover-note{margin:-3px 0 12px;color:#b5a3c4;font-size:11px;line-height:1.5}
      .discover-loading{display:flex;gap:8px;justify-content:center;padding:36px}
      .discover-loading span{width:8px;height:8px;border-radius:50%;background:#c46bff;animation:discoverPulse 1s infinite alternate}
      .discover-loading span:nth-child(2){animation-delay:.2s}.discover-loading span:nth-child(3){animation-delay:.4s}
      @keyframes discoverPulse{to{opacity:.25;transform:translateY(-4px)}}
      /* Nexora Discovery — grade contínua, sem cartões */
      .discover-header{padding:17px 18px 12px;border:0;gap:12px}
      .discover-back{display:grid;place-items:center;width:34px;height:34px;border:0;background:transparent;border-radius:0;color:#d8c4ec}.discover-back svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
      .discover-eyebrow{font-size:9px;letter-spacing:2.4px;color:#a98bce}
      .discover-header h1{font-size:22px;font-weight:760;letter-spacing:-.5px}
      .discover-brand-mark{display:grid;place-items:center;width:30px;height:30px;border-radius:10px;background:transparent;box-shadow:none}.discover-brand-mark svg{width:30px;height:30px;display:block}
      .discover-search-wrap{padding:9px 12px 13px}
      .discover-search{height:48px;border:1px solid #a77bca55;border-radius:14px;background:#100a19;box-shadow:none;gap:9px}
      .discover-search svg{width:19px;height:19px;stroke-width:1.35}
      .discover-search input{font-size:13px}
      .discover-tabs{gap:23px;padding:0 13px 10px;border-bottom:1px solid #ffffff12}
      .discover-tabs button{position:relative;padding:10px 1px 12px;border:0;border-radius:0;background:transparent;color:#a99bb7;font-size:12px;font-weight:650}
      .discover-tabs button.selected{background:transparent;color:#fff;box-shadow:none}
      .discover-tabs button.selected:after{position:absolute;right:0;bottom:0;left:0;height:2px;border-radius:2px;background:linear-gradient(90deg,#8c55ff,#e04de9);content:""}
      .discover-content{padding:0}
      .discover-section-title{padding:14px 13px 8px;margin:0}
      .discover-section-title h2{font-size:14px;font-weight:650}
      .discover-section-title .discover-spark{display:none}
      .discover-post-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:14px;padding:0 14px}
      .discover-post-column{display:flex;min-width:0;flex-direction:column;gap:14px}
      .discover-post-column-left{padding-top:clamp(54px,22vw,140px)}
      .discover-post-column-right{padding-top:0}
      .discover-post{position:relative;display:block;min-width:0;overflow:hidden;aspect-ratio:1/1;margin:0;padding:0;border:0;border-radius:0;background:#100b18;isolation:isolate}
      .discover-post>img,.discover-post>video{display:block;width:100%;height:100%;aspect-ratio:1/1;object-fit:cover}
      .discover-post:focus-visible{outline:2px solid #c58cff;outline-offset:3px}
      @media (max-width:380px){.discover-post-grid{gap:9px;padding:0 9px}.discover-post-column{gap:9px}.discover-post-column-left{padding-top:clamp(48px,22vw,82px)}}
      /* Movimento leve e contínuo, sem alterar a composição xadrez aprovada. */
      .discover-header,.discover-search-wrap{animation:discoverEnter .42s cubic-bezier(.2,.75,.25,1) both}
      .discover-tabs{animation:discoverEnter .48s cubic-bezier(.2,.75,.25,1) both}
      .discover-tabs button{transition:color .22s ease,opacity .22s ease}
      .discover-tabs button.selected:after{transform:scaleX(1);transform-origin:center;transition:transform .26s cubic-bezier(.2,.8,.2,1)}
      .discover-tabs button:not(.selected):after{transform:scaleX(0)}
      .discover-search{transition:border-color .22s ease,background .22s ease,box-shadow .22s ease}
      .discover-search:focus-within{border-color:#b58be8a8;box-shadow:0 0 0 3px #a855f71a,0 0 22px #a855f71c}
      .discover-post{animation:discoverTileIn .48s cubic-bezier(.2,.75,.25,1) both;transition:filter .2s ease}
      .discover-post:nth-child(4n+1){animation-delay:.025s}
      .discover-post:nth-child(4n+2){animation-delay:.075s}
      .discover-post:nth-child(4n+3){animation-delay:.11s}
      .discover-post:nth-child(4n){animation-delay:.15s}
      .discover-post:active{filter:brightness(.82)}
      .discover-post>img,.discover-post>video{transition:transform .55s cubic-bezier(.2,.7,.2,1);backface-visibility:hidden}
      .discover-media-mark{pointer-events:none;box-shadow:0 2px 12px #0005}
      @keyframes discoverEnter{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
      @keyframes discoverTileIn{from{opacity:0;transform:translateY(7px) scale(.992)}to{opacity:1;transform:translateY(0) scale(1)}}
      @media(hover:hover){.discover-post:hover>img,.discover-post:hover>video{transform:scale(1.025)}}
      @media(prefers-reduced-motion:reduce){.discover-header,.discover-search-wrap,.discover-tabs,.discover-post{animation:none!important}.discover-tabs button,.discover-tabs button:after,.discover-search,.discover-post,.discover-post>img,.discover-post>video{transition:none!important}}
      .discover-post>img,.discover-post>video{display:block;width:100%;height:100%;aspect-ratio:1/1;object-fit:cover}
      .discover-text-post{width:100%;height:100%;min-height:0;justify-content:center;padding:15px;border:0;border-radius:0}
      .discover-text-post p{font-size:12px}
      .discover-media-mark{position:absolute;top:9px;right:9px;display:grid;place-items:center;width:25px;height:25px;border-radius:7px;background:#090511a8;color:#fff;backdrop-filter:blur(8px)}.discover-media-mark svg{width:18px;height:18px;display:block}
      .discover-results-section:has(.discover-post-grid){margin:0}
      .discover-results-section:has(.discover-post-grid)>.discover-subheading,.discover-results-section:has(.discover-post-grid)>.discover-note{display:none}
      .discover-people-list{padding:0 13px}
      .discover-state,.discover-welcome{margin:18px 13px;border-radius:18px}
      @media(min-width:700px){.discover-page{max-width:760px;margin:0 auto;border-left:1px solid #ffffff12;border-right:1px solid #ffffff12}.discover-content{padding:0}.discover-search-wrap{padding-inline:18px}.discover-header{padding-inline:18px}.discover-post-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.discover-post-left{margin-top:34px}}
    `}</style>
  </main>;
}
