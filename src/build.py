"""Builds bomb-timer.github.io from src/pages.json.

Usage:  python -I src/build.py            (from the repo root, or any folder)
Writes: index.html, <slug>/index.html, 404.html, sitemap.xml, robots.txt, llms.txt, sw.js,
        manifest.webmanifest; updates src/lastmod.json (a page's date changes only when its HTML changes).
"""
import hashlib, html, json, re, sys, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
SITE = "https://bomb-timer.github.io"
PNP = "https://passandplaygames.com"
TODAY = datetime.date.today().isoformat()
AUTHOR = "Dhaval Patel"
ORG_ID = PNP + "/#organization"
INDEXNOW_KEY = "6f1c2b9e8d4a47f3b5e0c7a9d2f81e64"

LENGTHS = [(10, "10 sec"), (15, "15 sec"), (30, "30 sec"), (45, "45 sec"), (60, "1 min"), (120, "2 min"), (180, "3 min"),
           (240, "4 min"), (300, "5 min"), (360, "6 min"), (480, "8 min"), (600, "10 min"), (900, "15 min"),
           (1200, "20 min"), (1800, "30 min"), (3600, "1 hour")]


def length_slug(sec):
    if sec < 60:
        return f"{sec}-second-bomb-timer"
    if sec == 3600:
        return "1-hour-bomb-timer"
    return f"{sec // 60}-minute-bomb-timer"


ACTIVITIES = [
    ("hot-potato-timer", "Hot potato", dict(t=30, mode="hidden", bomb="potato", world="kitchen", force=1)),
    ("dynamite-timer", "Dynamite", dict(t=60, bomb="dynamite", world="canyon", force=1)),
    ("classroom-timer", "Classroom", dict(t=300, bomb="classic", world="classroom", force=1)),
    ("cleanup-timer", "Clean up", dict(t=300, bomb="classic", world="classroom", force=1)),
    ("quiz-timer", "Quiz", dict(t=30)),
    ("transition-timer", "Transition", dict(t=120)),
    ("minute-to-win-it-timer", "Minute to Win It", dict(t=60, bomb="cherry", world="party", force=1)),
    ("halloween-timer", "Halloween", dict(t=300, bomb="pumpkin", world="haunted", force=1)),
    ("christmas-timer", "Christmas", dict(t=300, bomb="ornament", world="snowy", force=1)),
]
INFO = {"faq": "FAQ", "about": "About", "contact": "Contact", "privacy": "Privacy", "terms": "Terms"}

CONFIG = {"": dict(t=30, keep=1)}
for s, _ in LENGTHS:
    CONFIG[length_slug(s)] = dict(t=s)
for slug, _, c in ACTIVITIES:
    CONFIG[slug] = c

FEATURES = ["Preset and custom countdown times from 5 seconds to 60 minutes", "Hidden random fuse mode for pass-the-bomb games",
            "8 cartoon bomb characters with reacting faces", "10 animated backgrounds", "Ticking that speeds up and an explosion with sound",
            "Full screen and keyboard shortcuts", "Share links that carry the time", "Works offline and can be added to the home screen"]
SAME_AS = ["https://github.com/Pass-And-Play-Games", "https://bsky.app/profile/passandplaygames.bsky.social",
           "https://www.linkedin.com/company/144087571/", "https://play.google.com/store/apps/details?id=com.passandplaygames"]

e = lambda s: html.escape(s, quote=True)


def url_of(slug):
    return f"{SITE}/{slug}/" if slug else f"{SITE}/"


def path_of(slug):
    return f"/{slug}/" if slug else "/"


def vhash(p):
    return hashlib.sha1(p.read_bytes()).hexdigest()[:10]


