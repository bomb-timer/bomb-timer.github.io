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
SCRIPTS = ["vendor/gsap.min.js", "vendor/confetti.browser.js", "art-legacy.js", "art-themes.js", "worlds.js", "worlds-themes.js", "art.js", "fx.js", "ads.js", "app.js"]
CHAR_NAMES = [("classic", "Classic Bomb"), ("dynamite", "Dynamite"), ("potato", "Hot Potato"), ("pumpkin", "Pumpkin"), ("ornament", "Ornament"), ("cherry", "Cherry Bomb"), ("robo", "Robo Bomb"), ("beach", "Beach Ball"), ("disco", "Disco Ball"), ("dice", "Dice Bomb"), ("snowball", "Snowball"), ("egg", "Egg Bomb"), ("clock", "Alarm Clock"), ("tooth", "Tooth Bomb"), ("kettlebell", "Kettlebell")]
WORLD_NAMES = [("night", "Night"), ("classroom", "Classroom"), ("space", "Outer Space"), ("kitchen", "Kitchen"), ("haunted", "Haunted House"), ("snowy", "Snowy Village"), ("party", "Party"), ("beach", "Beach"), ("canyon", "Desert Canyon"), ("plain", "Plain"), ("newyear", "Midnight Fireworks"), ("gameroom", "Game Night"), ("gym", "Gym"), ("bathroom", "Bathroom"), ("lab", "Secret Lab")]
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
    ("minute-to-win-it-timer", "Minute to Win It", dict(t=60, bomb="cherry", world="party", sound="party", force=1)),
    ("halloween-timer", "Halloween", dict(t=300, bomb="pumpkin", world="haunted", sound="spooky", force=1)),
    ("christmas-timer", "Christmas", dict(t=300, bomb="ornament", world="snowy", sound="bells", force=1)),
    ("new-years-countdown-timer", "New Year countdown", dict(t=60, bomb="disco", world="newyear", sound="party", force=1, midnight=1)),
    ("game-timer", "Game", dict(t=60, bomb="dice", world="gameroom", sound="arcade", force=1)),
    ("party-timer", "Party", dict(t=60, bomb="beach", world="party", sound="party", force=1)),
    ("summer-timer", "Summer", dict(t=300, bomb="beach", world="beach", sound="bubbles", force=1)),
    ("winter-timer", "Winter", dict(t=300, bomb="snowball", world="snowy", sound="bells", force=1)),
    ("kitchen-timer", "Kitchen", dict(t=600, bomb="potato", world="kitchen", sound="kitchen", force=1)),
    ("egg-timer", "Egg", dict(t=360, bomb="egg", world="kitchen", sound="kitchen", force=1)),
    ("time-bomb-timer", "Time bomb", dict(t=600, bomb="clock", world="lab", sound="digital", force=1)),
    ("toothbrush-timer", "Toothbrush", dict(t=120, bomb="tooth", world="bathroom", sound="bubbles", force=1)),
    ("workout-timer", "Workout", dict(t=60, bomb="kettlebell", world="gym", sound="whistle", force=1)),
]
INFO = {"faq": "FAQ", "about": "About", "contact": "Contact", "privacy": "Privacy", "terms": "Terms"}

CONFIG = {"": dict(t=30, keep=1)}
for s, _ in LENGTHS:
    CONFIG[length_slug(s)] = dict(t=s)
for slug, _, c in ACTIVITIES:
    CONFIG[slug] = c

FEATURES = ["Preset and custom countdown times from 5 seconds to 60 minutes", "Hidden random fuse mode for hot potato and pass-the-bomb games",
            "15 cartoon bomb characters whose faces go from calm to panic", "15 animated backgrounds", "9 sound themes, from classic ticking to jingle bells", "Ticking that speeds up at halfway and in the last 10 seconds",
            "A big 5-4-3-2-1 countdown and a cartoon explosion with sound", "Full screen with buttons that hide while the timer runs",
            "Keyboard shortcuts: Space, R and F", "Share links that carry the time, bomb and background", "Works offline and can be added to the home screen"]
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


