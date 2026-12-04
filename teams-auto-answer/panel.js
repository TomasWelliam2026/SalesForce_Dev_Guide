const { checkServerUrl } = globalThis.TeamsCallBridge;
const $ = (id) => document.getElementById(id);
const STATION_LABELS = { off: 'Not set up', invalid: 'Check the URL', connecting: 'Connecting…', connected: 'Connected', disconnected: 'Disconnected' };
// A panel left open while the extension is reloaded can no longer save, and Chrome doesn't say so.
const STALE = 'This panel is out of date (the extension was reloaded). Close it, open it again and re-enter the change.';
let stationStatus = { state: 'off' };

/**
 * Saves the server URL (sync) and token (local, never synced) exactly as typed. Called on every
 * keystroke (debounced), not only on "change": change never fires if you type and then click back
 * into Teams or close the panel. An unusable URL isn't saved.
 */
async function save() {
  const url = $('serverUrl').value.trim();
  try {
    if (!url || !checkServerUrl(url)) await chrome.storage.sync.set({ serverUrl: url });
    await chrome.storage.local.set({ bridgeToken: $('bridgeToken').value.trim() });
  } catch {
    $('connDetail').textContent = STALE;
    $('connDetail').dataset.state = 'invalid';
    return;
  }
  render();
}

/** The status pill and the line under it. What's typed wins over the last reported state. */
function render() {
  const url = $('serverUrl').value.trim();
  const token = $('bridgeToken').value.trim();
  const problem = url ? checkServerUrl(url) : null;
  let host = '';
  try { host = new URL(url).host; } catch { /* not a URL yet */ }
  let state = stationStatus.state;
  let detail;
  if (problem) { state = 'invalid'; detail = problem; }
  else if (!url || !token) { state = 'off'; detail = 'Enter the server URL and access token. It connects automatically.'; }
  else if (state === 'connected') detail = `Connected to ${host}. Incoming Teams calls now ring in the Safe Job app.`;
  else if (state === 'disconnected') detail = `${stationStatus.reason || 'Connection lost.'} Retrying automatically.`;
  else { state = 'connecting'; detail = `Connecting to ${host}…`; }
  $('stationStatus').dataset.state = state;
  $('stationText').textContent = STATION_LABELS[state];
  $('connDetail').textContent = detail;
  $('connDetail').dataset.state = state;
}

let saveTimer = null;
for (const id of ['serverUrl', 'bridgeToken']) {
  $(id).addEventListener('input', () => {
    render();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 300);
  });
  $(id).addEventListener('change', save);
}

$('showToken').addEventListener('click', () => {
  const show = $('bridgeToken').type === 'password';
  $('bridgeToken').type = show ? 'text' : 'password';
  $('showToken').textContent = show ? 'Hide' : 'Show';
  $('showToken').setAttribute('aria-pressed', show);
});

// ---- Your voice: the app's microphone going into the Teams call (see background.js showVoice) ----
const VOICE_STALE_MS = 4000; // no report for this long: the call (or the Teams tab) is gone
const VOICE = {
  off: { label: 'No call', pill: 'off', detail: 'Shows here while a call is bridged to the app.' },
  sending: { label: 'Sent to the caller', pill: 'connected', detail: 'The app\'s voice is going into the Teams call.' },
  held: { label: 'Held by the app', pill: 'connecting', detail: 'The app\'s Send audio is off: the caller hears nothing from the app until it\'s turned on again. Teams still shows unmuted.' },
  muted: { label: 'Muted', pill: 'connecting', detail: 'Muted (in the app or in Teams): the caller hears nothing.' },
  waiting: { label: 'Nothing from the app', pill: 'disconnected', detail: 'No voice is arriving from the app. Is the call taken there, and is its microphone working?' },
  blocked: { label: 'Not reaching the caller', pill: 'disconnected', detail: 'The app\'s voice arrives here, but Teams isn\'t sending it to the caller.' },
};
let voice = null;

function renderVoice() {
  const fresh = voice && Date.now() - voice.time < VOICE_STALE_MS;
  const state = fresh ? voice.state : 'off';
  const v = VOICE[state] || VOICE.off;
  $('voiceStatus').dataset.state = v.pill;
  $('voiceText').textContent = v.label;
  $('voiceDetail').dataset.state = v.pill;
  $('voiceDetail').textContent = state === 'sending' ? `${v.detail} ${voice.packets ?? '–'} packets/s to the caller.` : v.detail;
}
setInterval(renderVoice, 1000); // ages a report out when the call is gone

// ---- Live bars: levels sent every 50 ms -------------------------------------------------------------
// "App audio received": the app's audio as the extension receives it (content.js, 'app-level').
// "Teams audio sent": the Teams tab's sound as the capture sends it (offscreen.js, 'teams-level').
// Both use one model: -60..0 dBFS, a level held 150 ms then falling 30 dB/s, a peak marker held 1.5 s.
const NO_SIGNAL_MS = 500;   // no level for this long: "No signal"
const SHOW_FOR_MS = 5000;   // the app bar stays this long after the last level (then the call is over)
const FLOOR_DB = -60;       // the bar's empty end; speech sits around -30..-10 dBFS
const FALL_DB_PER_S = 30;   // how fast the bar falls after a loud moment
const HOLD_MS = 150;        // a level is held this long before the bar falls
const PEAK_HOLD_MS = 1500;
const share = (db) => Math.max(0, Math.min(100, ((db - FLOOR_DB) / -FLOOR_DB) * 100));