def strip_tags(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


ICON = {
    "reset": '<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    "bomb": '<circle cx="10" cy="14" r="7" fill="currentColor"/><path d="M14 8l2-2M17 3l1 2M20 6l-2 1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    "world": '<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 16l5-5 4 4 3-3 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    "more": '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    "link": '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    "chat": '<path d="M4 20l1.5-4A8 8 0 1 1 9 19.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    "share": '<path d="M12 3v12M7 8l5-5 5 5M5 14v5h14v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
}


def svg(name, cls="ic"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{ICON[name]}</svg>'


APP_HTML = f"""<section class="app" id="app" aria-label="Bomb timer">
  <div class="modes" role="group" aria-label="Timer mode">
    <button type="button" id="mTimer" aria-pressed="true">Timer</button>
    <button type="button" id="mHidden" aria-pressed="false">Hidden fuse</button>
  </div>
  <div class="stage idle" id="stage" data-ex="calm" data-heat="calm">
    <div class="world" id="world"></div>
    <button type="button" class="bomb" id="bomb" aria-label="Start the timer"></button>
    <canvas class="fx" id="fx" aria-hidden="true"></canvas>
    <div class="flash" aria-hidden="true"></div>
    <div class="boomword" aria-hidden="true"><b>BOOM!</b></div>
    <div class="end" id="end" hidden>
      <p class="end-t">BOOM! Time's up</p>
      <p class="end-s" id="endSub"></p>
      <div class="end-b">
        <button type="button" class="btn go" id="again">Run again</button>
        <button type="button" class="btn" id="change">Change time</button>
      </div>
      <div class="end-share">
        <button type="button" class="btn" data-share="copy">{svg("link")}Copy link</button>
        <button type="button" class="btn" data-share="wa">{svg("chat")}WhatsApp</button>
      </div>
    </div>
    <p class="hint" id="hint">Tap the bomb to start</p>
    <noscript><p class="hint">Turn on JavaScript to run the timer.</p></noscript>
  </div>
  <div class="chips" id="presets" role="group" aria-label="Timer length"></div>
  <div class="chips" id="ranges" role="group" aria-label="Random fuse range" hidden></div>
  <form class="custom" id="customT" hidden novalidate>
    <label>Minutes <input type="number" id="cMin" inputmode="numeric" min="0" max="60" value="0"></label>
    <label>Seconds <input type="number" id="cSec" inputmode="numeric" min="0" max="59" value="45"></label>
    <button type="submit" class="btn">Set time</button>
    <p class="msg" id="cMsg" role="alert"></p>
  </form>
  <form class="custom" id="customR" hidden novalidate>
    <label>Shortest (seconds) <input type="number" id="rMin" inputmode="numeric" min="5" max="3600" value="20"></label>
    <label>Longest (seconds) <input type="number" id="rMax" inputmode="numeric" min="5" max="3600" value="60"></label>
    <button type="submit" class="btn">Set range</button>
    <p class="msg" id="rMsg" role="alert"></p>
  </form>
  <div class="row main" id="mainRow">
    <button type="button" class="btn" id="minus" aria-label="Minus 30 seconds">−30 s</button>
    <button type="button" class="btn go" id="go">Start</button>
    <button type="button" class="btn" id="plus" aria-label="Plus 30 seconds">+30 s</button>
  </div>
  <div class="row tools">
    <button type="button" class="btn tool" id="reset">{svg("reset")}<span>Reset</span></button>
    <button type="button" class="btn tool" id="sound" aria-label="Sound: loud"><svg class="ic" id="sndIc" viewBox="0 0 24 24" aria-hidden="true" focusable="false"></svg><span id="sndTx">Sound</span></button>
    <button type="button" class="btn tool" id="pickBomb">{svg("bomb")}<span>Bomb</span></button>
    <button type="button" class="btn tool" id="pickWorld">{svg("world")}<span>World</span></button>
    <button type="button" class="btn tool" id="more">{svg("more")}<span>Settings</span></button>
  </div>
  <p class="sr" id="live" aria-live="polite"></p>
  <dialog id="dlgBomb" aria-labelledby="dlgBombH"><div class="dlg-h"><h2 id="dlgBombH">Choose a bomb</h2><button type="button" class="x" data-close aria-label="Close">✕</button></div>
    <div class="dlg-b"><div class="grid" id="charGrid"></div></div></dialog>
  <dialog id="dlgWorld" aria-labelledby="dlgWorldH"><div class="dlg-h"><h2 id="dlgWorldH">Choose a world</h2><button type="button" class="x" data-close aria-label="Close">✕</button></div>
    <div class="dlg-b"><div class="grid" id="worldGrid"></div></div></dialog>
  <dialog id="dlgSet" aria-labelledby="dlgSetH"><div class="dlg-h"><h2 id="dlgSetH">Settings</h2><button type="button" class="x" data-close aria-label="Close">✕</button></div>
    <div class="dlg-b">
      <div class="share3">
        <button type="button" class="btn tool" data-share="copy">{svg("link")}<span>Copy link</span></button>
        <button type="button" class="btn tool" data-share="wa">{svg("chat")}<span>WhatsApp</span></button>
        <button type="button" class="btn tool" data-share="native" id="nativeShare">{svg("share")}<span>Share</span></button>
      </div>
      <div class="setrow" id="rowFs"><span>Full screen</span><button type="button" class="sw" role="switch" id="swFs" aria-checked="false" aria-label="Full screen"></button></div>
      <div class="setrow" id="rowAuto"><span>Full screen on start</span><button type="button" class="sw" role="switch" id="swAuto" aria-checked="false" aria-label="Full screen on start"></button></div>
      <div class="setrow"><span>Motion<small>Off: no shaking, still backgrounds, no particles</small></span><button type="button" class="sw" role="switch" id="swMotion" aria-checked="true" aria-label="Motion"></button></div>
      <div class="setrow"><span>Lite mode<small>Fewer particles for older devices</small></span><div class="seg" id="segLite" role="group" aria-label="Lite mode"><button type="button" data-v="auto">Auto</button><button type="button" data-v="on">On</button><button type="button" data-v="off">Off</button></div></div>
      <div class="setrow"><span>Add to home screen<small id="installTip">On iPhone: Share, then Add to Home Screen. Works offline after the first visit.</small></span><button type="button" class="btn" id="installBtn" hidden>Install</button></div>
      <p class="keys"><kbd>Space</kbd> start / pause · <kbd>R</kbd> reset · <kbd>F</kbd> full screen · <kbd>Esc</kbd> close</p>
    </div></dialog>
  <p class="toast" id="toast" role="status" hidden></p>
</section>"""


def head(p, cfg, css, extra_ld):
    slug, url = p["slug"], url_of(p["slug"])
    robots = "noindex, follow" if p.get("noindex") else "index, follow, max-image-preview:large"
    lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False, separators=(",", ":"))}</script>\n' for x in extra_ld)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(p["title"])}</title>
