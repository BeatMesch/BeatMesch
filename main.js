const { app, BrowserWindow, ipcMain, session, screen, globalShortcut } = require('electron');
let quitting = false;
let mainWin = null;
const http = require('http'), fs = require('fs'), path = require('path');
let PORT = 38917;   // preferowany stały port: localStorage (listy, polubione, ustawienia) jest przypisany do adresu, więc zmiana portu gubi dane
const ROOT = path.join(__dirname, 'renderer');
app.setName('BeatMesch');
// Dane zostają w folderze poprzedniej nazwy („Nexus Music”), żeby po zmianie nazwy nie zniknęły listy, polubione i ustawienia.
app.setPath('userData', path.join(app.getPath('appData'), 'Nexus Music'));
// Jedna instancja: drugie uruchomienie tylko przywraca istniejące okno i kończy się bez błędu portu.
if (!app.requestSingleInstanceLock()) app.exit(0);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

// Lokalny serwer: dzięki niemu odtwarzacz YouTube dostaje poprawny "origin" (z file:// by nie działał).
let server = null;
function serve() {
  const handler = (q, s) => {
    let u = q.url.split('?')[0];
    if (u === '/' || u === '/callback') u = '/index.html';
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(s);
  };
  // Port może chwilowo należeć do poprzedniej instancji, która się właśnie zamyka: ponawiamy próbę,
  // a gdy nadal jest zajęty, bierzemy dowolny wolny port. Błąd nie trafia już do użytkownika jako wyjątek.
  const listen = (port, retries) => new Promise((ok, fail) => {
    const srv = http.createServer(handler);
    server = srv;
    srv.once('error', (err) => {
      if (err.code !== 'EADDRINUSE') return fail(err);
      if (retries > 0) return setTimeout(() => listen(port, retries - 1).then(ok, fail), 500);
      listen(0, 0).then(ok, fail);
    });
    srv.listen(port, '127.0.0.1', () => { PORT = srv.address().port; ok(); });
  });
  return listen(PORT, 10);
}

// Zapytania HTTP idą przez proces główny, więc nie ma problemów z CORS.
ipcMain.handle('http', async (_, url, opt) => {
  try { const r = await fetch(url, opt); return { status: r.status, body: await r.text(), url: r.url }; }
  catch (e) { return { status: 0, body: '', error: String(e) }; }
});
// Okładki pobieramy w procesie głównym, żeby móc z nich wyciągnąć kolory (canvas bez CORS).
ipcMain.handle('img', async (_, url) => {
  const r = await fetch(url);
  const b = Buffer.from(await r.arrayBuffer());
  return `data:${r.headers.get('content-type') || 'image/jpeg'};base64,${b.toString('base64')}`;
});
// YouTube Music: wyszukiwanie „utworów” (to dokładnie te wersje z płyty), używane tylko do znalezienia właściwego filmu dla odtwarzacza.
// Automatyczne przewijanie reklam: gdy odtwarzacz oznaczy reklamę (klasa „ad-showing”), wyciszamy ją i przewijamy do końca, a potem przywracamy dźwięk.
// Selektory pochodzą ze standardowego odtwarzacza YouTube i mogą wymagać poprawek, gdy YouTube je zmieni.
/*AD_BEGIN*/
const AD_SCRIPT = `(() => {
  if (window.__nxAd) return; window.__nxAd = true;
  window.__nxVid = new URL(location.href).searchParams.get('v');
  let adMuted = false, adSince = 0;
  const tick = () => {
    const p = document.querySelector('#movie_player') || document.querySelector('.html5-video-player');
    const v = document.querySelector('video');
    if (!v) return;
    // Tryb bufora: następny utwór czeka wyciszony na 0:00 (wznowimy go na końcu poprzedniego).
    if (window.__nxHold) {
      v.muted = true;
      if (!document.querySelector('.ad-showing') && isFinite(v.duration) && v.duration > 5) {
        if (!window.__nxReady && !v.paused && v.currentTime > 0.3) { v.pause(); v.currentTime = 0; window.__nxReady = true; }
        else if (window.__nxReady && !v.paused) v.pause();
      }
    }
    // YouTube sam przeszedł na inny film (autoodtwarzanie, np. z reklamą przed nim): wyciszamy od razu.
    const nowVid = new URL(location.href).searchParams.get('v');
    if (window.__nxVid && nowVid !== window.__nxVid) { v.muted = true; adMuted = true; return; }
    const ad = !!document.querySelector('.ad-showing');
    if (ad) {
      if (window.__nxAdOn !== false) {
        const av = document.querySelector('.ad-showing video') || v;   // element, który gra reklamę
        adMuted = true; av.muted = true;
        const btns = document.querySelectorAll('.ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad-button, .ytp-ad-skip-button-container button, [class*="skip-button"], [aria-label^="Pomiń"], [aria-label^="Skip"]');
        const skip = [...btns].find(b => b.offsetParent !== null);
        if (skip) skip.click();
        // Przewijamy reklamę do końca, gdy długość jest znana; wyciszenie zostaje zawsze.
        if (isFinite(av.duration) && av.duration > 0 && av.currentTime < av.duration - 0.2) av.currentTime = av.duration - 0.05;
      }
    } else {
      adSince = 0;
      if (adMuted && !window.__nxHold) { document.querySelectorAll('video').forEach(x => { x.muted = false; }); adMuted = false; }
    }
  };
  setInterval(tick, 200);
  // Reakcja natychmiastowa: zmiana klasy odtwarzacza (start reklamy) jest widoczna od razu, a nie po najbliższym odczycie.
  new MutationObserver(tick).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'] });
})();`;
/*AD_END*/
let adSkipOn = true;
const injectAd = (wc, hold) => wc.executeJavaScript(`window.__nxAdOn = ${adSkipOn}; window.__nxHold = ${!!hold}; window.__nxReady = false;` + AD_SCRIPT, true).catch(() => {});

