// Owns every piece of overlay DOM. Kept deliberately dumb: it renders
// whatever data it's handed and forwards clicks back through `callbacks`,
// so gameplay systems never touch the DOM directly (spec section 27:
// minimal HUD, no clutter, large touch targets).
export class UIManager {
  constructor(callbacks) {
    this.cb = callbacks;
    this._q = (id) => document.getElementById(id);
    this._wire();
    this._popupTimer = null;
    this._captionTimer = null;
  }

  _wire() {
    this._q('btn-play').addEventListener('click', () => this.cb.onPlay());
    this._q('btn-continue').addEventListener('click', () => this.cb.onContinue());
    this._q('btn-echo-chamber').addEventListener('click', () => this.cb.onEchoOpen());
    this._q('btn-map').addEventListener('click', () => this.cb.onMapOpen());
    this._q('btn-observatory').addEventListener('click', () => this.cb.onObservatoryOpen());
    this._q('btn-settings').addEventListener('click', () => this.openPanel('screen-settings'));
    this._q('btn-reset-save').addEventListener('click', () => this.cb.onResetSave());

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => this.closePanel(btn.dataset.close));
    });

    this._q('setting-quality').addEventListener('change', (e) => this.cb.onQualityChange(e.target.value));
    this._q('setting-audio').addEventListener('change', (e) => this.cb.onAudioToggle(e.target.checked));
    this._q('setting-reduced-motion').addEventListener('change', (e) => this.cb.onReducedMotionToggle(e.target.checked));
  }

  showTitle(hasSave) {
    this._q('screen-title').hidden = false;
    this._q('btn-continue').hidden = !hasSave;
    this._q('btn-play').textContent = hasSave ? 'New Journey' : 'Begin the Drift';
  }

  hideTitle() {
    this._q('screen-title').hidden = true;
  }

  showHUD() {
    this._q('hud').hidden = false;
  }

  setMissionHint(mission) {
    const el = this._q('mission-hint');
    if (!mission) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    this._q('mission-hint-text').innerHTML = `<span class="mission-hint-type">${mission.type}</span>${mission.hint}`;
  }

  showWispCaption(text, ms = 3200) {
    const el = this._q('wisp-caption');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(this._captionTimer);
    this._captionTimer = setTimeout(() => { el.hidden = true; }, ms);
  }

  setScanProgress(progress) {
    const wrap = this._q('scan-indicator');
    const ring = this._q('scan-indicator-ring');
    if (progress == null) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    const circumference = 107;
    ring.style.strokeDashoffset = String(circumference * (1 - progress));
  }

  showContextualButton(label, onClick) {
    const btn = this._q('btn-contextual');
    btn.textContent = label;
    btn.hidden = false;
    btn.onclick = onClick;
  }

  hideContextualButton() {
    const btn = this._q('btn-contextual');
    btn.hidden = true;
    btn.onclick = null;
  }

  showDiscoveryPopup(def) {
    this._q('discovery-icon').textContent = def.icon;
    this._q('discovery-name').textContent = def.name;
    this._q('discovery-category').textContent = def.category;
    this._q('discovery-lore').textContent = def.lore ?? '';
    const echoEl = this._q('discovery-echo');
    if (def.echoName) {
      echoEl.hidden = false;
      echoEl.textContent = `+ ${def.echoName}`;
    } else {
      echoEl.hidden = true;
    }
    const popup = this._q('discovery-popup');
    popup.hidden = false;
    popup.style.animation = 'none';
    void popup.offsetWidth;
    popup.style.animation = '';
    clearTimeout(this._popupTimer);
    this._popupTimer = setTimeout(() => { popup.hidden = true; }, 4200);
  }

  openPanel(id) {
    this._q(id).hidden = false;
  }

  closePanel(id) {
    this._q(id).hidden = true;
  }

  isAnyPanelOpen() {
    return ['screen-echo', 'screen-map', 'screen-observatory', 'screen-settings'].some((id) => !this._q(id).hidden);
  }

  renderEchoChamber({ echoes, plantTarget, combo }) {
    const grid = this._q('echo-grid');
    grid.innerHTML = '';
    if (echoes.length === 0) {
      grid.innerHTML = '<div class="echo-empty">No Echoes yet. Discover something out there.</div>';
    }
    echoes.forEach(({ instanceId, def }) => {
      const card = document.createElement('div');
      card.className = 'echo-card';
      card.style.color = def.color;
      const canPlant = def.plantable && plantTarget;
      card.innerHTML = `
        <div class="echo-icon">${def.icon}</div>
        <div class="echo-name">${def.name}</div>
        <div class="echo-essence">${def.essence}</div>
        <div class="echo-desc">${def.description}</div>
        ${canPlant ? '<button data-action="plant">Plant Here</button>' : ''}
      `;
      if (canPlant) {
        card.querySelector('[data-action="plant"]').addEventListener('click', () => this.cb.onPlant(def.id));
      }
      grid.appendChild(card);
    });

    const comboEl = this._q('echo-combo-hint');
    if (combo) {
      comboEl.hidden = false;
      comboEl.innerHTML = `<span>✨ ${combo.name} is possible nearby.</span><button data-action="combine">Combine</button>`;
      comboEl.querySelector('[data-action="combine"]').addEventListener('click', () => this.cb.onCombine(combo));
    } else {
      comboEl.hidden = true;
    }
  }

  renderGalaxyMap(nodes) {
    const graph = this._q('map-graph');
    graph.innerHTML = '';
    nodes.forEach((n) => {
      const el = document.createElement('div');
      el.className = `map-node ${n.unlocked ? 'unlocked' : 'locked'}`;
      el.style.left = `${n.x}%`;
      el.style.top = `${n.y}%`;
      el.innerHTML = `${n.unlocked ? n.icon : '?'}<div class="map-node-label">${n.unlocked ? n.name : '???'}</div>`;
      graph.appendChild(el);
    });
  }

  renderCosmetics(items, equipped) {
    const grid = this._q('cosmetics-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const slotLabels = { trail: 'Trail', hull: 'Hull', wisp: 'Wisp' };
    ['trail', 'hull', 'wisp'].forEach((slot) => {
      const row = document.createElement('div');
      row.className = 'cosmetic-row';
      row.innerHTML = `<div class="cosmetic-row-label">${slotLabels[slot]}</div>`;
      const swatches = document.createElement('div');
      swatches.className = 'cosmetic-swatches';
      items.filter((d) => d.slot === slot).forEach((d) => {
        const btn = document.createElement('button');
        btn.className = `cosmetic-swatch ${d.id === equipped[slot] ? 'equipped' : ''} ${d.unlocked ? '' : 'locked'}`;
        btn.style.setProperty('--swatch-color', d.color);
        btn.title = d.unlocked ? d.name : `${d.name} (locked)`;
        btn.innerHTML = d.unlocked ? `<span class="swatch-dot"></span>` : '🔒';
        if (d.unlocked) btn.addEventListener('click', () => this.cb.onEquipCosmetic(d.id));
        else btn.disabled = true;
        swatches.appendChild(btn);
      });
      row.appendChild(swatches);
      grid.appendChild(row);
    });
  }

  renderObservatory(items) {
    const grid = this._q('observatory-grid');
    grid.innerHTML = '';
    items.forEach((d) => {
      const card = document.createElement('div');
      card.className = `observatory-card ${d.discovered ? '' : 'locked'}`;
      card.innerHTML = `
        <span class="obs-icon">${d.discovered ? d.icon : '❔'}</span>
        <div class="obs-name">${d.discovered ? d.name : '???'}</div>
        <div class="obs-cat">${d.discovered ? d.category : ''}</div>
      `;
      grid.appendChild(card);
    });
  }

  setCinematicOpacity(v) {
    this._q('cinematic-overlay').style.opacity = String(v);
    this._q('cinematic-overlay').hidden = v <= 0.001;
  }

  setCinematicCaption(text, visible) {
    const el = this._q('cinematic-caption');
    if (text !== undefined) el.textContent = text;
    el.hidden = false;
    el.style.opacity = visible ? '1' : '0';
  }

  syncSettings(settings) {
    this._q('setting-quality').value = settings.quality;
    this._q('setting-audio').checked = settings.audioEnabled;
    this._q('setting-reduced-motion').checked = settings.reducedMotion;
  }
}
