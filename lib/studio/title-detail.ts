/**
 * Title-details layouts and blocks (Figma: Details Screen V1–V5, Sports, Reality).
 *
 * A classic browser script for the Client Studio editor: scripts/sync-public.mjs strips the types
 * and serves it as /studio/title-detail.js. It must load after render.js and before catalog code.
 */
(() => {
  const R = window.QPRender;
  const { icon, esc, pickImg, art, btn, iconBtn, titleOf, TITLES, PAL } = R;

  Object.assign(R.ICONS, {
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.8 3 2.6 3.5 5.2"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 13.5-1.5 7.5 5-3 5 3-1.5-7.5"/>',
  });

  // ------------------------------------------------------------------ title details (Figma: Details Screen V1–V5, Sports, Reality)
  // Pre-Playback Banner presets (OTT-Pre-Playback-Banners): id, group, tone, message, action, action label
  const BANNERS: Banner[] = ([["B000", "Offer", "Gradient", "Subscribe now and get 50% off Premium", "Link", "Subscribe"], ["B101", "Sponsorship", "Gradient", "Presented by ABC Partner", "Logo", ""], ["B102", "Sponsorship", "Gradient", "This movie is powered by Samsung", "Logo", ""], ["B103", "Sponsorship", "Gradient", "Streaming Partner - Airtel", "Link", "Learn More"], ["B104", "Sponsorship", "Gradient", "Official Entertainment Partner - CRED", "Link", "Explore"], ["B105", "Sponsorship", "Gradient", "Enjoy this movie with Coca-Cola", "Logo", ""], ["B106", "Sponsorship", "Gradient", "Exclusive rewards from Swiggy", "Link", "Claim Now"], ["B107", "Sponsorship", "Gradient", "Order snacks for your movie night", "Link", "Order Now"], ["B108", "Sponsorship", "Gradient", "Watch & win exciting rewards", "Link", "Participate"], ["B201", "Premium", "Subtle", "Enjoy uninterrupted, ad-free streaming", "Check", ""], ["B202", "Premium", "Subtle", "Included with your Premium membership", "Check", ""], ["B203", "Premium", "Subtle", "Experience cinema in 4K Ultra HD", "Badge", "4K"], ["B204", "Premium", "Subtle", "Experience immersive Dolby Atmos sound", "Logo", "DOLBY"], ["B205", "Premium", "Subtle", "Early access exclusively for Premium members", "Icon", "crown"], ["B206", "Premium", "Subtle", "Your Premium benefits are active", "Link", "View Benefits"], ["B207", "Premium", "Subtle", "Enjoy the extended director's cut", "Link", "Explore"], ["B208", "Premium", "Subtle", "Available to watch offline", "Link", "Download"], ["B301", "For you", "Subtle", "98% match based on your interests", "Link", "Why This?"], ["B302", "For you", "Subtle", "Because you watched {p}", "Link", "View More"], ["B303", "For you", "Subtle", "From one of your favourite actors", "Link", "Explore"], ["B304", "For you", "Subtle", "A top pick for you this weekend", "Link", "View Picks"], ["B305", "For you", "Subtle", "You added this to your watchlist", "Link", "View List"], ["B306", "For you", "Subtle", "Recommended based on your viewing history", "Link", "View Details"], ["B307", "For you", "Subtle", "Your next favourite action thriller", "Link", "Explore"], ["B308", "For you", "Subtle", "Pick up where you left off on TV", "Link", "Resume"], ["B401", "Social proof", "Subtle", "🔥 #1 Movie in India Today", "Link", "View Top 10"], ["B402", "Social proof", "Subtle", "Trending in Hyderabad", "Link", "Explore"], ["B403", "Social proof", "Subtle", "2.4M people watched this week", "Icon", "trend"], ["B404", "Social proof", "Subtle", "94% of viewers liked this movie", "Link", "View Ratings"], ["B405", "Social proof", "Subtle", "Most watched movie this weekend", "Link", "Explore"], ["B406", "Social proof", "Subtle", "Trending across 18 countries", "Link", "View Trends"], ["B407", "Social proof", "Subtle", "Winner of 5 prestigious awards", "Link", "View Awards"], ["B408", "Social proof", "Subtle", "One of the most rewatched movies", "Link", "Explore"], ["B501", "Viewing", "Neutral", "Watch in your preferred language", "Link", "Telugu"], ["B502", "Viewing", "Neutral", "Available in 5 audio languages", "Link", "Change"], ["B503", "Viewing", "Neutral", "English subtitles are enabled", "Link", "Manage"], ["B504", "Viewing", "Neutral", "Watch now and finish by 10:45 PM", "Icon", "clock"], ["B505", "Viewing", "Neutral", "Your TV is nearby", "Link", "Connect"], ["B506", "Viewing", "Neutral", "Continue watching on a bigger screen", "Link", "Cast"], ["B507", "Viewing", "Neutral", "Currently streaming on mobile data", "Link", "Manage"], ["B508", "Viewing", "Neutral", "Enjoy this movie in the highest quality", "Link", "Settings"], ["B509", "Viewing", "Neutral", "Headphones recommended for best experience", "Icon", "headphones"], ["B510", "Viewing", "Neutral", "Downloaded and ready to watch offline", "Check", ""], ["B601", "Discovery", "Neutral", "Previously on {t}", "Link", "Watch Recap"], ["B602", "Discovery", "Neutral", "Missed the first part?", "Link", "Watch Part 1"], ["B603", "Discovery", "Neutral", "Part 2 of the {t} Collection", "Link", "View Collection"], ["B604", "Discovery", "Neutral", "Includes a post-credit scene", "Icon", "info"], ["B605", "Discovery", "Neutral", "Extended version with 20 extra minutes", "Link", "View Details"], ["B606", "Discovery", "Neutral", "Based on a true story", "Link", "Learn More"], ["B607", "Discovery", "Neutral", "New episodes every Friday", "Link", "Set Reminder"], ["B608", "Discovery", "Neutral", "This movie contains intense violence", "Link", "View Advisory"], ["B701", "Urgency", "Warning", "Leaving the platform in 3 days", "Link", "Set Reminder"], ["B702", "Urgency", "Warning", "Last chance to watch this weekend", "Icon", "clock"], ["B703", "Urgency", "Warning", "Available until 31 December", "Link", "View Details"], ["B704", "Urgency", "Warning", "Your rental expires in 12 hours", "Link", "View Details"], ["B705", "Urgency", "Warning", "Watch before your download expires", "Link", "Renew"], ["B706", "Urgency", "Warning", "Exclusive premiere available now", "Badge", "PREMIERE"], ["B707", "Urgency", "Warning", "Newly added to your subscription", "Badge", "NEW"], ["B708", "Urgency", "Warning", "Next episode releases tomorrow", "Link", "Remind Me"], ["B801", "Rewards", "Gradient", "Watch this movie and earn 100 points", "Link", "View Rewards"], ["B802", "Rewards", "Gradient", "Complete your weekend watch challenge", "Link", "View Progress"], ["B803", "Rewards", "Gradient", "Just one movie away from your next badge", "Link", "View Badge"], ["B804", "Rewards", "Gradient", "Watch together with friends", "Link", "Start Party"], ["B805", "Rewards", "Gradient", "Unlock exclusive wallpapers after watching", "Link", "Preview"], ["B806", "Rewards", "Gradient", "Complete this series to earn rewards", "Link", "View Details"], ["B807", "Rewards", "Gradient", "Join the live audience conversation", "Link", "Join Chat"], ["B808", "Rewards", "Gradient", "Vote for your favourite character", "Link", "Vote Now"], ["B901", "AI", "Subtle", "Refresh your memory before watching", "Link", "AI Recap"], ["B902", "AI", "Subtle", "Looking for a particular scene?", "Link", "Find Scene"], ["B903", "AI", "Subtle", "Get a spoiler-free summary", "Link", "Ask AI"], ["B904", "AI", "Subtle", "Forgot where you left off?", "Link", "Smart Recap"], ["B905", "AI", "Subtle", "Discover the characters before watching", "Link", "Meet Them"], ["B906", "AI", "Subtle", "Understand the story so far", "Link", "View Timeline"], ["B907", "AI", "Subtle", "Short on time? Watch key moments", "Link", "Highlights"], ["B908", "AI", "Subtle", "Find out if this movie suits your mood", "Link", "Check Now"]] as [string, string, string, string, BannerAction, string][]).map(([id, group, tone, msg, act, label]) => ({ id, group, tone, msg, act, label }));
  // Detail Card Row presets (OTT-Movie-Detail-Cards): id, category, title, action
  const DCARDS: DetailCard[] = ([["O01", "Offer", "Get 50% off Premium", "Subscribe"], ["O02", "Offer", "Rent in HD for 48 hours", "Rent"], ["O03", "Offer", "Free for 7 days with a Premium trial", "Start trial"], ["O04", "Offer", "Save 30% with the annual plan", "View plans"], ["D01", "Discovery", "Explore the {t} Universe", "View Collection"], ["D02", "Discovery", "More From This Director", "Explore"], ["D03", "Discovery", "If You Like This Movie", "View Similar"], ["D04", "Discovery", "Complete the Franchise", "2 Movies"], ["D05", "Discovery", "From the Same Creators", "Explore"], ["D06", "Discovery", "Popular Scenes from This Movie", "Watch"], ["D07", "Discovery", "Explore Related Content", "View All"], ["D08", "Discovery", "The Making of {t}", "Watch Now"], ["E01", "Engagement", "How Well Do You Know {t}?", "Take Quiz"], ["E02", "Engagement", "Who's Your Favourite Character?", "Vote Now"], ["E03", "Engagement", "Join the Fan Community", "Explore"], ["E04", "Engagement", "What Are People Saying?", "Read Reviews"], ["E05", "Engagement", "Share Your Favourite Scene", "Create Clip"], ["E06", "Engagement", "Predict What Happens Next", "Participate"], ["E07", "Engagement", "Test Your Movie Knowledge", "Play Now"], ["E08", "Engagement", "Discover Fan Theories", "Explore"], ["A01", "AI", "Ask Anything About This Movie", "Ask AI"], ["A02", "AI", "Find a Scene You Remember", "Search Moments"], ["A03", "AI", "Get a Spoiler-Free Summary", "Summarise"], ["A04", "AI", "Is This Movie for You?", "Find Out"], ["A05", "AI", "Meet the Characters", "Explore"], ["A06", "AI", "Understand the Storyline", "View Timeline"], ["A07", "AI", "Explore the Movie in 60 Seconds", "Quick Recap"], ["A08", "AI", "Why We Recommend This", "View Insights"], ["U01", "Utility", "Available in Your Language", "Change Audio"], ["U02", "Utility", "Watch Offline, Anytime", "Download"], ["U03", "Utility", "Watch Together", "Start Party"], ["U04", "Utility", "Continue on Your TV", "Connect TV"], ["U05", "Utility", "Plan Your Movie Night", "Set Reminder"], ["U06", "Utility", "Check Content Warnings", "View Details"], ["U07", "Utility", "Explore Accessibility Options", "View Options"], ["U08", "Utility", "Watch in Your Preferred Quality", "View Formats"], ["B01", "Bonus", "Beyond the Movie", "Explore Extras"], ["B02", "Bonus", "Inside {t}", "Watch Exclusive"], ["B03", "Bonus", "Deleted & Unseen Scenes", "Watch Now"], ["B04", "Bonus", "Exclusive Cast Interviews", "Explore"], ["B05", "Bonus", "Discover Filming Locations", "View Locations"], ["B06", "Bonus", "Iconic Dialogues", "Listen Now"], ["B07", "Bonus", "Movie Trivia & Easter Eggs", "Discover"], ["B08", "Bonus", "From Script to Screen", "Explore"], ["B09", "Bonus", "Discover Character Backstories", "View Stories"], ["B10", "Bonus", "Awards & Recognition", "View All"]] as [string, string, string, string][]).map(([id, cat, title, cta]) => ({ id, cat, title, cta }));
  const PROOF: Record<string, [icon: string, text: string, action: string]> = {
    Rating: ["star", "4.8 from 12.4k viewers", "Rate it"], Trending: ["flame", "#2 in India today", "Top 10"], Trailer: ["play", "Trailer · 2.1M views", "Watch"],
    Liked: ["thumb", "94% of viewers liked this", "Reviews"], "Watch party": ["users", "3 friends are watching now", "Join"], Match: ["sparkle", "98% match for you", "Why?"],
    Reviews: ["edit", "1.2k reviews · 4.6 average", "Read"], Moments: ["shorts", "12 key moments to catch up on", "Watch"],
  };
  const CAT: Record<string, [icon: string, label: string]> = { Offer: ["crown", "Offer"], Discovery: ["compass", "Discover"], Engagement: ["trophy", "Fan zone"], AI: ["sparkle", "Ask AI"], Utility: ["settings", "Viewing"], Bonus: ["gift", "Extras"] };
  const EMOJI: Record<string, string> = { Drama: "🎭", Thriller: "🔪", Crime: "🕵️", Comedy: "😂", Food: "🍲", "Sci-fi": "🚀", Mystery: "🔍", Horror: "👻", Romance: "❤️", Sports: "🏆", History: "📜", Cricket: "🏏", Football: "⚽", Kids: "🧸", Action: "💥", Adventure: "🧭", Music: "🎵", War: "🎖️", Family: "🏡", Medical: "🩺", Reality: "📺", Live: "🔴" };
  const LIVE: [title: string, league: string, home: string, clock: string, away: string][] = [["India vs Australia", "Cricket · 3rd T20", "IND 186/4", "18.2 overs", "AUS 182/7"], ["Mumbai vs Chennai", "Cricket · T20 League", "MUM 154/3", "16.1 overs", "CHE 171/6"], ["Kerala vs Goa", "Football · Super League", "KER 2", "71 min", "GOA 1"]];
  const CREW = ["Arjun Mehta", "Kavya Rao", "Dev Malhotra", "Nisha Kapoor", "Rohan Iyer", "Tara Sen"];
  const fillT = (s: unknown, t: string) => String(s).replace(/\{t\}/g, t).replace(/\{p\}/g, TITLES[3][0]);
  const rowsOf = (txt: unknown) => String(txt || "").split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((r) => r[0]);
  const initials = (n: string) => String(n).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const upright = (ctx: RenderCtx) => (ctx.device === "mobile" || ctx.device === "tablet") && ctx.orientation !== "landscape";
  const hashOf = (s: string) => [...String(s)].reduce((a: number, c: string) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const avatar = (name: string, cls = "") => { const [a, b] = PAL[hashOf(name) % PAL.length]; return `<span class="cs-av ${cls}" style="--a:${a};--b:${b}">${esc(initials(name))}</span>`; };
  function tinfo(b: Block): TitleInfo {
    const s = b.seed || 0, type = b.type || "Movie";
    if (type === "Live") { const L = LIVE[s % LIVE.length]; return { s, type, live: true, t: L[0], genres: [L[1].split(" · ")[0], "Live"], meta: [L[1], "Match 12 of 74", "Hindi, English"], score: L.slice(2), desc: "Live from the stadium, with ball-by-ball commentary in 6 languages, key moments and multi-cam views." }; }
    const [t, sub] = titleOf(s, "16:9"), im = pickImg(b, 0, "16:9");
    const g = (im && im.genres && im.genres[0]) || String(sub).split(" · ")[0] || "Drama", g2 = (im && im.genres && im.genres[1]) || (g === "Thriller" ? "Drama" : "Thriller");
    const series = type === "Series", dur = series ? "2 Seasons" : "2h 14m", age = (im && im.rating) || "U/A 13+";
    return { s, type, series, t, genres: [g, g2], age, dur, meta: ["2026", g, dur, age], desc: (im && im.description) || "A gripping story of ambition and loyalty across three generations of a family that runs the city's oldest cinema." };
  }
  const CTA: Record<string, [label: string, kind: string, icon: string]> = { Movie: ["Watch now", "primary", "play"], Series: ["Resume S1 E3", "primary", "play"], Live: ["Watch live", "primary", "live"], Upcoming: ["Remind me", "secondary", "bell"], Premium: ["Subscribe to watch", "premium", "crown"] };
  const ctaBtn = (T: TitleInfo, size = "lg", label?: string) => { const c = CTA[T.type] || CTA.Movie; return btn(label || c[0], c[1], c[2], size); };
  const dxTag = (T: TitleInfo) => T.live ? `<span class="dx-tag t-live"><i class="dot"></i>LIVE</span>` : `<span class="dx-tag">${T.type === "Premium" ? icon("crown") : ""}${esc(({ Series: "New episodes every Friday", Upcoming: "Coming 16 May", Premium: "Premium", Movie: "New release" } as Record<string, string>)[T.type] || "New release")}</span>`;
  const dxMeta = (T: TitleInfo, sep = " · ") => `<div class="dx-meta">${T.meta.map(esc).join(sep)}</div>`;
  const dxDesc = (T: TitleInfo, more?: boolean) => `<p class="dx-desc">${esc(T.desc)}${more ? ' <b class="dx-more">More</b>' : ""}</p>`;
  const dxStats = (T: TitleInfo) => `<div class="dx-stats">${(T.live ? [[T.score![0], T.score![1]], [T.score![2], "Chasing"], ["12.4M", "Watching"]] : [[icon("star") + " 4.8", "12.4k ratings"], [esc(T.age), "Age rating"], [esc(T.dur), T.series ? "Series" : "Runtime"]]).map(([v, l], i) => `<div><b>${T.live ? esc(v) : v}</b><small>${esc(l)}</small></div>`).join("")}</div>`;
  const dxIcons = (T: TitleInfo) => (T.live ? [] : ["plus", "download"]).concat(["share"]).map((ic) => iconBtn(ic, "secondary", "lg")).join("");
  const dxChips = (T: TitleInfo) => `<div class="dx-chips">${T.genres.map((g) => `<span>${EMOJI[g] || "🎬"} ${esc(g)}</span>`).join("")}${T.live ? "<span>📡 Multi-cam</span>" : "<span>✨ 4K</span><span>🔊 Dolby Atmos</span>"}</div>`;
  const proofEl = (type: string, st = "Pill") => { const p = PROOF[type] || PROOF.Trending; return `<div class="sp sp-${st.toLowerCase()}"><span class="sp-ic">${icon(p[0])}</span><span class="sp-t">${esc(p[1])}</span><span class="sp-cta">${esc(p[2])}${st === "Pill" ? "" : icon("chevron")}</span></div>`; };
  const landDx = (cls: string, T: TitleInfo, body: string) => `<section class="b-detail dx ${cls} is-landscape">${art(T.s, "16:9", "d-art")}<div class="h-scrim-b"></div><div class="h-scrim-l"></div><div class="d-body dx-body">${body}</div></section>`;
  const DX: Record<string, (b: Block, ctx: RenderCtx, T: TitleInfo) => string> = {
    // V1: tall artwork with a glass information sheet over it
    Sheet(b, ctx, T) {
      const card = `<div class="dx-card">${dxTag(T)}<div class="dx-title">${esc(T.t)}</div>${dxMeta(T)}${dxStats(T)}${b.showCta !== false ? `<div class="dx-cta">${ctaBtn(T)}${dxIcons(T)}</div>` : ""}${dxDesc(T)}</div>`;
      return upright(ctx) ? `<section class="b-detail dx dx-sheet is-portrait"><div class="dx-hero r-34">${art(T.s, "3:4", "d-art")}<div class="dx-fade"></div></div>${card}</section>` : landDx("dx-sheet", T, card);
    },
    // V2: social proof, emoji genre tags; Watch now usually sits in the Action footer
    Social(b, ctx, T) {
      const body = `<div class="dx-title">${esc(T.t)}</div>${dxMeta(T)}${dxChips(T)}${b.proof && b.proof !== "None" ? proofEl(b.proof) : ""}${dxDesc(T, true)}${b.showCta !== false ? `<div class="dx-cta">${ctaBtn(T)}${dxIcons(T)}</div>` : ""}`;
      return upright(ctx) ? `<section class="b-detail dx dx-social is-portrait"><div class="dx-hero r-1610">${art(T.s, "16:9", "d-art")}<div class="dx-fade"></div>${T.live ? '<span class="dx-tag t-live on-art"><i class="dot"></i>LIVE</span>' : ""}</div><div class="d-body dx-body">${body}</div></section>` : landDx("dx-social", T, body);
    },
    // V3: Netflix-style stack — Play and Download, credits, action icons
    Stacked(b, ctx, T) {
      const kind = T.live ? "LIVE" : T.series ? "SERIES" : "FILM";
      const btns = b.showCta === false ? "" : `<div class="dx-btns">${ctaBtn(T, "lg", T.type === "Movie" || T.type === "Series" ? "Play" : undefined)}${T.live || T.type === "Upcoming" ? "" : btn(T.series ? "Download S1 E1" : "Download", "secondary", "download", "lg")}</div>`;
      const metaRow = `<div class="dx-metarow">${T.live ? `<span class="dx-livepill"><i class="dot"></i>LIVE</span><span>${esc(T.meta[0])}</span>` : `<span class="dx-match">98% match</span><span>2026</span><span class="dx-box">${esc(T.age)}</span><span>${esc(T.dur)}</span><span class="dx-box">HD</span>`}</div>`;
      const credits = T.live ? `<div class="dx-credits"><span><b>Commentary:</b> ${CREW[0]}, ${CREW[3]}</span><span><b>Venue:</b> National Stadium</span></div>` : `<div class="dx-credits"><span><b>Starring:</b> ${CREW.slice(0, 3).join(", ")} <i>more</i></span><span><b>${T.series ? "Creator" : "Director"}:</b> ${CREW[3]}</span></div>`;
      const acts = `<div class="dx-acts">${(T.live ? [["bell", "Alerts"], ["share", "Share"]] : [["plus", "My List"], ["thumb", "Rate"], ["share", "Share"]]).map(([ic, l]) => `<span>${icon(ic)}<small>${l}</small></span>`).join("")}</div>`;
      const body = `<span class="dx-kind"><b>Q</b>${kind}</span><div class="dx-title">${esc(T.t)}</div>${metaRow}${btns}${dxDesc(T)}${credits}${acts}`;
      return upright(ctx) ? `<section class="b-detail dx dx-stack is-portrait"><div class="dx-hero r-169">${art(T.s, "16:9", "d-art")}<span class="dx-mute">${icon("mute")}</span></div><div class="d-body dx-body">${body}</div></section>` : landDx("dx-stack", T, body);
    },
    // V4: JioHotstar-style — centred title, Watch now, genre line
    Hotstar(b, ctx, T) {
      const body = `<div class="dx-title">${esc(T.t)}</div>${dxMeta(T, " • ")}${b.showCta !== false ? `<div class="dx-btns">${ctaBtn(T)}${T.live ? iconBtn("share", "secondary", "lg") : iconBtn("plus", "secondary", "lg")}</div>` : ""}<div class="dx-genres">${T.genres.concat(T.live ? ["Multi-cam"] : ["Family"]).map(esc).join('<i></i>')}</div>${dxDesc(T)}`;
      return upright(ctx) ? `<section class="b-detail dx dx-hot is-portrait"><div class="dx-hero r-45">${art(T.s, "3:4", "d-art")}<div class="dx-fade"></div>${T.live ? '<span class="dx-tag t-live on-art"><i class="dot"></i>LIVE</span>' : ""}</div><div class="d-body dx-body dx-c">${body}</div></section>` : landDx("dx-hot", T, body);
    },
    // V5: Kinopoisk-style — tall poster with a score, round buttons
    PosterHero(b, ctx, T) {
      const sc = (7 + (T.s * 7) % 25 / 10).toFixed(1);
      const rb = ((T.live ? [["live", "Watch live", 1], ["bell", "Alerts"], ["share", "Share"]] : [["play", T.type === "Upcoming" ? "Trailer" : "Watch", 1], ["shorts", "Trailer"], ["plus", "Watchlist"], ["star", "Rate"], ["share", "Share"]]) as [string, string, number?][]).filter((x) => b.showCta !== false || !x[2] || T.type === "Upcoming");
      const body = `<div class="dx-title">${esc(T.t)}</div><div class="dx-orig">${esc(T.live ? T.meta[0] : `${T.t} (2026) · ${T.dur}`)}</div><div class="dx-meta">${esc(T.live ? T.meta.slice(1).join(" · ") : `${T.genres.join(", ")} · India · ${T.age}`)}</div><div class="dx-round">${rb.map(([ic, l, on]) => `<span class="dx-rb${on ? " on" : ""}"><i>${icon(ic)}</i><small>${l}</small></span>`).join("")}</div>${dxDesc(T)}`;
      const score = T.live ? '<span class="dx-score live"><i class="dot"></i>LIVE</span>' : `<span class="dx-score${Number(sc) >= 7 ? " good" : ""}">${sc}</span>`;
      if (!upright(ctx)) return `<section class="b-detail ds-poster dx dx-po is-landscape"><div class="dp-bg">${art(T.s, "16:9")}</div><div class="dp-row"><div class="dp-po">${art(T.s, "2:3")}${score}</div><div class="d-body dx-body">${body}</div></div></section>`;
      return `<section class="b-detail dx dx-po is-portrait"><div class="dx-blur">${art(T.s, "2:3")}</div><div class="dx-poster">${art(T.s, "2:3")}${score}</div><div class="d-body dx-body dx-c">${body}</div></section>`;
    },
    // V2 Peek: preview card shown as a sheet over the page
    Peek(b, ctx, T) {
      return `<section class="b-detail dx dx-peek ${upright(ctx) ? "pk-up" : "pk-wide"}"><div class="pk-card"><div class="pk-art">${art(T.s, "16:9")}<span class="dx-mute">${icon("mute")}</span></div><div class="pk-body"><div class="pk-head"><div><div class="dx-title">${esc(T.t)}</div>${dxMeta(T)}</div>${iconBtn("close", "secondary")}</div>${b.showCta !== false ? `<div class="dx-btns">${ctaBtn(T)}${dxIcons(T)}</div>` : ""}${dxDesc(T)}<div class="pk-foot"><span>${icon("info")}${T.series ? "Episodes and info" : "Details and more"}</span>${icon("chevron")}</div></div></div></section>`;
    },
  };
  // a Pre-Playback Banner: tone and trailing action from the preset
  const preBanner = (bn: Banner, t: string) => {
    const tail = bn.act === "Link" ? `<span class="pb-link">${esc(bn.label)}${icon("chevron")}</span>` : bn.act === "Logo" ? `<span class="pb-logo">${esc(bn.label || "LOGO")}</span>` : bn.act === "Check" ? `<span class="pb-check">${icon("check")}</span>` : bn.act === "Badge" ? `<span class="pb-badge">${esc(bn.label)}</span>` : `<span class="pb-icon">${icon(bn.label)}</span>`;
    return `<div class="pb pb-${bn.tone.toLowerCase()}"><span class="pb-msg">${esc(fillT(bn.msg, t))}</span>${tail}</div>`;
  };
  const headOf = (h?: string) => (h ? `<div class="rh"><h3>${esc(h)}</h3></div>` : "");
  function socialproof(b: Block) { return `<section class="b-proof">${proofEl(b.proofType, b.spStyle)}</section>`; }
  function detailcards(b: Block) {
    const [t] = titleOf(b.seed, "16:9"), st = b.dcStyle || "Single";
    const set = b.cardSet || "Custom", pre = set === "One of each" ? Object.keys(CAT).map((c) => DCARDS.find((d) => d.cat === c)!) : CAT[set] ? DCARDS.filter((d) => d.cat === set) : null;
    const list = (pre ? pre.map((d) => [d.cat, d.title, d.cta]) : rowsOf(b.cards)).map(([cat, title, cta]) => ({ cat: CAT[cat] ? cat : "Discovery", title: fillT(title || "", t), cta: cta || "Explore" }));
    const one = (c: { cat: string; title: string; cta: string }) => `<div class="dcard dc-${c.cat.toLowerCase()}"><span class="dc-ic">${icon(CAT[c.cat][0])}</span><span class="dc-txt"><small>${CAT[c.cat][1]}</small><b>${esc(c.title)}</b></span><span class="dc-cta">${esc(c.cta)}${icon("chevron")}</span></div>`;
    return `<section class="b-dcards dcs-${st.toLowerCase()}">${st === "Single" ? "" : headOf(b.heading)}<div class="dc-wrap">${(st === "Single" ? list.slice(0, 1) : list).map(one).join("")}</div></section>`;
  }
  function infotable(b: Block) {
    const st = b.itStyle || "Table", r = rowsOf(b.rows);
    const inner = st === "Credits" ? r.map(([l, v]) => `<p class="it-line"><span>${esc(l)}:</span> ${esc(v || "")}</p>`).join("")
      : st === "Grid" ? `<div class="it-grid">${r.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v || "")}</b></div>`).join("")}</div>`
      : r.map(([l, v], i) => `<div class="it-row${i === r.length - 1 ? " last" : ""}"><span>${esc(l)}</span><b>${esc(v || "")}</b></div>`).join("");
    return `<section class="b-info its-${st.toLowerCase()}">${headOf(b.heading)}${inner}</section>`;
  }
  function ratings(b: Block) {
    const st = b.rtStyle || "Platform", src = rowsOf(b.sources), good = parseFloat(b.score) >= 7 ? " good" : "";
    if (st === "Compact") return `<section class="b-ratings rts-compact"><div class="rt-line">${icon("star")}<b class="${good}">${esc(b.score)}</b><span>${esc(b.count)}</span>${src.map(([n, v]) => `<span>${esc(n)} <b>${esc(v || "")}</b></span>`).join("")}${b.rate !== false ? '<span class="rt-link">Rate</span>' : ""}</div></section>`;
    if (st === "Sources") return `<section class="b-ratings rts-sources">${headOf(b.heading)}<div class="rt-tiles"><div class="rt-src main"><b class="${good}">${esc(b.score)}</b><span>${esc(b.count)}</span></div>${src.map(([n, v]) => `<div class="rt-src"><b>${esc(v || "")}</b><span>${esc(n)}</span></div>`).join("")}</div>${b.rate !== false ? `<div class="rt-rate">${btn("Rate this title", "secondary", "star", "md")}</div>` : ""}</section>`;
    const bars = [62, 21, 9, 5, 3].map((w, i) => `<div class="rt-bar"><small>${5 - i}</small><span><i style="width:${w}%"></i></span></div>`).join("");
    return `<section class="b-ratings rts-platform">${headOf(b.heading)}<div class="rt-plat"><div class="rt-big"><b class="${good}">${esc(b.score)}</b><span>${esc(b.count)}</span></div><div class="rt-bars">${bars}</div></div>${src.length ? `<div class="rt-srcline">${src.map(([n, v]) => `<span>${esc(n)} <b>${esc(v || "")}</b></span>`).join("")}</div>` : ""}${b.rate !== false ? `<div class="rt-rate">${btn("Rate", "secondary", "star", "md")}<small>Your rating helps others decide</small></div>` : ""}</section>`;
  }
  function cast(b: Block) {
    const st = b.csStyle || "Circles", p = rowsOf(b.people);
    if (st === "List") return `<section class="b-cast css-list">${headOf(b.heading)}${p.map(([n, r]) => `<div class="cs-row">${avatar(n)}<span><b>${esc(n)}</b><small>${esc(r || "")}</small></span>${icon("chevron")}</div>`).join("")}</section>`;
    if (st === "Inline") return `<section class="b-cast css-inline">${headOf(b.heading)}<div class="cs-track">${p.map(([n, r]) => `<div class="cs-chip">${avatar(n, "sm")}<span><b>${esc(n)}</b><small>${esc(r || "")}</small></span></div>`).join("")}</div></section>`;
    return `<section class="b-cast css-circles">${headOf(b.heading)}<div class="cs-track">${p.map(([n, r]) => `<div class="cs-p">${avatar(n)}<b>${esc(n)}</b><small>${esc(r || "")}</small></div>`).join("")}</div></section>`;
  }
  function awards(b: Block) {
    const st = b.awStyle || "Cards", a = rowsOf(b.awards);
    const chips = b.filters ? `<div class="aw-chips"><span class="on">All</span><span>Wins</span><span>Nominations</span></div>` : "";
    if (st === "List") return `<section class="b-awards aws-list">${headOf(b.heading)}${chips}${a.map(([t, d]) => `<div class="aw-row"><span class="aw-ic">${icon("award")}</span><span><b>${esc(t)}</b><small>${esc(d || "")}</small></span></div>`).join("")}</section>`;
    return `<section class="b-awards aws-cards">${headOf(b.heading)}${chips}<div class="aw-track">${a.map(([t, d], i) => `<div class="aw-card">${b.pics !== false && i % 2 === 0 ? `<div class="aw-img">${art((b.seed || 0) + i + 3, "16:9")}</div>` : ""}<span class="aw-ic">${icon("award")}</span><b>${esc(t)}</b><small>${esc(d || "")}</small></div>`).join("")}</div></section>`;
  }
  function actionbar(b: Block) {
    const type = b.abType || "Available", st = b.abStyle || "Banner", live = type === "Live", up = type === "Upcoming", [t] = titleOf(b.seed, "16:9");
    const bn = BANNERS.find((x) => x.id === b.banner) || BANNERS[0], banner = b.showBanner !== false ? preBanner(bn, t) : "";
    const label = b.label || (live ? "Watch live" : up ? "Remind me" : st === "Continue" ? "Continue watching" : "Watch now");
    if (st === "Release" || (up && st !== "Continue")) return `<section class="b-actionbar abs-release"><div class="ab-in">${banner}<div class="ab-row"><div class="ab-date"><small>Releases on</small><b>${esc(b.release || "16 May 2026")}</b></div>${btn(b.label || "Add to Watchlist", "primary", "plus", "lg")}</div></div></section>`;
    if (st === "Continue") return `<section class="b-actionbar abs-continue"><div class="ab-in">${banner}<div class="ab-row"><span class="q-btn b-primary s-lg ab-cont">${icon(live ? "live" : "play")}<span><b>${esc(label)}</b>${b.subtitle ? `<small>${esc(b.subtitle)}</small>` : ""}</span></span>${!live && b.showWatch !== false ? iconBtn("plus", "secondary", "lg") : ""}</div></div></section>`;
    return `<section class="b-actionbar abs-banner"><div class="ab-in">${banner}<div class="ab-row">${!live && b.showWatch !== false ? iconBtn("plus", "secondary", "lg") : ""}${!live && b.showDownload !== false ? iconBtn("download", "secondary", "lg") : ""}${btn(label, "primary", live ? "live" : "play", "lg")}</div></div></section>`;
  }

  // grid and episodes gain phone layouts; every other style falls through to render.js
  const baseGrid = R.RENDER.grid, baseDetail = R.RENDER.detail, baseEpisodes = R.RENDER.episodes;

  function grid(b: Block, ctx: RenderCtx) {
    if (b.gridStyle === "Collection") {
      const OFF = [["Included", "inc"], ["Rent ₹79", "rent"], ["Free with ads", "free"], ["Premium", "prem"]];
      return `<section class="b-grid">${b.heading ? `<div class="rh"><h3>${esc(b.heading)}</h3></div>` : ""}<div class="grid-wrap gw-col">${Array.from({ length: b.count }, (_, i) => { const s = b.seed + i, [t, sub] = titleOf(s, "2:3"), o = OFF[s % 4]; return `<div class="gc"><div class="gc-po">${art(s, "2:3")}<span class="gc-off o-${o[1]}">${o[0]}</span></div><b>${esc(t)}</b><span>${icon("star")} ${(7 + (s * 7) % 25 / 10).toFixed(1)} · ${esc(String(sub).split(" · ")[0])}</span></div>`; }).join("")}</div></section>`;
    }
    return baseGrid(b, ctx);
  }

  function detail(b: Block, ctx: RenderCtx) {
    const layout = DX[b.detailStyle];
    return layout ? layout(b, ctx, tinfo(b)) : baseDetail(b, ctx);
  }

  function episodes(b: Block, ctx: RenderCtx) {
    if (b.epStyle !== "Rows" && b.epStyle !== "Wide") return baseEpisodes(b, ctx);
    const EPN = ["The Arrival", "Old Debts", "Crossroads", "Night Market", "The Offer", "Homecoming"], mins = [42, 38, 45, 40, 44, 51];
    const chips = b.seasonTabs ? `<div class="ep-chips"><span class="on">Season 1</span><span>Season 2</span><span>Season 3</span></div>` : "", prog = (i: number) => (i === 0 ? '<span class="c-progress"><i style="width:60%"></i></span>' : "");
    if (b.epStyle === "Rows") return `<section class="b-episodes es-rows"><div class="rh"><h3>Episodes</h3><span class="rh-see">${b.count} episodes</span></div>${chips}${Array.from({ length: b.count }, (_, i) => `<div class="er"><div class="ep-art">${art(b.seed + i, "16:9")}<span class="c-play">${icon("play")}</span>${prog(i)}</div><div class="er-txt"><b>S1 E${i + 1} · ${esc(EPN[i % 6])}</b><span>${12 + i} Dec · ${mins[i % 6]}m</span></div><span class="er-dl">${icon("download")}</span></div>`).join("")}</section>`;
    return `<section class="b-episodes es-wide"><div class="rh"><h3>Episodes</h3></div>${chips}<div class="es-track">${Array.from({ length: b.count }, (_, i) => `<div class="ew"><div class="ep-art">${art(b.seed + i, "16:9")}<span class="ew-dur">${mins[i % 6]} min</span>${prog(i)}</div><b>${i + 1}. ${esc(EPN[i % 6])}</b><p>Things change fast when an old friend returns with a proposal nobody can refuse.</p></div>`).join("")}</div></section>`;
  }

  const renderers = { grid, detail, episodes, socialproof, detailcards, infotable, ratings, cast, awards, actionbar };
  for (const [name, fn] of Object.entries(renderers)) R.register(name, fn);
  Object.assign(R, { BANNERS, DCARDS, PROOF });
})();