// Blokowanie reklam tylko w oknie YouTube Music: silnik filtrów @ghostery/adblocker (listy w stylu uBlock Origin). Jeśli pakiet lub listy się nie załadują, aplikacja działa dalej bez blokowania.
let blockerP = null;
async function ymAdblock(enable) {
  try {
    const ses = session.fromPartition('persist:ytm');
    if (!blockerP) {
      const { ElectronBlocker } = require('@ghostery/adblocker-electron');
      const cache = path.join(app.getPath('userData'), 'adblock-engine.bin');
      blockerP = ElectronBlocker.fromPrebuiltAdsAndTracking(fetch, { path: cache, read: fs.promises.readFile, write: fs.promises.writeFile });
    }
    const b = await blockerP;
    if (enable) b.enableBlockingInSession(ses); else b.disableBlockingInSession(ses);
    return true;
  } catch (e) { blockerP = null; return false; }
}
// Odtwarzanie przez stronę YouTube Music (ukryte okno). To oficjalna strona z własnym odtwarzaczem, więc blokada osadzania (błąd 150) jej nie dotyczy.
// Reklamy YouTube Music (bez Premium) grają tak jak w przeglądarce – niczego nie blokujemy.
const yms = [null, null], ymReqs = [null, null], ymSeqs = [0, 0], ymHold = [false, false];
let ymCur = 0;   // numer okna, które gra teraz; drugie jest zapasowe („bufor”)
const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
function ymWindow(slot = ymCur) {
  if (yms[slot] && !yms[slot].isDestroyed()) return yms[slot];
  const w = new BrowserWindow({
    show: false, width: 1100, height: 760, title: 'YouTube Music', autoHideMenuBar: true,
    webPreferences: { partition: 'persist:ytm', backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' },
  });
  yms[slot] = w;
  w.webContents.setUserAgent(CHROME_UA);
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('dom-ready', () => injectAd(w.webContents, ymHold[slot]));
  // Google blokuje logowanie w oknach aplikacji („Ta przeglądarka lub aplikacja może nie być bezpieczna”), więc nie przechodzimy na stronę logowania.
  const noLogin = (e, url) => { if (/^https:\/\/accounts\.google\.com\//.test(url)) e.preventDefault(); };
  w.webContents.on('will-navigate', noLogin);
  w.webContents.on('will-redirect', noLogin);
  w.on('close', (e) => { if (!quitting) { e.preventDefault(); w.hide(); } });
  return w;
}
// Odsłanianie dźwięku: sprawdzamy stan co 50 ms (nie co 400 ms), żeby początek utworu nie był wyciszony.
const MUTE_JS = `(() => { const v = document.querySelector('video'), p = document.querySelector('#movie_player');
  if (!v) return null; return { t: v.currentTime || 0, paused: v.paused, ad: !!document.querySelector('.ad-showing'), vid: new URL(location.href).searchParams.get('v') }; })()`;
let muteTimer = null;
function watchMute(slot) {
  clearInterval(muteTimer);
  let busy = false, ticks = 0;
  muteTimer = setInterval(async () => {
    const ww = yms[slot];
    if (slot !== ymCur || ymHold[slot] || ++ticks > 800 || !ww || ww.isDestroyed()) return clearInterval(muteTimer);
    if (busy) return;
    busy = true;
    try {
      const st = await ww.webContents.executeJavaScript(MUTE_JS, true);
      if (st) {
        applyMute(slot, st);
        if (!st.ad && st.vid === ymReqs[slot] && st.t > 0) clearInterval(muteTimer);   // gra właściwy utwór – koniec pilnowania
      }
    } catch {}
    busy = false;
  }, 50);
}
// Dźwięk okna odsłaniamy dopiero, gdy wiemy, że gra właściwy utwór – nie reklama i nie inny film YouTube.
function applyMute(slot, st) {
  const ww = yms[slot];
  if (!ww || ww.isDestroyed() || ymHold[slot]) return;
  const mute = st.ad ? adSkipOn : ((!!st.vid && st.vid !== ymReqs[slot]) || !(st.t > 0));
  ww.webContents.setAudioMuted(!!mute);
}
const PAUSE_JS = `document.querySelector('video') && document.querySelector('video').pause()`;
ipcMain.handle('ym', async (_, cmd, arg) => {
  if (cmd === 'adblock') return ymAdblock(!!arg);
  if (cmd === 'adskip') { adSkipOn = !!arg; return Promise.all(yms.filter((w) => w && !w.isDestroyed()).map((w) => w.webContents.executeJavaScript(`window.__nxAdOn = ${adSkipOn}`).catch(() => null))); }
  // „b…” = okno zapasowe (bufor następnego utworu)
  const spare = 1 - ymCur;
  const slot = (cmd === 'preload' || cmd === 'bstate' || cmd === 'bplay' || cmd === 'discard') ? spare : ymCur;
  const w = ymWindow(slot), wc = w.webContents;
  const js = (code) => wc.executeJavaScript(code, true).catch(() => null);
  const consent = () => /consent\.(youtube|google)\.com/.test(wc.getURL());
  const stopSlot = async (s) => {   // zatrzymaj okno i wyczyść je pustą stroną (chyba że w międzyczasie przyszło „load”)
    const ww = yms[s]; if (!ww || ww.isDestroyed()) return;
    ymReqs[s] = null; const seq = ++ymSeqs[s];
    await ww.webContents.executeJavaScript(PAUSE_JS, true).catch(() => null);
    if (seq === ymSeqs[s]) ww.loadURL('about:blank').catch(() => {});
  };
  if (cmd === 'load' || cmd === 'preload') {
    ymSeqs[slot]++;
    ymReqs[slot] = String(arg);
    ymHold[slot] = cmd === 'preload';
    wc.setAudioMuted(true);   // wyciszone od pierwszej klatki (także reklamy); odsłaniamy dopiero, gdy gra właściwy utwór
    try { await w.loadURL(`https://music.youtube.com/watch?v=${encodeURIComponent(ymReqs[slot])}`); } catch {}
    if (cmd === 'load') { watchMute(slot); if (yms[slot]) sinkTo(yms[slot].webContents); }
    return consent() ? { consent: true } : { ok: true };
  }
  if (cmd === 'state' || cmd === 'bstate') {
    if (consent()) return { consent: true };
    const st = await js(`(() => { const v = document.querySelector('video'); if (!v) return null;
      return { t: v.currentTime || 0, dur: v.duration || 0, paused: v.paused, ended: (v.ended && isFinite(v.duration) && v.duration > 0 && v.currentTime >= v.duration - 1) || window.__nxEnd === new URL(location.href).searchParams.get('v'), ready: !!window.__nxReady, ad: !!(!!document.querySelector('.ad-showing')), vid: new URL(location.href).searchParams.get('v') }; })()`);
    if (!st) return null;
    if (cmd === 'state') applyMute(slot, st);
    if (st.ad) return { ...st, ended: false };   // w trakcie reklamy nie traktujemy końca filmu jako końca utworu
    // YouTube Music po końcu utworu sam przeskakuje na następny – wtedy zatrzymujemy go i oddajemy sterowanie aplikacji
    if (ymReqs[slot] && st.vid && st.vid !== ymReqs[slot]) { await js(PAUSE_JS); return { ...st, ended: true }; }
    return st;
  }
  if (cmd === 'play' || cmd === 'bplay') return js(`document.querySelector('video') && document.querySelector('video').play()`);
  if (cmd === 'pause') return js(PAUSE_JS);
  if (cmd === 'seek') return js(`(() => { const v = document.querySelector('video'); if (v) v.currentTime = ${Number(arg) || 0}; })()`);
  if (cmd === 'vol') return js(`(() => { const v = document.querySelector('video'); if (v) v.volume = ${Math.max(0, Math.min(1, (Number(arg) || 0) / 100))}; })()`);
  if (cmd === 'stop') { await stopSlot(ymCur); return true; }
  if (cmd === 'discard') { ymHold[spare] = false; await stopSlot(spare); wc.setAudioMuted(false); return true; }
  if (cmd === 'swap') {   // gotowy utwór z okna zapasowego staje się bieżącym: odcisz, od początku, graj
    const o = (arg && typeof arg === 'object') ? arg : {};   // vol: głośność startowa 0–100
    const old = ymCur; ymCur = spare; watchMute(ymCur); if (yms[ymCur]) sinkTo(yms[ymCur].webContents);
    ymHold[ymCur] = false;
    const nw = yms[ymCur].webContents;
    const volJs = o.vol != null ? `v.volume = ${Math.max(0, Math.min(1, (Number(o.vol) || 0) / 100))};` : '';
    await nw.executeJavaScript(`(() => { window.__nxHold = false; window.__nxReady = false; const v = document.querySelector('video'); if (v) { ${volJs} v.muted = false; v.currentTime = 0; v.play(); } })()`, true).catch(() => null);
    stopSlot(old);
    return { ok: true };
  }
  if (cmd === 'show') {   // jednorazowo: zgody (UE)
    if (!/music\.youtube\.com/.test(wc.getURL())) await w.loadURL('https://music.youtube.com').catch(() => {});
    w.show(); return { ok: true };
  }
  return null;
});

ipcMain.handle('ytm', async (_, q) => {
  try {
    const r = await fetch('https://music.youtube.com/youtubei/v1/search?prettyPrint=false', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://music.youtube.com', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' },
      body: JSON.stringify({ context: { client: { clientName: 'WEB_REMIX', clientVersion: '1.20241127.01.00', hl: 'en', gl: 'PL' } }, query: String(q), params: 'EgWKAQIIAWoMEA4QChADEAQQCRAF' }),
    });
    const j = await r.json(), out = [], seen = new Set();
    const walk = (o) => {
      if (!o || typeof o !== 'object') return;
      const it = o.musicResponsiveListItemRenderer;
      if (it) {
        const vid = (it.playlistItemData && it.playlistItemData.videoId) ||
          (((((it.overlay || {}).musicItemThumbnailOverlayRenderer || {}).content || {}).musicPlayButtonRenderer || {}).playNavigationEndpoint || {}).watchEndpoint?.videoId;
        const runs = (c) => ((((it.flexColumns || [])[c] || {}).musicResponsiveListItemFlexColumnRenderer || {}).text || {}).runs?.map((x) => x.text) || [];
        const title = runs(0).join('').trim();
        let parts = runs(1).join('').split(' • ').map((x) => x.trim()).filter(Boolean);
        let kind = 'song';
        if (parts.length && /^(Song|Video|Album|Single|EP|Artist|Playlist|Podcast|Episode)$/i.test(parts[0])) kind = parts.shift().toLowerCase();
        const last = parts[parts.length - 1] || '';
        const dm = last.match(/^(?:(\d+):)?(\d+):(\d{2})$/);
        const seconds = dm ? (+dm[1] || 0) * 3600 + +dm[2] * 60 + +dm[3] : 0;
        if (vid && title && seconds && !seen.has(vid) && kind === 'song') {
          seen.add(vid);
          const th = (((it.thumbnail || {}).musicThumbnailRenderer || {}).thumbnail || {}).thumbnails || [];
          out.push({ videoId: vid, title, artist: parts[0] || '', album: dm && parts.length > 2 ? parts[1] : '', seconds, thumbnail: (th[th.length - 1] || {}).url || '' });
        }
      }
      for (const k in o) walk(o[k]);
    };
    walk(j);
    return out.slice(0, 15);
  } catch { return []; }
});
ipcMain.handle('auth', (_, url, redirect) => new Promise((res) => {
  const w = new BrowserWindow({ width: 480, height: 720, autoHideMenuBar: true, backgroundColor: '#121212' });
  const check = (e, u) => {
    if (u.startsWith(redirect)) { e.preventDefault(); res(new URL(u).searchParams.get('code')); w.destroy(); }
  };
  w.webContents.on('will-redirect', check);
  w.webContents.on('will-navigate', check);
  w.on('closed', () => res(null));
  w.loadURL(url);
}));

// ───────── Discord Rich Presence ─────────
// 1) Utwórz aplikację na https://discord.com/developers/applications i wklej jej Application ID poniżej.
// 2) Bez biblioteki discord-rpc albo bez uruchomionego Discorda po prostu nic nie robi.
const DISCORD_CLIENT_ID = '1581223164787302454';   // publiczne ID aplikacji (nie jest sekretem)
let rpc = null, rpcReady = false, rpcLast = null, rpcTry = 0;
let discordUser = null;   // dane zalogowanego konta Discord (nazwa i avatar), tylko lokalnie
function sendDiscordUser() {
  if (mainWin && !mainWin.isDestroyed()) mainWin.webContents.send('discord-user', discordUser);
}
function rpcConnect() {
  if (rpcReady || rpc || !DISCORD_CLIENT_ID || DISCORD_CLIENT_ID.startsWith('WSTAW')) return;
  if (Date.now() - rpcTry < 15000) return;   // nie spamujemy prób, gdy Discord jest zamknięty
  rpcTry = Date.now();
  let DRPC; try { DRPC = require('discord-rpc'); } catch { return; }
  const c = new DRPC.Client({ transport: 'ipc' });
  rpc = c;
  c.on('ready', () => {
    rpcReady = true;
    const u = c.user;
    discordUser = u ? { id: u.id, name: u.global_name || u.username, avatar: u.avatar || null } : null;
    sendDiscordUser();
    if (rpcLast) c.setActivity(rpcLast).catch(() => {});
  });
  c.on('disconnected', () => { rpcReady = false; rpc = null; discordUser = null; sendDiscordUser(); });
  c.login({ clientId: DISCORD_CLIENT_ID }).catch(() => { rpc = null; });
}
ipcMain.handle('discord-me', () => discordUser);
ipcMain.on('presence', (_, d) => {
  if (!d || !d.title) {
    rpcLast = null;
    if (rpc && rpcReady) rpc.clearActivity().catch(() => {});
    return;
  }
  const act = {
    details: String(d.title).slice(0, 120),
    state: (d.playing ? '' : '⏸ ') + String(d.artist || 'BeatMesch').slice(0, 120),
    instance: false,
  };
  if (d.playing && d.dur > 0) {
    const now = Date.now();
    act.startTimestamp = Math.floor(now - (d.pos || 0) * 1000);
    act.endTimestamp = Math.floor(now + (d.dur - (d.pos || 0)) * 1000);
  }
  rpcLast = act;
  rpcConnect();
  if (rpc && rpcReady) rpc.setActivity(act).catch(() => {});
});
ipcMain.on('win', (e, a) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (!w) return;
  if (a === 'min') w.minimize();
  else if (a === 'max') (w.isMaximized() ? w.unmaximize() : w.maximize());
  else if (a === 'close') w.close();
});

app.whenReady().then(async () => {
  await serve();
  // YouTube odrzuca osadzony odtwarzacz bez nagłówka Referer (błąd 153), więc ustawiamy go jawnie.
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: ['*://*.youtube.com/*', '*://*.youtube-nocookie.com/*', '*://*.googlevideo.com/*'] },
    (d, cb) => { d.requestHeaders['Referer'] = `http://127.0.0.1:${PORT}/`; cb({ requestHeaders: d.requestHeaders }); }
  );
  const w = mainWin = new BrowserWindow({
    width: 1400, height: 880, minWidth: 980, minHeight: 640, backgroundColor: '#0c0c0d',
    frame: false,
    icon: path.join(__dirname, 'build', 'icon.ico'),
    autoHideMenuBar: true,
    webPreferences: { backgroundThrottling: false, preload: path.join(__dirname, 'preload.js'), autoplayPolicy: 'no-user-gesture-required' },
  });
  w.on('maximize', () => w.webContents.send('max', true));
  w.on('unmaximize', () => w.webContents.send('max', false));
  w.on('closed', () => app.quit());
  w.loadURL(`http://127.0.0.1:${PORT}/`);
});
app.on('before-quit', () => { quitting = true; if (rpc) rpc.clearActivity().catch(() => {}); if (server) { server.close(); server.closeAllConnections && server.closeAllConnections(); } });
app.on('second-instance', () => { if (mainWin && !mainWin.isDestroyed()) { if (mainWin.isMinimized()) mainWin.restore(); mainWin.show(); mainWin.focus(); } });
app.on('window-all-closed', () => app.quit());
// Próby połączenia z Discordem: po starcie i co 20 s, gdy Discord działa, a nie jest połączony
setTimeout(rpcConnect, 2000);
setInterval(rpcConnect, 20000);