<meta name="description" content="{e(p["description"])}">
{"" if p.get("noindex") else f'<link rel="canonical" href="{url}">'}
<meta name="robots" content="{robots}">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://*.clarity.ms https://c.bing.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.clarity.ms https://c.bing.com; connect-src 'self' https://*.clarity.ms https://c.bing.com; base-uri 'self'; form-action 'self'; object-src 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#0d0e12">
<meta name="author" content="{AUTHOR}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bomb Timer">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="{e(p.get("og_title") or p["h1"])}">
<meta property="og:description" content="{e(p["description"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A cartoon bomb with a burning fuse and a digital countdown on its body">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<script src="/assets/clarity.js" async></script>
{lds}<style>{css}</style>
</head>"""


def crumbs_html(p):
    if not p["slug"]:
        return ""
    return f'<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Bomb Timer</a> › <span aria-current="page">{e(p["crumb"])}</span></nav>'


CUR = ' aria-current="page"'


def length_grid(cur):
    items = "".join(f'<li><a href="{path_of(length_slug(s))}" data-t="{s}"{CUR if length_slug(s) == cur else ""}>{lab}</a></li>' for s, lab in LENGTHS)
    return f'<ul class="linkgrid">{items}</ul>'


def activity_grid(cur):
    items = "".join(f'<li><a href="{path_of(s)}"{CUR if s == cur else ""}>{e(n)} timer</a></li>' for s, n, _ in ACTIVITIES)
    return f'<ul class="linkgrid">{items}</ul>'


def footer():
    return f"""<footer>
  <p>Bomb Timer is a free countdown tool made by {AUTHOR}. Free, with no ads and no sign-up.</p>
  <nav aria-label="Site"><a href="/">Bomb timer</a><a href="/faq/">FAQ</a><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav>
  <nav aria-label="More free games"><span class="navlbl">More free games:</span><a href="{PNP}/">Pass and Play Games</a><a href="https://chess.passandplaygames.com/">Chess Pass and Play</a><a href="https://checkers-pass-and-play.netlify.app/">Checkers Pass &amp; Play</a></nav>
