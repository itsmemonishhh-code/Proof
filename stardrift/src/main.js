import { EventBus } from './core/EventBus.js';
import { InputManager } from './core/InputManager.js';
import { ShipController } from './player/ShipController.js';
import { CameraController } from './camera/CameraController.js';
import { Wisp } from './companion/Wisp.js';
import { ScannerSystem } from './scanner/ScannerSystem.js';
import { RegionSystem } from './region/RegionSystem.js';
import { BackgroundRenderer, drawGlowCircle, setGlowEnabled } from './vfx/Renderer.js';
import { ParticleSystem } from './vfx/ParticleSystem.js';
import { AudioSystem } from './audio/AudioSystem.js';
import { DiscoverySystem } from './discovery/DiscoverySystem.js';
import { EchoSystem } from './echo/EchoSystem.js';
import { MissionSystem } from './missions/MissionSystem.js';
import { StorySystem } from './story/StorySystem.js';
import { SaveSystem } from './save/SaveSystem.js';
import { CosmeticsSystem } from './cosmetics/CosmeticsSystem.js';
import { UIManager } from './ui/UIManager.js';
import { dist } from './utilities/math.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let cssWidth = window.innerWidth;
let cssHeight = window.innerHeight;

function resize() {
  cssWidth = window.innerWidth;
  cssHeight = window.innerHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(cssWidth * dpr);
  canvas.height = Math.floor(cssHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------------
// Systems
// ---------------------------------------------------------------------
const bus = new EventBus();
const audio = new AudioSystem();
const particles = new ParticleSystem(500);
const region = new RegionSystem();
const background = new BackgroundRenderer(region.palette, region.worldSize);
const ship = new ShipController(0, 60);
const camera = new CameraController();
camera.setBaseZoom(1);
const wisp = new Wisp();
const discovery = new DiscoverySystem(bus);
const echo = new EchoSystem(bus);
const story = new StorySystem(bus);
const missions = new MissionSystem(story);
const save = new SaveSystem();
const cosmetics = new CosmeticsSystem(bus, { discovery, echo, story });

function screenToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return camera.screenToWorld(clientX - rect.left, clientY - rect.top, cssWidth, cssHeight);
}

const input = new InputManager(canvas, {
  screenToWorld,
  getHitTargets: () => region.getAllHitTargets(),
});

const scanner = new ScannerSystem({ input, audio, particles, discovery, echo, bus });

const settings = { quality: 'medium', audioEnabled: true, reducedMotion: false };

const ui = new UIManager({
  onPlay: startNewGame,
  onContinue: continueGame,
  onEchoOpen: openEchoChamber,
  onMapOpen: openGalaxyMap,
  onObservatoryOpen: openObservatory,
  onPlant: handlePlantHiddenStar,
  onCombine: handleCombine,
  onEquipCosmetic: (id) => { cosmetics.equip(id); renderObservatoryPanel(); },
  onResetSave: resetSave,
  onQualityChange: setQuality,
  onAudioToggle: (v) => { settings.audioEnabled = v; audio.setMuted(!v); },
  onReducedMotionToggle: (v) => { settings.reducedMotion = v; },
});

function setQuality(q) {
  settings.quality = q;
  setGlowEnabled(q !== 'low');
  particles.pool.length = q === 'high' ? 500 : q === 'medium' ? 320 : 160;
}

// ---------------------------------------------------------------------
// Game state
// ---------------------------------------------------------------------
let started = false;
let cinematicActive = false;
let beaconHandled = false;
let t = 0;
let lastFrame = performance.now();
let autosaveTimer = 0;

function firstUserGesture() {
  audio.init();
  window.removeEventListener('pointerdown', firstUserGesture);
}
window.addEventListener('pointerdown', firstUserGesture, { once: true });

// ---------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------
const existingSave = save.load();
ui.showTitle(!!existingSave);
ui.syncSettings(settings);
setQuality(settings.quality);

function startNewGame() {
  ui.hideTitle();
  ui.showHUD();
  started = true;
  setTimeout(() => {
    wisp.pulseOnce();
    ui.showWispCaption('Drag anywhere to glide.', 4200);
  }, 1400);
}

function continueGame() {
  if (!existingSave) return startNewGame();
  applySave(existingSave);
  ui.hideTitle();
  ui.showHUD();
  started = true;
}

function applySave(data) {
  ship.pos.x = data.ship?.x ?? 0;
  ship.pos.y = data.ship?.y ?? 60;
  discovery.restore(data.discoveries ?? []);
  echo.restore(data.echoes ?? []);
  story.restore(data.story ?? {});
  cosmetics.restore(data.cosmetics ?? {});

  if (discovery.hasDiscovered('lumi_moth')) region.lumiMoth.discovered = true;
  if (discovery.hasDiscovered('lumi_moth_helped')) {
    region.lumiMoth.discovered = true;
    region.lumiMoth.helped = true;
    region.lumiMoth.needsHelp = false;
  }
  if (story.flags.beaconRepaired) {
    region.beacon.state = 'active';
    region.beacon.repaired = true;
    region.beacon.glow = 1;
    beaconHandled = true;
  }
  if (discovery.hasDiscovered('hidden_star')) region.hiddenStar.reveal();
  if (discovery.hasDiscovered('star_snail')) {
    region.spawnStarSnail();
    region.starSnail.discovered = true;
  }
  region.curios.forEach((c) => {
    if (discovery.hasDiscovered(c.id)) c.discovered = true;
  });
  region.heartStar.setReady(story.flags.heartStarReady);
  if (story.flags.heartStarLit) {
    region.heartStar.lit = true;
    camera.setBaseZoom(0.72);
  }
}

function currentSaveState() {
  return {
    ship: { x: ship.pos.x, y: ship.pos.y },
    discoveries: discovery.serialize(),
    echoes: echo.serialize(),
    story: story.serialize(),
    cosmetics: cosmetics.serialize(),
  };
}

function doSave() {
  if (!started) return;
  save.save(currentSaveState());
}

function resetSave() {
  save.clear();
  window.location.reload();
}

// ---------------------------------------------------------------------
// Discovery popup wiring (shared by scanner + scripted cinematics)
// ---------------------------------------------------------------------
bus.on('ui:discoveryPopup', ({ def }) => {
  const echoName = def.echo ? echo.def(def.echo)?.name : null;
  ui.showDiscoveryPopup({ ...def, echoName });
});

bus.on('echo:new', () => audio.addShimmerLayer());

bus.on('heartstar:ready', () => {
  region.heartStar.setReady(true);
  wisp.pulseOnce();
  ui.showWispCaption('The Expanse remembers you. Something is ready.', 4600);
});

bus.on('heartstar:relight-start', () => {
  if (cinematicActive || region.heartStar.lit) return;
  triggerHeartStarRelight();
});

// ---------------------------------------------------------------------
// Scripted sequences
// ---------------------------------------------------------------------
async function triggerBeaconActivation() {
  cinematicActive = true;
  camera.focusCinematic(region.beacon.pos.x, region.beacon.pos.y, 1.3, 3.2);
  particles.spiral(region.beacon.pos.x, region.beacon.pos.y, 34, '#ffd166', 90);
  audio.chime(659.25, 0.4);
  await sleep(500);
  particles.burst(region.beacon.pos.x, region.beacon.pos.y, 50, { color: '#ffe9a8', maxSpeed: 130, maxLife: 1.6 });
  const def = discovery.register('broken_beacon');
  if (def) {
    if (def.echo) echo.grant(def.echo, def.id);
    audio.discoveryChime();
    bus.emit('ui:discoveryPopup', { def });
  }
  bus.emit('beacon:repaired');
  await sleep(2000);
  camera.releaseCinematic();
  cinematicActive = false;
}

async function triggerHeartStarRelight() {
  cinematicActive = true;
  ui.hideContextualButton();
  audio.chime(587.33, 0.5);
  camera.focusCinematic(region.heartStar.pos.x, region.heartStar.pos.y, 0.9, 9);
  ui.setCinematicOpacity(0.55);
  await sleep(750);

  region.heartStar.lit = true;
  audio.swellForHeartStar();
  particles.spiral(region.heartStar.pos.x, region.heartStar.pos.y, 90, '#ffd166', 140);
  await sleep(500);

  ui.setCinematicOpacity(0);
  ui.setCinematicCaption('The Coral Expanse remembers how to shine.', true);
  await sleep(700);

  particles.burst(region.heartStar.pos.x, region.heartStar.pos.y, 100, { color: '#ffffff', maxSpeed: 220, maxLife: 2.2 });
  region.beacon.glow = 1;
  await sleep(1300);

  camera.setBaseZoom(0.72);
  camera.focusCinematic(region.heartStar.pos.x * 0.3, region.heartStar.pos.y * 0.3, 0.72, 2.6);
  await sleep(2800);

  ui.setCinematicCaption('', false);
  camera.releaseCinematic();

  const def = discovery.register('heart_star');
  if (def) bus.emit('ui:discoveryPopup', { def });
  bus.emit('heartstar:lit');
  cinematicActive = false;
  doSave();
  await sleep(600);
  openGalaxyMap();
}

// ---------------------------------------------------------------------
// Echo planting / combination
// ---------------------------------------------------------------------
function handlePlantHiddenStar() {
  if (!echo.has('echo_light') || region.hiddenStar.revealed) return;
  echo.plant('echo_light', region.hiddenStar.id);
  region.hiddenStar.reveal();
  particles.spiral(region.hiddenStar.pos.x, region.hiddenStar.pos.y, 46, '#c4b5fd', 80);
  audio.chime(783.99, 0.5);
  ui.closePanel('screen-echo');
  const def = discovery.register('hidden_star');
  if (def) bus.emit('ui:discoveryPopup', { def });
  setTimeout(() => {
    region.spawnStarSnail();
    wisp.pulseOnce();
    ui.showWispCaption('Something is moving out there...', 3800);
  }, 1400);
}

function handleCombine(rule) {
  const singingCoral = region.curios.find((c) => c.id === 'singing_coral');
  const pos = singingCoral ? singingCoral.pos : region.hiddenStar.pos;
  echo.combine(rule);
  particles.burst(pos.x, pos.y, 60, { color: '#a78bfa', maxSpeed: 120, maxLife: 1.8 });
  audio.chime(880, 0.5);
  ui.closePanel('screen-echo');
  const def = discovery.register(rule.resultDiscovery);
  if (def) bus.emit('ui:discoveryPopup', { def });
}

// ---------------------------------------------------------------------
// Panels
// ---------------------------------------------------------------------
function openEchoChamber() {
  const echoes = echo.chamber.map((e) => ({ instanceId: e.instanceId, def: echo.def(e.defId) }));
  const plantTarget = echo.has('echo_light') && region.hiddenStar.isPlantable(ship.pos) && !region.hiddenStar.revealed;
  ui.renderEchoChamber({ echoes, plantTarget, combo: echo.availableCombination() && !discovery.hasDiscovered('resonance_beacon') ? echo.availableCombination() : null });
  ui.openPanel('screen-echo');
  bus.emit('ui:echoChamberOpened');
}

const GALAXY_NODES = [
  { id: 'coral_expanse', name: 'The Coral Expanse', icon: '🐚', x: 50, y: 55, flag: null },
  { id: 'paper_nebula', name: 'Paper Nebula', icon: '📖', x: 22, y: 28, flag: 'heartStarLit' },
  { id: 'the_choir', name: 'The Choir', icon: '🎶', x: 76, y: 24, flag: 'heartStarLit' },
  { id: 'the_hollow', name: 'The Hollow', icon: '🌑', x: 50, y: 12, flag: 'heartStarLit' },
];

function openGalaxyMap() {
  const nodes = GALAXY_NODES.map((n) => ({ ...n, unlocked: n.flag == null || story.flags[n.flag] }));
  ui.renderGalaxyMap(nodes);
  ui.openPanel('screen-map');
}

function renderObservatoryPanel() {
  ui.renderCosmetics(cosmetics.all(), cosmetics.equipped);
  ui.renderObservatory(discovery.all());
}

function openObservatory() {
  renderObservatoryPanel();
  ui.openPanel('screen-observatory');
}

// ---------------------------------------------------------------------
// Wisp guidance
// ---------------------------------------------------------------------
function updateWispGuidance() {
  const m = missions.current();
  if (!m) {
    wisp.setPointTarget(null);
    return;
  }
  const targets = {
    m_wake: region.lumiMoth.pos,
    m_follow: region.beacon.pos,
    m_repair: region.beacon.pos,
    m_help: region.lumiMoth.needsHelp ? region.lumiMoth.pos : null,
    m_store: null,
    m_plant: region.hiddenStar.pos,
    m_snail: region.starSnail ? region.starSnail.pos : region.hiddenStar.pos,
    m_heart: region.heartStar.pos,
  };
  wisp.setPointTarget(targets[m.id] ?? null);
}

function updateContextualButton() {
  if (cinematicActive || ui.isAnyPanelOpen()) {
    ui.hideContextualButton();
    return;
  }
  if (echo.has('echo_light') && !region.hiddenStar.revealed && region.hiddenStar.isPlantable(ship.pos)) {
    ui.showContextualButton('🔆 Plant Echo of Light', handlePlantHiddenStar);
    return;
  }
  const combo = echo.availableCombination();
  if (combo && !discovery.hasDiscovered(combo.resultDiscovery)) {
    const singingCoral = region.curios.find((c) => c.id === 'singing_coral');
    if (singingCoral && dist(ship.pos.x, ship.pos.y, singingCoral.pos.x, singingCoral.pos.y) < 150) {
      ui.showContextualButton(`✨ Combine into ${combo.name}`, () => handleCombine(combo));
      return;
    }
  }
  ui.hideContextualButton();
}

// ---------------------------------------------------------------------
// Ship + companion rendering
// ---------------------------------------------------------------------
function renderShip(w2s, zoom) {
  const trailColor = cosmetics.colorFor('trail');
  const hullColor = cosmetics.colorFor('hull');

  for (const p of ship.trail) {
    const s = w2s(p.x, p.y);
    drawGlowCircle(ctx, s.x, s.y, 3.5 * zoom * p.life, trailColor, 0.35 * p.life, 14 * zoom);
  }

  const s = w2s(ship.pos.x, ship.pos.y);
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(ship.heading + Math.PI / 2);

  const flame = 6 + ship.engineGlow * 10;
  drawGlowCircle(ctx, 0, (10 + flame * 0.5) * zoom, flame * 0.5 * zoom, trailColor, 0.7 * (0.3 + ship.engineGlow), 20 * zoom);

  ctx.fillStyle = hullColor;
  ctx.beginPath();
  ctx.moveTo(0, -13 * zoom);
  ctx.quadraticCurveTo(11 * zoom, 6 * zoom, 0, 13 * zoom);
  ctx.quadraticCurveTo(-11 * zoom, 6 * zoom, 0, -13 * zoom);
  ctx.fill();

  drawGlowCircle(ctx, 0, -1 * zoom, 4.5 * zoom, trailColor, 0.95, 16 * zoom);
  ctx.restore();
}

function renderWisp(w2s, zoom) {
  const s = w2s(wisp.pos.x, wisp.pos.y);
  const pulse = 1 + wisp.pulse * 0.6;
  const wispColor = cosmetics.colorFor('wisp');
  drawGlowCircle(ctx, s.x, s.y, 7 * zoom * pulse, wispColor, 0.9, 22 * zoom * pulse);
  drawGlowCircle(ctx, s.x, s.y, 3 * zoom, '#ffffff', 0.8, 8 * zoom);
}

function renderScanRing(w2s, zoom) {
  const ring = scanner.activeRing;
  if (!ring) return;
  const s = w2s(ring.x, ring.y);
  const colorByKind = { scan: '#8be9ff', listen: '#c4b5fd', help: '#ffb0c8', 'heart-star': '#ffd166' };
  const color = colorByKind[ring.kind] ?? '#ffffff';
  const r = (16 + ring.progress * 70) * zoom;
  ctx.save();
  ctx.globalAlpha = 0.85 * (1 - ring.progress * 0.4);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(s.x, s.y, r, 0, Math.PI * 2 * ring.progress);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------
// Main loop
// ---------------------------------------------------------------------
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - lastFrame) / 1000;
  lastFrame = now;
  dt = Math.min(dt, 0.05);
  t += dt;

  input.update(dt);

  const worldFrozen = !started || cinematicActive || ui.isAnyPanelOpen();

  if (!worldFrozen) {
    const moving = input.mode === 'move' && input.moveVector.length() > 0.02;
    ship.update(dt, input.moveVector, moving);
    region.update(dt, ship.pos);
    wisp.update(dt, ship.pos, ship.heading);
    scanner.update();
    story.update();
    updateWispGuidance();
    updateContextualButton();

    if (region.beacon.repaired && !beaconHandled) {
      beaconHandled = true;
      triggerBeaconActivation();
    }

    ui.setScanProgress(scanner.activeRing ? scanner.activeRing.progress : null);
    ui.setMissionHint(missions.current());

    autosaveTimer += dt;
    if (autosaveTimer > 6) {
      autosaveTimer = 0;
      doSave();
    }
  } else {
    scanner.activeRing = null;
    ui.setScanProgress(null);
  }

  camera.update(dt, ship.pos.x, ship.pos.y, cssWidth);
  particles.update(dt);

  const w2s = (x, y) => camera.worldToScreen(x, y, cssWidth, cssHeight);

  ctx.clearRect(0, 0, cssWidth, cssHeight);
  background.render(ctx, camera, cssWidth, cssHeight, t);
  region.render(ctx, w2s, camera.zoom, t);
  renderWisp(w2s, camera.zoom);
  renderShip(w2s, camera.zoom);
  particles.render(ctx, w2s, camera.zoom);
  renderScanRing(w2s, camera.zoom);
}

requestAnimationFrame((now) => {
  lastFrame = now;
  requestAnimationFrame(frame);
});

window.addEventListener('beforeunload', doSave);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) doSave();
});

// Exposed for manual QA / automated smoke testing in a browser console.
window.__stardrift = { ship, region, story, discovery, echo, missions, camera, scanner, input, bus, cosmetics };