ICON = {  # Tabler Icons 3.53.0 (MIT), outline
    "reset": "<path d=\"M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4\" /> <path d=\"M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4\" />",
    "bomb": "<path d=\"M15.349 5.349l3.301 3.301a1.2 1.2 0 0 1 0 1.698l-.972 .972a7.5 7.5 0 1 1 -5 -5l.972 -.972a1.2 1.2 0 0 1 1.698 0l.001 .001\" /> <path d=\"M17 7l1.293 -1.293a2.414 2.414 0 0 0 .707 -1.707a1 1 0 0 1 1 -1h1\" /> <path d=\"M7 13a3 3 0 0 1 3 -3\" />",
    "world": "<path d=\"M15 8h.01\" /> <path d=\"M11.5 21h-5.5a3 3 0 0 1 -3 -3v-12a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v5\" /> <path d=\"M3 16l5 -5c.928 -.893 2.072 -.893 3 0l1.5 1.5\" /> <path d=\"M18 22l3.35 -3.284a2.143 2.143 0 0 0 .005 -3.071a2.242 2.242 0 0 0 -3.129 -.006l-.224 .22l-.223 -.22a2.242 2.242 0 0 0 -3.128 -.006a2.143 2.143 0 0 0 -.006 3.071l3.355 3.296\" />",
    "more": "<path d=\"M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065\" /> <path d=\"M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" />",
    "link": "<path d=\"M9 15l6 -6\" /> <path d=\"M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464\" /> <path d=\"M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463\" />",
    "chat": "<path d=\"M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9\" /> <path d=\"M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1\" />",
    "share": "<path d=\"M3 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\" /> <path d=\"M15 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\" /> <path d=\"M15 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\" /> <path d=\"M8.7 10.7l6.6 -3.4\" /> <path d=\"M8.7 13.3l6.6 3.4\" />",
    "close": "<path d=\"M18 6l-12 12\" /> <path d=\"M6 6l12 12\" />",
    "menu": "<path d=\"M4 6l16 0\" /> <path d=\"M4 12l16 0\" /> <path d=\"M4 18l16 0\" />",
    "fs": "<path d=\"M4 8v-2a2 2 0 0 1 2 -2h2\" /> <path d=\"M4 16v2a2 2 0 0 0 2 2h2\" /> <path d=\"M16 4h2a2 2 0 0 1 2 2v2\" /> <path d=\"M16 20h2a2 2 0 0 0 2 -2v-2\" />",
    "down": "<path d=\"M6 9l6 6l6 -6\" />",
}
CHAR_HOME = {"classic": "night", "dynamite": "canyon", "potato": "kitchen", "pumpkin": "haunted", "ornament": "snowy", "cherry": "party", "robo": "space", "beach": "beach", "disco": "newyear", "dice": "gameroom", "snowball": "snowy", "egg": "kitchen", "clock": "lab", "tooth": "bathroom", "kettlebell": "gym"}


ICON["lock"] = "<path d=\"M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6\" /> <path d=\"M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0\" /> <path d=\"M8 11v-4a4 4 0 1 1 8 0v4\" />"
ICON["unlock"] = "<path d=\"M3 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -6\" /> <path d=\"M9 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0\" /> <path d=\"M13 11v-4a4 4 0 1 1 8 0v4\" />"
SMARTLINK = "https://araplhn.org/4/08a29fde141c26a74437dd331bf32e92"  # Adsterra Smartlink 32751278
# Pop-under and Social Bar units were removed on 2026-12-11 (owner: too interruptive). Only banners + the unlock Smartlink remain.
# Adsterra banners run eval() and fill a blank iframe with inline script; that iframe inherits this policy,
# so ad pages must allow 'unsafe-inline' and 'unsafe-eval' or every banner stays empty. Pages without ads stay strict.
CSP_ADS = ("default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob:; style-src 'self' 'unsafe-inline' https:; "
           "img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self' https: wss:; frame-src https: blob: data:; "
           "worker-src 'self' blob:; font-src 'self' data: https:; base-uri 'self'; form-action 'self' https:; object-src 'none'")
CSP_STRICT = ("default-src 'self'; script-src 'self' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https:; "
              "connect-src 'self' https:; frame-src https:; font-src 'self' https:; base-uri 'self'; form-action 'self'; object-src 'none'")
PNP_TOOLS = json.loads((ROOT / "src" / "pnp-tools.json").read_text(encoding="utf-8"))
def tools_for(slug):
    return PNP_TOOLS["pages"].get(slug, PNP_TOOLS["default"])
def tool_url(key, placement=None):
    u = PNP + PNP_TOOLS["tools"][key]["path"]
    return u + f"?utm_source=bomb-timer&utm_medium=house&utm_campaign=tools&utm_content={placement}" if placement else u
def tool_cards(keys, placement=None, cls="toolcards"):
    out = []
    for k in keys:
        t = PNP_TOOLS["tools"][k]
        out.append(f'<a class="tcard" href="{e(tool_url(k, placement))}" target="_blank" rel="noopener"><img src="/assets/props/{t["icon"]}.svg" alt="" width="44" height="44" loading="lazy">'
                   f'<span><b>{e(t["name"])}</b><small>{e(t["line"])}</small></span></a>')
    return f'<div class="{cls}">' + "".join(out) + "</div>"