</footer>"""


def page_html(p, css, vers):
    slug = p["slug"]
    cfg = CONFIG.get(slug)
    is_tool = cfg is not None
    url = url_of(slug)
    ld = []
    org = {"@type": "Organization", "@id": ORG_ID, "name": "Pass and Play Games", "url": PNP + "/",
           "logo": "https://pass-and-play-games.github.io/logo.png", "email": "contact@passandplaygames.com", "sameAs": SAME_AS,
           "founder": {"@type": "Person", "name": AUTHOR}}
    if not slug:
        ld.append({"@context": "https://schema.org", "@graph": [
            {"@type": "WebSite", "@id": SITE + "/#website", "name": "Bomb Timer", "alternateName": "bomb-timer.github.io", "url": SITE + "/",
             "inLanguage": "en", "publisher": {"@id": ORG_ID}}, org]})
    if is_tool:
        ld.append({"@context": "https://schema.org", "@type": "WebApplication", "@id": url + "#app", "name": p["h1"], "url": url,
                   "description": p["description"], "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any",
                   "browserRequirements": "Requires JavaScript", "isAccessibleForFree": True, "inLanguage": "en",
                   "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "image": SITE + "/og.png", "screenshot": SITE + "/og.png",
                   "featureList": FEATURES, "publisher": {"@id": ORG_ID} if slug else org, "author": {"@type": "Person", "name": AUTHOR}})
    if slug in ("about", "contact"):
        ld.append({"@context": "https://schema.org", "@type": "AboutPage" if slug == "about" else "ContactPage", "name": p["h1"], "url": url, "mainEntity": org})
    if slug:
        ld.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Bomb Timer", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": p["crumb"], "item": url}]})
    if p.get("faqs"):
        ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}} for f in p["faqs"]]})

    data = ""
    if is_tool:
        attrs = {"t": cfg.get("t", 30), "mode": cfg.get("mode", "timer"), "bomb": cfg.get("bomb", "classic"), "world": cfg.get("world", "")}
        data = " ".join(f'data-{k}="{v}"' for k, v in attrs.items() if v != "")
        if cfg.get("force"):
            data += ' data-force="1"'
        if cfg.get("keep"):
            data += ' data-keep-time="1"'

    sections = "".join(f'<h2>{e(s["h2"])}</h2>\n{s["html"]}\n' for s in p.get("sections", []))
    faq_title = "Frequently asked questions" if slug == "faq" else f"{p['crumb'] if slug else 'Bomb timer'} questions"
    faqs = ""
    if p.get("faqs"):
        faqs = f'<section class="faq"><h2>{e(faq_title)}</h2>' + "".join(f'<h3>{e(f["q"])}</h3><p>{e(f["a"])}</p>' for f in p["faqs"]) + "</section>"
    lengths = f'<h2 id="lengths">Bomb timer lengths</h2><p>Every length opens with the timer already set. You can still pick any time from 5 seconds to an hour.</p>{length_grid(slug)}' if is_tool else ""
    acts = f'<h2>Timers for activities</h2>{activity_grid(slug)}' if is_tool or slug == "faq" else ""
    byline = f'<p class="byline">By {AUTHOR}, <a href="/about/">Pass and Play Games</a> · Updated <time datetime="{p["_lastmod"]}">{datetime.date.fromisoformat(p["_lastmod"]).strftime("%-d %B %Y") if sys.platform != "win32" else datetime.date.fromisoformat(p["_lastmod"]).strftime("%#d %B %Y")}</time></p>'
    scripts = f'<script src="/assets/art.js?v={vers["art"]}" defer></script>\n<script src="/assets/app.js?v={vers["app"]}" defer></script>' if is_tool else ""
    return head(p, cfg, css, ld) + f"""
<body {data}>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="brand" href="/"><img src="/favicon.svg" alt="" width="28" height="28"><span class="bt">Bomb Timer<small>by Dhaval Patel</small></span></a>
  <nav class="topnav" aria-label="Main"><a class="opt" href="/#lengths">Lengths</a><a href="/hot-potato-timer/">Hot potato</a><a href="/faq/">FAQ</a></nav>