// ───────── Wyspa odtwarzania (zawsze na wierzchu, gdy coś gra) ─────────
// Pojawia się sama podczas odtwarzania i zostaje nad innymi oknami.
// Skrót Ctrl+Alt+M chowa ją lub pokazuje ponownie.
let islandWin=null,islandState=null,islandTopTimer=null;
let islandForced=false,islandHidden=false,islandLastTitle='';
let islandPrefs={on:true,auto:true,top:true},islandShortcut='';
const ISLAND_W=340,ISLAND_H=70,ISLAND_HX=292;
function islandLog(msg){try{fs.appendFileSync(path.join(app.getPath('userData'),'wyspa.log'),new Date().toISOString()+' '+msg+'\n')}catch{}}
function createIsland(){
 if(islandWin&&!islandWin.isDestroyed())return islandWin;
 islandWin=new BrowserWindow({width:ISLAND_W,height:ISLAND_H,frame:false,transparent:true,backgroundColor:'#00000000',alwaysOnTop:true,skipTaskbar:true,resizable:false,minimizable:false,maximizable:false,focusable:true,show:false,
  webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true}});
 islandWin.setAlwaysOnTop(true,'screen-saver');
 islandWin.webContents.on('did-finish-load',()=>islandLog('wyspa: strona załadowana'));
 islandWin.webContents.on('did-fail-load',(e,code,desc)=>islandLog('wyspa: błąd ładowania '+code+' '+desc));
 islandWin.webContents.on('console-message',(e,lvl,msg)=>islandLog('wyspa console: '+msg));
 islandWin.once('ready-to-show',()=>{islandLog('wyspa: gotowa do pokazania'); updateIsland()});
 const d=screen.getPrimaryDisplay().workArea;
 islandWin.setPosition(Math.round(d.x+(d.width-ISLAND_W)/2),d.y+2);
 islandWin.loadURL(`http://127.0.0.1:${PORT}/island.html`);
 islandWin.on('closed',()=>{islandWin=null;clearInterval(islandTopTimer)});
 // Windows potrafi zabrać „zawsze na wierzchu” innym oknom – przypominamy to co chwilę
 clearInterval(islandTopTimer);
 islandTopTimer=setInterval(()=>{if(islandWin&&!islandWin.isDestroyed()&&islandWin.isVisible())islandWin.setAlwaysOnTop(islandPrefs.top,'screen-saver')},1500);
 return islandWin;
}
function showIsland(){
 const w=createIsland();
 islandLog('pokazuję wyspę');
 if(islandState)w.webContents.send('island-state',islandState);
 if(!w.isVisible())w.showInactive();
}
function hideIsland(){if(islandWin&&!islandWin.isDestroyed()&&islandWin.isVisible())islandWin.hide()}
function updateIsland(){
 const t=(islandState&&islandState.title)||'';
 // nowy utwór zdejmuje ukrycie skrótem; pokazuje się sama, gdy coś gra
 if(t&&t!==islandLastTitle){islandLastTitle=t;islandHidden=false}
 const minimized=!!(mainWin&&!mainWin.isDestroyed()&&mainWin.isMinimized());
 const want=islandPrefs.on&&(islandForced||(islandPrefs.auto&&minimized&&!!t&&!islandHidden));
 if(want)showIsland();else hideIsland();
}
function toggleIsland(){
 const visible=islandWin&&!islandWin.isDestroyed()&&islandWin.isVisible();
 islandLog('skrót: '+(visible?'chowam wyspę':'pokazuję wyspę'));
 if(visible){islandForced=false;islandHidden=true;hideIsland()}
 else{islandForced=true;islandHidden=false;showIsland()}
}
ipcMain.on('island-state',(_,d)=>{
 islandState=d;
 if(islandWin&&!islandWin.isDestroyed())islandWin.webContents.send('island-state',d);
 updateIsland();
});
ipcMain.handle('island-get',()=>({prefs:islandPrefs,shortcut:islandShortcut}));
ipcMain.on('island-prefs',(_,p)=>{islandPrefs={...islandPrefs,...p};updateIsland()});
// zmiana stanu okna głównego od razu aktualizuje wyspę
let islandHookedMin=false;
const islandMinTimer=setInterval(()=>{
 if(islandHookedMin||!mainWin||mainWin.isDestroyed())return;
 islandHookedMin=true;clearInterval(islandMinTimer);
 mainWin.on('minimize',updateIsland);
 mainWin.on('restore',updateIsland);
},500);
let islandAnim=null;
ipcMain.on('island-size',(_,expanded)=>{
 if(!islandWin||islandWin.isDestroyed())return;
 const d=screen.getPrimaryDisplay().workArea;
 const x=Math.round(d.x+(d.width-ISLAND_W)/2),y=d.y+2;
 const from=islandWin.getBounds().height,to=expanded?ISLAND_HX:ISLAND_H,steps=10;
 clearInterval(islandAnim);
 let step=0;
 islandAnim=setInterval(()=>{
  step++;
  const h=Math.round(from+(to-from)*(step/steps));
  if(islandWin&&!islandWin.isDestroyed())islandWin.setBounds({x,y,width:ISLAND_W,height:h});
  if(step>=steps)clearInterval(islandAnim);
 },16);
});
ipcMain.on('island-cmd',(_,c)=>{
 if(c==='show'){if(mainWin&&!mainWin.isDestroyed()){if(mainWin.isMinimized())mainWin.restore();mainWin.show();mainWin.focus()}return}
 if(mainWin&&!mainWin.isDestroyed())mainWin.webContents.send('island-cmd',c);
});
app.whenReady().then(()=>{
 // Skrót bywa zajęty przez inny program – próbujemy kilku po kolei
 const shortcuts=['CommandOrControl+Alt+M','CommandOrControl+Shift+M','Alt+Shift+M','CommandOrControl+Alt+Space','CommandOrControl+Alt+B'];
 let okSc='brak wolnego skrótu';
 for(const sc of shortcuts){
  try{if(globalShortcut.register(sc,toggleIsland)){okSc=sc;break}}catch{}
 }
 islandShortcut=okSc;
 islandLog('start aplikacji (wersja z wyspą), skrót: '+okSc);
});
app.on('will-quit',()=>{globalShortcut.unregisterAll()});

