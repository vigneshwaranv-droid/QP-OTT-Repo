/* QP OTT App Builder — client-facing page composer built on the QP design-system tokens. */
(() => {
  "use strict";
  const R = window.QPRender, { icon, esc } = R;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const uid = () => Math.random().toString(36).slice(2, 9);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const store = { get(k) { try { return localStorage.getItem("qp-builder:" + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem("qp-builder:" + k, v); } catch { /* unavailable */ } } };

  // ------------------------------------------------------------------ devices
  const DEVICES = {
    mobile: { label: "Mobile", icon: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2", mode: "mobile", size: { portrait: [412, 917] } },
    tablet: { label: "Tablet", icon: "M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2", mode: "tablet", size: { portrait: [834, 1194], landscape: [1194, 834] } },
    web: { label: "Web", icon: "M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 21h8M12 17v4", mode: "web-1440", size: { landscape: [1440, 900] } },
    tv: { label: "TV", icon: "M3 5h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 21h8", mode: "tv", size: { landscape: [1920, 1080] } },
  };

  // ------------------------------------------------------------------ component library
  const RAIL_TYPES = ["Portrait", "Big Portrait", "Landscape", "Continue Watching", "Top 10", "Square", "Circle", "Live", "Matches", "Shorts", "Feature", "Branded"];
  const RAIL_PRESETS = {
    "Style 1 · Landscape": { type: "Landscape", size: "R", titlePos: "Below", tags: false, entitlement: "None", play: false },
    "Style 2 · Poster + tags": { type: "Portrait", size: "S", titlePos: "None", tags: true, tagText: "New Release", tagPos: "top-right", tagEvery: "All", entitlement: "None" },
    "Style 3 · Top 10 numbers": { type: "Top 10", size: "S", titlePos: "None", tags: false, top10Style: "Outline" },
    "Style 4 · Big poster": { type: "Big Portrait", size: "S", titlePos: "None", tags: true, tagText: "New Season", tagPos: "bottom-center", tagEvery: "Some", entitlement: "Premium" },
    "Style 5 · Continue watching": { type: "Continue Watching", size: "R", titlePos: "Below", tags: false, progress: true, play: true },
    "Style 6 · Titles on card": { type: "Landscape", size: "L", titlePos: "On card", tags: true, tagText: "New Episodes", tagPos: "top-left", tagEvery: "Some" },
  };
  const BLOCKS = {
    hero: { label: "Hero", hint: "Featured titles · one or a carousel", icon: "play", figma: "Hero/Mobile · Hero/Tablet · Hero/Web · Hero/TV",
      defaults: { content: "Default", carousel: true, slides: 5, glow: true, description: true, mute: true, title: "", cta: "", layoutByDevice: {} },
      props: [
        { key: "layout", label: "Layout", type: "seg", options: (ctx) => R.HERO_LAYOUTS[ctx.device], get: (b, ctx) => (b.layoutByDevice || {})[ctx.device] || R.HERO_LAYOUTS[ctx.device][0], set: (b, v, ctx) => { b.layoutByDevice = { ...(b.layoutByDevice || {}), [ctx.device]: v }; }, help: "Each device has its own hero layouts. Your choice is kept per device." },
        { key: "content", label: "Content", type: "select", options: ["Default", "Upcoming", "Live", "Premium", "Ad"] },
        { key: "carousel", label: "Carousel (more than one title)", type: "toggle" },
        { key: "slides", label: "Number of titles", type: "seg", options: [3, 5, 7], when: (b) => b.carousel },
        { key: "glow", label: "Ambient colour glow", type: "toggle" },
        { key: "description", label: "Description", type: "toggle" },
        { key: "mute", label: "Trailer mute button", type: "toggle" },
        { key: "title", label: "Title", type: "text", placeholder: "Uses the title of the first slide" },
        { key: "cta", label: "Button label", type: "text", placeholder: "Watch now" },
        { key: "images", label: "Images", type: "images" },
      ] },
    rail: { label: "Rail", hint: "A row of cards — 12 types", icon: "grid", figma: "Rail · Poster/Landscape/Top 10/Square/Circle/Live/Match/Shorts/Feature cards",
      defaults: { title: "Trending now", type: "Portrait", size: "S", header: "Default", seeAll: true, titlePos: "None", tags: true, tagText: "New Release", tagPos: "top-right", tagEvery: "Some", entitlement: "None", top10Style: "Outline", count: 8, play: false, progress: false, subtitle: "", eyebrow: "" },
      props: [
        { key: "preset", label: "Card style", type: "select", options: ["Custom", ...Object.keys(RAIL_PRESETS)], get: (b) => b.preset || "Custom", set: (b, v) => { b.preset = v; if (RAIL_PRESETS[v]) Object.assign(b, RAIL_PRESETS[v]); } },
        { key: "title", label: "Rail title", type: "text" },
        { key: "type", label: "Rail type", type: "select", options: RAIL_TYPES, custom: true },
        { key: "size", label: "Card size", type: "seg", options: ["S", "R", "L", "XL"], custom: true },
        { key: "top10Style", label: "Top 10 style", type: "seg", options: ["Outline", "Solid", "Shadow", "Corner", "Label"], when: (b) => b.type === "Top 10", custom: true },
        { key: "titlePos", label: "Title", type: "seg", options: ["None", "Below", "On card"], custom: true },
        { key: "tags", label: "Tags", type: "toggle", custom: true },
        { key: "tagText", label: "Tag text", type: "select", options: ["New Release", "New Season", "New Episodes", "Coming Soon", "Recently Added", "Leaving Soon"], when: (b) => b.tags, custom: true },
        { key: "tagPos", label: "Tag position", type: "select", options: ["top-left", "top-right", "top-center", "bottom-left", "bottom-center", "bottom-right"], labels: ["Top left", "Top right", "Top centre", "Bottom left", "Bottom centre", "Bottom right"], when: (b) => b.tags, custom: true },
        { key: "tagEvery", label: "Tag on", type: "seg", options: ["All", "Some"], labels: ["Every card", "Some cards"], when: (b) => b.tags, custom: true },
        { key: "entitlement", label: "Entitlement badge", type: "seg", options: ["None", "Premium", "Free", "Rent"], custom: true },
        { key: "play", label: "Play icon", type: "toggle", custom: true },
        { key: "progress", label: "Watch progress", type: "toggle", custom: true },
        { key: "header", label: "Header style", type: "select", options: ["Default", "Subtitle", "Eyebrow", "Sponsored", "Hidden"] },
        { key: "subtitle", label: "Subtitle", type: "text", when: (b) => b.header === "Subtitle" },
        { key: "eyebrow", label: "Eyebrow", type: "text", when: (b) => b.header === "Eyebrow" },
        { key: "seeAll", label: "See all link", type: "toggle" },
        { key: "count", label: "Number of cards", type: "range", min: 3, max: 14 },
        { key: "images", label: "Images", type: "images" },
      ] },
    chips: { label: "Category chips", hint: "Filters or genres", icon: "settings", figma: "Chip",
      defaults: { items: "All, Movies, Shows, Sports, Kids, Live", style: "Outline", selected: 0 },
      props: [{ key: "items", label: "Chips (comma separated)", type: "text" }, { key: "style", label: "Style", type: "seg", options: ["Outline", "Filled", "Glass"] }, { key: "selected", label: "Selected chip", type: "range", min: 0, max: 8 }] },
    banner: { label: "Promo banner", hint: "Upsell, ad or announcement", icon: "crown", figma: "Banner · Order In · Subscribe Nudge",
      defaults: { variant: "Subscribe", headline: "Unlock everything with Premium", body: "Ad-free, 4K and live sports on 4 screens.", cta: "", button: true },
      props: [{ key: "variant", label: "Type", type: "seg", options: ["Subscribe", "Ad", "Reminder"] }, { key: "headline", label: "Headline", type: "text" }, { key: "body", label: "Body", type: "text" }, { key: "button", label: "Button", type: "toggle" }, { key: "cta", label: "Button label", type: "text", placeholder: "Default for the type", when: (b) => b.button !== false }, { key: "images", label: "Images", type: "images", when: (b) => b.variant === "Ad" }] },
    grid: { label: "Grid", hint: "Catalogue, search results, My List", icon: "grid", figma: "Poster Card / Landscape Card grid",
      defaults: { heading: "Top results", ratio: "2:3", size: "S", count: 9, titlePos: "None", tags: false, entitlement: "None" },
      props: [{ key: "heading", label: "Heading", type: "text" }, { key: "ratio", label: "Card shape", type: "seg", options: ["2:3", "16:9"] }, { key: "size", label: "Card size", type: "seg", options: ["S", "R", "L"] }, { key: "titlePos", label: "Title", type: "seg", options: ["None", "Below", "On card"] }, { key: "tags", label: "Tags", type: "toggle" }, { key: "entitlement", label: "Entitlement badge", type: "seg", options: ["None", "Premium", "Free"] }, { key: "count", label: "Number of cards", type: "range", min: 3, max: 18 }, { key: "images", label: "Images", type: "images" }] },
    search: { label: "Search bar", hint: "Search field", icon: "search", figma: "Search Field", defaults: { query: "Cricket" }, props: [{ key: "query", label: "Query", type: "text" }] },
    detail: { label: "Title details", hint: "Artwork, metadata and actions", icon: "film", figma: "Detail Info · Title Block · Watch Button · Detail Action",
      defaults: { type: "Series" }, props: [{ key: "type", label: "Title type", type: "seg", options: ["Movie", "Series", "Upcoming", "Premium"] }, { key: "images", label: "Images", type: "images" }] },
    episodes: { label: "Episode list", hint: "Seasons and episodes", icon: "list", figma: "Episode Card · Tab Bar", defaults: { count: 4, seasonTabs: true }, props: [{ key: "seasonTabs", label: "Season tabs", type: "toggle" }, { key: "count", label: "Episodes", type: "range", min: 1, max: 8 }, { key: "images", label: "Images", type: "images" }] },
    plans: { label: "Plans", hint: "Subscription plan picker", icon: "crown", figma: "Plan Card · List / Tier · Pay Bar",
      defaults: { style: "Tier", count: 3, highlight: 1 }, props: [{ key: "style", label: "Style", type: "seg", options: ["Tier", "List"] }, { key: "count", label: "Plans", type: "seg", options: [2, 3] }, { key: "highlight", label: "Recommended plan", type: "seg", options: [0, 1, 2], labels: ["1st", "2nd", "3rd"] }] },
    heading: { label: "Heading", hint: "Title and supporting text", icon: "edit", group: "Text & forms", figma: "Typography styles · Headline / Body",
      defaults: { title: "Sign in", subtitle: "Watch on any device. Cancel anytime.", eyebrow: "", align: "Left", size: "Large" },
      props: [{ key: "title", label: "Title", type: "text" }, { key: "subtitle", label: "Supporting text", type: "textarea" }, { key: "eyebrow", label: "Eyebrow", type: "text", placeholder: "Optional small text above the title" }, { key: "align", label: "Alignment", type: "seg", options: ["Left", "Centre"] }, { key: "size", label: "Size", type: "seg", options: ["Large", "Medium", "Small"] }] },
    form: { label: "Text fields", hint: "Form: sign-in, sign-up, profile, OTP", icon: "mail", group: "Text & forms", figma: "Text Field · Button · Checkbox",
      defaults: { fields: "Email | name@example.com\nPassword | Enter your password", style: "Outlined", labels: "Above", values: "Empty", state: "Default", helper: false, icons: true, link: "Forgot password?", check: "", button: "Sign in", secondary: "New here? Create an account", social: false, terms: false },
      props: [
        { key: "fields", label: "Fields", type: "textarea", rows: 5, help: "One field per line: Label | placeholder. Password, email, phone, OTP or code, date, country or language, search and message fields are recognised from the label." },
        { key: "style", label: "Field style", type: "seg", options: ["Outlined", "Filled", "Underlined"] },
        { key: "labels", label: "Labels", type: "seg", options: ["Above", "Inside", "Hidden"] },
        { key: "values", label: "Show", type: "seg", options: ["Empty", "Filled"], labels: ["Placeholders", "Typed values"] },
        { key: "state", label: "First field state", type: "seg", options: ["Default", "Focused", "Filled", "Error"] },
        { key: "helper", label: "Helper text", type: "toggle" }, { key: "icons", label: "Field icons", type: "toggle" },
        { key: "link", label: "Link under fields", type: "text", placeholder: "e.g. Forgot password?" },
        { key: "check", label: "Checkbox", type: "text", placeholder: "e.g. Remember me" },
        { key: "button", label: "Button", type: "text", placeholder: "Leave empty for no button" },
        { key: "secondary", label: "Text under button", type: "text" },
        { key: "social", label: "Continue with Google / Apple", type: "toggle" }, { key: "terms", label: "Terms text", type: "toggle" }] },
    buttons: { label: "Buttons", hint: "Primary, secondary and link", icon: "play", group: "Text & forms", figma: "Button · Link",
      defaults: { primary: "Continue", secondary: "", link: "", layout: "Stacked", align: "Stretch", danger: false },
      props: [{ key: "primary", label: "Primary button", type: "text" }, { key: "secondary", label: "Secondary button", type: "text" }, { key: "link", label: "Link", type: "text" }, { key: "layout", label: "Layout", type: "seg", options: ["Stacked", "Side by side"] }, { key: "align", label: "Alignment", type: "seg", options: ["Stretch", "Left", "Centre"] }, { key: "danger", label: "Destructive (red) primary", type: "toggle" }] },
    spacer: { label: "Spacer", hint: "Empty space between components", icon: "grid", group: "Text & forms", figma: "Spacing tokens",
      defaults: { height: 32 }, props: [{ key: "height", label: "Height", type: "range", min: 8, max: 160 }] },
    list: { label: "List", hint: "Settings, menus, downloads", icon: "list", group: "Account & settings", figma: "List Item · Toggle · Checkbox · Radio",
      defaults: { header: "Account", items: "Profile | Name, email and phone\nSubscription | Premium · renews 12 Jan\nPayment methods\nDevices | 3 of 4 in use", style: "Grouped", leading: "Icon", trailing: "Chevron", footer: "" },
      props: [
        { key: "header", label: "Section title", type: "text" },
        { key: "items", label: "Rows", type: "textarea", rows: 6, help: "One row per line: Title | subtitle | value. For toggles and checkboxes, a value of On or Off sets them." },
        { key: "style", label: "Style", type: "seg", options: ["Grouped", "Plain", "Divided"] },
        { key: "leading", label: "Leading", type: "seg", options: ["None", "Icon", "Avatar", "Thumbnail", "Poster"], labels: ["None", "Icon", "Avatar", "Thumb", "Poster"] },
        { key: "trailing", label: "Trailing", type: "select", options: ["Chevron", "Toggle", "Value", "Checkbox", "Radio", "Download", "More", "None"] },
        { key: "footer", label: "Footnote", type: "text" },
        { key: "images", label: "Images", type: "images", when: (b) => b.leading === "Thumbnail" || b.leading === "Poster" }] },
    profile: { label: "Profile header", hint: "Avatar, name and plan", icon: "user", group: "Account & settings", figma: "Avatar · Badge",
      defaults: { name: "Aarav Sharma", detail: "aarav@example.com", plan: "Premium", layout: "Row", edit: true },
      props: [{ key: "name", label: "Name", type: "text" }, { key: "detail", label: "Email or phone", type: "text" }, { key: "plan", label: "Plan badge", type: "text", placeholder: "Leave empty to hide" }, { key: "layout", label: "Layout", type: "seg", options: ["Row", "Centred"] }, { key: "edit", label: "Edit button", type: "toggle" }, { key: "images", label: "Avatar image", type: "images" }] },
    onboarding: { label: "Onboarding", hint: "Welcome screen with image and buttons", icon: "flame", group: "Onboarding", figma: "Onboarding · Page Indicator · Button",
      defaults: { layout: "Poster wall", title: "Unlimited movies, shows and live sport", body: "Watch anywhere. Cancel anytime.", dots: 3, active: 0, primary: "Get started", secondary: "Sign in", skip: false },
      props: [{ key: "layout", label: "Layout", type: "seg", options: ["Poster wall", "Full bleed", "Image top", "Illustration"], labels: ["Posters", "Full bleed", "Image top", "Icon"] }, { key: "title", label: "Title", type: "text" }, { key: "body", label: "Body", type: "textarea" }, { key: "dots", label: "Number of slides", type: "range", min: 1, max: 5 }, { key: "active", label: "Current slide", type: "range", min: 0, max: 4 }, { key: "primary", label: "Primary button", type: "text" }, { key: "secondary", label: "Secondary button", type: "text" }, { key: "skip", label: "Skip link", type: "toggle" }, { key: "images", label: "Images", type: "images", when: (b) => b.layout !== "Illustration" }] },
    choices: { label: "Choice picker", hint: "Genres, languages, profiles", icon: "check", group: "Onboarding", figma: "Chip · Selection Tile · Avatar",
      defaults: { style: "Tiles", items: "Action\nComedy\nDrama\nThriller\nRomance\nSci-fi\nKids\nDocumentary", selected: 3, columns: 2, add: true },
      props: [{ key: "style", label: "Style", type: "seg", options: ["Chips", "Tiles", "Posters", "Avatars"] }, { key: "items", label: "Options", type: "textarea", rows: 6, help: "One option per line." }, { key: "selected", label: "Selected", type: "range", min: 0, max: 10, when: (b) => b.style !== "Avatars" }, { key: "columns", label: "Columns", type: "seg", options: [2, 3, 4], when: (b) => b.style === "Tiles" || b.style === "Posters" }, { key: "add", label: "Add profile tile", type: "toggle", when: (b) => b.style === "Avatars" }, { key: "images", label: "Images", type: "images", when: (b) => b.style === "Posters" }] },
  };
  const GROUPS = [["Browse", ["hero", "rail", "chips", "banner", "grid", "search"]], ["Title", ["detail", "episodes"]], ["Text & forms", ["heading", "form", "buttons", "spacer"]], ["Account & settings", ["profile", "list", "plans"]], ["Onboarding", ["onboarding", "choices"]]];
  const block = (type, over = {}) => ({ id: uid(), kind: type, seed: Math.floor(Math.random() * 24), ...clone(BLOCKS[type].defaults), ...over });
  const rail = (title, type, over = {}) => block("rail", { title, type, ...over });

  // ------------------------------------------------------------------ page templates
  const TEMPLATES = {
    home: () => ({ name: "Home", inNav: true, blocks: [block("hero"), rail("Continue watching for you", "Continue Watching", { size: "R", titlePos: "Below", tags: false, seeAll: false, preset: "Style 5 · Continue watching" }), rail("Top 10 in India today", "Top 10", { tags: false, preset: "Style 3 · Top 10 numbers" }), rail("New on Quickplay", "Portrait", { tagEvery: "All", preset: "Style 2 · Poster + tags" }), block("banner"), rail("Live now", "Live", { size: "R", tags: true, header: "Subtitle", subtitle: "Matches and news, as it happens" }), rail("Shorts", "Shorts", { tags: false }), rail("Editor's pick", "Feature", { tags: false, count: 4 }), rail("Browse by genre", "Circle", { tags: false, seeAll: false })] }),
    movies: () => ({ name: "Movies", inNav: true, blocks: [block("hero", { content: "Premium" }), block("chips", { items: "All, Action, Comedy, Drama, Thriller, Romance, Horror" }), rail("Blockbusters", "Portrait", { tagText: "New Release" }), rail("Top 10 movies", "Top 10", { top10Style: "Solid", tags: false }), rail("Award winners", "Big Portrait", { tagText: "New Season", entitlement: "Premium", tagPos: "bottom-center" }), rail("Watch the trailers", "Landscape", { size: "R", titlePos: "Below", play: true, tags: false })] }),
    shows: () => ({ name: "Shows", inNav: true, blocks: [block("hero", { content: "Upcoming" }), rail("New episodes", "Landscape", { size: "R", tagText: "New Episodes", titlePos: "Below" }), rail("Binge-worthy series", "Portrait", { tagText: "New Season" }), rail("Channels & studios", "Branded", { size: "R", tags: false }), rail("Top 10 shows", "Top 10", { top10Style: "Shadow", tags: false })] }),
    sports: () => ({ name: "Sports", inNav: true, blocks: [block("hero", { content: "Live" }), rail("Live now", "Live", { size: "R", header: "Eyebrow", eyebrow: "India tour of Australia" }), rail("Upcoming matches", "Matches", { size: "R", tags: false, titlePos: "Below" }), rail("Highlights", "Shorts", { tags: false }), rail("Sports", "Circle", { tags: false, seeAll: false })] }),
    kids: () => ({ name: "Kids", inNav: false, blocks: [block("hero", { layoutByDevice: { mobile: "Poster", tablet: "Card Carousel" } }), rail("Favourite characters", "Circle", { tags: false }), rail("Shows for kids", "Square", { tags: false, titlePos: "Below" }), rail("Movie night", "Portrait", { tagText: "New Release" })] }),
    search: () => ({ name: "Search", inNav: false, blocks: [block("search"), block("chips", { items: "All, Movies, Shows, Sports, Live, Clips" }), block("grid")] }),
    mylist: () => ({ name: "My List", inNav: true, blocks: [block("chips", { items: "My List, Downloads, History", style: "Filled" }), block("grid", { heading: "", count: 6, titlePos: "Below" }), rail("Because you added Monsoon Kings", "Portrait", { tags: false })] }),
    detail: () => ({ name: "Title details", inNav: false, blocks: [block("detail"), block("episodes"), rail("More like this", "Portrait", { tags: false, seeAll: false })] }),
    plans: () => ({ name: "Plans", inNav: false, blocks: [block("banner", { headline: "Choose your plan", body: "Cancel anytime. Prices include taxes.", button: false }), block("plans")] }),
    list: () => ({ name: "Downloads", inNav: false, blocks: [block("heading", { title: "Downloads", subtitle: "5 titles · 3.4 GB of 64 GB used", size: "Medium" }), block("chips", { items: "All, Movies, Shows", style: "Filled" }), block("list", { header: "", style: "Plain", leading: "Thumbnail", trailing: "Download", items: "Monsoon Kings | S1 E3 · 420 MB\nOrbit Nine | Movie · 1.4 GB\nThe Glass House | S1 E1 · Downloading\nNeon Bazaar | Movie · 1.1 GB\nLittle Comets | S4 E2 · 210 MB" }), block("list", { header: "", style: "Plain", leading: "Icon", trailing: "Chevron", items: "Download settings | Quality, Wi-Fi only" })] }),
    settings: () => ({ name: "Settings", inNav: false, chrome: "back", blocks: [block("profile"), block("list"), block("list", { header: "Playback", trailing: "Toggle", items: "Autoplay next episode | | On\nAutoplay previews | | On\nDownload on Wi-Fi only | | On\nData saver | Lower quality on mobile data | Off" }), block("list", { header: "App", trailing: "Chevron", items: "Language | | English\nSubtitles and audio | | English\nVideo quality | | Auto\nTheme | | Dark\nNotifications" }), block("list", { header: "Help", items: "Help centre\nPrivacy policy\nTerms of use\nAbout | Version 4.12.0" }), block("buttons", { primary: "", secondary: "Sign out", align: "Stretch" })] }),
    editprofile: () => ({ name: "Edit profile", inNav: false, chrome: "back", blocks: [block("profile", { layout: "Centred", plan: "", edit: false }), block("form", { fields: "Full name | Aarav Sharma\nEmail | aarav@example.com\nMobile number | 98765 43210\nDate of birth | 12 / 08 / 1994\nLanguage | English", values: "Filled", link: "", button: "Save changes", secondary: "", icons: false }), block("buttons", { primary: "", secondary: "", link: "Delete account" })] }),
    profiles: () => ({ name: "Profiles", inNav: false, chrome: "none", blocks: [block("spacer", { height: 96 }), block("heading", { title: "Who's watching?", subtitle: "", align: "Centre" }), block("choices", { style: "Avatars", items: "Aarav\nPriya\nKids\nDadi" }), block("buttons", { primary: "", secondary: "Manage profiles", align: "Centre" })] }),
    onboarding: () => ({ name: "Onboarding", inNav: false, chrome: "none", blocks: [block("onboarding")] }),
    signin: () => ({ name: "Sign in", inNav: false, chrome: "back", blocks: [block("heading", { title: "Sign in", subtitle: "Use your email, or your mobile number to get a code." }), block("form", { terms: true, social: true })] }),
    signup: () => ({ name: "Create account", inNav: false, chrome: "back", blocks: [block("heading", { title: "Create your account", subtitle: "Step 1 of 3" }), block("form", { fields: "Full name | Your name\nEmail | name@example.com\nPassword | At least 8 characters\nCountry | India", helper: true, link: "", check: "Email me about new releases and offers", button: "Continue", secondary: "Already have an account? Sign in", terms: true })] }),
    otp: () => ({ name: "Verify code", inNav: false, chrome: "back", blocks: [block("heading", { title: "Enter the code", subtitle: "We sent a 6-digit code to +91 98765 43210." }), block("form", { fields: "Verification code", state: "Focused", values: "Filled", helper: true, link: "", button: "Verify", secondary: "Change number" })] }),
    preferences: () => ({ name: "Preferences", inNav: false, chrome: "back", blocks: [block("heading", { title: "Pick 3 or more genres", subtitle: "We'll use them to recommend things you'll like." }), block("choices"), block("buttons", { primary: "Continue", link: "Skip for now", align: "Stretch" })] }),
    languages: () => ({ name: "Languages", inNav: false, chrome: "back", blocks: [block("heading", { title: "Choose your languages", subtitle: "You can change these anytime in Settings." }), block("choices", { style: "Chips", items: "English\nहिन्दी Hindi\nதமிழ் Tamil\nతెలుగు Telugu\nമലയാളം Malayalam\nಕನ್ನಡ Kannada\nবাংলা Bengali\nमराठी Marathi\nਪੰਜਾਬੀ Punjabi", selected: 2 }), block("buttons", { primary: "Continue" })] }),
  };
  const TEMPLATE_GROUPS = [["Browse", [["home", "Home"], ["movies", "Movies"], ["shows", "Shows"], ["sports", "Sports"], ["kids", "Kids"]]], ["Content", [["detail", "Title details"], ["search", "Search"], ["mylist", "My List"], ["list", "List (downloads)"]]], ["Account & settings", [["settings", "Settings"], ["editprofile", "Edit profile"], ["profiles", "Profiles"], ["plans", "Plans"]]], ["Onboarding & sign-in", [["onboarding", "Onboarding"], ["signin", "Sign in"], ["signup", "Create account"], ["otp", "Verify code"], ["preferences", "Genre picker"], ["languages", "Language picker"]]]];
  const PAGE_ICONS = { home: "home", movies: "film", shows: "tv", sports: "trophy", kids: "kids", search: "search", mylist: "list", detail: "film", plans: "crown", list: "download", settings: "settings", editprofile: "user", profiles: "user", onboarding: "flame", signin: "lock", signup: "user", otp: "lock", preferences: "check", languages: "globe" };
  const PAGE_KIND = { home: "home", movies: "movies", shows: "shows", sports: "sports", kids: "kids", search: "search", mylist: "mylist", detail: "detail", plans: "plans" };
  const BRANDS = {
    quickplay: { name: "Quickplay", theme: "quickplay-base", color: "#5b5bf6", mark: "flame" },
    sony: { name: "Sony LIV", theme: "sony-liv", color: "#ffc433", mark: "letter" },
    custom: { name: "Your brand", theme: "quickplay-base", color: "#e50914", mark: "letter" },
  };

  // ------------------------------------------------------------------ state
  const fresh = () => {
    return { v: 1, library: [], brand: { preset: "quickplay", ...clone(BRANDS.quickplay), logo: null }, appearance: "dark", treatment: "static", device: "mobile", orientation: "portrait", zoom: "fit", nav: { bottomNav: "Solid", topBar: "Transparent", webNav: "Side nav (collapsed)" }, pages: [], pageId: null, selected: null, preview: false };
  };
  let S = null;
  const page = () => S.pages.find((p) => p.id === S.pageId) || S.pages[0] || null;
  const sel = () => (page() ? page().blocks.find((b) => b.id === S.selected) : undefined);
  const ctx = () => ({ device: S.device, orientation: S.device === "tablet" ? S.orientation : DEVICES[S.device].size.portrait ? "portrait" : "landscape", brand: S.brand, page: page(), bottomNav: S.nav.bottomNav, topBar: S.nav.topBar, webNav: S.nav.webNav });

  // ------------------------------------------------------------------ uploaded images (IndexedDB, downscaled in the browser)
  const MEM = {};
  const idb = {
    p: null,
    db() { return (this.p ||= new Promise((res, rej) => { const r = indexedDB.open("qp-builder", 1); r.onupgradeneeded = () => r.result.createObjectStore("images", { keyPath: "id" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
    async put(rec) { MEM[rec.id] = rec; try { const db = await this.db(); await new Promise((res, rej) => { const tx = db.transaction("images", "readwrite"); tx.objectStore("images").put(rec); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); } catch { /* memory only */ } },
    async all() { try { const db = await this.db(); return await new Promise((res, rej) => { const r = db.transaction("images").objectStore("images").getAll(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); } catch { return Object.values(MEM); } },
  };
  function registerImg(rec) {
    MEM[rec.id] = rec;
    if (rec.blob) { R.IMG.byId[rec.id] = { url: URL.createObjectURL(rec.blob), title: rec.title || "", sub: rec.sub || "", w: rec.w, h: rec.h }; return; }
    R.IMG.byId[rec.id] = { url: rec.port || rec.land, port: rec.port || "", land: rec.land || "", title: rec.title || "", sub: rec.sub || "", w: rec.port ? 2 : 16, h: rec.port ? 3 : 9, linked: true };
    probe(rec.port); probe(rec.land);
  }
  // linked images: if a link fails (removed, or the site blocks embedding) the card falls back to sample artwork
  const probed = new Set(); let badTimer = 0;
  function probe(u) {
    if (!u || probed.has(u)) return; probed.add(u);
    const im = new Image(); im.referrerPolicy = "no-referrer";
    im.onerror = () => { R.IMG.bad.add(u); clearTimeout(badTimer); badTimer = setTimeout(() => { if (S) { renderCanvas(); renderImgLib(); } }, 400); };
    im.src = u;
  }
  const niceTitle = (name) => { const t = name.replace(/\.[^.]+$/, "").replace(/[_]+|-(?=\S)/g, " ").replace(/\s+/g, " ").trim(); return /^(img|dsc|image|screenshot|photo|pxl|whatsapp)\b|^[\d\s]+$|^[0-9a-f\s]{12,}$/i.test(t) ? "" : t.replace(/\b\w/g, (c) => c.toUpperCase()); };
  async function makeImage(file) {
    const bmp = await createImageBitmap(file);
    const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.getContext("2d").drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.86));
    const rec = { id: "img_" + uid() + uid(), blob, title: niceTitle(file.name || ""), w, h };
    await idb.put(rec); registerImg(rec); return rec.id;
  }
  async function uploadImages(files, target) {
    files = [...files].filter((f) => /^image\//.test(f.type)).slice(0, 80);
    if (!files.length) { toast("Choose image files (JPG, PNG or WebP)"); return; }
    toast(`Adding ${files.length} image${files.length > 1 ? "s" : ""}…`);
    const ids = [];
    for (const f of files) { try { ids.push(await makeImage(f)); } catch { /* unreadable file */ } }
    if (target === "library") S.library = [...(S.library || []), ...ids];
    else { const b = page().blocks.find((x) => x.id === target); if (b) b.images = [...(b.images || []), ...ids]; }
    commit(); refresh(); renderImgLib();
    toast(`${ids.length} image${ids.length === 1 ? "" : "s"} added${ids.length < files.length ? ` · ${files.length - ids.length} couldn't be read` : ""}`);
  }
  const usedImageIds = () => new Set([...(S.library || []), ...S.pages.flatMap((p) => p.blocks.flatMap((b) => b.images || []))]);
  function renderImgLib() {
    const ids = (S.library || []).filter((id) => R.IMG.byId[id]);
    const canAdd = sel() && BLOCKS[sel().kind].props.some((p) => p.type === "images");
    $("#imgLib").innerHTML = (ids.length ? `<div class="im-grid">${ids.map((id) => { const im = R.IMG.byId[id]; return `<div class="im-th sm" title="${esc(im.title || "Untitled")}${canAdd ? " · click to add to the selected component" : ""}"><span data-lib-add="${id}" class="${R.IMG.bad.has(im.url) ? "bad" : ""}" style="background-image:url('${im.url}')"></span><button data-lib-del="${id}" title="Remove from library">×</button></div>`; }).join("")}</div>` : `<p class="muted small">No images yet. The app shows sample artwork until you add your own.</p>`)
      + `<div class="row wrap"><label class="btn ghost sm">Upload images<input type="file" accept="image/*" multiple data-upload="library" hidden></label><button class="btn ghost sm" id="sheetOpen">Import from sheet</button>${ids.length ? '<button class="btn ghost sm" id="libClear">Clear</button>' : ""}</div>`
      + `<p class="muted small">${ids.length ? `${ids.length} image${ids.length > 1 ? "s" : ""}. They replace the sample artwork everywhere a component has no images of its own: portrait images go on posters, landscape images on wide cards.${canAdd ? " Click one to add it to the selected component." : ""}` : "Your default images. You can also drop image files onto any component on the screen."}</p>`;
  }

  // ------------------------------------------------------------------ import trays from a spreadsheet (Google Sheets link, .xlsx or .csv)
  async function loadXLSX() {
    if (window.XLSX) return;
    await new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = "vendor/xlsx.mini.min.js"; sc.onload = res; sc.onerror = () => rej(new Error("Couldn't load the spreadsheet reader.")); document.head.appendChild(sc); });
  }
  const isUrl = (v) => /^https?:\/\/\S+$/i.test(v || "");
  const cellText = (c) => { if (!c) return ""; if (c.f) { const m = /image\(\s*"([^"]+)"/i.exec(c.f); if (m) return m[1]; } if (c.l && c.l.Target && isUrl(c.l.Target)) return c.l.Target; return c.v == null ? "" : String(c.v).trim(); };
  function parseWorkbook(wb) {
    const trays = [];
    for (const name of wb.SheetNames) {
      const sh = wb.Sheets[name]; if (!sh || !sh["!ref"]) continue;
      const rg = XLSX.utils.decode_range(sh["!ref"]), rows = [];
      for (let r = rg.s.r; r <= Math.min(rg.e.r, rg.s.r + 300); r++) { const row = []; for (let c = rg.s.c; c <= Math.min(rg.e.c, rg.s.c + 30); c++) row.push(cellText(sh[XLSX.utils.encode_cell({ r, c })])); rows.push(row); }
      const firstData = rows.findIndex((r) => r.some(isUrl));
      if (firstData < 0) continue;
      const hi = firstData - 1, hdr = hi >= 0 ? rows[hi].map((v) => v.toLowerCase()) : [], data = rows.slice(firstData);
      const col = (re) => hdr.findIndex((v) => re.test(v));
      const urlCols = (rows[firstData] || []).map((_, i) => i).filter((i) => data.some((r) => isUrl(r[i])));
      let cP = col(/2\s*[x×:]\s*3|poster|portrait|vertical/), cL = col(/16\s*[x×:]\s*9|landscape|wide|horizontal|banner|thumb/);
      if (cP < 0 && cL < 0) { cP = urlCols[0]; cL = urlCols[1] ?? -1; }
      let cT = col(/name|title|movie|show|series|programme|program/);
      if (cT < 0) cT = (rows[firstData] || []).findIndex((_, i) => !urlCols.includes(i));
      const cR = col(/rating|imdb|score|stars/);
      const items = data.map((r) => ({ title: (r[cT] || "").replace(/[.…\s]+$/, "").trim(), port: isUrl(r[cP]) ? r[cP] : "", land: cL >= 0 && isUrl(r[cL]) ? r[cL] : "", rating: cR >= 0 && /^\d+(\.\d+)?$/.test(r[cR]) ? r[cR] : "" })).filter((x) => x.port || x.land);
      if (items.length) trays.push({ name: name.trim(), items });
    }
    return trays;
  }
  function trayRail(name, items) {
    const k = name.toLowerCase(), hasPort = items.some((x) => x.port), title = name.charAt(0).toUpperCase() + name.slice(1);
    const o = { title, tags: false, seeAll: true, titlePos: "None", size: "S", count: Math.min(14, Math.max(3, items.length)) };
    if (/top\s*10|top ten/.test(k)) return { ...o, type: "Top 10" };
    if (/continue/.test(k)) return { ...o, type: "Continue Watching", size: "R", titlePos: "Below", progress: true };
    if (/news|live/.test(k)) return { ...o, type: "Live", size: "R", tags: true, titlePos: "Below" };
    if (/sport|match/.test(k)) return { ...o, type: "Landscape", size: "R", titlePos: "On card" };
    if (/genre|categor|mood/.test(k)) return { ...o, type: hasPort ? "Portrait" : "Landscape", size: hasPort ? "S" : "R", titlePos: "On card", seeAll: false };
    if (/collection|editor|feature/.test(k)) return { ...o, type: "Feature", count: Math.min(6, items.length) };
    if (/rent|buy|store/.test(k)) return { ...o, type: "Portrait", entitlement: "Rent" };
    if (/kid|family|toon/.test(k)) return { ...o, type: hasPort ? "Portrait" : "Landscape", tags: true, tagText: "New Release", tagEvery: "Some" };
    if (/series|show|season/.test(k)) return { ...o, type: hasPort ? "Portrait" : "Landscape", tags: true, tagText: "New Season", tagEvery: "Some", tagPos: "bottom-center" };
    if (/pick|recommend|for you/.test(k)) return { ...o, type: hasPort ? "Big Portrait" : "Landscape" };
    return { ...o, type: hasPort ? "Portrait" : "Landscape", size: hasPort ? "S" : "R", titlePos: hasPort ? "None" : "Below" };
  }
  const hashStr = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const sheetMsg = (t, bad) => { const m = $("#sheetMsg"); m.textContent = t; m.classList.toggle("err", !!bad); };
  async function importSheet(src) {
    const btn = $("#sheetGo"); btn.disabled = true;
    try {
      sheetMsg("Reading the sheet…"); await loadXLSX();
      let wb, fileName = "";
      if (typeof src === "string") {
        const m = /\/spreadsheets\/d\/([\w-]{20,})/.exec(src);
        if (!m) throw new Error("Paste a Google Sheets link, like https://docs.google.com/spreadsheets/d/…");
        let buf;
        try { const r = await fetch(`https://docs.google.com/spreadsheets/d/${m[1]}/export?format=xlsx`); buf = await r.arrayBuffer(); } catch { buf = null; }
        const head = buf && new Uint8Array(buf.slice(0, 2));
        if (!head || head[0] !== 0x50 || head[1] !== 0x4b) throw new Error("Couldn't open that sheet. In Google Sheets, set Share → General access to “Anyone with the link”, or download it as .xlsx (File → Download) and choose the file here.");
        wb = XLSX.read(buf, { type: "array", cellFormula: true });
      } else {
        fileName = src.name.replace(/\.[^.]+$/, "");
        wb = /\.csv$/i.test(src.name) ? XLSX.read(await src.text(), { type: "string" }) : XLSX.read(await src.arrayBuffer(), { type: "array", cellFormula: true });
        if (wb.SheetNames.length === 1 && /\.csv$/i.test(src.name)) { wb.Sheets[fileName] = wb.Sheets[wb.SheetNames[0]]; wb.SheetNames = [fileName]; }
      }
      const trays = parseWorkbook(wb);
      if (!trays.length) throw new Error("No image links found. Each tab needs a title column and image link columns, such as “Image 2x3” and “Image 16x9”.");
      const all = [], blocks = [];
      for (const tr of trays) {
        const ids = [];
        for (const it of tr.items) {
          const rec = { id: "url_" + hashStr(it.port + "|" + it.land), title: it.title, sub: it.rating ? `★ ${it.rating}` : "", port: it.port, land: it.land };
          await idb.put(rec); registerImg(rec); ids.push(rec.id); if (!all.includes(rec.id)) all.push(rec.id);
        }
        blocks.push(block("rail", { ...trayRail(tr.name, tr.items), images: ids }));
      }
      if ($("#sheetLib").checked) S.library = [...new Set([...(S.library || []), ...all])];
      if ($("#sheetPage").checked) {
        const heroIds = trays.flatMap((tr) => tr.items.slice(0, 1)).filter((it) => it.port && it.land).map((it) => "url_" + hashStr(it.port + "|" + it.land)).slice(0, 7);
        const pg = { id: "p" + uid(), kind: "custom", name: uniqueName(fileName && fileName.length < 30 ? fileName.charAt(0).toUpperCase() + fileName.slice(1) : "Trays"), inNav: false, blocks: [block("hero", { images: heroIds, slides: heroIds.length >= 7 ? 7 : heroIds.length >= 5 ? 5 : 3 }), ...blocks] };
        S.pages.push(pg); S.pageId = pg.id; S.selected = null;
      }
      commit(); renderAll();
      const titles = trays.reduce((n, tr) => n + tr.items.length, 0);
      sheetMsg(`Imported ${trays.length} tab${trays.length > 1 ? "s" : ""} and ${titles} titles${$("#sheetPage").checked ? " into a new page" : ""}. Cards whose image link doesn't load show sample artwork.`);
      toast(`Imported ${trays.length} trays`);
    } catch (e) { sheetMsg(e.message || String(e), true); }
    finally { btn.disabled = false; }
  }

  // history
  const hist = { past: [], future: [] };
  const snapshot = () => JSON.stringify({ ...S, selected: null });
  function commit() { hist.past.push(lastSnap); if (hist.past.length > 80) hist.past.shift(); hist.future = []; lastSnap = snapshot(); save(); }
  let lastSnap = "";
  function undo() { if (!hist.past.length) return; hist.future.push(snapshot()); const prev = JSON.parse(hist.past.pop()); const keepSel = S.selected; S = { ...prev, selected: keepSel }; lastSnap = snapshot(); save(); renderAll(); }
  function redo() { if (!hist.future.length) return; hist.past.push(snapshot()); S = { ...JSON.parse(hist.future.pop()), selected: S.selected }; lastSnap = snapshot(); save(); renderAll(); }
  function save() { store.set("state", JSON.stringify({ ...S, preview: false })); }

  // ------------------------------------------------------------------ brand overrides
  function hexToRgb(h) { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); if (!m) return [91, 91, 246]; const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  const toHex = (r, g, b) => "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
  const mix = (h, t, a) => { const [r, g, b] = hexToRgb(h), [r2, g2, b2] = hexToRgb(t); return toHex(r + (r2 - r) * a, g + (g2 - g) * a, b + (b2 - b) * a); };
  const lum = (h) => { const c = hexToRgb(h).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  function brandStyle() {
    if (S.brand.preset !== "custom") return "";
    const c = S.brand.color, on = lum(c) > .45 ? "#0a0a0a" : "#ffffff", dark = S.appearance === "dark";
    const hover = mix(c, dark ? "#ffffff" : "#000000", .12), pressed = mix(c, "#000000", .18), text = dark ? mix(c, "#ffffff", .35) : mix(c, "#000000", .3);
    const [r, g, b] = hexToRgb(c);
    const v = {
      "--qp-color-brand-primary-default": c, "--qp-color-brand-primary-hover": hover, "--qp-color-brand-primary-pressed": pressed, "--qp-color-brand-primary-subtle": `rgba(${r},${g},${b},.18)`,
      "--qp-color-text-brand": text, "--qp-color-icon-brand": text, "--qp-color-border-brand": dark ? c : mix(c, "#000000", .35), "--qp-color-text-on-brand": on, "--qp-color-icon-on-brand": on,
      "--qp-color-gradient-brand-start": mix(c, "#000000", .25), "--qp-color-gradient-brand-mid": c, "--qp-color-gradient-brand-end": mix(c, "#ffffff", .3),
      "--qp-color-focus-ring": c, "--qp-color-ott-progress-fill": c,
      "--qp-paint-action-primary-solid": c, "--qp-paint-action-primary-gradient-start": mix(c, "#ffffff", .15), "--qp-paint-action-primary-gradient-end": mix(c, "#000000", .25),
      "--qp-paint-action-primary-on-solid": on, "--qp-paint-action-primary-on-gradient": on, "--qp-paint-action-primary-frost-start": `rgba(${r},${g},${b},.45)`, "--qp-paint-action-primary-frost-end": `rgba(${r},${g},${b},.25)`,
    };
    return Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
  }

  // ------------------------------------------------------------------ rendering: canvas
  function screenSize() { const d = DEVICES[S.device]; return S.device === "tablet" ? d.size[S.orientation] : (d.size.portrait || d.size.landscape); }
  function renderCanvas() {
    R.IMG.library = S.library || [];
    const c = ctx(), p = page() || { id: "_none", name: "", blocks: [], chrome: "none", none: true }, [W, H] = screenSize();
    const blocks = p.none ? `<div class="start-app"><div class="sa-head">${icon("flame")}<b>Start your app</b><span>Pick a starting point. You can change everything afterwards.</span></div>${newPageMenu(true)}</div>` : p.blocks.map((b, i) => {
      const def = BLOCKS[b.kind]; if (!def) return "";
      const html = R.RENDER[b.kind](b, { ...c, firstRail: b.kind === "rail" && p.blocks.findIndex((x) => x.kind === "rail") === i });
      return `<div class="blk${b.id === S.selected ? " is-sel" : ""}" data-id="${b.id}" data-label="${esc(def.label)}">${html}</div>`;
    }).join("") || `<div class="empty-page"><b>Start building ${esc(p.name)}</b><span>Add your first component, or drag one from the left panel.</span><div class="ep-add">${["hero", "rail", "heading", "form", "list", "buttons", "onboarding", "choices"].map((k) => `<button data-add="${k}">${icon(BLOCKS[k].icon)}${esc(BLOCKS[k].label)}</button>`).join("")}</div></div>`;
    const theme = (S.brand.preset === "sony" ? "sony-liv" : "quickplay-base") + "-" + S.appearance;
    const tr = S.treatment;
    const screen = $("#screen");
    screen.setAttribute("data-qp-theme", theme); screen.setAttribute("data-qp-device", DEVICES[S.device].mode);
    for (const a of ["actions", "surfaces", "badges"]) screen.setAttribute("data-qp-" + a, tr);
    screen.setAttribute("style", `width:${W}px;height:${H}px;${brandStyle()}`);
    screen.className = `screen dev-${S.device} ori-${c.orientation}`;
    const key = p.id + S.device + c.orientation, prev = $("#screen .app-main"), st = prev && renderCanvas.key === key ? prev.scrollTop : 0;
    const tracks = renderCanvas.key === key ? $$("#screen .blk").map((el) => [el.dataset.id, $(".rail-track", el)?.scrollLeft || 0]) : [];
    screen.innerHTML = p.none ? `<div class="app is-bare"><main class="app-main">${blocks}</main></div>` : R.chrome(c, S.pages, p.id, blocks);
    renderCanvas.key = key;
    const main = $("#screen .app-main");
    if (main) { main.scrollTop = st; main.addEventListener("scroll", onAppScroll, { passive: true }); onAppScroll.call(main); }
    for (const [id, x] of tracks) { const t = $(`#screen .blk[data-id="${id}"] .rail-track`); if (t) t.scrollLeft = x; }
    fit();
    positionOverlay();
  }
  function onAppScroll() { const app = this.closest(".app"); if (app) app.classList.toggle("is-scrolled", this.scrollTop > 40); positionOverlay(); }
  function fit() {
    const pane = $("#stage"), [W, H] = screenSize();
    const avW = pane.clientWidth - 64, avH = pane.clientHeight - 64;
    let s = S.zoom === "fit" ? Math.min(1, avW / W, avH / H) : Number(S.zoom);
    s = Math.max(0.15, s);
    const frame = $("#frame");
    frame.style.width = W * s + "px"; frame.style.height = H * s + "px";
    $("#screen").style.transform = `scale(${s})`;
    $("#frame").dataset.scale = s;
    $("#zoomLabel").textContent = Math.round(s * 100) + "%";
  }
  function positionOverlay() {
    const ov = $("#selbox"), b = sel();
    if (!b || S.preview) { ov.hidden = true; return; }
    const el = $(`#screen .blk[data-id="${b.id}"]`); if (!el) { ov.hidden = true; return; }
    const st = $("#stage").getBoundingClientRect(), r = el.getBoundingClientRect();
    const main = el.closest(".app-main").getBoundingClientRect();
    const top = Math.max(r.top, main.top), bottom = Math.min(r.bottom, main.bottom);
    if (bottom <= top) { ov.hidden = true; return; }
    ov.hidden = false;
    Object.assign(ov.style, { left: r.left - st.left + $("#stage").scrollLeft + "px", top: top - st.top + $("#stage").scrollTop + "px", width: r.width + "px", height: bottom - top + "px" });
    $("#selname").textContent = BLOCKS[b.kind].label + (b.kind === "rail" ? " · " + b.type : "");
  }

  // ------------------------------------------------------------------ rendering: panels
  function renderTop() {
    $("#deviceSeg").innerHTML = Object.entries(DEVICES).map(([k, d]) => `<button class="${S.device === k ? "on" : ""}" data-device="${k}" title="${d.label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${d.icon}"/></svg><span>${d.label}</span></button>`).join("");
    $("#oriBtn").hidden = S.device !== "tablet";
    $("#oriBtn").textContent = S.orientation === "portrait" ? "Portrait" : "Landscape";
    $("#brandSel").value = S.brand.preset;
    $$("#appearSeg button").forEach((b) => b.classList.toggle("on", b.dataset.v === S.appearance));
    $("#treatSel").value = S.treatment;
    $("#undoBtn").disabled = !hist.past.length; $("#redoBtn").disabled = !hist.future.length;
    document.body.classList.toggle("is-preview", S.preview);
    $("#previewBtn").textContent = S.preview ? "Exit preview" : "Preview";
  }
  function renderPages() {
    $("#newMenu").innerHTML = menuOpen ? newPageMenu() : ""; $("#newMenu").hidden = !menuOpen;
    $("#pageList").innerHTML = (S.pages.length ? "" : `<p class="muted small">No pages yet. Use + New page to start from a blank page or a template.</p>`) + S.pages.map((p) => `<button class="pg${p.id === S.pageId ? " on" : ""}" data-page="${p.id}">${icon(PAGE_ICONS[p.kind] || "grid")}<span>${esc(p.name)}</span>${p.inNav ? '<i class="nav-dot" title="In navigation"></i>' : ""}<small>${p.blocks.length}</small></button>`).join("");
  }
  let menuOpen = false;
  const newPageMenu = (big) => `<button class="np-blank" data-newpage="blank">${icon("plus")}<span><b>Blank page</b><small>Start from scratch and add components</small></span></button>` + TEMPLATE_GROUPS.map(([g, items]) => `<div class="np-g">${esc(g)}</div><div class="np-items${big ? " big" : ""}">${items.map(([k, l]) => `<button data-newpage="${k}">${icon(PAGE_ICONS[k] || "grid")}<span>${esc(l)}</span></button>`).join("")}</div>`).join("");
  function renderLibrary() {
    $("#library").innerHTML = GROUPS.map(([g, keys]) => `<div class="lib-g">${esc(g)}</div>` + keys.map((k) => { const d = BLOCKS[k]; return `<button class="lib" data-add="${k}" draggable="true" title="Add ${esc(d.label)}">${icon(d.icon)}<span><b>${esc(d.label)}</b><small>${esc(d.hint)}</small></span>${icon("plus", "add")}</button>`; }).join("")).join("");
  }
  function renderLayers() {
    const p = page();
    if (!p) { $("#layers").innerHTML = `<p class="muted">No page yet.</p>`; return; }
    $("#layers").innerHTML = p.blocks.map((b, i) => `<div class="ly${b.id === S.selected ? " on" : ""}" data-sel="${b.id}" draggable="true" data-idx="${i}"><span class="grip">⋮⋮</span>${icon(BLOCKS[b.kind].icon)}<span class="ly-name">${esc(b.kind === "rail" ? b.title : BLOCKS[b.kind].label)}</span><small>${esc(b.kind === "rail" ? b.type : b.kind === "hero" ? b.content : "")}</small></div>`).join("") || `<p class="muted">No components yet.</p>`;
  }
  function field(p, b, c) {
    const val = p.get ? p.get(b, c) : b[p.key];
    const opts = typeof p.options === "function" ? p.options(c) : p.options;
    const lab = (o, i) => (p.labels ? p.labels[i] : o);
    let input = "";
    if (p.type === "toggle") input = `<label class="sw"><input type="checkbox" data-k="${p.key}" ${val ? "checked" : ""}><i></i></label>`;
    else if (p.type === "seg") input = `<div class="seg">${opts.map((o, i) => `<button class="${String(o) === String(val) ? "on" : ""}" data-k="${p.key}" data-v="${esc(o)}">${esc(lab(o, i))}</button>`).join("")}</div>`;
    else if (p.type === "select") input = `<select data-k="${p.key}">${opts.map((o, i) => `<option value="${esc(o)}" ${String(o) === String(val) ? "selected" : ""}>${esc(lab(o, i))}</option>`).join("")}</select>`;
    else if (p.type === "textarea") input = `<textarea data-k="${p.key}" rows="${p.rows || 3}" placeholder="${esc(p.placeholder || "")}">${esc(val ?? "")}</textarea>`;
    else if (p.type === "text") input = `<input type="text" data-k="${p.key}" value="${esc(val ?? "")}" placeholder="${esc(p.placeholder || "")}">`;
    else if (p.type === "range") input = `<div class="rng"><input type="range" data-k="${p.key}" min="${p.min}" max="${p.max}" value="${val}"><output>${val}</output></div>`;
    else if (p.type === "images") {
      const ids = (b.images || []).filter((id) => R.IMG.byId[id]), lib = (S.library || []).filter((id) => R.IMG.byId[id]).length;
      const what = b.kind === "hero" ? "slide" : b.kind === "rail" || b.kind === "grid" ? "card" : b.kind === "episodes" ? "episode" : null;
      input = (ids.length ? `<div class="im-grid">${ids.map((id, i) => { const im = R.IMG.byId[id]; return `<div class="im-th" title="${esc(im.title || "Untitled")} · click to rename"><span data-img-act="title" data-i="${i}" class="${R.IMG.bad.has(im.url) ? "bad" : ""}" style="background-image:url('${im.url}')"></span><small>${i + 1}</small><button data-img-act="del" data-i="${i}" title="Remove">×</button>${i ? `<button class="mv l" data-img-act="left" data-i="${i}" title="Move earlier">‹</button>` : ""}${i < ids.length - 1 ? `<button class="mv r" data-img-act="right" data-i="${i}" title="Move later">›</button>` : ""}</div>`; }).join("")}</div>` : "")
        + `<div class="row"><label class="btn ghost sm">Upload images<input type="file" accept="image/*" multiple data-upload="block" hidden></label>${ids.length ? '<button class="btn ghost sm" data-img-act="clear">Remove all</button>' : '<button class="btn ghost sm" data-shuffle="1">Shuffle</button>'}</div>`
        + `<small class="fl-h">${ids.length ? (what ? `${what[0].toUpperCase() + what.slice(1)} 1 uses image 1, ${what} 2 uses image 2, and so on; they repeat if there are more ${what}s than images.` : "Uses the first image.") : lib ? "Using your image library. Upload here to choose this component's own images." : "Showing sample artwork. Upload images here, or drop image files onto this component on the screen."}</small>`;
    }
    const inline = p.type === "toggle";
    return `<div class="fld${inline ? " inline" : ""}"><span class="fl-l">${esc(p.label)}</span>${input}${p.help ? `<small class="fl-h">${esc(p.help)}</small>` : ""}</div>`;
  }
  function appSettings() {
    return `        <div class="ph"><h2>Navigation</h2></div>
        ${S.device === "mobile" || (S.device === "tablet" && S.orientation === "portrait") ? `<div class="fld"><span class="fl-l">Bottom navigation</span><div class="seg">${["Solid", "Floating", "Centre action"].map((o) => `<button class="${S.nav.bottomNav === o ? "on" : ""}" data-nav="bottomNav" data-v="${o}">${o}</button>`).join("")}</div></div><div class="fld"><span class="fl-l">Top bar on home</span><div class="seg">${["Transparent", "Solid"].map((o) => `<button class="${S.nav.topBar === o ? "on" : ""}" data-nav="topBar" data-v="${o}">${o}</button>`).join("")}</div></div>` : ""}
        ${S.device === "web" ? `<div class="fld"><span class="fl-l">Web navigation</span><div class="seg col">${["Side nav (collapsed)", "Side nav (expanded)", "Header"].map((o) => `<button class="${S.nav.webNav === o ? "on" : ""}" data-nav="webNav" data-v="${o}">${o}</button>`).join("")}</div></div>` : ""}
        ${S.device === "tv" || (S.device === "tablet" && S.orientation === "landscape") ? `<p class="muted small">${S.device === "tv" ? "TV uses the Side Nav rail; it expands when focus moves left." : "Tablet landscape swaps the bottom bar for the collapsed Side Nav rail."}</p>` : ""}
        <div class="ph"><h2>Brand</h2></div>
        <div class="fld"><span class="fl-l">Brand</span><div class="seg">${[["quickplay", "Quickplay"], ["sony", "Sony LIV"], ["custom", "Custom"]].map(([k, l]) => `<button class="${S.brand.preset === k ? "on" : ""}" data-brand="${k}">${l}</button>`).join("")}</div></div>
        ${S.brand.preset === "custom" ? `<div class="fld"><span class="fl-l">Brand name</span><input type="text" data-brand-k="name" value="${esc(S.brand.name)}"></div>
        <div class="fld"><span class="fl-l">Brand colour</span><div class="color"><input type="color" data-brand-k="color" value="${esc(S.brand.color)}"><input type="text" data-brand-k="color" value="${esc(S.brand.color)}" maxlength="7"></div></div>
        <div class="fld"><span class="fl-l">Logo</span><div class="row"><label class="btn ghost">Upload logo<input type="file" accept="image/*" id="logoIn" hidden></label>${S.brand.logo ? '<button class="btn ghost" id="logoClear">Remove</button>' : ""}</div><small class="fl-h">PNG or SVG with a transparent background. Kept in this browser only.</small></div>` : `<p class="muted small">Pick Custom to try your own name, colour and logo on every component.</p>`}`;
  }
  function renderProps() {
    const b = sel(), c = ctx(), el = $("#props");
    if (!b) {
      const p = page();
      if (!p) { el.innerHTML = `<div class="ph"><h2>Start your app</h2><span class="muted">Add a page to begin</span></div><p class="muted small">Pick <b>+ New page</b> on the left, or a starting point on the screen. You can start from a blank page or from a template such as Home, Settings, Sign in or Onboarding.</p>` + appSettings(); return; }
      el.innerHTML = `<div class="ph"><h2>Page</h2><span class="muted">${esc(p.name)}</span></div>
        <div class="fld"><span class="fl-l">Page name</span><input type="text" data-page-k="name" value="${esc(p.name)}"></div>
        <div class="fld inline"><span class="fl-l">Show in navigation</span><label class="sw"><input type="checkbox" data-page-k="inNav" ${p.inNav ? "checked" : ""}><i></i></label></div>
        <div class="fld"><span class="fl-l">Screen</span><div class="seg">${[["auto", "With app bars"], ["back", "Back bar"], ["none", "Full screen"]].map(([k, l]) => `<button class="${(p.chrome || "auto") === k ? "on" : ""}" data-page-chrome="${k}">${l}</button>`).join("")}</div><small class="fl-h">Full screen hides the top bar and navigation, for onboarding, sign-in and profile pickers.</small></div>
        <div class="fld inline"><span class="fl-l">Page order</span><div class="row"><button class="btn icon" id="pageUp" title="Move page up" ${S.pages.indexOf(p) === 0 ? "disabled" : ""}>↑</button><button class="btn icon" id="pageDown" title="Move page down" ${S.pages.indexOf(p) === S.pages.length - 1 ? "disabled" : ""}>↓</button></div></div>
        <div class="row wrap">${TEMPLATES[p.kind] ? '<button class="btn ghost sm" id="resetPage">Reset to template</button>' : ""}<button class="btn ghost sm" id="clearPage" ${p.blocks.length ? "" : "disabled"}>Clear page</button><button class="btn ghost sm" id="dupPage">Duplicate page</button><button class="btn danger sm" id="delPage">Delete page</button></div>
        ${p.inNav ? (S.pages.filter((x) => x.inNav).indexOf(p) >= 5 && (S.device === "mobile" || S.device === "tablet") ? `<p class="muted small">The bottom bar fits 5 tabs, so this page only shows there while it is open. Move it up to keep it as a main tab.</p>` : "") : `<p class="muted small">${S.device === "mobile" || (S.device === "tablet" && S.orientation === "portrait") ? "Not in navigation, so it opens as a pushed screen with a back button." : "Not in navigation."} Turn on Show in navigation to make it a main tab.</p>`}
        ${appSettings()}
        <div class="tip">${icon("grid")}<span>Click any part of the screen to change its style, or add components from the left.</span></div>`;
      return;
    }
    const def = BLOCKS[b.kind], idx = page().blocks.indexOf(b);
    const custom = b.kind === "rail" && b.preset && b.preset !== "Custom";
    el.innerHTML = `<div class="ph"><h2>${esc(def.label)}</h2><span class="muted">${esc(def.hint)}</span></div>
      <div class="acts"><button class="btn icon" data-act="up" ${idx === 0 ? "disabled" : ""} title="Move up (Alt+↑)">↑</button><button class="btn icon" data-act="down" ${idx === page().blocks.length - 1 ? "disabled" : ""} title="Move down (Alt+↓)">↓</button><button class="btn icon" data-act="dup" title="Duplicate (Ctrl+D)">⧉</button><button class="btn danger" data-act="del" title="Delete (Del)">Delete</button></div>
      ${def.props.filter((p) => !p.when || p.when(b, c)).map((p) => field(p, b, c)).join("")}
      ${custom ? `<p class="muted small">Changing any option below Card style switches it to Custom.</p>` : ""}
      <div class="figma-ref">${icon("grid")}<span>Built from <b>${esc(def.figma)}</b> in QP OTT Components.</span></div>`;
  }
  function renderAll() { renderImgLib(); renderTop(); renderPages(); renderLibrary(); renderLayers(); renderProps(); renderCanvas(); }
  const refresh = () => { renderImgLib(); renderLayers(); renderProps(); renderCanvas(); renderPages(); renderTop(); };

  // ------------------------------------------------------------------ mutations
  function setProp(key, value) {
    const b = sel(); if (!b) return;
    const p = BLOCKS[b.kind].props.find((x) => x.key === key);
    if (p && p.set) p.set(b, value, ctx()); else b[key] = value;
    if (p && p.custom && b.preset && b.preset !== "Custom") b.preset = "Custom";
    commit(); refresh();
  }
  function addBlock(kind, at) {
    if (!page()) { const np = { id: "p" + uid(), kind: "custom", name: uniqueName("Page 1"), inNav: false, blocks: [] }; S.pages.push(np); S.pageId = np.id; }
    const p = page(), b = block(kind);
    if (kind === "rail") b.title = ["Trending now", "Recommended for you", "New this week", "Because you watched Orbit Nine"][p.blocks.length % 4];
    const i = at != null ? at : (S.selected ? p.blocks.findIndex((x) => x.id === S.selected) + 1 : p.blocks.length);
    p.blocks.splice(i, 0, b); S.selected = b.id; commit(); refresh();
    requestAnimationFrame(() => { const el = $(`#screen .blk[data-id="${b.id}"]`); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(positionOverlay, 400); });
    toast(`${BLOCKS[kind].label} added`);
  }
  function uniqueName(base) { let n = base, k = 2; while (S.pages.some((p) => p.name === n)) n = `${base} ${k++}`; return n; }
  function addPage(kind = "blank") {
    menuOpen = false;
    const tpl = kind !== "blank" && TEMPLATES[kind] ? TEMPLATES[kind]() : null;
    const p = tpl ? { id: "p" + uid(), kind, ...tpl, name: uniqueName(tpl.name) } : { id: "p" + uid(), kind: "custom", name: uniqueName(S.pages.length ? "New page" : "Page 1"), inNav: false, blocks: [] };
    if (S.pages.length === 0 && tpl && /^(home|movies|shows|sports|mylist)$/.test(kind)) p.inNav = true;
    S.pages.push(p); S.pageId = p.id; S.selected = null; commit(); renderAll();
    $("#screen .app-main") && ($("#screen .app-main").scrollTop = 0);
    if (!tpl) { const inp = $('#props input[data-page-k="name"]'); if (inp) { inp.focus(); inp.select(); } }
    toast(tpl ? `${p.name} page added` : "Blank page added · name it, then add components");
  }
  function act(a) {
    const p = page(), i = p.blocks.findIndex((x) => x.id === S.selected); if (i < 0) return;
    if (a === "up" && i > 0) [p.blocks[i - 1], p.blocks[i]] = [p.blocks[i], p.blocks[i - 1]];
    if (a === "down" && i < p.blocks.length - 1) [p.blocks[i + 1], p.blocks[i]] = [p.blocks[i], p.blocks[i + 1]];
    if (a === "dup") { const c2 = { ...clone(p.blocks[i]), id: uid() }; p.blocks.splice(i + 1, 0, c2); S.selected = c2.id; }
    if (a === "del") { p.blocks.splice(i, 1); S.selected = (p.blocks[i] || p.blocks[i - 1] || {}).id || null; }
    commit(); refresh();
  }
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1600); }

  // ------------------------------------------------------------------ share / export
  const b64u = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  async function pack(obj) {
    const data = new TextEncoder().encode(JSON.stringify(obj));
    if (window.CompressionStream) { const cs = new Blob([data]).stream().pipeThrough(new CompressionStream("deflate-raw")); return "z" + b64u(new Uint8Array(await new Response(cs).arrayBuffer())); }
    return "j" + b64u(data);
  }
  async function unpack(s) {
    const raw = unb64u(s.slice(1));
    if (s[0] === "z") { const ds = new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw")); return JSON.parse(await new Response(ds).text()); }
    return JSON.parse(new TextDecoder().decode(raw));
  }
  async function share() {
    const used = usedImageIds(), linked = {};
    for (const id of used) { const r = MEM[id]; if (r && !r.blob) linked[id] = { t: r.title, s: r.sub, p: r.port, l: r.land }; }
    const o = { ...S, linked, selected: null, preview: false, brand: { ...S.brand, logo: S.brand.logo && S.brand.logo.length < 3000 ? S.brand.logo : null } };
    const url = location.origin + location.pathname + "#s=" + (await pack(o));
    try { await navigator.clipboard.writeText(url); toast("Share link copied"); } catch { prompt("Copy this link", url); }
    if ([...used].some((id) => MEM[id] && MEM[id].blob) || (S.brand.logo && !o.brand.logo)) toast("Link copied · uploaded images and logos aren't in links, so use Export to send them");
  }
  const toDataUrl = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  async function exportJson() {
    const out = { app: S.brand.name, generatedBy: "QP OTT App Builder", designSystem: "QP OTT Components (Figma) · https://qp-ott-repo.vercel.app", brand: { preset: S.brand.preset, name: S.brand.name, color: S.brand.color }, appearance: S.appearance, treatment: S.treatment, navigation: S.nav,
      pages: S.pages.map((p) => ({ name: p.name, inNavigation: p.inNav, components: p.blocks.map(({ id, seed, ...rest }) => ({ component: BLOCKS[rest.kind].label, figma: BLOCKS[rest.kind].figma, ...rest })) })) };
    const used = usedImageIds(), recs = (await idb.all()).filter((r) => used.has(r.id));
    out.images = {};
    for (const r of recs) out.images[r.id] = r.blob ? { title: r.title, w: r.w, h: r.h, data: await toDataUrl(r.blob) } : { title: r.title, sub: r.sub, port: r.port, land: r.land };
    out.builderState = { ...S, selected: null, preview: false };
    const blob = new Blob([JSON.stringify(out, null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = (S.brand.name || "app").replace(/[^\w-]+/g, "-").toLowerCase() + "-app.json"; a.click();
    toast(recs.length ? `App downloaded with ${recs.length} image${recs.length > 1 ? "s" : ""} · open it later with Import` : "App downloaded · open it later with Import");
  }
  async function importJson(file) {
    try {
      const o = JSON.parse(await file.text());
      if (!o.builderState || !o.builderState.pages) throw new Error("not an app file");
      for (const [id, im] of Object.entries(o.images || {})) {
        if (R.IMG.byId[id]) continue;
        const rec = im.data ? { id, blob: await (await fetch(im.data)).blob(), title: im.title || "", w: im.w, h: im.h } : { id, title: im.title || "", sub: im.sub || "", port: im.port || "", land: im.land || "" };
        await idb.put(rec); registerImg(rec);
      }
      S = { ...fresh(), ...o.builderState, selected: null, preview: false }; commit(); renderAll();
      toast(`Opened ${S.brand.name || "app"}`);
    } catch { toast("That file isn't an App Builder export"); }
  }

  // ------------------------------------------------------------------ events
  function bind() {
    document.addEventListener("click", (e) => {
      const t = e.target.closest("button, [data-sel], .blk, .pg, label.sw") || e.target;
      if (t.dataset.device) { S.device = t.dataset.device; S.zoom = "fit"; commit(); renderAll(); return; }
      if (t.id === "oriBtn") { S.orientation = S.orientation === "portrait" ? "landscape" : "portrait"; commit(); renderAll(); return; }
      if (t.closest && t.closest("#appearSeg") && t.dataset.v) { S.appearance = t.dataset.v; commit(); renderAll(); return; }
      if (t.dataset.page) { S.pageId = t.dataset.page; S.selected = null; commit(); renderAll(); $("#screen .app-main") && ($("#screen .app-main").scrollTop = 0); return; }
      if (t.dataset.add) { addBlock(t.dataset.add); return; }
      if (t.dataset.sel) { S.selected = t.dataset.sel; refresh(); const el = $(`#screen .blk[data-id="${S.selected}"]`); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(positionOverlay, 350); return; }
      if (t.dataset.act) { act(t.dataset.act); return; }
      if (t.dataset.shuffle) { const b = sel(); if (b) { b.seed = (b.seed + 3 + Math.floor(Math.random() * 7)) % 24; commit(); refresh(); } return; }
      if (t.dataset.nav) { S.nav[t.dataset.nav] = t.dataset.v; commit(); refresh(); return; }
      if (t.dataset.brand) { const k = t.dataset.brand; S.brand = { ...S.brand, preset: k, ...(k === "custom" ? { theme: "quickplay-base", name: S.brand.preset === "custom" ? S.brand.name : BRANDS.custom.name, color: S.brand.preset === "custom" ? S.brand.color : BRANDS.custom.color, mark: "letter" } : clone(BRANDS[k])) }; commit(); renderAll(); return; }
      if (t.dataset.k && t.closest(".seg")) { const b = sel(); const p = b && BLOCKS[b.kind].props.find((x) => x.key === t.dataset.k); const opts = p && (typeof p.options === "function" ? p.options(ctx()) : p.options); const raw = t.dataset.v; const v = opts && typeof opts[0] === "number" ? Number(raw) : raw; setProp(t.dataset.k, v); return; }
      if (t.id === "newPage") { menuOpen = !menuOpen; renderPages(); return; }
      if (t.dataset.newpage) return addPage(t.dataset.newpage);
      if (menuOpen && !e.target.closest("#newMenu")) { menuOpen = false; renderPages(); }
      if (t.dataset.pageChrome) { page().chrome = t.dataset.pageChrome === "auto" ? undefined : t.dataset.pageChrome; commit(); refresh(); return; }
      if (t.dataset.imgAct) {
        const b = sel(); if (!b) return; const ids = (b.images || []).filter((id) => R.IMG.byId[id]), i = Number(t.dataset.i), a = t.dataset.imgAct;
        if (a === "del") ids.splice(i, 1);
        if (a === "left" && i > 0) [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]];
        if (a === "right" && i < ids.length - 1) [ids[i + 1], ids[i]] = [ids[i], ids[i + 1]];
        if (a === "clear") ids.length = 0;
        if (a === "title") { const im = R.IMG.byId[ids[i]], v = prompt("Title shown on the card", im.title || ""); if (v == null) return; im.title = v.trim(); const rec = MEM[ids[i]]; if (rec) { rec.title = im.title; idb.put(rec); } renderCanvas(); toast("Title updated"); return; }
        b.images = ids; commit(); refresh(); return;
      }
      if (t.dataset.libAdd) { const b = sel(); if (!b || !BLOCKS[b.kind].props.some((p) => p.type === "images")) { toast("Select a hero, rail, grid or detail on the screen first"); return; } b.images = [...(b.images || []), t.dataset.libAdd]; commit(); refresh(); toast("Image added to " + BLOCKS[b.kind].label); return; }
      if (t.dataset.libDel) { S.library = (S.library || []).filter((id) => id !== t.dataset.libDel); commit(); refresh(); return; }
      if (t.id === "libClear") { S.library = []; commit(); refresh(); toast("Library cleared · Ctrl+Z to undo"); return; }
      if (t.id === "importBtn") { $("#importIn").click(); return; }
      if (t.id === "sheetOpen") { $("#sheetDlg").hidden = false; sheetMsg(""); setTimeout(() => $("#sheetUrl").focus(), 50); return; }
      if (t.id === "sheetClose" || t.id === "sheetDlg") { $("#sheetDlg").hidden = true; return; }
      if (t.id === "sheetGo") { importSheet($("#sheetUrl").value.trim()); return; }
      if (t.id === "pageUp" || t.id === "pageDown") { const i = S.pages.indexOf(page()), j = i + (t.id === "pageUp" ? -1 : 1); if (j < 0 || j >= S.pages.length) return; [S.pages[i], S.pages[j]] = [S.pages[j], S.pages[i]]; commit(); refresh(); return; }
      if (t.id === "dupPage") { const p = page(), c2 = { ...clone(p), id: "p" + uid(), name: uniqueName(p.name + " copy") }; c2.blocks.forEach((b) => (b.id = uid())); S.pages.splice(S.pages.indexOf(p) + 1, 0, c2); S.pageId = c2.id; S.selected = null; commit(); renderAll(); toast("Page duplicated"); return; }
      if (t.id === "delPage") { const p = page(); if (!p) return; const i = S.pages.indexOf(p); S.pages.splice(i, 1); S.pageId = (S.pages[i] || S.pages[i - 1] || {}).id || null; S.selected = null; commit(); renderAll(); toast("Page deleted · Ctrl+Z to undo"); return; }
      if (t.id === "clearPage") { page().blocks = []; S.selected = null; commit(); refresh(); toast("Page cleared · Ctrl+Z to undo"); return; }
      if (t.id === "resetPage") { const p = page(); if (TEMPLATES[p.kind]) { const tpl = TEMPLATES[p.kind](); p.blocks = tpl.blocks; S.selected = null; commit(); refresh(); toast("Page reset"); } return; }
      if (t.id === "logoClear") { S.brand.logo = null; commit(); refresh(); return; }
      if (t.id === "undoBtn") return undo();
      if (t.id === "redoBtn") return redo();
      if (t.id === "previewBtn") { S.preview = !S.preview; S.selected = S.preview ? null : S.selected; renderAll(); return; }
      if (t.id === "shareBtn") return share();
      if (t.id === "exportBtn") return exportJson();
      if (t.id === "zoomBtn") { const z = ["fit", "0.5", "0.75", "1"]; S.zoom = z[(z.indexOf(S.zoom) + 1) % z.length]; fit(); positionOverlay(); return; }
      if (t.id === "resetAll") { if (!S.pages.length) return; S.pages = []; S.pageId = null; S.selected = null; commit(); renderAll(); toast("All pages cleared · Ctrl+Z to undo"); return; }
      if (t.id === "helpBtn" || t.id === "helpClose") { $("#help").hidden = !$("#help").hidden; return; }
      // canvas selection
      const blk = e.target.closest("#screen .blk");
      if (blk && !S.preview) { S.selected = blk.dataset.id; refresh(); return; }
      if (e.target.closest("#stage") && !e.target.closest("#screen .blk") && !e.target.closest("#selbox")) { if (S.selected) { S.selected = null; refresh(); } }
    });
    document.addEventListener("input", (e) => {
      const t = e.target;
      if (t.dataset.k && t.type === "range") { t.nextElementSibling.textContent = t.value; const b = sel(); if (b) { b[t.dataset.k] = Number(t.value); renderCanvas(); renderLayers(); } return; }
      if (t.dataset.k && (t.type === "text" || t.tagName === "TEXTAREA")) { const b = sel(); if (b) { b[t.dataset.k] = t.value; renderCanvas(); renderLayers(); } return; }
      if (t.dataset.pageK === "name") { page().name = t.value; renderPages(); renderCanvas(); return; }
      if (t.dataset.brandK) { let v = t.value; if (t.dataset.brandK === "color" && !/^#[0-9a-f]{6}$/i.test(v)) return; S.brand[t.dataset.brandK] = v; if (t.type === "color") { const tx = t.parentNode.querySelector('input[type="text"]'); if (tx) tx.value = v; } renderCanvas(); return; }
    });
    document.addEventListener("change", (e) => {
      const t = e.target;
      if (t.dataset.k && t.type === "checkbox") return setProp(t.dataset.k, t.checked);
      if (t.dataset.k && t.tagName === "SELECT") return setProp(t.dataset.k, t.value);
      if (t.dataset.k && (t.type === "range" || t.type === "text" || t.tagName === "TEXTAREA")) { commit(); refresh(); return; }
      if (t.dataset.pageK === "inNav") { page().inNav = t.checked; commit(); refresh(); return; }
      if (t.dataset.pageK === "name" || t.dataset.brandK) { commit(); refresh(); return; }
      if (t.id === "brandSel") { $(`[data-brand="${t.value}"]`) ? $(`[data-brand="${t.value}"]`).click() : (() => { S.brand = { ...S.brand, preset: t.value, ...clone(BRANDS[t.value]) }; commit(); renderAll(); })(); return; }
      if (t.id === "treatSel") { S.treatment = t.value; commit(); renderAll(); return; }
      if (t.dataset.upload && t.files.length) { uploadImages(t.files, t.dataset.upload === "library" ? "library" : S.selected); t.value = ""; return; }
      if (t.id === "sheetFile" && t.files[0]) { importSheet(t.files[0]); t.value = ""; return; }
      if (t.id === "importIn" && t.files[0]) { importJson(t.files[0]); t.value = ""; return; }
      if (t.id === "logoIn" && t.files[0]) { const f = t.files[0]; if (f.size > 400000) { toast("Logo too large (max 400 KB)"); return; } const r = new FileReader(); r.onload = () => { S.brand.logo = r.result; commit(); refresh(); }; r.readAsDataURL(f); }
    });
    // drag & drop: library -> canvas/layers, layers reorder
    let drag = null;
    document.addEventListener("dragstart", (e) => { const lib = e.target.closest("[data-add]"), ly = e.target.closest(".ly"); if (lib) drag = { add: lib.dataset.add }; else if (ly) drag = { move: Number(ly.dataset.idx) }; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "x"); });
    document.addEventListener("dragover", (e) => { if (!drag) return; const ly = e.target.closest(".ly"), blk = e.target.closest("#screen .blk"); if (ly || blk || e.target.closest("#layers") || e.target.closest("#stage")) { e.preventDefault(); $$(".drop-before").forEach((x) => x.classList.remove("drop-before")); (ly || blk) && (ly || blk).classList.add("drop-before"); } });
    document.addEventListener("drop", (e) => {
      if (!drag) return; e.preventDefault(); $$(".drop-before").forEach((x) => x.classList.remove("drop-before"));
      if (!page()) { if (drag.add) addBlock(drag.add); drag = null; return; }
      const p = page(), ly = e.target.closest(".ly"), blk = e.target.closest("#screen .blk");
      let at = ly ? Number(ly.dataset.idx) : blk ? p.blocks.findIndex((b) => b.id === blk.dataset.id) : p.blocks.length;
      if (drag.add) addBlock(drag.add, at);
      else if (drag.move != null) { const [m] = p.blocks.splice(drag.move, 1); if (drag.move < at) at -= 1; p.blocks.splice(at, 0, m); S.selected = m.id; commit(); refresh(); }
      drag = null;
    });
    const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes("Files");
    document.addEventListener("dragover", (e) => { if (!hasFiles(e)) return; const blk = e.target.closest("#screen .blk"), lib = e.target.closest("#imgLibSec"); $$(".drop-files").forEach((x) => x.classList.remove("drop-files")); const tgt = blk || lib; if (tgt) { e.preventDefault(); tgt.classList.add("drop-files"); } }, true);
    document.addEventListener("drop", (e) => {
      if (!hasFiles(e)) return; $$(".drop-files").forEach((x) => x.classList.remove("drop-files"));
      const blk = e.target.closest("#screen .blk"), lib = e.target.closest("#imgLibSec"); if (!blk && !lib) return;
      e.preventDefault(); e.stopPropagation();
      if (lib) return uploadImages(e.dataTransfer.files, "library");
      const b = page().blocks.find((x) => x.id === blk.dataset.id);
      if (!BLOCKS[b.kind].props.some((p) => p.type === "images")) { toast(BLOCKS[b.kind].label + " has no images"); return; }
      S.selected = b.id; uploadImages(e.dataTransfer.files, b.id);
    }, true);
    document.addEventListener("dragleave", (e) => { if (hasFiles(e) && !e.relatedTarget) $$(".drop-files").forEach((x) => x.classList.remove("drop-files")); });
    document.addEventListener("dragend", () => { drag = null; $$(".drop-before").forEach((x) => x.classList.remove("drop-before")); });
    document.addEventListener("keydown", (e) => {
      const typing = /input|textarea|select/i.test(document.activeElement.tagName);
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
      if (typing) return;
      if (e.key === "Escape") { if (S.preview) { S.preview = false; renderAll(); } else if (S.selected) { S.selected = null; refresh(); } }
      if (!S.selected) return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); act("del"); }
      if (mod && e.key.toLowerCase() === "d") { e.preventDefault(); act("dup"); }
      if (e.altKey && e.key === "ArrowUp") { e.preventDefault(); act("up"); }
      if (e.altKey && e.key === "ArrowDown") { e.preventDefault(); act("down"); }
    });
    window.addEventListener("resize", () => { fit(); positionOverlay(); });
    $("#stage").addEventListener("scroll", positionOverlay);
  }

  // ------------------------------------------------------------------ boot
  async function boot() {
    let loaded = null;
    const m = /#s=([\w-]+)/.exec(location.hash);
    if (m) { try { loaded = await unpack(m[1]); history.replaceState(null, "", location.pathname); } catch { /* bad link */ } }
    if (!loaded) { try { loaded = JSON.parse(store.get("state") || "null"); } catch { loaded = null; } }
    S = loaded && loaded.v === 1 && loaded.pages ? { ...fresh(), ...loaded, selected: null, preview: false } : fresh();
    try { for (const rec of await idb.all()) registerImg(rec); } catch { /* no stored images */ }
    try { // Quickplay demo catalogue: real artwork instead of abstract samples until you add your own
      const c = await (await fetch("/studio/defaults/catalog.json")).json();
      for (const t of c.titles) R.IMG.byId["demo:" + t.id] = { url: t.port, port: t.port, land: t.land, title: t.title, sub: [t.genres && t.genres[0], t.rating].filter(Boolean).join(" · "), description: t.description, genres: t.genres, rating: t.rating, w: 2, h: 3 };
      R.IMG.defaults = c.titles.map((t) => "demo:" + t.id);
    } catch { /* offline: abstract samples */ }
    if (S.linked) { for (const [id, r] of Object.entries(S.linked)) if (!R.IMG.byId[id]) { const rec = { id, title: r.t || "", sub: r.s || "", port: r.p || "", land: r.l || "" }; registerImg(rec); idb.put(rec); } delete S.linked; }
    lastSnap = snapshot();
    bind(); renderAll();
    if (!store.get("seenHelp")) { $("#help").hidden = false; store.set("seenHelp", "1"); }
    if (document.fonts) document.fonts.ready.then(() => { fit(); positionOverlay(); });
  }
  boot();
})();
