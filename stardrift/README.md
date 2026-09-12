# STARDRIFT: The Wandering Lighthouse

*"Every star hides a story. Every light you relight remembers you."*

A browser-playable **vertical slice** of the STARDRIFT game design brief: a
cozy, mysterious, kid-friendly top-down space exploration game about
relighting sleeping stars. This is not a generic space shooter — there is no
combat, no health bars, no enemies. The loop is:

> Explore → Notice something strange → Investigate → Discover → Help/Relight
> → Receive an Echo → Change what can be discovered next → Explore again.

## Why a browser build, not Unity

This was built inside a headless, GPU-less remote environment with no Unity
Editor, no asset pipeline, and no way to launch or test a native mobile
build. Rather than write untestable Unity/C# source, this is a real,
playable, testable HTML5/Canvas2D + Web Audio implementation — zero external
dependencies, zero build step, works offline, and can actually be run and
verified in a browser. The system boundaries (ShipController, CameraController,
ScannerSystem, DiscoverySystem, EchoSystem, MissionSystem, StorySystem,
CreatureSystem, RegionSystem, SaveSystem, AudioSystem, UIManager) map
directly onto the architecture the design brief asks for, so porting the
gameplay logic to Unity/C# later is mostly mechanical.

## Running it

Any static file server works (the game uses ES modules, so it must be served
over `http://`, not opened as a `file://` URL):

```bash
cd stardrift
python3 -m http.server 8080
# open http://localhost:8080
```

Or `npx serve .` / any other static server of your choice.

**Controls:** drag anywhere to glide the ship. Hold on something interesting
to scan/interact with it. Everything else (Echo Chamber, Galaxy Map,
Observatory, Settings) is reachable from the four bottom HUD icons.

## What's implemented (the first playable loop, spec sections 42/50)

- **Ship movement** — one-thumb drag with acceleration, deceleration and
  gentle inertia (`src/core/InputManager.js`, `src/player/ShipController.js`).
- **Camera** — smooth follow with inertia, plus scripted cinematic
  focus/zoom for big moments (`src/camera/CameraController.js`).
- **Wisp**, the silent companion — points toward the current objective,
  pulses, never blocks play with dialogue (`src/companion/Wisp.js`).
- **Scanning** — hold-to-scan with an expanding ring, distinct hold types for
  scan / listen / help / relight (`src/scanner/ScannerSystem.js`).
- **The Coral Expanse** — the first region: a Lumi-Moth creature that leads
  you to a broken Beacon, a "follow the lights" repair puzzle, ambient curios
  (Coral Sprite, Ancient Glyph, Singing Coral), ~40 procedural decorative reef
  pieces (`src/region/RegionSystem.js`, `src/world/entities.js`,
  `src/creatures/CreatureSystem.js`).
- **The Echo system** — the signature mechanic. Discoveries grant Echoes,
  stored in the Echo Chamber; the Echo of Light can be *planted* on a Hidden
  Star to reveal it and spawn an unexpected creature (a Star Snail); Echo of
  Light + Echo of Sound can be *combined* into a bonus Resonance discovery.
  All of it is data (`src/echo/echoData.js`), not hard-coded gameplay branches
  (`src/echo/EchoSystem.js`).
- **The Heart Star** — requires understanding the region (repair the Beacon,
  help the Lumi-Moth, discover the hidden Star Snail) before it can be
  relit; relighting triggers the full cinematic sequence from spec section 6
  (darken → pulse → expand → particles → color shift → illuminate → music
  swell → camera pull-back → Galaxy Map reveal).
- **Discovery & Mission systems** — fully data-driven definitions
  (`src/discovery/discoveryData.js`, `src/missions/missionData.js`); adding a
  new discovery or mission never touches engine code.
- **Story flags** — the narrative state machine reacting to events over an
  event bus rather than being polled by every system
  (`src/story/StorySystem.js`).
- **Observatory** and **Galaxy Map** — the personal-universe hub and the
  reveal of the next three regions (Paper Nebula, The Choir, The Hollow)
  once the Heart Star is lit.
- **Versioned local save/load** — autosave, save-on-key-event, and
  save-on-tab-hide, all restoring world state (not just flags) correctly on
  reload (`src/save/SaveSystem.js`).
- **Fully procedural audio** — no audio assets; an adaptive Web Audio pad
  that gains layers as you progress, plus bell/chime stings for every
  interaction (`src/audio/AudioSystem.js`).
- **Minimal HUD** — no currencies, timers, energy, ads, or badges. Four
  icons and a soft mission hint, per spec section 27.
- **Graphics quality setting** (High/Medium/Low) that trims the particle
  pool and disables canvas glow blur on Low, for lower-end devices.
- **Ship cosmetics** — 9 purely-visual unlocks across three slots (trail,
  hull, Wisp color), unlocked by progress (discovery count, having ever
  held a specific Echo, lighting the Heart Star) and equipped from the
  Observatory. None affect gameplay, per spec section 33
  (`src/cosmetics/`).

## What's intentionally out of scope for this slice

Per the brief's own instruction not to overbuild the prototype: only one
region exists, the Paper Nebula / Choir / Hollow nodes on the Galaxy Map are
placeholders (visually unlockable, not yet playable), there's no
constellation-drawing UI, and no daily/weekly content. The architecture
(data-driven discoveries, Echoes, missions, cosmetics) is built so adding a
second region is additive, not a rewrite.

## Testing notes

Manually verified end-to-end in a headless Chromium session (movement,
scan, follow, help, beacon puzzle, echo creation, planting, combination,
Heart Star relight cinematic, Galaxy Map/Observatory rendering, and
save/reload restoring full world state) with zero console errors. For quick
introspection while playing, the running game exposes
`window.__stardrift` (ship/region/story/discovery/echo/missions/camera) in
the browser devtools console.