// Wyjście dźwięku: przełączamy urządzenie w oknach YouTube Music (strona ma własne elementy <video>)
let currentSink='';
function sinkTo(wc){
 if(!wc||wc.isDestroyed())return;
 const js=`document.querySelectorAll('video').forEach(v=>{try{v.setSinkId&&v.setSinkId(${JSON.stringify(currentSink)}).catch(()=>{})}catch(e){}})`;
 wc.executeJavaScript(js,true).catch(()=>{});
}
ipcMain.on('sink',(_,id)=>{
 currentSink=String(id||'');
 for(const w of yms){if(w&&!w.isDestroyed())sinkTo(w.webContents)}
});
// Uprawnienia do multimediów: bez nich system nie pokazuje nazw urządzeń Bluetooth
app.whenReady().then(()=>{
 const okPerm=perm=>['media','speaker-selection','audioCapture'].includes(perm);
 for(const ses of [session.defaultSession,session.fromPartition('persist:ytm')]){
  if(!ses||typeof ses.setPermissionRequestHandler!=='function')continue;
  ses.setPermissionRequestHandler((wc,perm,cb)=>cb(okPerm(perm)));
  if(typeof ses.setPermissionCheckHandler==='function')ses.setPermissionCheckHandler((wc,perm)=>okPerm(perm));
 }
});