PNP_BT = PNP + "/tools/bomb-timer"  # owner wants traffic and link equity sent to the Pass and Play Games bomb timer
ADS_OFF = {"privacy", "terms", "contact", "404"}  # pages without ad slots


def svg(name, cls="ic"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">{ICON[name]}</svg>'


def starburst():
    import math

    def pts(n, r1, r2, jit):
        out = []
        for i in range(n * 2):
            r = r1 if i % 2 == 0 else r2
            r *= 1 + (jit if i % 4 == 0 else -jit if i % 4 == 2 else 0)
            a = math.pi * i / n - math.pi / 2
            out.append(f"{300 + r * math.cos(a):.0f},{200 + r * math.sin(a) * 0.72:.0f}")
        return " ".join(out)
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="5"/>' for x in range(150, 460, 26) for y in range(110, 300, 26)
                   if (x - 300) ** 2 + ((y - 200) / 0.72) ** 2 < 150 ** 2)
    return (f'<svg viewBox="0 0 600 400" aria-hidden="true" focusable="false"><polygon points="{pts(14, 290, 175, .08)}" fill="#FF5A36" stroke="#1D1A39" stroke-width="10" stroke-linejoin="round"/>'
            f'<polygon points="{pts(14, 220, 150, .06)}" fill="#FFD23F" stroke="#1D1A39" stroke-width="7" stroke-linejoin="round"/>'
            f'<g fill="#FF5A36" opacity=".35">{dots}</g></svg>')


def close_btn():
    return f'<button type="button" class="ibtn x" data-close aria-label="Close">{svg("close")}</button>'