</header>
<main id="main">
{crumbs_html(p)}
<h1>{e(p["h1"])}</h1>
{APP_HTML if is_tool else ""}
<article class="text">
<p class="lede">{e(p["lede"])}</p>
{byline}
{lengths if slug else ""}
{sections}
{lengths if not slug else ""}
{faqs}
{acts}
</article>
</main>
{footer()}
{scripts}
</body>
</html>
"""


def page_404(css):
    p = {"slug": "404", "title": "Page not found | Bomb Timer", "description": "This page does not exist. Go back to the free online bomb timer.", "h1": "Page not found", "noindex": True}
    return head(p, None, css, []) + f"""
<body>
<header class="top"><a class="brand" href="/"><img src="/favicon.svg" alt="" width="28" height="28"><span class="bt">Bomb Timer<small>by Dhaval Patel</small></span></a></header>
<main id="main"><h1>Page not found</h1>
<article class="text"><p class="lede">That address doesn't exist. Try one of these instead.</p>
<p><a href="/">Bomb timer home</a> · <a href="/5-minute-bomb-timer/">5 minute bomb timer</a> · <a href="/hot-potato-timer/">Hot potato timer</a> · <a href="/faq/">FAQ</a></p>
{length_grid("")}</article></main>
{footer()}
</body>
</html>
"""


def main():
    pages = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else SRC / "pages.json").read_text(encoding="utf-8"))
    css = re.sub(r"\s*\n\s*", "", (SRC / "app.css").read_text(encoding="utf-8"))
    vers = {"art": vhash(ROOT / "assets/art.js"), "app": vhash(ROOT / "assets/app.js")}
    crumbs = {"": "Bomb Timer"}
    for s, lab in LENGTHS:
        crumbs[length_slug(s)] = lab.replace("sec", "second").replace("min", "minute") + " bomb timer"
    crumbs["1-hour-bomb-timer"] = "1 hour bomb timer"
    for s, n, _ in ACTIVITIES:
        crumbs[s] = n + " timer"
    crumbs.update(INFO)
    lm_file = SRC / "lastmod.json"
    lastmod = json.loads(lm_file.read_text()) if lm_file.exists() else {}

    expected = [""] + [length_slug(s) for s, _ in LENGTHS] + [s for s, _, _ in ACTIVITIES] + list(INFO)
    got = [p["slug"] for p in pages]
    missing = [s for s in expected if s not in got]
    if missing:
        print("WARNING missing pages:", missing)

    warn, seen = [], {}
    for p in pages:
        p["crumb"] = crumbs.get(p["slug"], p["h1"])
        for k, lo, hi in (("title", 50, 60), ("description", 120, 155)):
            n = len(p[k])
            if not lo <= n <= hi:
                warn.append(f'{p["slug"] or "home"}: {k} {n} chars')
        for k in ("title", "description", "h1"):
            if p[k] in seen.get(k, {}):
                warn.append(f'DUPLICATE {k}: {p["slug"]} and {seen[k][p[k]]}')
            seen.setdefault(k, {})[p[k]] = p["slug"]
        body = " ".join([p["lede"]] + [s["h2"] + " " + strip_tags(s["html"]) for s in p.get("sections", [])] + [f["q"] + " " + f["a"] for f in p.get("faqs", [])])
        p["_words"] = len(body.split())
        p["_links"] = len(re.findall(r'href="/', " ".join(s["html"] for s in p.get("sections", []))))

    sitemap, out_files = [], []
    for p in pages:
        slug = p["slug"]
        p["_lastmod"] = lastmod.get(slug, {}).get("date", TODAY)
        h = page_html(p, css, vers)
        digest = hashlib.sha1(re.sub(r'<time datetime="[^"]+">[^<]+</time>|\?v=\w+', "", h).encode()).hexdigest()
        if lastmod.get(slug, {}).get("hash") != digest:
            p["_lastmod"] = TODAY
            lastmod[slug] = {"hash": digest, "date": TODAY}
            h = page_html(p, css, vers)
        dest = ROOT / (f"{slug}/index.html" if slug else "index.html")
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(h, encoding="utf-8", newline="\n")
        out_files.append(dest)
        sitemap.append(f"<url><loc>{url_of(slug)}</loc><lastmod>{p['_lastmod']}</lastmod></url>")
        print(f'{(slug or "home"):26} words {p["_words"]:4}  in-text links {p["_links"]:2}  html {len(h.encode())//1024} KB')
    lm_file.write_text(json.dumps(lastmod, indent=1), encoding="utf-8")
    (ROOT / "404.html").write_text(page_404(css), encoding="utf-8", newline="\n")
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(sitemap) + "\n</urlset>\n", encoding="utf-8", newline="\n")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /src/\nDisallow: /docs/\n\nSitemap: {SITE}/sitemap.xml\n", encoding="utf-8", newline="\n")
    (ROOT / f"{INDEXNOW_KEY}.txt").write_text(INDEXNOW_KEY, encoding="utf-8")
    (ROOT / ".nojekyll").write_text("", encoding="utf-8")

    by = {p["slug"]: p for p in pages}
    llms = [f"# Bomb Timer\n\n> A free online bomb timer at {SITE}/ by Pass and Play Games. A cartoon bomb with a burning fuse counts down any time from 5 seconds to 60 minutes and explodes with sound at zero. Hidden fuse mode picks a random secret time for pass-the-bomb and hot potato games.\n",
            "Key facts:\n- Free, no sign-up, no ads, everything unlocked. English only.\n- 8 bomb characters (Classic Bomb, Dynamite, Hot Potato, Pumpkin, Ornament, Cherry Bomb, Robo Bomb, Beach Ball) and 10 animated backgrounds.\n- Presets 0:10 to 10:00, custom 0:05 to 60:00, +/-30 s while running, sound loud/soft/off, full screen, motion and lite settings.\n- Share links carry the time (?t=120), bomb and world. Works offline after the first visit and can be added to the home screen.\n- Not offered: accounts, multiplayer sync between devices, alarms that ring when the browser is closed, other languages.\n",
            "## Timer lengths"] + [f"- [{by[length_slug(s)]['h1']}]({url_of(length_slug(s))})" for s, _ in LENGTHS if length_slug(s) in by] + \
           ["", "## Activity timers"] + [f"- [{by[s]['h1']}]({url_of(s)})" for s, _, _ in ACTIVITIES if s in by] + \
           ["", "## Help", f"- [FAQ]({SITE}/faq/)", f"- [About]({SITE}/about/)", "", "## Related",
            f"- [Pass and Play Games]({PNP}/): free board and party games for one shared phone", f"- [Hot Potato word game]({PNP}/hot-potato)", "- [Chess Pass and Play](https://chess.passandplaygames.com/): chess for two players on one device", "- [Checkers Pass & Play](https://checkers-pass-and-play.netlify.app/): free two-player checkers"]
    (ROOT / "llms.txt").write_text("\n".join(llms) + "\n", encoding="utf-8", newline="\n")

    rel = sorted(set([vhash(f) for f in out_files] + list(vers.values())))
    cache = "bt-" + hashlib.sha1("".join(rel).encode()).hexdigest()[:10]
    (ROOT / "sw.js").write_text(SW.replace("__CACHE__", cache), encoding="utf-8", newline="\n")
    (ROOT / "manifest.webmanifest").write_text(json.dumps({
        "name": "Bomb Timer", "short_name": "Bomb Timer", "description": "Free bomb countdown timer with a burning fuse and a hidden random fuse mode.",
        "start_url": "/", "scope": "/", "display": "standalone", "background_color": "#0d0e12", "theme_color": "#0d0e12",
        "icons": [{"src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
                  {"src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
                  {"src": "/icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, indent=1), encoding="utf-8")
    print("\nCHECKS:" if warn else "\nCHECKS: all titles 50-60, descriptions 120-155, no duplicates")
    for w in warn:
        print("  ", w)


SW = """// Network-first service worker: fresh pages online, cached copy offline. Cache name changes every release.
const CACHE = '__CACHE__';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/', '/favicon.svg']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: r.mode === 'navigate' }).then(m => m || (r.mode === 'navigate' ? caches.match('/') : undefined))));
});
"""

if __name__ == "__main__":
    main()
