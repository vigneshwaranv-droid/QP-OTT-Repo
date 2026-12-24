/**
 * Catalogue entries for the title-details layouts: components, styles and page templates.
 *
 * A classic browser script for the Client Studio editor: scripts/sync-public.mjs strips the types
 * and serves it as /studio/title-catalog.js. It must load after catalog.js, which it extends.
 */
(() => {
  const R = window.QPRender, K = window.QPCatalog;
  const NEW_DETAIL = ["Sheet", "Social", "Stacked", "Hotstar", "PosterHero", "Peek"];

  // ---------------------------------------------------------------- components
  Object.assign<ComponentDef, Partial<ComponentDef>>(K.COMPONENTS.detail, {
    defaults: { type: "Series", showCta: true, proof: "Trending" },
      content: [
        { key: "type", label: "Title type", type: "select", options: ["Movie", "Series", "Live", "Upcoming", "Premium"], labels: ["Movie", "Series or reality show", "Live sports", "Upcoming", "Premium (subscribe to watch)"] },
        { key: "showCta", label: "Buttons", type: "toggle", help: "Turn off when an Action footer at the bottom carries Watch now.", when: (b, st) => NEW_DETAIL.includes(st && st.detailStyle) },
        { key: "proof", label: "Social proof", type: "select", options: ["None", ...Object.keys(R.PROOF)], when: (b, st) => st && st.detailStyle === "Social" },
        { key: "images", label: "Images", type: "images" }],
  });

  const components: Record<string, ComponentDef> = {
    actionbar: { mobileOnly: true, label: "Action footer", hint: "Sticky Watch now with a banner · phones", icon: "play", group: "Title", base: "actionbar", figma: "Action Footer · Pre-Playback Banner · Button/Continue",
      defaults: { abType: "Available", showBanner: true, banner: "B000", label: "", subtitle: "S1 E3 · 18 min left", release: "16 May 2026", showWatch: true, showDownload: true },
      content: [
        { key: "abType", label: "Type", type: "seg", options: ["Available", "Upcoming", "Live"] },
        { key: "showBanner", label: "Banner above the button", type: "toggle", help: "Pre-playback message: offer, partner, benefit, reminder and more." },
        { key: "banner", label: "Banner", type: "select", options: R.BANNERS.map((x) => x.id), labels: R.BANNERS.map((x) => `${x.group} · ${x.msg.replace(/\{t\}|\{p\}/g, "[title]")}`), when: (b) => b.showBanner !== false },
        { key: "label", label: "Button label", type: "text", placeholder: "Watch now" },
        { key: "subtitle", label: "Second line", type: "text", when: (b, st) => st && st.abStyle === "Continue" },
        { key: "release", label: "Release date", type: "text", when: (b, st) => st && st.abStyle === "Release" },
        { key: "showWatch", label: "Watchlist button", type: "toggle", when: (b, st) => b.abType !== "Live" && st && st.abStyle !== "Release" },
        { key: "showDownload", label: "Download button", type: "toggle", when: (b, st) => b.abType !== "Live" && st && st.abStyle === "Banner" }] },
    socialproof: { mobileOnly: true, label: "Social proof", hint: "Rating, trending, friends watching · phones", icon: "flame", group: "Title", base: "socialproof", figma: "Social Proof Row",
      defaults: { proofType: "Trending" }, content: [{ key: "proofType", label: "Type", type: "select", options: Object.keys(R.PROOF) }] },
    detailcards: { mobileOnly: true, label: "Detail cards", hint: "Offers, extras, AI and fan cards · phones", icon: "gift", group: "Title", base: "detailcards", figma: "Detail Card Row",
      defaults: { cardSet: "One of each", heading: "Explore more", cards: "Offer | Get 50% off Premium | Subscribe\nDiscovery | Explore the {t} universe | View collection\nAI | Get a spoiler-free summary | Summarise\nBonus | Beyond the movie | Explore extras" },
      content: [
        { key: "cardSet", label: "Cards", type: "select", options: ["One of each", "Offer", "Discovery", "Engagement", "AI", "Utility", "Bonus", "Custom"], labels: ["One of each category", "Offers", "Content discovery", "Interactive and fan", "AI features", "Viewing utilities", "Exclusive and bonus", "My own cards"] },
        { key: "cards", label: "My cards", type: "textarea", rows: 5, when: (b) => b.cardSet === "Custom", help: "One per line: Category | Title | Action. Categories: Offer, Discovery, Engagement, AI, Utility, Bonus. {t} becomes the title." },
        { key: "heading", label: "Heading", type: "text", when: (b, st) => st && st.dcStyle !== "Single" }] },
    ratings: { mobileOnly: true, label: "Ratings", hint: "Score, count and sources · phones", icon: "star", group: "Title", base: "ratings", figma: "Rating Summary · Score Badge",
      defaults: { heading: "Ratings", score: "8.4", count: "12,480 ratings", sources: "IMDb | 8.1\nCritics | 92%\nAudience | 4.6", rate: true },
      content: [{ key: "heading", label: "Heading", type: "text" }, { key: "score", label: "Score", type: "text" }, { key: "count", label: "Rating count", type: "text" }, { key: "sources", label: "Sources", type: "textarea", rows: 3, help: "One per line: Source | score" }, { key: "rate", label: "Rate button", type: "toggle" }] },
    infotable: { mobileOnly: true, label: "Details table", hint: "Genre, country, audio, credits · phones", icon: "info", group: "Title", base: "infotable", figma: "Details Table Row",
      defaults: { heading: "Details", rows: "Genre | Drama, Thriller\nCountry | India\nRelease | 14 March 2026\nRuntime | 2h 14m\nAge rating | U/A 13+\nDirector | Nisha Kapoor\nAudio | Hindi, English, Tamil, Telugu\nSubtitles | English, Hindi\nQuality | 4K · Dolby Vision · Dolby Atmos" },
      content: [{ key: "heading", label: "Heading", type: "text" }, { key: "rows", label: "Rows", type: "textarea", rows: 7, help: "One per line: Label | value" }] },
    cast: { mobileOnly: true, label: "Cast & crew", hint: "People shown with initials · phones", icon: "users", group: "Title", base: "cast", figma: "Circle Card · Stacked Person",
      defaults: { heading: "Cast & crew", people: "Arjun Mehta | Vikram\nKavya Rao | Meera\nDev Malhotra | Kabir\nTara Sen | Anjali\nRohan Iyer | Inspector Rao\nNisha Kapoor | Director" },
      content: [{ key: "heading", label: "Heading", type: "text" }, { key: "people", label: "People", type: "textarea", rows: 6, help: "One per line: Name | role. Shown with initials, not photos." }] },
    awards: { mobileOnly: true, label: "Awards", hint: "Wins and nominations · phones", icon: "award", group: "Title", base: "awards", figma: "Award Card",
      defaults: { heading: "Awards", filters: true, pics: true, awards: "Best Film | National Screen Awards 2026 · Winner\nBest Actor | Asia Film Prize 2026 · Winner\nBest Original Score | Golden Reel 2026 · Nominee\nAudience Choice | City Film Festival · Winner" },
      content: [{ key: "heading", label: "Heading", type: "text" }, { key: "awards", label: "Awards", type: "textarea", rows: 4, help: "One per line: Award | detail" }, { key: "filters", label: "Filter chips", type: "toggle", help: "All, Wins, Nominations." }, { key: "pics", label: "Pictures on cards", type: "toggle", when: (b, st) => st && st.awStyle !== "List" }] },
  };
  Object.assign(K.COMPONENTS, components);

  // ---------------------------------------------------------------- styles
  type StyleList = [note: string, preset: Record<string, unknown>][];
  const numbered = (list: StyleList, from = 0): Style[] => list.map(([note, preset], i) => ({ id: "s" + (from + i + 1), name: "Style " + (from + i + 1), note, preset }));
  const same = (list: StyleList) => { const l = numbered(list); return { mobile: l, tablet: l, web: l, tv: l }; };
  // phones get extra styles (the Figma detail-screen layouts); tablet, web and TV keep the base list
  const addPhoneStyles = (kind: string, extra: StyleList) => { const s = K.STYLES[kind]; K.STYLES[kind] = { ...s, mobile: [...s.mobile, ...numbered(extra, s.mobile.length)] }; };

  addPhoneStyles("grid", [
      ["Collection: offer strip and rating", { ratio: "2:3", size: "R", titlePos: "Below", tags: false, gridStyle: "Collection" }],
    ]);
  addPhoneStyles("detail", [
      ["Glass sheet over tall artwork, stats and icon buttons", { detailStyle: "Sheet" }], ["Social proof and emoji tags (pairs with the Action footer)", { detailStyle: "Social" }],
      ["Stacked: Play and Download, credits, action icons", { detailStyle: "Stacked" }], ["Centred title, Watch now and a genre line", { detailStyle: "Hotstar" }],
      ["Tall poster with a score and round buttons", { detailStyle: "PosterHero" }], ["Preview card, as a sheet over the page", { detailStyle: "Peek" }]]);
  addPhoneStyles("episodes", [["Rows with download and season chips", { epStyle: "Rows" }], ["Wide cards with season chips", { epStyle: "Wide" }]]);
  Object.assign(K.STYLES, {
    actionbar: same([["Banner, icon buttons and Watch now", { abStyle: "Banner" }], ["Two-line Continue button", { abStyle: "Continue" }], ["Release date and Add to Watchlist", { abStyle: "Release" }]]),
    socialproof: same([["Pill with an action", { spStyle: "Pill" }], ["Text line with a link", { spStyle: "Line" }], ["Card with an icon", { spStyle: "Card" }]]),
    detailcards: same([["Single card", { dcStyle: "Single" }], ["Cards in a row", { dcStyle: "Row" }], ["Stacked list", { dcStyle: "List" }]]),
    ratings: same([["Platform score, bars and Rate", { rtStyle: "Platform" }], ["Source tiles", { rtStyle: "Sources" }], ["Compact line", { rtStyle: "Compact" }]]),
    infotable: same([["Table with dividers", { itStyle: "Table" }], ["Credit lines", { itStyle: "Credits" }], ["Two-column grid", { itStyle: "Grid" }]]),
    cast: same([["Round avatars in a row", { csStyle: "Circles" }], ["Inline chips", { csStyle: "Inline" }], ["List rows", { csStyle: "List" }]]),
    awards: same([["Cards in a row", { awStyle: "Cards" }], ["List", { awStyle: "List" }]]),
  });

  K.GROUPS.find(([name]) => name === "Title")![1] = ["detail", "player", "episodes", "actionbar", "socialproof", "detailcards", "ratings", "infotable", "cast", "awards"];

  // ---------------------------------------------------------------- page templates
  const T = (kind: string, content: Record<string, unknown> = {}) => ({ kind, ...content });
  const all = (id: string) => ({ mobile: id }); // these layouts are for phones; other devices keep Style 1
  const MORE = { title: "More like this", seeAll: false };
  Object.assign(K.TEMPLATES, {
    detailSheet: { name: "Title details · Sheet", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Movie", styles: all("s4") }), T("detailcards", { styles: all("s2") }), T("cast"), T("portrait", MORE)] },
    detailSocial: { name: "Title details · Social", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Movie", showCta: false, proof: "Trending", styles: all("s5") }), T("detailcards"), T("cast"), T("portrait", MORE), T("actionbar")] },
    detailStacked: { name: "Title details · Stacked", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Series", styles: all("s6") }), T("episodes"), T("portrait", MORE)] },
    detailCentred: { name: "Title details · Centred", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Series", styles: all("s7") }), T("episodes", { count: 5, styles: all("s4") }), T("landscape", { title: "Trailers and extras", seeAll: false }), T("portrait", MORE)] },
    detailLong: { name: "Title details · Long page", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Movie", showCta: false, styles: all("s8") }), T("ratings"), T("cast"), T("infotable"), T("awards"), T("portrait", { title: "Similar titles", seeAll: false }), T("actionbar", { label: "Watch now", subtitle: "Included with Premium · 4K", styles: all("s2") })] },
    detailSports: { name: "Match details", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Live", showCta: false, proof: "Moments", styles: all("s5") }), T("shorts", { title: "Key moments" }), T("matches", { title: "More matches" }), T("actionbar", { abType: "Live", banner: "B807" })] },
    detailReality: { name: "Reality show details", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Series", styles: all("s7") }), T("socialproof", { proofType: "Watch party" }), T("episodes", { styles: all("s4") }), T("cast", { heading: "Contestants", people: "Aisha Khan | Contestant\nRaghav Das | Contestant\nMira Joshi | Contestant\nSamar Gill | Contestant\nZoya Ali | Host" }), T("shorts", { title: "Best moments" }), T("portrait", { title: "More reality shows", seeAll: false })] },
  });
  K.TEMPLATE_GROUPS.splice(1, 0, ["Title details", [["detail", "Classic"], ["detailSheet", "Sheet"], ["detailSocial", "Social"], ["detailStacked", "Stacked"], ["detailCentred", "Centred"], ["detailLong", "Long page"], ["detailSports", "Sports match"], ["detailReality", "Reality show"]]]);
  Object.assign(K.PAGE_ICONS, { detailSheet: "film", detailSocial: "film", detailStacked: "tv", detailCentred: "tv", detailLong: "film", detailSports: "trophy", detailReality: "tv" });
})();