def app_html(h1, world, bomb):
    return f"""<section class="scene" id="app" aria-label="Bomb timer" data-world="{world}">
  <div class="world" id="world" aria-hidden="true"></div>
  <div class="wall" id="wall" aria-hidden="true"></div>
  <div class="tint" aria-hidden="true"></div><div class="vignette" aria-hidden="true"></div>
  <div class="dropbomb" id="dropBomb" hidden><span class="db-rope" aria-hidden="true"></span>
    <a class="db-sign" href="{PNP_BT}?utm_source=bomb-timer&amp;utm_medium=house&amp;utm_campaign=bomb-timer&amp;utm_content=drop" target="_blank" rel="noopener"><img src="/assets/props/bomb.svg" alt="" width="44" height="44"><span><small>New version</small><b>Try the new Bomb Timer</b><em>on Pass and Play Games &rarr;</em></span></a>
    <button type="button" class="db-x" id="dropX" aria-label="Close">&times;</button></div>
  <div class="topbar">
    <a class="brand" href="/"><img src="/favicon.svg" alt="" width="36" height="36"><span class="bt">Bomb Timer</span></a>
    <nav class="topnav" aria-label="Main"><a href="/#lengths">Lengths</a><a href="/hot-potato-timer/">Hot potato</a><a href="/faq/">FAQ</a></nav>
    <div class="tgroup">
    <button type="button" class="ibtn" id="sound" aria-label="Sound: loud"><svg class="ic" id="sndIc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"></svg><span class="sr" id="sndTx">Loud</span></button>
    <button type="button" class="ibtn" id="fsBtn" aria-label="Full screen" aria-pressed="false">{svg("fs")}</button>
    <button type="button" class="ibtn" id="menuBtn" aria-label="Menu">{svg("menu")}</button>
    </div>
  </div>
  <h1 class="scene-h1">{e(h1)}</h1>
  <div class="stage idle" id="stage" data-ex="calm" data-heat="calm">
    <div class="scorch" id="scorch" aria-hidden="true"></div>
    <img class="poster" src="/assets/pre/char-{bomb}.svg" width="400" height="440" alt="" fetchpriority="high">
    <button type="button" class="char" id="bomb" aria-label="Start the timer"></button>
    <p class="bubble" id="hint">Tap me to start</p>
    <p class="count5" id="count5" aria-hidden="true"></p>
    <p class="floattext" id="floatText" aria-hidden="true"></p>
    <canvas class="fx" id="fx" aria-hidden="true"></canvas>
    <div class="boomword" id="boomWord" aria-hidden="true">{starburst()}<b>BOOM!</b></div>
    <div class="side r">
      <button type="button" class="pickcard nudge" id="pickBomb" aria-label="Choose a bomb ({len(CHAR_NAMES)} bombs)"><span class="pc-th"><img id="pcBombImg" src="/assets/pre/char-{bomb}.webp" alt="" width="64" height="70"></span><span class="pc-l" aria-hidden="true">Bombs</span><span class="pc-badge" aria-hidden="true">+{len(CHAR_NAMES) - 1}</span></button>
      <button type="button" class="pickcard nudge" id="pickWorld" aria-label="Choose a world ({len(WORLD_NAMES)} worlds)"><span class="pc-th pc-w"><img id="pcWorldImg" src="/assets/pre/world-{world}.svg" alt="" width="96" height="54"></span><span class="pc-l" aria-hidden="true">Worlds</span><span class="pc-badge" aria-hidden="true">+{len(WORLD_NAMES) - 1}</span></button>
      <button type="button" class="pickcard nudge" id="pickSound" aria-label="Choose a bomb sound (9 sounds)"><span class="pc-th pc-s"><img id="pcSoundImg" src="/assets/props/bomb.svg" alt="" width="52" height="52"></span><span class="pc-l" aria-hidden="true">Sounds</span><span class="pc-badge" aria-hidden="true">+8</span></button>
    </div>
    <div class="end" id="end" hidden>
      <p class="end-t">BOOM! Time&#39;s up</p>
      <p class="end-s" id="endSub"></p>
      <div class="end-b">
        <button type="button" class="btn primary" id="again">Run again</button>
        <button type="button" class="btn" id="change">Change time</button>
      </div>
      <div class="end-share">
        <button type="button" class="btn" data-share="copy">{svg("link")}Copy link</button>
        <button type="button" class="btn" data-share="wa">{svg("chat")}WhatsApp</button>
      </div>
      <div class="end-next" id="endNext" hidden></div>
    </div>
    <noscript><p class="bubble">Turn on JavaScript to run the timer.</p></noscript>
  </div>
  <div class="controls">
    <aside class="promo" id="promo" hidden aria-label="Game night tip"></aside>
    <div class="modes" role="group" aria-label="Timer mode">
      <button type="button" id="mTimer" aria-pressed="true">Timer</button>
      <button type="button" id="mHidden" aria-pressed="false">Hidden fuse</button>
    </div>
    <div class="chips" id="presets" role="group" aria-label="Timer length"></div>
    <div class="chips" id="ranges" role="group" aria-label="Random fuse range" hidden></div>
    <div class="dock" id="dock">
      <button type="button" class="key" id="reset" aria-label="Reset">{svg("reset")}<span class="lbl">Reset</span></button>
      <button type="button" class="key" id="minus" aria-label="Minus 30 seconds"><b>−30</b><span class="lbl">s</span></button>
      <button type="button" class="key go" id="go"><svg class="ic" id="goIc" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"></svg><span id="goTx">Start</span></button>
      <button type="button" class="key" id="plus" aria-label="Plus 30 seconds"><b>+30</b><span class="lbl">s</span></button>
      <button type="button" class="key" id="more" aria-label="Settings">{svg("more")}<span class="lbl">Settings</span></button>
    </div>
    <div class="belowrow"><a class="below" href="#about-timer">How it works{svg("down")}</a><a class="pairpill" id="pairPill" target="_blank" rel="noopener" hidden></a></div>
  </div>
  <p class="uihint" id="uiHint" aria-hidden="true"></p>
  <p class="sr" id="live" aria-live="polite"></p>
  <p class="toast" id="toast" role="status" hidden></p>
  <div class="flash" aria-hidden="true"></div>
  <dialog id="dlgBomb" class="picker" aria-labelledby="dlgBombH"><div class="dlg-h"><h2 id="dlgBombH">Choose a bomb</h2>{close_btn()}</div>
    <div class="pk-top"><div class="pk-tabs" role="group" aria-label="Pick"><button type="button" aria-pressed="true">Bombs</button><button type="button" data-switch="dlgWorld" aria-pressed="false">Worlds</button><button type="button" data-switch="dlgSound" aria-pressed="false">Sounds</button></div>
      <p class="pk-note">Classic Bomb is free. Tap a locked bomb to unlock it for 24 hours.</p></div>
    <div class="dlg-b"><div class="grid" id="charGrid"></div></div></dialog>
  <dialog id="dlgWorld" class="picker" aria-labelledby="dlgWorldH"><div class="dlg-h"><h2 id="dlgWorldH">Choose a world</h2>{close_btn()}</div>
    <div class="pk-top"><div class="pk-tabs" role="group" aria-label="Pick"><button type="button" data-switch="dlgBomb" aria-pressed="false">Bombs</button><button type="button" aria-pressed="true">Worlds</button><button type="button" data-switch="dlgSound" aria-pressed="false">Sounds</button></div>
      <p class="pk-note">Night is free. Tap a locked world to unlock it for 24 hours.</p></div>
    <div class="dlg-b"><div class="grid" id="worldGrid"></div></div></dialog>
  <dialog id="dlgSound" class="picker" aria-labelledby="dlgSoundH"><div class="dlg-h"><h2 id="dlgSoundH">Choose a bomb sound</h2>{close_btn()}</div>
    <div class="pk-top"><div class="pk-tabs" role="group" aria-label="Pick"><button type="button" data-switch="dlgBomb" aria-pressed="false">Bombs</button><button type="button" data-switch="dlgWorld" aria-pressed="false">Worlds</button><button type="button" aria-pressed="true">Sounds</button></div>
      <p class="pk-note">Classic is free. Press ▶ to hear a sound; tap Unlock to use it for 24 hours.</p></div>
    <div class="dlg-b"><div class="sgrid" id="soundGrid"></div></div></dialog>
  <dialog id="dlgUnlock" aria-labelledby="dlgUnlockH"><div class="dlg-h"><h2 id="dlgUnlockH">Unlock</h2>{close_btn()}</div>
    <div class="dlg-b unl"><div class="unl-prev" id="unlPrev" aria-hidden="true"></div>
      <p class="unl-s" id="unlSub"></p>
      <a class="btn primary unl-go" id="unlGo" href="{SMARTLINK}" target="_blank" rel="sponsored noopener">{svg("unlock")}Watch ad to unlock</a>
      <a class="btn unl-alt" id="unlAlt" target="_blank" rel="noopener">Or unlock free: try a Pass and Play tool</a>
      <p class="unl-wait" id="unlWait" role="status" hidden>Unlocking in 5…</p>
      <p class="unl-note">Classic Bomb is always free. Unlocks are saved on this device for 24 hours.</p>
      <div class="ad" id="adUnlock" data-ad="rect" data-manual></div>
    </div></dialog>
  <dialog id="dlgCustom" aria-labelledby="dlgCustomH"><div class="dlg-h"><h2 id="dlgCustomH">Set your own time</h2>{close_btn()}</div>
    <div class="dlg-b"><form class="form" id="customT" novalidate>
      <label>Minutes <input type="number" id="cMin" inputmode="numeric" min="0" max="60" value="0"></label>
      <label>Seconds <input type="number" id="cSec" inputmode="numeric" min="0" max="59" value="45"></label>
      <button type="submit" class="btn primary">Set time</button>
      <p class="msg" id="cMsg" role="alert"></p></form></div></dialog>
  <dialog id="dlgRange" aria-labelledby="dlgRangeH"><div class="dlg-h"><h2 id="dlgRangeH">Random fuse range</h2>{close_btn()}</div>
    <div class="dlg-b"><form class="form" id="customR" novalidate>
      <label>Shortest (seconds) <input type="number" id="rMin" inputmode="numeric" min="5" max="3600" value="20"></label>
      <label>Longest (seconds) <input type="number" id="rMax" inputmode="numeric" min="5" max="3600" value="60"></label>
      <button type="submit" class="btn primary">Set range</button>
      <p class="msg" id="rMsg" role="alert"></p></form></div></dialog>
  <dialog id="dlgSet" aria-labelledby="dlgSetH"><div class="dlg-h"><h2 id="dlgSetH">Settings</h2>{close_btn()}</div>
    <div class="dlg-b">
      <div class="share3">
        <button type="button" class="btn v" data-share="copy">{svg("link")}<span>Copy link</span></button>
        <button type="button" class="btn v" data-share="wa">{svg("chat")}<span>WhatsApp</span></button>
        <button type="button" class="btn v" data-share="native" id="nativeShare">{svg("share")}<span>Share</span></button>
      </div>
      <div class="setrow" id="rowFs"><span>Full screen</span><button type="button" class="sw" role="switch" id="swFs" aria-checked="false" aria-label="Full screen"></button></div>
      <div class="setrow" id="rowAuto"><span>Full screen on start</span><button type="button" class="sw" role="switch" id="swAuto" aria-checked="false" aria-label="Full screen on start"></button></div>
      <div class="setrow"><span>Motion<small>Off: no shaking, still backgrounds, no flying pieces</small></span><button type="button" class="sw" role="switch" id="swMotion" aria-checked="true" aria-label="Motion"></button></div>
      <div class="setrow"><span>Hide buttons while running<small>They come back when you move the mouse, tap or press a key</small></span><button type="button" class="sw" role="switch" id="swHide" aria-checked="true" aria-label="Hide buttons while running"></button></div>
      <div class="setrow"><span>Bomb sound<small>Ticks and the explosion, themed for each page</small></span><button type="button" class="btn sm" id="packBtn">Classic</button></div>
      <div class="setrow"><span>Game night tips<small>A small card with a free Pass and Play tool while long timers run</small></span><button type="button" class="sw" role="switch" id="swTips" aria-checked="true" aria-label="Game night tips"></button></div>
      <div class="setrow"><span>Lite mode<small>Fewer pieces for older devices</small></span><div class="seg" id="segLite" role="group" aria-label="Lite mode"><button type="button" data-v="auto">Auto</button><button type="button" data-v="on">On</button><button type="button" data-v="off">Off</button></div></div>
      <div class="setrow"><span>Add to home screen<small id="installTip">On iPhone: Share, then Add to Home Screen. Works offline after the first visit.</small></span><button type="button" class="btn" id="installBtn" hidden>Install</button></div>
      <p class="keys"><kbd>Space</kbd> start / pause · <kbd>R</kbd> reset · <kbd>F</kbd> full screen · <kbd>Esc</kbd> close</p>
    </div></dialog>
  <dialog id="dlgMenu" aria-labelledby="dlgMenuH"><div class="dlg-h"><h2 id="dlgMenuH">Menu</h2>{close_btn()}</div>
    <div class="dlg-b"><ul class="menu-links">
      <li><a href="/">Bomb timer home</a></li><li><a href="/#lengths">All timer lengths</a></li><li><a href="/hot-potato-timer/">Hot potato timer</a></li>
      <li><a href="/classroom-timer/">Classroom timer</a></li><li><a href="/faq/">FAQ</a></li><li><a href="/about/">About</a></li></ul>
    <h3 class="menu-h">Free game-night tools</h3>{tool_cards(PNP_TOOLS["default"], "menu", "toolcards mini")}</div></dialog>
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
<meta http-equiv="Content-Security-Policy" content="{CSP_ADS if (p["slug"] or "home") not in ADS_OFF else CSP_STRICT}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#1D1A39">
<link rel="preload" href="/assets/fonts/lilita-one-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/nunito-var.woff2" as="font" type="font/woff2" crossorigin>
<meta name="author" content="{AUTHOR}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bomb Timer">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="{e(p.get("og_title") or p["h1"])}">
<meta property="og:description" content="{e(p["description"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/og.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Bomb Timer: a cartoon bomb with a 0:30 countdown, surrounded by seven more bomb characters">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}/og.jpg">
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


def site_header():
    return f"""<header class="page-top"><div class="topbar">
  <a class="brand" href="/"><img src="/favicon.svg" alt="" width="36" height="36"><span class="bt">Bomb Timer</span></a>
  <nav class="topnav" aria-label="Main"><a href="/#lengths">Lengths</a><a href="/hot-potato-timer/">Hot potato</a><a href="/faq/">FAQ</a></nav>
