/* QP Client Studio — component catalogue, per-device styles and page templates.
   A component's STYLE is chosen per device and controls layout, size, behaviour and visuals.
   Its CONTENT (titles, text, images, counts) is shared across devices.
   New styles from the Figma "Style repo" are added to STYLES[component][device].        */
(() => {
  "use strict";
  const DEVICES = ["mobile", "tablet", "web", "tv"];

  // content props are edited per placed component; `fixed` props define what the component is
  const R = window.QPRender;
  const NEW_DETAIL = ["Sheet", "Social", "Stacked", "Hotstar", "PosterHero", "Peek"];
  const C = {
    hero: { label: "Hero carousel", hint: "Featured titles, one or many", icon: "play", group: "Browse", base: "hero", figma: "Hero/Mobile · Hero/Tablet · Hero/Web · Hero/TV",
      defaults: { content: "Default", carousel: true, slides: 5, autoplay: true, blend: true, title: "", cta: "", titleMode: "Text" },
      content: [
        { key: "content", label: "Type", type: "select", options: ["Default", "Upcoming", "Live", "Premium", "Ad"], group: "Basics" },
        { key: "carousel", label: "Carousel", type: "toggle", help: "Show more than one title.", group: "Basics" },
        { key: "slides", label: "Titles", type: "seg", options: [3, 5, 7], when: (b) => b.carousel, group: "Basics" },
        { key: "autoplay", label: "Autoplay", type: "toggle", help: "Play the carousel in the preview.", when: (b) => b.carousel, group: "Basics" },
        { key: "blend", label: "Blend into page", type: "toggle", help: "The artwork fades into the page, with its own colours glowing behind.", group: "Basics" },
        { key: "showTag", label: "Tag", type: "toggle", dflt: true, help: "New Season, Coming Soon, LIVE, Premium or Sponsored.", group: "Show" },
        { key: "showTitle", label: "Title", type: "toggle", dflt: (b) => b.titleMode !== "None", group: "Show" },
        { key: "titleArtOn", label: "Title art", type: "toggle", dflt: (b) => b.titleMode === "Title art", help: "Use a logo image instead of the title text. Upload it below.", when: (b) => b.showTitle !== false && b.titleMode !== "None", group: "Show" },
        { key: "titleArt", label: "Title art images", type: "images", alpha: true, when: (b) => (b.titleArtOn ?? b.titleMode === "Title art") && b.showTitle !== false, group: "Show" },
        { key: "showMeta", label: "Metadata", type: "toggle", dflt: true, help: "Year, rating, genres.", group: "Show" },
        { key: "showDesc", label: "Description", type: "toggle", dflt: (b, st) => !!st.description, group: "Show" },
        { key: "showCta", label: "Play button", type: "toggle", dflt: true, group: "Show" },
        { key: "showWatch", label: "Watchlist", type: "toggle", dflt: (b) => b.content !== "Upcoming" && b.content !== "Ad", group: "Show" },
        { key: "showTrailer", label: "Trailer", type: "toggle", dflt: (b) => b.content === "Upcoming", group: "Show" },
        { key: "showRating", label: "Age rating", type: "toggle", dflt: true, help: "Shown on the Billboard styles.", group: "Show" },
        { key: "showMute", label: "Mute", type: "toggle", dflt: (b, st) => !!st.mute, group: "Show" },
        { key: "showProgress", label: "Slide indicator", type: "toggle", dflt: true, help: "Progress bars, dots or thumbnails.", when: (b) => b.carousel, group: "Show" },
        { key: "images", label: "Slide images", type: "images", group: "Artwork" }] },
    cw: rail("Continue watching", "Progress, time left", "play", { type: "Continue Watching" }, { title: "Continue watching for you", seeAll: false, count: 6 }),
    portrait: rail("Poster rail", "2:3 posters", "grid", { type: "Portrait" }, { title: "New on Quickplay", tagText: "New Release" }),
    landscape: rail("Landscape rail", "16:9 cards", "tv", { type: "Landscape" }, { title: "Trending now" }),
    top10: rail("Top 10", "Ranked posters", "trophy", { type: "Top 10" }, { title: "Top 10 in India today", count: 10, seeAll: false }),
    square: rail("Square rail", "1:1 tiles", "grid", { type: "Square" }, { title: "Shows for kids" }),
    circle: (() => { const c = rail("Genres", "Genre tiles or circles", "kids", { type: "Circle" }, { title: "Browse by genre", seeAll: false });
      c.content.splice(1, 0, { key: "genres", label: "Genres", type: "text", placeholder: "Action, Comedy, Drama", help: "Comma separated. Each name uses its genre image when there is one." });
      return c; })(),
    live: rail("Live rail", "Channels and live events", "live", { type: "Live" }, { title: "Live now", tagText: "Live" }),
    matches: rail("Matches", "Upcoming and live fixtures", "trophy", { type: "Matches" }, { title: "Upcoming matches" }),
    shorts: rail("Shorts", "Vertical 9:16 clips", "shorts", { type: "Shorts" }, { title: "Shorts" }),
    feature: rail("Editorial rail", "Large feature cards", "star", { type: "Feature" }, { title: "Editor's pick", count: 4 }),
    branded: rail("Channels and studios", "Branded tiles", "tv", { type: "Branded" }, { title: "Channels and studios" }),
    chips: { label: "Category chips", hint: "Filters or genres", icon: "settings", group: "Browse", base: "chips", figma: "Chip",
      defaults: { items: "All, Movies, Shows, Sports, Kids, Live", selected: 0 },
      content: [{ key: "items", label: "Chips (comma separated)", type: "text" }, { key: "selected", label: "Selected chip", type: "range", min: 0, max: 8 }] },
    banner: { label: "Promo banner", hint: "Upsell, ad or announcement", icon: "crown", group: "Browse", base: "banner", figma: "Banner",
      defaults: { variant: "Subscribe", headline: "Unlock everything with Premium", body: "Ad-free, 4K and live sports on 4 screens.", cta: "", button: true },
      content: [{ key: "variant", label: "Type", type: "seg", options: ["Subscribe", "Ad", "Reminder"] }, { key: "headline", label: "Headline", type: "text" }, { key: "body", label: "Body", type: "text" }, { key: "button", label: "Button", type: "toggle" }, { key: "cta", label: "Button label", type: "text", when: (b) => b.button !== false }, { key: "images", label: "Images", type: "images", help: "Used by the Ad strip and the artwork styles." }] },
    grid: { label: "Grid", hint: "Catalogue, results, My List", icon: "grid", group: "Browse", base: "grid", figma: "Poster Card grid",
      defaults: { heading: "Top results", count: 9, entitlement: "None" },
      content: [{ key: "heading", label: "Heading", type: "text" }, { key: "count", label: "Number of cards", type: "range", min: 3, max: 18 }, { key: "entitlement", label: "Entitlement badge", type: "seg", options: ["None", "Premium", "Free"] }, { key: "images", label: "Images", type: "images" }] },
    search: { label: "Search bar", hint: "Search field", icon: "search", group: "Browse", base: "search", figma: "Search Field", defaults: { query: "Cricket" }, content: [{ key: "query", label: "Query", type: "text" }] },
    detail: { label: "Title details", hint: "Artwork, metadata, actions", icon: "film", group: "Title", base: "detail", figma: "Detail Info · Title Block",
      defaults: { type: "Series", showCta: true, proof: "Trending" },
      content: [
        { key: "type", label: "Title type", type: "select", options: ["Movie", "Series", "Live", "Upcoming", "Premium"], labels: ["Movie", "Series or reality show", "Live sports", "Upcoming", "Premium (subscribe to watch)"] },
        { key: "showCta", label: "Buttons", type: "toggle", help: "Turn off when an Action footer at the bottom carries Watch now.", when: (b, st) => NEW_DETAIL.includes(st && st.detailStyle) },
        { key: "proof", label: "Social proof", type: "select", options: ["None", ...Object.keys(R.PROOF)], when: (b, st) => st && st.detailStyle === "Social" },
        { key: "images", label: "Images", type: "images" }] },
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
    player: { label: "Video player", hint: "Playback screen with controls", icon: "play", group: "Title", base: "player", figma: "Player · Controls · Seek Bar",
      defaults: { title: "", episode: "", state: "Playing", progress: 32, controls: true, subtitles: true, skipIntro: false, upNext: false },
      content: [
        { key: "title", label: "Title", type: "text", placeholder: "From the demo catalogue" },
        { key: "episode", label: "Episode line", type: "text", placeholder: "S1 E3 · Crossroads" },
        { key: "state", label: "State", type: "seg", options: ["Playing", "Paused"] },
        { key: "progress", label: "Watched", type: "range", min: 0, max: 100 },
        { key: "controls", label: "Controls", type: "toggle", help: "Off shows the clean picture, as when controls fade away." },
        { key: "subtitles", label: "Subtitles", type: "toggle" },
        { key: "skipIntro", label: "Skip intro", type: "toggle" },
        { key: "upNext", label: "Next episode card", type: "toggle" },
        { key: "images", label: "Images", type: "images" }] },
    episodes: { label: "Episode list", hint: "Seasons and episodes", icon: "list", group: "Title", base: "episodes", figma: "Episode Card · Tab Bar",
      defaults: { count: 4, seasonTabs: true }, content: [{ key: "seasonTabs", label: "Season tabs", type: "toggle" }, { key: "count", label: "Episodes", type: "range", min: 1, max: 8 }, { key: "images", label: "Images", type: "images" }] },
    heading: { label: "Heading", hint: "Title and supporting text", icon: "edit", group: "Text & forms", base: "heading", figma: "Headline / Body",
      defaults: { title: "Sign in", subtitle: "Watch on any device. Cancel anytime.", eyebrow: "" },
      content: [{ key: "title", label: "Title", type: "text" }, { key: "subtitle", label: "Supporting text", type: "textarea" }, { key: "eyebrow", label: "Eyebrow", type: "text" }] },
    form: { label: "Text fields", hint: "Sign-in, sign-up, profile, OTP", icon: "mail", group: "Text & forms", base: "form", figma: "Text Field · Button · Checkbox",
      defaults: { fields: "Email | name@example.com\nPassword | Enter your password", values: "Empty", state: "Default", helper: false, link: "Forgot password?", check: "", button: "Sign in", secondary: "New here? Create an account", social: false, terms: false },
      content: [
        { key: "fieldType", label: "Type", type: "select", options: ["Custom", "Mobile number", "OTP verification", "Parental PIN"], labels: ["Custom fields", "Mobile number only", "OTP verification", "Parental PIN"] },
        { key: "digits", label: "Digits", type: "seg", options: [4, 6], when: (b) => b.fieldType === "OTP verification" },
        { key: "keypad", label: "Number pad", type: "toggle", help: "An on-screen number pad, as on TV.", when: (b) => b.fieldType === "OTP verification" || b.fieldType === "Parental PIN" },
        { key: "resend", label: "Resend timer", type: "toggle", dflt: true, when: (b) => b.fieldType === "OTP verification" },
        { key: "fields", label: "Fields", type: "textarea", rows: 5, when: (b) => !b.fieldType || b.fieldType === "Custom", help: "One field per line: Label | placeholder. Password, email, phone, OTP or code, date, country or language, search and message fields are recognised from the label." },
        { key: "values", label: "Show", type: "seg", options: ["Empty", "Filled"], labels: ["Placeholders", "Typed values"] },
        { key: "state", label: "First field state", type: "seg", options: ["Default", "Focused", "Filled", "Error"] },
        { key: "helper", label: "Helper text", type: "toggle" }, { key: "link", label: "Link under fields", type: "text" }, { key: "check", label: "Checkbox", type: "text" },
        { key: "button", label: "Button", type: "text" }, { key: "secondary", label: "Text under button", type: "text" },
        { key: "social", label: "Continue with Google / Apple", type: "toggle", when: (b) => !b.fieldType || b.fieldType === "Custom" || b.fieldType === "Mobile number" }, { key: "terms", label: "Terms text", type: "toggle", when: (b) => !b.fieldType || b.fieldType === "Custom" || b.fieldType === "Mobile number" }] },
    buttons: { label: "Buttons", hint: "Primary, secondary and link", icon: "play", group: "Text & forms", base: "buttons", figma: "Button · Link",
      defaults: { primary: "Continue", secondary: "", link: "", danger: false },
      content: [{ key: "primary", label: "Primary button", type: "text" }, { key: "secondary", label: "Secondary button", type: "text" }, { key: "link", label: "Link", type: "text" }, { key: "danger", label: "Destructive (red) primary", type: "toggle" }] },
    spacer: { label: "Spacer", hint: "Empty space", icon: "grid", group: "Text & forms", base: "spacer", figma: "Spacing", defaults: { height: 32 }, content: [{ key: "height", label: "Height", type: "range", min: 8, max: 160 }] },
    profile: { label: "Profile header", hint: "Avatar, name and plan", icon: "user", group: "Account & settings", base: "profile", figma: "Avatar · Badge",
      defaults: { name: "Aarav Sharma", detail: "aarav@example.com", plan: "Premium", edit: true },
      content: [{ key: "name", label: "Name", type: "text" }, { key: "detail", label: "Email or phone", type: "text" }, { key: "plan", label: "Plan badge", type: "text" }, { key: "edit", label: "Edit button", type: "toggle" }, { key: "images", label: "Avatar image", type: "images" }] },
    list: { label: "List", hint: "Settings, menus, downloads", icon: "list", group: "Account & settings", base: "list", figma: "List Item · Toggle",
      defaults: { header: "Account", items: "Profile | Name, email and phone\nSubscription | Premium · renews 12 Jan\nPayment methods\nDevices | 3 of 4 in use", leading: "Icon", trailing: "Chevron", footer: "" },
      content: [{ key: "header", label: "Section title", type: "text" }, { key: "items", label: "Rows", type: "textarea", rows: 6, help: "One row per line: Title | subtitle | value. For toggles and checkboxes, a value of On or Off sets them." }, { key: "leading", label: "Leading", type: "seg", options: ["None", "Icon", "Avatar", "Thumbnail", "Poster"], labels: ["None", "Icon", "Avatar", "Thumb", "Poster"] }, { key: "trailing", label: "Trailing", type: "select", options: ["Chevron", "Toggle", "Value", "Checkbox", "Radio", "Download", "More", "None"] }, { key: "footer", label: "Footnote", type: "text" }, { key: "images", label: "Images", type: "images", when: (b) => b.leading === "Thumbnail" || b.leading === "Poster" }] },
    plans: { label: "Plans", hint: "Subscription plans", icon: "crown", group: "Account & settings", base: "plans", figma: "Plan Card",
      defaults: { count: 3, highlight: 1 }, content: [{ key: "count", label: "Plans", type: "seg", options: [2, 3] }, { key: "highlight", label: "Recommended plan", type: "seg", options: [0, 1, 2], labels: ["1st", "2nd", "3rd"] }] },
    onboarding: { label: "Onboarding", hint: "Welcome screen", icon: "flame", group: "Onboarding", base: "onboarding", figma: "Onboarding · Page Indicator",
      defaults: { title: "Unlimited movies, shows and live sport", body: "Watch anywhere. Cancel anytime.", dots: 3, active: 0, primary: "Get started", secondary: "Sign in", skip: false },
      content: [{ key: "title", label: "Title", type: "text" }, { key: "body", label: "Body", type: "textarea" }, { key: "dots", label: "Number of slides", type: "range", min: 1, max: 5 }, { key: "active", label: "Current slide", type: "range", min: 0, max: 4 }, { key: "primary", label: "Primary button", type: "text" }, { key: "secondary", label: "Secondary button", type: "text" }, { key: "skip", label: "Skip link", type: "toggle" }, { key: "images", label: "Images", type: "images" }] },
    choices: { label: "Choice picker", hint: "Genres, languages, profiles", icon: "check", group: "Onboarding", base: "choices", figma: "Chip · Selection Tile · Avatar",
      defaults: { style: "Tiles", items: "Action\nComedy\nDrama\nThriller\nRomance\nSci-fi\nKids\nDocumentary", selected: 3, add: true },
      content: [{ key: "style", label: "Type", type: "seg", options: ["Chips", "Tiles", "Posters", "Avatars"] }, { key: "items", label: "Options", type: "textarea", rows: 6 }, { key: "selected", label: "Selected", type: "range", min: 0, max: 10, when: (b) => b.style !== "Avatars" }, { key: "add", label: "Add profile tile", type: "toggle", when: (b) => b.style === "Avatars" }, { key: "images", label: "Images", type: "images", when: (b) => b.style === "Posters" }] },
  };
  // app-wide components: one of each per client, shown on every page that has app bars
  C.topbar = { label: "Top bar", hint: "Logo and actions at the top of every page", icon: "tv", app: true, figma: "Top Bar · Brand Logo",
    defaults: { logo: true, logoScale: 100, search: true, cast: true, bell: false, profile: true },
    content: [{ key: "logo", label: "Logo", type: "toggle" }, { key: "logoScale", label: "Logo size", type: "range", min: 50, max: 250, step: 5, unit: "%", when: (b) => b.logo !== false, help: "100% is the standard size for each device. Also applies to the logo in the side nav." }, { key: "search", label: "Search", type: "toggle" }, { key: "cast", label: "Cast", type: "toggle" }, { key: "bell", label: "Notifications", type: "toggle" }, { key: "profile", label: "Profile", type: "toggle" }] };
  C.nav = { label: "Navigation", hint: "Bottom bar on phones and tablets; side nav or menu on web and TV", icon: "home", app: true, figma: "Bottom Nav · Side Nav · Tab Bar",
    defaults: { labels: true, subscribe: true, order: [] },
    content: [{ key: "menu", label: "Menu items", type: "navitems" }, { key: "labels", label: "Labels under icons", type: "toggle" }, { key: "subscribe", label: "Subscribe button (side nav)", type: "toggle" }],
    note: "Add, remove and reorder menu items here. Phones show up to 5." };
  const NAV_ICONS = ["home", "film", "tv", "trophy", "kids", "live", "shorts", "star", "list", "download", "search", "user", "crown", "settings", "grid", "flame"];
  function rail(label, hint, icon, fixed, defaults) {
    return { label, hint, icon, group: "Rails", base: "rail", fixed, figma: "Rail · " + fixed.type + " card",
      defaults: { title: "Rail", seeAll: true, count: 8, tagText: "None", entitlement: "None", ...defaults },
      content: [
        { key: "title", label: "Rail title", type: "text" },
        { key: "subtitle", label: "Subtitle", type: "text", placeholder: "Optional" },
        { key: "seeAll", label: "See all link", type: "toggle" },
        { key: "count", label: "Number of cards", type: "range", min: 3, max: 14 },
        { key: "tagText", label: "Tag on cards", type: "select", options: ["None", "New Release", "New Season", "New Episodes", "Coming Soon", "Recently Added", "Leaving Soon", "Live"] },
        { key: "entitlement", label: "Entitlement badge", type: "seg", options: ["None", "Premium", "Free", "Rent"] },
        { key: "images", label: "Images", type: "images" }] };
  }

  // ---------------------------------------------------------------- styles (Style 1 for every component and device; more come from Figma)
  const S1 = (preset) => ({ mobile: [{ id: "s1", name: "Style 1", preset: preset.mobile || preset.all || {} }], tablet: [{ id: "s1", name: "Style 1", preset: preset.tablet || preset.all || {} }], web: [{ id: "s1", name: "Style 1", preset: preset.web || preset.all || {} }], tv: [{ id: "s1", name: "Style 1", preset: preset.tv || preset.all || {} }] });
  const RAIL_BASE = { size: "S", titlePos: "None", header: "Default", tagPos: "top-right", tagEvery: "Some", top10Style: "Outline", play: false, progress: false };
  const railStyle = (o) => S1({ all: { ...RAIL_BASE, ...o } });
  // the same numbered styles on every device
  const everyDevice = (list) => { const l = list.map((x, i) => ({ id: "s" + (i + 1), name: "Style " + (i + 1), note: x[0], preset: { ...RAIL_BASE, ...x[1] } })); return { mobile: l, tablet: l, web: l, tv: l }; };
  // numbered styles from [note, preset] pairs, the same on every device
  // phones get extra styles (the Figma detail-screen layouts); tablet, web and TV keep the base list
  const mob = (base, extra) => { const all = same([...base, ...extra]); return { ...all, tablet: all.tablet.slice(0, base.length), web: all.web.slice(0, base.length), tv: all.tv.slice(0, base.length) }; };
  const same = (list) => { const l = list.map(([note, preset], i) => ({ id: "s" + (i + 1), name: "Style " + (i + 1), note, preset })); return { mobile: l, tablet: l, web: l, tv: l }; };
  const STYLES = {
    hero: {
      mobile: [
        { id: "s1", name: "Style 1", note: "Full bleed", preset: { layout: "Full Bleed", glow: true, description: false, mute: true } },
        { id: "s2", name: "Style 2", note: "Card stack", preset: { layout: "Card Stack", glow: true, description: false, mute: false } },
        { id: "s3", name: "Style 3", note: "Poster with colour wash", preset: { layout: "Poster", glow: true, description: false, mute: false } },
        { id: "s4", name: "Style 4", note: "Peeking cards", preset: { layout: "Card Carousel", glow: true, description: false, mute: false } },
        { id: "s5", name: "Style 5", note: "Artwork on top, text below", preset: { layout: "Split", glow: true, description: true, mute: false } },
        { id: "s6", name: "Style 6", note: "Card stack, glass buttons (Hotstar-like)", preset: { layout: "Glass Stack", glow: false, description: false, mute: false } },
        { id: "s7", name: "Style 7", note: "Match card with artwork (FanCode-like)", preset: { layout: "Match Card", glow: false, description: true, mute: false } },
        { id: "s8", name: "Style 8", note: "Cinematic (Apple TV-like)", preset: { layout: "Cinematic", glow: false, description: false, mute: false } },
      ],
      tablet: [
        { id: "s1", name: "Style 1", note: "Full bleed", preset: { layout: "Full Bleed", glow: true, description: true, mute: true } },
        { id: "s2", name: "Style 2", note: "Peeking cards", preset: { layout: "Card Carousel", glow: true, description: true, mute: false } },
        { id: "s3", name: "Style 3", note: "Card stack", preset: { layout: "Card Stack", glow: true, description: false, mute: false } },
        { id: "s4", name: "Style 4", note: "Split: text beside artwork", preset: { layout: "Split", glow: true, description: true, mute: false } },
        { id: "s5", name: "Style 5", note: "Spotlight with thumbnails", preset: { layout: "Spotlight", glow: false, description: true, mute: true } },
        { id: "s6", name: "Style 6", note: "Thumbnail strip (Hotstar-like)", preset: { layout: "Thumb Strip", glow: false, description: true, mute: true } },
        { id: "s7", name: "Style 7", note: "Match card (FanCode-like)", preset: { layout: "Match", glow: false, description: false, mute: false } },
        { id: "s8", name: "Style 8", note: "Cinematic (Apple TV-like)", preset: { layout: "Cinematic", glow: false, description: true, mute: false } },
      ],
      web: [
        { id: "s1", name: "Style 1", note: "Billboard", preset: { layout: "Billboard", glow: false, description: true, mute: true } },
        { id: "s2", name: "Style 2", note: "Spotlight with thumbnails", preset: { layout: "Spotlight", glow: false, description: true, mute: true } },
        { id: "s3", name: "Style 3", note: "Peeking cards", preset: { layout: "Card Carousel", glow: true, description: true, mute: false } },
        { id: "s4", name: "Style 4", note: "Cinematic, centred text", preset: { layout: "Billboard", align: "center", glow: true, description: true, mute: true } },
        { id: "s5", name: "Style 5", note: "Split: text beside artwork", preset: { layout: "Split", glow: true, description: true, mute: true } },
        { id: "s6", name: "Style 6", note: "Thumbnail strip (Hotstar-like)", preset: { layout: "Thumb Strip", glow: false, description: true, mute: true } },
        { id: "s7", name: "Style 7", note: "Match banner (FanCode-like)", preset: { layout: "Match", glow: false, description: false, mute: false } },
        { id: "s8", name: "Style 8", note: "Cinematic (Apple TV-like)", preset: { layout: "Cinematic", glow: false, description: true, mute: false } },
      ],
      tv: [
        { id: "s1", name: "Style 1", note: "Billboard", preset: { layout: "Billboard", glow: false, description: true, mute: false } },
        { id: "s2", name: "Style 2", note: "Spotlight with thumbnails", preset: { layout: "Spotlight", glow: false, description: true, mute: false } },
        { id: "s3", name: "Style 3", note: "Cinematic, centred text", preset: { layout: "Billboard", align: "center", glow: true, description: true, mute: false } },
        { id: "s4", name: "Style 4", note: "Split: text beside artwork", preset: { layout: "Split", glow: true, description: true, mute: false } },
        { id: "s5", name: "Style 5", note: "Peeking cards", preset: { layout: "Card Carousel", glow: true, description: true, mute: false } },
        { id: "s6", name: "Style 6", note: "Thumbnail strip (Hotstar-like)", preset: { layout: "Thumb Strip", glow: false, description: true, mute: false } },
        { id: "s7", name: "Style 7", note: "Match banner (FanCode-like)", preset: { layout: "Match", glow: false, description: false, mute: false } },
        { id: "s8", name: "Style 8", note: "Cinematic (Apple TV-like)", preset: { layout: "Cinematic", glow: false, description: true, mute: false } },
      ],
    },
    cw: everyDevice([
      ["Play button and progress on the card", { size: "R", titlePos: "Below", progress: true, play: true, cwStyle: "Classic" }],
      ["Progress bar under the card, more menu", { size: "R", cwStyle: "Bar below" }],
      ["Posters with episode label", { size: "S", cwStyle: "Poster" }],
      ["Large cards, details on the artwork", { size: "L", cwStyle: "On artwork" }],
      ["Tiles: thumbnail with details beside it", { size: "R", cwStyle: "Tile" }],
    ]),
    portrait: everyDevice([
      ["Small posters", {}],
      ["Posters with the title below", { titlePos: "Below" }],
      ["Large posters", { size: "L" }],
      ["Title on the poster", { size: "R", titlePos: "On card" }],
    ]),
    landscape: everyDevice([
      ["Title below", { size: "R", titlePos: "Below" }],
      ["Title on the card", { size: "R", titlePos: "On card" }],
      ["Large cards", { size: "L", titlePos: "Below" }],
      ["Small cards, no titles", { size: "S" }],
    ]),
    top10: everyDevice([
      ["Outlined numbers", { top10Style: "Outline" }],
      ["Solid numbers", { top10Style: "Solid" }],
      ["Rank badge on the poster", { top10Style: "Label" }],
      ["TOP 10 ribbon", { top10Style: "Corner" }],
      ["Wide cards, number on the artwork", { top10Style: "Wide", size: "R" }],
      ["Ranked list", { top10Style: "List" }],
    ]),
    square: everyDevice([
      ["Title below", { titlePos: "Below" }],
      ["No titles", {}],
      ["Large tiles", { size: "R", titlePos: "Below" }],
    ]),
    circle: everyDevice([
      ["Circles", { genreStyle: "Circle" }],
      ["Square cards, name below", { genreStyle: "Square", size: "S" }],
      ["Square cards, name on the image", { genreStyle: "On image", size: "S" }],
      ["Colour tiles", { genreStyle: "Colour tile", size: "S" }],
    ]),
    live: everyDevice([
      ["LIVE tag, title below", { size: "R", titlePos: "Below", tagPos: "top-left", tagEvery: "All" }],
      ["Title on the card", { size: "R", titlePos: "On card", tagPos: "top-left", tagEvery: "All" }],
      ["Large live cards", { size: "L", titlePos: "Below", tagPos: "top-left", tagEvery: "All" }],
      ["Channel tiles with what's on now", { size: "R", liveStyle: "Channels" }],
      ["Now and next, with time left", { size: "R", liveStyle: "Now and next" }],
    ]),
    matches: everyDevice([
      ["Title below", { size: "R", titlePos: "Below", tagPos: "top-left" }],
      ["Title on the card", { size: "R", titlePos: "On card", tagPos: "top-left", tagEvery: "All" }],
      ["Large cards", { size: "L", titlePos: "Below", tagPos: "top-left" }],
    ]),
    shorts: everyDevice([
      ["Small clips", {}],
      ["Larger clips", { size: "R" }],
      ["Clips with titles below", { size: "R", titlePos: "Below" }],
      ["Views and creator on the clip", { size: "R", shortsStyle: "Creator" }],
    ]),
    feature: everyDevice([
      ["Large cards, details on the artwork", { size: "L" }],
      ["Artwork with a details panel and buttons", { featStyle: "Split" }],
      ["Big posters", { size: "L", featStyle: "Posters" }],
      ["Trailer preview with buttons below", { size: "L", featStyle: "Preview" }],
      ["Large square tiles", { size: "L", featStyle: "Square" }],
    ]),
    branded: everyDevice([["Medium tiles", { size: "R" }], ["Large tiles", { size: "L" }], ["Small tiles", { size: "S" }]]),
    chips: same([["Outlined", { style: "Outline" }], ["Filled, brand colour when selected", { style: "Filled" }], ["Glass", { style: "Glass" }], ["Text tabs with an underline", { style: "Tabs" }]]),
    banner: (() => { const l = [["Strip: icon, text and button in a row", "Strip"], ["Artwork card", "Artwork"], ["Brand gradient card", "Gradient"], ["Text beside a picture", "Split"], ["Slim notice with a link", "Slim"]].map(([note, v], i) => ({ id: "s" + (i + 1), name: "Style " + (i + 1), note, preset: { bannerStyle: v } })); return { mobile: l, tablet: l, web: l, tv: l }; })(),
    grid: mob([
      ["Posters", { ratio: "2:3", size: "S", titlePos: "None", tags: false }],
      ["Posters with titles", { ratio: "2:3", size: "S", titlePos: "Below", tags: false }],
      ["Landscape cards with titles", { ratio: "16:9", size: "R", titlePos: "Below", tags: false }],
      ["Large posters with tags", { ratio: "2:3", size: "R", titlePos: "None", tags: true }],
    ], [
      ["Collection: offer strip and rating", { ratio: "2:3", size: "R", titlePos: "Below", tags: false, gridStyle: "Collection" }],
    ]),
    player: (() => {
      const P = (note, ps) => ({ note, preset: { playerStyle: ps } });
      const small = [P("Classic: full controls", "Classic"), P("Minimal: play and seek bar only", "Minimal"), P("Episodes panel (list below when upright)", "Episodes"), P("Live sports: score, key moments, Go live", "Live"), P("Vertical video, actions down the side (upright)", "Vertical")];
      const big = small.slice(0, 4);
      const num = (l) => l.map((x, i) => ({ id: "s" + (i + 1), name: "Style " + (i + 1), ...x }));
      return { mobile: num(small), tablet: num(small), web: num(big), tv: num(big) };
    })(),
    search: same([["Rounded box", { searchStyle: "Rounded" }], ["Pill", { searchStyle: "Pill" }], ["Underline", { searchStyle: "Underline" }], ["Voice search and filters", { searchStyle: "Voice" }]]),
    detail: mob([["Artwork with details below or beside", { detailStyle: "Classic" }], ["Poster beside the title", { detailStyle: "Poster" }], ["Centred over the artwork", { detailStyle: "Centred" }]], [
      ["Glass sheet over tall artwork, stats and icon buttons", { detailStyle: "Sheet" }], ["Social proof and emoji tags (pairs with the Action footer)", { detailStyle: "Social" }],
      ["Stacked: Play and Download, credits, action icons", { detailStyle: "Stacked" }], ["Centred title, Watch now and a genre line", { detailStyle: "Hotstar" }],
      ["Tall poster with a score and round buttons", { detailStyle: "PosterHero" }], ["Preview card, as a sheet over the page", { detailStyle: "Peek" }]]),
    actionbar: same([["Banner, icon buttons and Watch now", { abStyle: "Banner" }], ["Two-line Continue button", { abStyle: "Continue" }], ["Release date and Add to Watchlist", { abStyle: "Release" }]]),
    socialproof: same([["Pill with an action", { spStyle: "Pill" }], ["Text line with a link", { spStyle: "Line" }], ["Card with an icon", { spStyle: "Card" }]]),
    detailcards: same([["Single card", { dcStyle: "Single" }], ["Cards in a row", { dcStyle: "Row" }], ["Stacked list", { dcStyle: "List" }]]),
    ratings: same([["Platform score, bars and Rate", { rtStyle: "Platform" }], ["Source tiles", { rtStyle: "Sources" }], ["Compact line", { rtStyle: "Compact" }]]),
    infotable: same([["Table with dividers", { itStyle: "Table" }], ["Credit lines", { itStyle: "Credits" }], ["Two-column grid", { itStyle: "Grid" }]]),
    cast: same([["Round avatars in a row", { csStyle: "Circles" }], ["Inline chips", { csStyle: "Inline" }], ["List rows", { csStyle: "List" }]]),
    awards: same([["Cards in a row", { awStyle: "Cards" }], ["List", { awStyle: "List" }]]),
    episodes: mob([["List with thumbnails", { epStyle: "List" }], ["Cards in a row", { epStyle: "Cards" }], ["Compact list, no pictures", { epStyle: "Compact" }]], [["Rows with download and season chips", { epStyle: "Rows" }], ["Wide cards with season chips", { epStyle: "Wide" }]]),
    heading: same([["Left, large", { align: "Left", size: "Large" }], ["Left, medium", { align: "Left", size: "Medium" }], ["Centred, large", { align: "Centre", size: "Large" }], ["Centred, small", { align: "Centre", size: "Small" }]]),
    form: same([
      ["Outlined, labels above, icons", { style: "Outlined", labels: "Above", icons: true }],
      ["Filled, labels inside", { style: "Filled", labels: "Inside", icons: true }],
      ["Underlined, labels above", { style: "Underlined", labels: "Above", icons: false }],
      ["Outlined, no labels", { style: "Outlined", labels: "Hidden", icons: true }],
    ]),
    buttons: same([["Stacked, full width", { layout: "Stacked", align: "Stretch" }], ["Side by side", { layout: "Side by side", align: "Stretch" }], ["Stacked, centred", { layout: "Stacked", align: "Centre" }], ["Left-aligned", { layout: "Side by side", align: "Left" }]]),
    spacer: S1({ all: {} }),
    profile: same([["Row", { layout: "Row" }], ["Centred", { layout: "Centred" }], ["Card", { layout: "Card" }]]),
    list: same([["Grouped", { style: "Grouped" }], ["Divided", { style: "Divided" }], ["Separate cards", { style: "Cards" }]]),
    plans: same([["Plan cards", { style: "Tier" }], ["List with a radio", { style: "List" }], ["Comparison table", { style: "Table" }]]),
    onboarding: (() => { const l = [["Poster wall", "Poster wall"], ["Full-screen artwork", "Full bleed"], ["Picture card on top, text below", "Image top"], ["Artwork beside the text", "Split"], ["What you get: benefits list", "Benefits"], ["Illustration", "Illustration"]].map(([note, v], i) => ({ id: "s" + (i + 1), name: "Style " + (i + 1), note, preset: { layout: v } })); return { mobile: l, tablet: l, web: l, tv: l }; })(),
    choices: (() => { const l = [["Standard: filled chips, colour tiles, posters, avatars", "Standard"], ["Image tiles (genre images), rounded-square profiles", "Image tiles"], ["Checklist rows", "Checklist"], ["Outlined, filled when selected", "Outlined"]].map(([note, v], i) => ({ id: "s" + (i + 1), name: "Style " + (i + 1), note, preset: { columns: 2, choiceStyle: v } })); return { mobile: l, tablet: l, web: l, tv: l }; })(),
    topbar: {
      mobile: [{ id: "s1", name: "Style 1", note: "Transparent over the hero", preset: { top: "Transparent" } }, { id: "s2", name: "Style 2", note: "Solid bar", preset: { top: "Solid" } }, { id: "s3", name: "Style 3", note: "Centred logo", preset: { top: "Centred" } }],
      tablet: [{ id: "s1", name: "Style 1", note: "Transparent over the hero", preset: { top: "Transparent" } }, { id: "s2", name: "Style 2", note: "Solid bar", preset: { top: "Solid" } }, { id: "s3", name: "Style 3", note: "Centred logo", preset: { top: "Centred" } }],
      web: [{ id: "s1", name: "Style 1", note: "Over the hero (with the top header menu)", preset: { top: "Transparent" } }, { id: "s2", name: "Style 2", note: "Solid (with the top header menu)", preset: { top: "Solid" } }],
      tv: [{ id: "s1", name: "Style 1", note: "Over the hero (with the top menu)", preset: { top: "Transparent" } }, { id: "s2", name: "Style 2", note: "Solid (with the top menu)", preset: { top: "Solid" } }],
    },
    nav: {
      mobile: [{ id: "s1", name: "Style 1", note: "Solid bottom bar", preset: { nav: "Solid" } }, { id: "s2", name: "Style 2", note: "Floating pill", preset: { nav: "Floating" } }, { id: "s3", name: "Style 3", note: "Centre action button", preset: { nav: "Centre action" } }],
      tablet: [{ id: "s1", name: "Style 1", note: "Solid bottom bar (side rail in landscape)", preset: { nav: "Solid" } }, { id: "s2", name: "Style 2", note: "Floating pill", preset: { nav: "Floating" } }, { id: "s3", name: "Style 3", note: "Centre action button", preset: { nav: "Centre action" } }],
      web: [{ id: "s1", name: "Style 1", note: "Side nav, icons only", preset: { nav: "Side nav (collapsed)" } }, { id: "s2", name: "Style 2", note: "Side nav with labels", preset: { nav: "Side nav (expanded)" } }, { id: "s3", name: "Style 3", note: "Top header menu", preset: { nav: "Header" } }],
      tv: [{ id: "s1", name: "Style 1", note: "Side rail", preset: { nav: "Side rail" } }, { id: "s2", name: "Style 2", note: "Top menu", preset: { nav: "Top menu" } }],
    },
  };
  const GROUPS = [["Browse", ["hero", "chips", "banner", "grid", "search"]], ["Rails", ["cw", "portrait", "landscape", "top10", "square", "circle", "live", "matches", "shorts", "feature", "branded"]], ["Title", ["detail", "player", "episodes", "actionbar", "socialproof", "detailcards", "ratings", "infotable", "cast", "awards"]], ["Text & forms", ["heading", "form", "buttons", "spacer"]], ["Account & settings", ["profile", "list", "plans"]], ["Onboarding", ["onboarding", "choices"]]];

  // ---------------------------------------------------------------- page templates (content only; every component starts on Style 1)
  const T = (kind, content = {}) => ({ kind, ...content });
  const all = (id) => ({ mobile: id }); // these layouts are for phones; other devices keep Style 1
  const MORE = { title: "More like this", seeAll: false };
  const TEMPLATES = {
    home: { name: "Home", inNav: true, blocks: [T("hero"), T("cw"), T("top10"), T("portrait", { tagText: "New Release" }), T("banner"), T("live"), T("shorts"), T("feature"), T("circle")] },
    movies: { name: "Movies", inNav: true, blocks: [T("hero", { content: "Premium" }), T("chips", { items: "All, Action, Comedy, Drama, Thriller, Romance, Horror" }), T("portrait", { title: "Blockbusters", tagText: "New Release" }), T("top10", { title: "Top 10 movies" }), T("landscape", { title: "Watch the trailers" })] },
    shows: { name: "Shows", inNav: true, blocks: [T("hero", { content: "Upcoming" }), T("landscape", { title: "New episodes", tagText: "New Episodes" }), T("portrait", { title: "Binge-worthy series", tagText: "New Season" }), T("branded"), T("top10", { title: "Top 10 shows" })] },
    sports: { name: "Sports", inNav: true, blocks: [T("hero", { content: "Live" }), T("live"), T("matches"), T("shorts", { title: "Highlights" }), T("circle", { title: "Sports" })] },
    kids: { name: "Kids", inNav: false, blocks: [T("hero"), T("circle", { title: "Favourite characters" }), T("square"), T("portrait", { title: "Movie night" })] },
    player: { name: "Player", inNav: false, chrome: "none", blocks: [T("player")] },
    detail: { name: "Title details", inNav: false, blocks: [T("detail"), T("episodes"), T("portrait", { title: "More like this", seeAll: false })] },
    detailSheet: { name: "Title details · Sheet", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Movie", styles: all("s4") }), T("detailcards", { styles: all("s2") }), T("cast"), T("portrait", MORE)] },
    detailSocial: { name: "Title details · Social", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Movie", showCta: false, proof: "Trending", styles: all("s5") }), T("detailcards"), T("cast"), T("portrait", MORE), T("actionbar")] },
    detailStacked: { name: "Title details · Stacked", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Series", styles: all("s6") }), T("episodes"), T("portrait", MORE)] },
    detailCentred: { name: "Title details · Centred", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Series", styles: all("s7") }), T("episodes", { count: 5, styles: all("s4") }), T("landscape", { title: "Trailers and extras", seeAll: false }), T("portrait", MORE)] },
    detailLong: { name: "Title details · Long page", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Movie", showCta: false, styles: all("s8") }), T("ratings"), T("cast"), T("infotable"), T("awards"), T("portrait", { title: "Similar titles", seeAll: false }), T("actionbar", { label: "Watch now", subtitle: "Included with Premium · 4K", styles: all("s2") })] },
    detailSports: { name: "Match details", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Live", showCta: false, proof: "Moments", styles: all("s5") }), T("shorts", { title: "Key moments" }), T("matches", { title: "More matches" }), T("actionbar", { abType: "Live", banner: "B807" })] },
    detailReality: { name: "Reality show details", inNav: false, chrome: "overlay", blocks: [T("detail", { type: "Series", styles: all("s7") }), T("socialproof", { proofType: "Watch party" }), T("episodes", { styles: all("s4") }), T("cast", { heading: "Contestants", people: "Aisha Khan | Contestant\nRaghav Das | Contestant\nMira Joshi | Contestant\nSamar Gill | Contestant\nZoya Ali | Host" }), T("shorts", { title: "Best moments" }), T("portrait", { title: "More reality shows", seeAll: false })] },
    search: { name: "Search", inNav: false, blocks: [T("search"), T("chips", { items: "All, Movies, Shows, Sports, Live, Clips" }), T("grid")] },
    mylist: { name: "My List", inNav: true, blocks: [T("chips", { items: "My List, Downloads, History" }), T("grid", { heading: "", count: 6 }), T("portrait", { title: "Because you added Monsoon Kings" })] },
    list: { name: "Downloads", inNav: false, blocks: [T("heading", { title: "Downloads", subtitle: "5 titles · 3.4 GB of 64 GB used" }), T("chips", { items: "All, Movies, Shows" }), T("list", { header: "", leading: "Thumbnail", trailing: "Download", items: "Monsoon Kings | S1 E3 · 420 MB\nOrbit Nine | Movie · 1.4 GB\nThe Glass House | S1 E1 · Downloading\nNeon Bazaar | Movie · 1.1 GB\nLittle Comets | S4 E2 · 210 MB" })] },
    settings: { name: "Settings", inNav: false, chrome: "back", blocks: [T("profile"), T("list"), T("list", { header: "Playback", trailing: "Toggle", items: "Autoplay next episode | | On\nAutoplay previews | | On\nDownload on Wi-Fi only | | On\nData saver | Lower quality on mobile data | Off" }), T("list", { header: "App", items: "Language | | English\nSubtitles and audio | | English\nVideo quality | | Auto\nNotifications" }), T("list", { header: "Help", items: "Help centre\nPrivacy policy\nTerms of use\nAbout | Version 4.12.0" }), T("buttons", { primary: "", secondary: "Sign out" })] },
    editprofile: { name: "Edit profile", inNav: false, chrome: "back", blocks: [T("profile", { plan: "", edit: false }), T("form", { fields: "Full name | Aarav Sharma\nEmail | aarav@example.com\nMobile number | 98765 43210\nDate of birth | 12 / 08 / 1994\nLanguage | English", values: "Filled", link: "", button: "Save changes", secondary: "" })] },
    profiles: { name: "Profiles", inNav: false, chrome: "none", blocks: [T("spacer", { height: 96 }), T("heading", { title: "Who's watching?", subtitle: "" }), T("choices", { style: "Avatars", items: "Aarav\nPriya\nKids\nDadi" }), T("buttons", { primary: "", secondary: "Manage profiles" })] },
    plans: { name: "Plans", inNav: false, blocks: [T("heading", { title: "Choose your plan", subtitle: "Cancel anytime. Prices include taxes." }), T("plans")] },
    onboarding: { name: "Onboarding", inNav: false, chrome: "none", blocks: [T("onboarding")] },
    signin: { name: "Sign in", inNav: false, chrome: "back", blocks: [T("heading", { title: "Sign in", subtitle: "Use your email, or your mobile number to get a code." }), T("form", { terms: true, social: true })] },
    signup: { name: "Create account", inNav: false, chrome: "back", blocks: [T("heading", { title: "Create your account", subtitle: "Step 1 of 3" }), T("form", { fields: "Full name | Your name\nEmail | name@example.com\nPassword | At least 8 characters\nCountry | India", helper: true, link: "", check: "Email me about new releases and offers", button: "Continue", secondary: "Already have an account? Sign in", terms: true })] },
    otp: { name: "Verify code", inNav: false, chrome: "back", blocks: [T("heading", { title: "Enter the code", subtitle: "We sent a 6-digit code to +91 98765 43210." }), T("form", { fieldType: "OTP verification", digits: 6, fields: "Verification code", state: "Focused", values: "Filled", helper: true, link: "", button: "Verify", secondary: "Change number" })] },
    mobile: { name: "Mobile sign in", inNav: false, chrome: "back", blocks: [T("heading", { title: "Sign in with your mobile", subtitle: "We'll text you a code to verify it's you." }), T("form", { fieldType: "Mobile number", state: "Focused", helper: true, link: "", button: "Get OTP", secondary: "Use email instead", terms: true })] },
    pin: { name: "Parental PIN", inNav: false, chrome: "back", blocks: [T("heading", { title: "Enter your PIN", subtitle: "This profile is locked. Enter the 4-digit parental PIN to continue." }), T("form", { fieldType: "Parental PIN", state: "Focused", values: "Filled", keypad: true, link: "Forgot PIN?", button: "", secondary: "" })] },
    preferences: { name: "Preferences", inNav: false, chrome: "back", blocks: [T("heading", { title: "Pick 3 or more genres", subtitle: "We'll use them to recommend things you'll like." }), T("choices"), T("buttons", { primary: "Continue", link: "Skip for now" })] },
    languages: { name: "Languages", inNav: false, chrome: "back", blocks: [T("heading", { title: "Choose your languages", subtitle: "You can change these anytime in Settings." }), T("choices", { style: "Chips", items: "English\nहिन्दी Hindi\nதமிழ் Tamil\nతెలుగు Telugu\nമലയാളം Malayalam\nಕನ್ನಡ Kannada\nবাংলা Bengali", selected: 2 }), T("buttons", { primary: "Continue" })] },
  };
  const TEMPLATE_GROUPS = [["Browse", [["home", "Home"], ["movies", "Movies"], ["shows", "Shows"], ["sports", "Sports"], ["kids", "Kids"]]], ["Title details", [["detail", "Classic"], ["detailSheet", "Sheet"], ["detailSocial", "Social"], ["detailStacked", "Stacked"], ["detailCentred", "Centred"], ["detailLong", "Long page"], ["detailSports", "Sports match"], ["detailReality", "Reality show"]]], ["Content", [["detail", "Title details"], ["player", "Player"], ["search", "Search"], ["mylist", "My List"], ["list", "List (downloads)"]]], ["Account & settings", [["settings", "Settings"], ["editprofile", "Edit profile"], ["profiles", "Profiles"], ["plans", "Plans"]]], ["Onboarding & sign-in", [["onboarding", "Onboarding"], ["signin", "Sign in"], ["mobile", "Mobile sign in"], ["signup", "Create account"], ["otp", "Verify code"], ["pin", "Parental PIN"], ["preferences", "Genre picker"], ["languages", "Language picker"]]]];
  const PAGE_ICONS = { home: "home", movies: "film", shows: "tv", sports: "trophy", kids: "kids", search: "search", mylist: "list", detail: "film", detailSheet: "film", detailSocial: "film", detailStacked: "tv", detailCentred: "tv", detailLong: "film", detailSports: "trophy", detailReality: "tv", player: "play", plans: "crown", list: "download", settings: "settings", editprofile: "user", profiles: "user", onboarding: "flame", signin: "lock", signup: "user", otp: "lock", mobile: "phone", pin: "lock", preferences: "check", languages: "globe" };

  // a curated set of Google Fonts that suit streaming brands; any other Google font name can be typed
  const GOOGLE_FONTS = ["Inter", "Manrope", "Poppins", "Montserrat", "Plus Jakarta Sans", "DM Sans", "Outfit", "Sora", "Urbanist", "Figtree", "Lexend", "Rubik", "Work Sans", "Nunito Sans", "Nunito", "Mulish", "Roboto", "Roboto Condensed", "Open Sans", "Lato", "Source Sans 3", "IBM Plex Sans", "Noto Sans", "Barlow", "Barlow Condensed", "Archivo", "Archivo Black", "Space Grotesk", "Red Hat Display", "Lexend Deca", "Kanit", "Prompt", "Oswald", "Bebas Neue", "Anton", "League Spartan", "Raleway", "Josefin Sans", "Exo 2", "Titillium Web", "Saira", "Chakra Petch", "Playfair Display", "DM Serif Display", "Fraunces", "Libre Baskerville", "Merriweather", "Hind", "Mukta", "Baloo 2", "Noto Sans Devanagari", "Noto Sans Tamil", "Noto Sans Arabic"];

  window.QPCatalog = { NAV_ICONS, DEVICES, COMPONENTS: C, STYLES, GROUPS, TEMPLATES, TEMPLATE_GROUPS, PAGE_ICONS, GOOGLE_FONTS };
})();
