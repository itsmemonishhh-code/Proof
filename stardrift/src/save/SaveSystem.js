const SAVE_KEY = 'stardrift_save';
const SAVE_VERSION = 1;

// Versioned local save (spec section 36). `migrate` is the single seam a
// future save-format change would extend -- add a `case` per old version
// instead of touching the read/write paths.
function migrate(data) {
  if (!data || typeof data !== 'object') return null;
  if (data.version === SAVE_VERSION) return data;
  return null; // no older versions exist yet
}

export class SaveSystem {
  save(state) {
    try {
      const payload = { version: SAVE_VERSION, savedAt: Date.now(), ...state };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      return true;
    } catch (err) {
      console.warn('STARDRIFT: save failed', err);
      return false;
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return migrate(JSON.parse(raw));
    } catch (err) {
      console.warn('STARDRIFT: save data unreadable, starting fresh', err);
      return null;
    }
  }

  clear() {
    localStorage.removeItem(SAVE_KEY);
  }
}