</div></header>"""


def footer():
    return f"""<footer><div class="in">
  <p>Bomb Timer is a free countdown tool made by {AUTHOR}. Free to use, with no sign-up.</p>
  <nav aria-label="Site"><a href="/">Bomb timer</a><a href="/faq/">FAQ</a><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav>
  <nav aria-label="More free games"><span class="navlbl">More free games:</span><a href="{PNP}/">Pass and Play Games</a><a href="{PNP_BT}">Bomb Timer on Pass and Play Games</a><a href="https://chess.passandplaygames.com/">Chess Pass and Play</a><a href="https://checkers-pass-and-play.netlify.app/">Checkers Pass &amp; Play</a></nav>
</div></footer>"""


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
                   "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "image": [SITE + "/assets/img/bomb-timer-1x1.webp", SITE + "/assets/img/bomb-timer-4x3.webp", SITE + "/assets/img/bomb-timer-16x9.webp"], "screenshot": SITE + "/og.jpg",
                   "featureList": FEATURES, "publisher": {"@id": ORG_ID} if slug else org, "author": {"@type": "Person", "name": AUTHOR}})
    if is_tool:
        ld.append({"@context": "https://schema.org", "@type": "WebPage", "@id": url + "#page", "url": url, "name": p["title"], "inLanguage": "en",
                   "primaryImageOfPage": {"@type": "ImageObject", "url": SITE + "/assets/img/bomb-timer-1x1.webp", "width": 1200, "height": 1200},
                   "mainEntity": {"@id": url + "#app"}, "dateModified": p["_lastmod"]})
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
        if cfg.get("sound"):
            data += f' data-sound="{cfg["sound"]}"'
        if cfg.get("midnight"):
            data += ' data-midnight="1"'
        if cfg.get("keep"):
            data += ' data-keep-time="1"'
        data += f' data-tools="{",".join(tools_for(slug))}"'

    ads_on = (slug or "home") not in ADS_OFF
    sec_list = [f'<h2>{e(s["h2"])}</h2>\n{s["html"]}\n' for s in p.get("sections", [])]
    if ads_on and len(sec_list) >= 2:
        sec_list.insert(1, '<div class="ad" data-ad="rect"></div>\n')
    sections = "".join(sec_list)
    faq_title = "Frequently asked questions" if slug == "faq" else f"{p['crumb'] if slug else 'Bomb timer'} questions"
    faqs = ""
    if p.get("faqs"):
        faqs = f'<section class="faq"><h2>{e(faq_title)}</h2>' + "".join(f'<h3>{e(f["q"])}</h3><p>{e(f["a"])}</p>' for f in p["faqs"]) + "</section>"
    lengths = f'<h2 id="lengths">Bomb timer lengths</h2><p>Every length opens with the timer already set. You can still pick any time from 5 seconds to an hour.</p>{length_grid(slug)}' if is_tool else ""
    acts = f'<h2>Themed and activity timers</h2>{activity_grid(slug)}' if is_tool or slug == "faq" else ""
    if is_tool or slug == "faq":
        acts += ('<h2>Free game-night tools</h2><p>The bomb timer pairs well with these free tools from '
                 f'<a href="{PNP}/tools">Pass and Play Games</a>. Each opens in a new tab, so your timer keeps its place.</p>' + tool_cards(tools_for(slug)))
    d = datetime.date.fromisoformat(p["_lastmod"])
    nice = d.strftime("%#d %B %Y") if sys.platform == "win32" else d.strftime("%-d %B %Y")
    byline = f'<p class="byline">Updated <time datetime="{p["_lastmod"]}">{nice}</time></p>'
    gallery = home_gallery() if not slug else ""
    hero = (f'<figure class="hero-shot"><img src="/assets/img/bomb-timer-16x9.webp" width="1200" height="675" loading="lazy" decoding="async" '
            f'alt="{e(p["h1"])}: Classic Bomb counting down from 0:30 with the Ornament, Robo, Pumpkin and Cherry bombs"></figure>') if is_tool else ""
    article = f"""<article class="text">
{"" if is_tool else f'<h1>{e(p["h1"])}</h1>'}
<p class="lede">{e(p["lede"])}</p>
{byline}
{hero}
{gallery}
{lengths if slug else ""}
{sections}
{lengths if not slug else ""}
{faqs}
{acts}
</article>"""
    if is_tool:
        bomb = cfg.get("bomb", "classic")
        world = cfg.get("world") or CHAR_HOME.get(bomb, "night")
        scripts = "\n".join(f'<script src="/assets/{n}?v={vers[n]}" defer></script>' for n in SCRIPTS)
        pt = {k: dict(url=PNP + v["path"], name=v["name"], line=v["line"], icon=v["icon"], hook=v["hook"]) for k, v in PNP_TOOLS["tools"].items()}
        scripts = '<script type="application/json" id="pnpTools">' + json.dumps(pt, ensure_ascii=False).replace("</", "<\\/") + "</script>\n" + scripts
        body = f"""<a class="skip" href="#about-timer">Skip to content</a>