/** A level bar: feed(db) with each level as it comes; draw(now, dt) moves it towards what was fed. */
function meter(fill, peakMark) {
  const m = { level: FLOOR_DB, raisedAt: 0, peak: FLOOR_DB, peakAt: 0, at: 0 };
  return {
    get at() { return m.at; },
    get level() { return m.level; },
    feed(db) {
      const now = performance.now();
      m.at = now;
      if (db >= m.level) { m.level = db; m.raisedAt = now; }
      if (db >= m.peak) { m.peak = db; m.peakAt = now; }
    },
    /** Moves the bar; returns whether levels are still arriving. */
    draw(now, dt) {
      const receiving = now - m.at < NO_SIGNAL_MS;
      if (!receiving) m.level = m.peak = FLOOR_DB;
      else if (now - m.raisedAt > HOLD_MS) m.level = Math.max(FLOOR_DB, m.level - FALL_DB_PER_S * dt);
      if (now - m.peakAt > PEAK_HOLD_MS) m.peak = Math.max(m.level, m.peak - FALL_DB_PER_S * dt);
      fill.style.clipPath = `inset(0 ${100 - share(m.level)}% 0 0)`;
      peakMark.style.left = `${share(m.peak)}%`;
      return receiving;
    },
  };
}

const appBar = meter($('liveFill'), $('livePeak'));
const teamsBar = meter($('teamsFill'), $('teamsPeak'));
let teamsSending = false; // the capture's last level said the server connection is up

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === 'app-level') appBar.feed(msg.db);
  else if (msg?.type === 'teams-level') { teamsBar.feed(msg.db); teamsSending = !!msg.sending; }
});

let lastDraw = 0;
function drawBars(now) {
  requestAnimationFrame(drawBars);
  const dt = lastDraw ? (now - lastDraw) / 1000 : 0;
  lastDraw = now;

  const fresh = voice && Date.now() - voice.time < VOICE_STALE_MS;
  const inCall = fresh || (appBar.at && now - appBar.at < SHOW_FOR_MS);
  $('liveMeter').hidden = !inCall;
  if (inCall) {
    const receiving = appBar.draw(now, dt);
    const held = fresh && voice.state === 'held';
    $('liveState').textContent = receiving ? 'Receiving' : held ? 'Held by the app' : 'No signal';
    $('liveState').dataset.state = receiving ? 'on' : held ? 'held' : 'off';
    $('liveDb').textContent = receiving ? `${Math.round(appBar.level)} dBFS`
      : held ? 'The app holds its audio (Send audio is off).' : 'Nothing is arriving from the app.';
  }

  const capturing = sound.state === 'sending' || sound.state === 'connecting';
  $('teamsMeter').hidden = !capturing;
  if (capturing) {
    const measuring = teamsBar.draw(now, dt);
    const out = measuring && teamsSending;
    $('teamsState').textContent = out ? 'Sending' : measuring ? 'Not reaching the server' : 'No signal';
    $('teamsState').dataset.state = out ? 'on' : 'off';
    $('teamsDb').textContent = !measuring ? 'Nothing is coming from the Teams tab.'
      : `${Math.round(teamsBar.level)} dBFS${out ? '' : ': the sound isn\'t reaching the server (see Server connection).'}`;
  }
}
requestAnimationFrame(drawBars);

// ---- Teams audio: the tab capture (see background.js) -------------------------------------------
const SOUND = {
  sending: { label: 'Sending', pill: 'connected' },
  connecting: { label: 'Connecting…', pill: 'connecting' },
  stopped: { label: 'Not sent', pill: 'disconnected' },
};
// Only the keyboard shortcut and the menu item let Chrome capture the tab: opening this panel, or a
// button in it, doesn't count as invoking the extension on the Teams tab (see background.js).
const SOUND_HOWTO = 'Right-click the Teams page and choose "Send Teams sound to Safe Job" (or press Alt+Shift+S on the Teams tab).';
let sound = { state: 'stopped' };

function renderSound() {
  const state = SOUND[sound.state] ? sound.state : 'stopped';
  $('soundStatus').dataset.state = SOUND[state].pill;
  $('soundText').textContent = SOUND[state].label;
  $('soundDetail').dataset.state = SOUND[state].pill;
  $('soundDetail').textContent = state === 'stopped'
    ? `${sound.reason || 'Not started yet.'} ${SOUND_HOWTO}`
    : `From the tab "${sound.title || 'Teams'}".${sound.reason ? ` ${sound.reason}` : ''}`;
  $('stopSound').hidden = state === 'stopped';
}

$('stopSound').addEventListener('click', () => chrome.runtime.sendMessage({ type: 'tab-sound-stop' }).catch(() => {}));

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'session' && changes.stationStatus) {
    stationStatus = changes.stationStatus.newValue || { state: 'off' };
    render();
  }
  if (area === 'session' && changes.voice) {
    voice = changes.voice.newValue || null;
    renderVoice();
  }
  if (area === 'session' && changes.tabSound) {
    sound = changes.tabSound.newValue || { state: 'stopped' };
    renderSound();
  }
});

(async () => {
  $('serverUrl').value = (await chrome.storage.sync.get('serverUrl')).serverUrl || '';
  $('bridgeToken').value = (await chrome.storage.local.get('bridgeToken')).bridgeToken || '';
  stationStatus = (await chrome.storage.session.get('stationStatus')).stationStatus || stationStatus;
  render();
  voice = (await chrome.storage.session.get('voice')).voice || null;
  renderVoice();
  sound = (await chrome.storage.session.get('tabSound')).tabSound || sound;
  renderSound();
})();