<main id="main">
{app_html(p["h1"], world, bomb)}
<div class="ad ad-lead" data-ad="lead"></div>
<div class="content" id="about-timer">
<div class="ad ad-rail" data-ad="sky"></div>
{crumbs_html(p)}
{article}
</div>
</main>
{footer()}
{scripts}"""
    else:
        body = f"""<a class="skip" href="#main">Skip to content</a>
{site_header()}
<main id="main"><div class="content">
{crumbs_html(p)}
{article}
</div></main>
{footer()}
{f'<script src="/assets/ads.js?v={vers["ads.js"]}" defer></script>' if ads_on else ""}"""
    return head(p, cfg, css, ld) + f"""
<body {data}>
{body}
</body>
</html>
"""


def home_gallery():
    bombs = "".join(f'<button type="button" data-pick-bomb="{i}"><img src="/assets/pre/char-{i}.webp" width="320" height="352" loading="lazy" decoding="async" alt="{e(n)} bomb character with a digital countdown">{e(n)}</button>' for i, n in CHAR_NAMES)
    worlds = "".join(f'<button type="button" data-pick-world="{i}"><img src="/assets/pre/world-{i}.svg" width="1600" height="900" loading="lazy" decoding="async" alt="{e(n)} animated background">{e(n)}</button>' for i, n in WORLD_NAMES)
    return f'<h2 id="bombs">Pick a bomb</h2><div class="gallery">{bombs}</div><h2 id="worlds">Pick a world</h2><div class="gallery">{worlds}</div>'


def page_404(css):
    p = {"slug": "404", "title": "Page not found | Bomb Timer", "description": "This page does not exist. Go back to the free online bomb timer.", "h1": "Page not found", "noindex": True}
    return head(p, None, css, []) + f"""
<body>
{site_header()}
<main id="main"><div class="content"><article class="text"><h1>Page not found</h1>
<p class="lede">That address doesn't exist. Try one of these instead.</p>
<p><a href="/">Bomb timer home</a> · <a href="/5-minute-bomb-timer/">5 minute bomb timer</a> · <a href="/hot-potato-timer/">Hot potato timer</a> · <a href="/faq/">FAQ</a></p>
{length_grid("")}
<h2>Free game-night tools</h2>{tool_cards(PNP_TOOLS["default"], "404")}</article></div></main>
{footer()}
</body>
</html>
"""


def main():
    pages = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else SRC / "pages.json").read_text(encoding="utf-8"))
    css = re.sub(r"\s*\n\s*", "", (SRC / "app.css").read_text(encoding="utf-8"))
    for n in SCRIPTS:
        if not (ROOT / "assets" / n).exists():
            sys.exit(f"missing assets/{n}")
    for i, _ in CHAR_NAMES:
        if not (ROOT / f"assets/pre/char-{i}.svg").exists():
            sys.exit(f"missing assets/pre/char-{i}.svg: run node src/prerender.mjs first")
    for i, _ in WORLD_NAMES:
        if not (ROOT / f"assets/pre/world-{i}.svg").exists():
            sys.exit(f"missing assets/pre/world-{i}.svg: run node src/prerender.mjs first")
    vers = {n: vhash(ROOT / "assets" / n) for n in SCRIPTS}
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
            "Key facts:\n- Free to use, no sign-up. Classic Bomb is always unlocked; other bombs and worlds unlock for 24 hours after a short ad. Ads appear below the timer. English only.\n- 15 bomb characters (Classic Bomb, Dynamite, Hot Potato, Pumpkin, Ornament, Cherry Bomb, Robo Bomb, Beach Ball, Disco Ball, Dice Bomb, Snowball, Egg Bomb, Alarm Clock, Tooth Bomb, Kettlebell), 15 animated backgrounds and 9 sound themes.\n- Presets 0:10 to 10:00, custom 0:05 to 60:00, +/-30 s while running, sound loud/soft/off, full screen, motion and lite settings.\n- Share links carry the time (?t=120), bomb and world. Works offline after the first visit and can be added to the home screen.\n- Not offered: accounts, multiplayer sync between devices, alarms that ring when the browser is closed, other languages.\n",
            "## Timer lengths"] + [f"- [{by[length_slug(s)]['h1']}]({url_of(length_slug(s))})" for s, _ in LENGTHS if length_slug(s) in by] + \
           ["", "## Themed and activity timers"] + [f"- [{by[s]['h1']}]({url_of(s)})" for s, _, _ in ACTIVITIES if s in by] + \
           ["", "## Help", f"- [FAQ]({SITE}/faq/)", f"- [About]({SITE}/about/)", "", "## Related",
            f"- [Pass and Play Games]({PNP}/): free board and party games for one shared phone", f"- [Bomb timer on Pass and Play Games]({PNP_BT}): the newer version, with timers up to 2 hours, a random mode and phone vibration", f"- [Hot Potato word game]({PNP}/hot-potato)", "- [Chess Pass and Play](https://chess.passandplaygames.com/): chess for two players on one device", "- [Checkers Pass & Play](https://checkers-pass-and-play.netlify.app/): free two-player checkers"]
    (ROOT / "llms.txt").write_text("\n".join(llms) + "\n", encoding="utf-8", newline="\n")

    rel = sorted(set([vhash(f) for f in out_files] + list(vers.values())))
    cache = "bt-" + hashlib.sha1("".join(rel).encode()).hexdigest()[:10]
    (ROOT / "sw.js").write_text(SW.replace("__CACHE__", cache), encoding="utf-8", newline="\n")
    (ROOT / "manifest.webmanifest").write_text(json.dumps({
        "name": "Bomb Timer", "short_name": "Bomb Timer", "description": "Free bomb countdown timer with a burning fuse and a hidden random fuse mode.",
        "start_url": "/", "scope": "/", "display": "standalone", "background_color": "#1D1A39", "theme_color": "#1D1A39",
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
