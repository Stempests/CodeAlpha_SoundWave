'use strict';

/* ================================================================
   SoundWave — Full Website JS
   Manages: Audio engine, routing, UI rendering, player controls
================================================================ */

// ── Song Data ──────────────────────────────────────────────────
const songs = [
  { id:0, title:'Neon Pulse',       artist:'Synthwave Collective',          album:'Digital Dreams • 2024',     art:'album1.png', genre:'Electronic', year:2024, bpm:128, key:'Amin', plays:2847392, color:['rgba(124,58,237,.45)','rgba(6,182,212,.25)'] },
  { id:1, title:'Cosmic Drift',     artist:'Nova Horizon',                  album:'Starfield Sessions • 2024', art:'album2.png', genre:'Electronic', year:2024, bpm:95,  key:'Cmaj', plays:1923847, color:['rgba(6,182,212,.4)','rgba(250,204,21,.2)']  },
  { id:2, title:'Golden Hour',      artist:'Amber Waves',                   album:'Sunsets & Echoes • 2023',   art:'album3.png', genre:'Pop',        year:2023, bpm:110, key:'Gmaj', plays:3412901, color:['rgba(244,114,182,.4)','rgba(251,146,60,.25)'] },
  { id:3, title:'Cyber Rain',       artist:'Ghost Protocol',                album:'Neon City • 2024',          art:'album4.png', genre:'Synthwave',  year:2024, bpm:140, key:'Dmin', plays:987234,  color:['rgba(52,211,153,.35)','rgba(6,182,212,.2)']  },
  { id:4, title:'Rose Quartz',      artist:'Crystal Haze',                  album:'Marble Skies • 2023',       art:'album5.png', genre:'Pop',        year:2023, bpm:88,  key:'Fmaj', plays:1547823, color:['rgba(251,113,133,.4)','rgba(124,58,237,.25)'] },
  { id:5, title:'Kesariya',         artist:'Arijit Singh',                  album:'Brahmastra • 2022',         art:'bw1.png',    genre:'Bollywood',  year:2022, bpm:76,  key:'Gmaj', plays:9823741, color:['rgba(251,146,60,.45)','rgba(250,204,21,.3)']  },
  { id:6, title:'Raataan Lambiyan', artist:'Jubin Nautiyal & Asees Kaur',   album:'Shershaah • 2021',          art:'bw2.png',    genre:'Bollywood',  year:2021, bpm:82,  key:'Amin', plays:7234109, color:['rgba(99,102,241,.4)','rgba(148,163,184,.2)']  },
  { id:7, title:'Tum Hi Ho',        artist:'Arijit Singh',                  album:'Aashiqui 2 • 2013',         art:'bw3.png',    genre:'Bollywood',  year:2013, bpm:70,  key:'Cmaj', plays:15823490, color:['rgba(239,68,68,.4)','rgba(251,113,133,.25)'] },
  { id:8, title:'Chaiyya Chaiyya', artist:'Sukhwinder Singh & Sapna Awasthi', album:'Dil Se • 1998',          art:'bw4.png',    genre:'Bollywood',  year:1998, bpm:136, key:'Emin', plays:11234012, color:['rgba(234,179,8,.4)','rgba(20,184,166,.3)']   },
  { id:9, title:'Kal Ho Naa Ho',   artist:'Sonu Nigam',                    album:'Kal Ho Naa Ho • 2003',       art:'bw5.png',    genre:'Bollywood',  year:2003, bpm:92,  key:'Fmaj', plays:8934721, color:['rgba(251,191,36,.4)','rgba(124,58,237,.25)']  },
];

const GENRES = [
  { name:'Bollywood', count:'5 songs',  gradient:'linear-gradient(135deg,#f59e0b,#ec4899)' },
  { name:'Electronic',count:'2 songs',  gradient:'linear-gradient(135deg,#7c3aed,#2563eb)' },
  { name:'Synthwave', count:'1 song',   gradient:'linear-gradient(135deg,#db2777,#7c3aed)' },
  { name:'Pop',       count:'2 songs',  gradient:'linear-gradient(135deg,#2563eb,#06b6d4)' },
  { name:'Lo-Fi',     count:'Coming soon', gradient:'linear-gradient(135deg,#0d9488,#059669)' },
  { name:'Classical', count:'Coming soon', gradient:'linear-gradient(135deg,#d97706,#dc2626)' },
  { name:'Hip-Hop',   count:'Coming soon', gradient:'linear-gradient(135deg,#374151,#1f2937)' },
  { name:'Jazz',      count:'Coming soon', gradient:'linear-gradient(135deg,#92400e,#b45309)' },
];

// unique artists
const ARTISTS = [...new Map(songs.map(s => [s.artist, s])).values()];

// ── State ──────────────────────────────────────────────────────
let currentIdx    = 0;
let isPlaying     = false;
let isShuffled    = false;
let repeatMode    = 0;      // 0=off 1=all 2=one
let volume        = 0.8;
let isMuted       = false;
let prevVolume    = 0.8;
let pausedAt      = 0;
let songDuration  = 180;
let isDragProg    = false;
let isDragVol     = false;
let likedSongs    = new Set();
let heroCurrent   = 0;
let heroTimer     = null;
let currentPage   = 'home';
let toastTmr      = null;
let shuffleOrder  = [];
let tickTmr       = null;

// ── Audio Engine ───────────────────────────────────────────────
let audioCtx   = null;
let masterGain = null;
let songNodes  = [];
let startedAt  = 0;

const SCALES = {
  Cmaj:[261.63,293.66,329.63,349.23,392,440,493.88],
  Gmaj:[196,220,246.94,261.63,293.66,329.63,369.99],
  Fmaj:[174.61,196,220,233.08,261.63,293.66,329.63],
  Amin:[220,246.94,261.63,293.66,329.63,349.23,392],
  Dmin:[146.83,164.81,174.61,196,220,233.08,261.63],
  Emin:[164.81,184.99,196,220,246.94,261.63,293.66],
};
const CHORDS = {
  Cmaj:[[0,2,4],[3,5,0],[4,6,1],[0,2,4]],
  Gmaj:[[0,2,4],[5,0,2],[4,6,1],[0,2,4]],
  Fmaj:[[0,2,4],[3,5,0],[1,3,5],[4,6,1]],
  Amin:[[0,2,4],[3,5,0],[4,6,1],[0,2,4]],
  Dmin:[[0,2,4],[3,5,0],[4,6,1],[0,2,4]],
  Emin:[[0,2,4],[3,5,0],[6,1,3],[0,2,4]],
};

function initCtx() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = isMuted ? 0 : volume;
  masterGain.connect(audioCtx.destination);
}

function stopNodes() {
  songNodes.forEach(n => { try { n.stop(); } catch(_){} });
  songNodes = [];
  clearInterval(tickTmr);
}

function scheduleSong(song, offset=0) {
  stopNodes(); initCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const scale = SCALES[song.key] || SCALES.Cmaj;
  const chords = CHORDS[song.key] || CHORDS.Cmaj;
  const beat = 60 / song.bpm, bar = beat * 4;
  const now = audioCtx.currentTime;
  startedAt = now - offset;
  songDuration = 180;

  function note(freq, start, dur, type, gainVal, det=0) {
    if (start < offset - 0.1) return;
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq; osc.detune.value = det;
    const t = now + start - offset;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.04);
    g.gain.setValueAtTime(gainVal, t + dur * .75);
    g.gain.linearRampToValueAtTime(0, t + dur);
    osc.connect(g); g.connect(masterGain);
    osc.start(t); osc.stop(t + dur + 0.05);
    songNodes.push(osc);
  }
  // Chord pads
  for (let t = 0; t < songDuration; t += bar) {
    const ci = Math.floor(t/bar) % chords.length;
    chords[ci].forEach(si => {
      note(scale[si%scale.length], t, bar+0.05, 'sine', 0.09);
      note(scale[si%scale.length]*2, t, bar+0.05, 'triangle', 0.04);
    });
  }
  // Melody
  const mel = [0,2,4,3,2,0,1,3,4,6,4,2];
  for (let t = 0; t < songDuration; t += beat) {
    note(scale[mel[Math.floor(t/beat)%mel.length]]*2, t, beat*.85, 'triangle', 0.13, Math.sin(t)*3);
  }
  // Bass
  for (let t = 0; t < songDuration; t += bar) {
    const ci = Math.floor(t/bar) % chords.length;
    note(scale[chords[ci][0]]/2, t, beat*.9, 'sawtooth', 0.14);
    note(scale[(chords[ci][0]+4)%scale.length]/2, t+beat*2, beat*.9, 'sawtooth', 0.1);
  }
  // Hi-hats
  for (let t = 0; t < songDuration; t += beat*.5) {
    const buf = audioCtx.createBuffer(1, audioCtx.sampleRate*.04, audioCtx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i=0;i<ch.length;i++) ch[i]=(Math.random()*2-1)*.18;
    const src = audioCtx.createBufferSource(), fg = audioCtx.createGain();
    const bpf = audioCtx.createBiquadFilter(); bpf.type='highpass'; bpf.frequency.value=6000;
    src.buffer = buf;
    const ts = now + t - offset;
    fg.gain.setValueAtTime(0,ts+.001); fg.gain.linearRampToValueAtTime(.25,ts+.003); fg.gain.linearRampToValueAtTime(0,ts+.04);
    src.connect(bpf); bpf.connect(fg); fg.connect(masterGain);
    if (ts > now-.01) { src.start(Math.max(now,ts)); src.stop(ts+.05); songNodes.push(src); }
  }
  // Kick
  for (let t = 0; t < songDuration; t += beat) {
    const bi = Math.round(t/beat)%4;
    if (bi!==0 && bi!==2) continue;
    const ko=audioCtx.createOscillator(), kg=audioCtx.createGain();
    ko.type='sine'; const tk=now+t-offset;
    ko.frequency.setValueAtTime(150,tk); ko.frequency.exponentialRampToValueAtTime(40,tk+.12);
    kg.gain.setValueAtTime(.7,tk); kg.gain.exponentialRampToValueAtTime(.001,tk+.18);
    ko.connect(kg); kg.connect(masterGain);
    if (tk>=now-.01){ ko.start(Math.max(now,tk)); ko.stop(tk+.2); songNodes.push(ko); }
  }
  // Snare
  for (let t = beat; t < songDuration; t += beat*2) {
    const buf=audioCtx.createBuffer(1,audioCtx.sampleRate*.12,audioCtx.sampleRate);
    const ch=buf.getChannelData(0);
    for(let i=0;i<ch.length;i++) ch[i]=(Math.random()*2-1)*Math.exp(-i/(audioCtx.sampleRate*.05));
    const src=audioCtx.createBufferSource(), sg=audioCtx.createGain();
    src.buffer=buf; const ts=now+t-offset;
    sg.gain.setValueAtTime(.35,ts); sg.gain.linearRampToValueAtTime(0,ts+.12);
    src.connect(sg); sg.connect(masterGain);
    if(ts>=now-.01){ src.start(Math.max(now,ts)); src.stop(ts+.13); songNodes.push(src); }
  }
}

function startTick() {
  clearInterval(tickTmr);
  tickTmr = setInterval(() => {
    if (!isDragProg && isPlaying) {
      const el = elapsed();
      updateAllProgress(el, songDuration);
      if (el >= songDuration) { clearInterval(tickTmr); handleSongEnd(); }
    }
  }, 100);
}
function elapsed() { return audioCtx ? Math.min(audioCtx.currentTime - startedAt, songDuration) : 0; }

// ── DOM Refs ───────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const npbBar       = $('nowPlayingBar');
const playerOverlay= $('playerOverlay');
const audioEl      = $('audioPlayer');

// ── Format ─────────────────────────────────────────────────────
const fmt = s => { if(!isFinite(s)||isNaN(s)) return '0:00'; return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`; };
const fmtPlays = n => n>=1e6 ? (n/1e6).toFixed(1)+'M' : n>=1e3 ? (n/1e3).toFixed(0)+'K' : n;

// ── Page Router ────────────────────────────────────────────────
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const target = $(`page-${page}`);
  if (target) target.classList.add('active');
  const navLink = $(`nav-${page}`);
  if (navLink) navLink.classList.add('active');
  currentPage = page;
  // Close artist detail if navigating away
  if (page !== 'artists') closeArtistDetail();
  // Close mobile sidebar
  $('navSidebar').classList.remove('open');
  $('sidebarOverlay').classList.remove('open');
}

// ── Render: Home ───────────────────────────────────────────────
function renderHome() {
  // Hero carousel (featured = songs 0,5,7,2)
  const featured = [0,5,7,2];
  renderHero(featured[0]);
  const dotsEl = $('heroDots');
  dotsEl.innerHTML = '';
  featured.forEach((si,i) => {
    const d = document.createElement('div');
    d.className = `hero-dot${i===0?' active':''}`;
    d.addEventListener('click', () => { heroCurrent=i; renderHero(featured[i]); syncHeroDots(featured,i); });
    dotsEl.appendChild(d);
  });
  clearInterval(heroTimer);
  heroTimer = setInterval(() => {
    heroCurrent = (heroCurrent+1) % featured.length;
    renderHero(featured[heroCurrent]);
    syncHeroDots(featured,heroCurrent);
  }, 5000);

  // Trending = sort by plays desc
  const trending = [...songs].sort((a,b)=>b.plays-a.plays).slice(0,8);
  renderSongRow($('trendingRow'), trending);
  renderSongRow($('bollywoodRow'), songs.filter(s=>s.genre==='Bollywood'));
  renderSongRow($('synthwaveRow'), songs.filter(s=>s.genre==='Electronic'||s.genre==='Synthwave'));
  renderArtistRow($('artistsHomeRow'), ARTISTS.slice(0,6));
}

function renderHero(idx) {
  const s = songs[idx];
  $('heroTitle').textContent  = s.title;
  $('heroArtist').textContent = s.artist;
  $('heroAlbum').textContent  = s.album;
  $('heroArt').src            = s.art;
  $('heroPlayBtn').onclick     = () => loadSong(idx, true);
  $('heroQueueBtn').onclick    = () => showToast(`"${s.title}" added to queue`);
}
function syncHeroDots(featured,active) {
  document.querySelectorAll('.hero-dot').forEach((d,i)=>d.classList.toggle('active',i===active));
}

// ── Render: Song Row ───────────────────────────────────────────
function renderSongRow(container, list) {
  if (!container) return;
  container.innerHTML = '';
  list.forEach(s => {
    const card = document.createElement('div');
    card.className = `song-card${currentIdx===s.id&&isPlaying?' now-playing':''}`;
    card.innerHTML = `
      <div class="card-art-wrap">
        <img class="card-art" src="${s.art}" alt="${s.title}" loading="lazy"/>
        <button class="card-play-btn" aria-label="Play ${s.title}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        </button>
        <div class="card-active-ind">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        </div>
      </div>
      <div class="card-title">${s.title}</div>
      <div class="card-artist">${s.artist}</div>
      <div class="card-plays">${fmtPlays(s.plays)} plays</div>`;
    card.querySelector('.card-play-btn').addEventListener('click', e => { e.stopPropagation(); loadSong(s.id, true); });
    card.addEventListener('click', () => loadSong(s.id, true));
    container.appendChild(card);
  });
}

// ── Render: Artist Row ─────────────────────────────────────────
function renderArtistRow(container, list) {
  if (!container) return;
  container.innerHTML = '';
  list.forEach(s => {
    const card = document.createElement('div');
    card.className = 'artist-card';
    const artistSongs = songs.filter(x => x.artist===s.artist);
    card.innerHTML = `
      <img src="${s.art}" alt="${s.artist}" loading="lazy"/>
      <div class="artist-card-name">${s.artist}</div>
      <div class="artist-card-genre">${s.genre}</div>
      <div class="artist-card-songs">${artistSongs.length} song${artistSongs.length>1?'s':''}</div>`;
    card.addEventListener('click', () => { navigateTo('artists'); openArtistDetail(s.artist); });
    container.appendChild(card);
  });
}

// ── Render: Discover ───────────────────────────────────────────
function renderDiscover() {
  // Genres
  const grid = $('genresGrid');
  grid.innerHTML = '';
  GENRES.forEach(g => {
    const card = document.createElement('div');
    card.className = 'genre-card';
    card.style.background = g.gradient;
    card.innerHTML = `<div class="genre-card-content"><div class="genre-card-name">${g.name}</div><div class="genre-card-count">${g.count}</div></div>`;
    card.addEventListener('click', () => {
      const filtered = songs.filter(s=>s.genre===g.name);
      if (filtered.length) { navigateTo('library'); renderLibrary(filtered); }
      else showToast(`${g.name} — coming soon 🎵`);
    });
    grid.appendChild(card);
  });

  // Top Charts
  const charts = $('chartsList');
  charts.innerHTML = '';
  [...songs].sort((a,b)=>b.plays-a.plays).slice(0,10).forEach((s,i) => {
    const row = document.createElement('div');
    row.className = 'chart-item';
    row.innerHTML = `
      <div class="chart-rank${i<3?' top':''}">${i+1}</div>
      <img src="${s.art}" alt="${s.title}" loading="lazy"/>
      <div class="chart-info">
        <div class="chart-title">${s.title}</div>
        <div class="chart-artist">${s.artist}</div>
      </div>
      <div class="chart-plays">${fmtPlays(s.plays)}</div>
      <button class="chart-play" aria-label="Play ${s.title}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
      </button>`;
    row.querySelector('.chart-play').addEventListener('click', e => { e.stopPropagation(); loadSong(s.id, true); });
    row.addEventListener('click', () => loadSong(s.id, true));
    charts.appendChild(row);
  });

  // New Releases
  const sorted = [...songs].sort((a,b)=>b.year-a.year).slice(0,6);
  renderSongRow($('newReleasesRow'), sorted);
}

// ── Render: Artists ────────────────────────────────────────────
function renderArtists() {
  const grid = $('artistsGrid');
  grid.innerHTML = '';
  ARTISTS.forEach(s => {
    const artistSongs = songs.filter(x=>x.artist===s.artist);
    const card = document.createElement('div');
    card.className = 'artist-card';
    card.innerHTML = `
      <img src="${s.art}" alt="${s.artist}" loading="lazy"/>
      <div class="artist-card-name">${s.artist}</div>
      <div class="artist-card-genre">${s.genre}</div>
      <div class="artist-card-songs">${artistSongs.length} song${artistSongs.length>1?'s':''}</div>`;
    card.addEventListener('click', () => openArtistDetail(s.artist));
    grid.appendChild(card);
  });
}

function openArtistDetail(artistName) {
  const rep = songs.find(s=>s.artist===artistName);
  if (!rep) return;
  const artistSongs = songs.filter(s=>s.artist===artistName);
  $('artistsGrid').classList.add('hidden');
  $('page-artists').querySelector('.page-hero-title').classList.add('hidden');
  const detail = $('artistDetail');
  detail.classList.add('active');
  $('artistDetailImg').src   = rep.art;
  $('artistDetailName').textContent  = artistName;
  $('artistDetailGenre').textContent = rep.genre;
  $('artistPlayBtn').onclick = () => loadSong(rep.id, true);
  renderSongListRows($('artistSongsList'), artistSongs);
}

function closeArtistDetail() {
  $('artistsGrid').classList.remove('hidden');
  const ph = $('page-artists').querySelector('.page-hero-title');
  if (ph) ph.classList.remove('hidden');
  $('artistDetail').classList.remove('active');
}
$('artistBackBtn').addEventListener('click', closeArtistDetail);

// ── Render: Library ────────────────────────────────────────────
function renderLibrary(list = songs) {
  $('libraryCount').textContent = `${list.length} song${list.length!==1?'s':''}`;
  renderSongListRows($('libraryList'), list);
}

function renderSongListRows(container, list) {
  if (!container) return;
  container.innerHTML = '';
  list.forEach((s,i) => {
    const row = document.createElement('div');
    row.className = `lib-row${currentIdx===s.id?' now-playing':''}`;
    row.innerHTML = `
      <div class="lib-row-num">${i+1}</div>
      <span class="lib-row-play">▶</span>
      <div class="lib-row-track">
        <img src="${s.art}" alt="${s.title}" loading="lazy"/>
        <div>
          <div class="lib-track-title">${s.title}</div>
          <div class="lib-track-artist">${s.artist}</div>
        </div>
      </div>
      <div class="lib-row-album">${s.album}</div>
      <div class="lib-row-dur">${fmt(180)}</div>`;
    row.addEventListener('click', () => loadSong(s.id, true));
    container.appendChild(row);
  });
}

// ── Sidebar Playlist ───────────────────────────────────────────
function renderSidebarPlaylist() {
  const sp = $('sidebarPlaylist');
  sp.innerHTML = '';
  songs.forEach(s => {
    const item = document.createElement('div');
    item.className = `sp-item${currentIdx===s.id?' active':''}`;
    item.id = `sp-${s.id}`;
    item.innerHTML = `
      <img src="${s.art}" alt="${s.title}" loading="lazy"/>
      <div class="sp-item-info">
        <div class="sp-item-title">${s.title}</div>
        <div class="sp-item-artist">${s.artist}</div>
      </div>`;
    item.addEventListener('click', () => loadSong(s.id, true));
    sp.appendChild(item);
  });
}

// ── Player Controls ────────────────────────────────────────────
function loadSong(idx, autoStart=false) {
  currentIdx = ((idx%songs.length)+songs.length)%songs.length;
  const s = songs[currentIdx];
  pausedAt = 0;
  stopNodes();

  // Update all UIs
  updateAllMeta(s);

  // Start playback
  if (autoStart || isPlaying) startPlayback(0);
  else setPlayState(false);
}

function startPlayback(offset=0) {
  initCtx();
  if (audioCtx.state==='suspended') audioCtx.resume();
  scheduleSong(songs[currentIdx], offset);
  setPlayState(true);
  $('npbTotal').textContent = fmt(songDuration);
  $('poTotalTime').textContent = fmt(songDuration);
  startTick();
}

function play() {
  initCtx();
  audioCtx.resume().then(() => {
    scheduleSong(songs[currentIdx], pausedAt);
    setPlayState(true);
    startTick();
  });
}

function pause() {
  pausedAt = elapsed();
  stopNodes();
  if (audioCtx) audioCtx.suspend();
  setPlayState(false);
}

function togglePlay() { isPlaying ? pause() : play(); }

function setPlayState(playing) {
  isPlaying = playing;
  // Play/pause icons in both player and bar
  document.querySelectorAll('.ico-play').forEach(el => el.classList.toggle('hidden', playing));
  document.querySelectorAll('.ico-pause').forEach(el => el.classList.toggle('hidden', !playing));
  // Spinning art
  $('poArt').classList.toggle('spinning', playing);
  // NPB ring
  npbBar.classList.toggle('is-playing', playing);
  // Sidebar EQ
  $('sidebarEq').classList.toggle('active', playing);
  // Visualizer
  $('poVisualizer').classList.toggle('active', playing);
  if (playing) randomizePOBars();
  // Refresh card states
  refreshCardStates();
  refreshLibraryStates();
}

function updateAllMeta(s) {
  // Full player
  $('poArt').src    = s.art;
  $('poTitle').textContent  = s.title;
  $('poArtist').textContent = s.artist;
  $('poAlbum').textContent  = s.album;
  $('poGlow').style.background  = `radial-gradient(circle,${s.color[0]},${s.color[1]},transparent 70%)`;
  $('poBgArt').style.backgroundImage = `url('${s.art}')`;
  // Mini bar
  $('npbArt').src     = s.art;
  $('npbTitle').textContent  = s.title;
  $('npbArtist').textContent = s.artist;
  // Sidebar
  $('sidebarArt').src     = s.art;
  $('sidebarTitle').textContent   = s.title;
  $('sidebarArtist').textContent  = s.artist;
  // Active items
  document.querySelectorAll('.sp-item').forEach(el => el.classList.toggle('active', el.id===`sp-${s.id}`));
  // Like state
  const liked = likedSongs.has(s.id);
  [$('likeBtn'),$('npbLike')].forEach(b => { if(b){ b.classList.toggle('liked',liked); } });
  // Reset progress
  updateAllProgress(0, songDuration);
}

function updateAllProgress(cur, dur) {
  if (!isFinite(dur)||dur===0) return;
  const pct = (cur/dur)*100;
  // Full player
  $('poProgressFill').style.width = `${pct}%`;
  $('poProgressThumb').style.left = `${pct}%`;
  $('poCurrentTime').textContent  = fmt(cur);
  // Mini bar
  $('npbFill').style.width   = `${pct}%`;
  $('npbThumb').style.left   = `${pct}%`;
  $('npbCurrent').textContent = fmt(cur);
}

function handleSongEnd() {
  setPlayState(false);
  pausedAt = 0;
  if (repeatMode===2) { startPlayback(0); return; }
  if ($('npbAutoplay').checked || repeatMode===1) nextTrack();
  else updateAllProgress(0, songDuration);
}

function nextTrack() {
  const ni = getNext();
  loadSong(ni, true);
  showToast(`▶ ${songs[ni].title}`);
}
function prevTrack() {
  const cur = elapsed();
  if (cur>3) { stopNodes(); scheduleSong(songs[currentIdx],0); pausedAt=0; startTick(); return; }
  const pi = getPrev();
  loadSong(pi, isPlaying);
  showToast(`Back to ${songs[pi].title}`);
}
function getNext() {
  if (isShuffled) { const p=shuffleOrder.indexOf(currentIdx); return shuffleOrder[(p+1)%shuffleOrder.length]; }
  return (currentIdx+1)%songs.length;
}
function getPrev() {
  if (isShuffled) { const p=shuffleOrder.indexOf(currentIdx); return shuffleOrder[(p-1+shuffleOrder.length)%shuffleOrder.length]; }
  return (currentIdx-1+songs.length)%songs.length;
}

// ── Seeking ────────────────────────────────────────────────────
function seekTo(pct) {
  pct = Math.max(0,Math.min(1,pct));
  const target = pct*songDuration;
  pausedAt = target;
  updateAllProgress(target, songDuration);
  if (isPlaying) { scheduleSong(songs[currentIdx], target); startTick(); }
}
function pctFrom(e,el) {
  const r=el.getBoundingClientRect(), cx=e.touches?e.touches[0].clientX:e.clientX;
  return Math.max(0,Math.min(1,(cx-r.left)/r.width));
}

// Progress — full player
$('poProgressTrack').addEventListener('mousedown', e => { isDragProg=true; seekTo(pctFrom(e,$('poProgressTrack'))); });
// Progress — mini bar
$('npbProgress').addEventListener('mousedown', e => { isDragProg=true; seekTo(pctFrom(e,$('npbProgress'))); });
document.addEventListener('mousemove', e => {
  if (isDragProg) { seekTo(pctFrom(e, playerOverlay.classList.contains('open') ? $('poProgressTrack') : $('npbProgress'))); }
  if (isDragVol) {
    const volEl = playerOverlay.classList.contains('open') ? $('poVolTrack') : $('npbVolTrack');
    setVolume(pctFrom(e,volEl));
  }
});
document.addEventListener('mouseup', () => { isDragProg=false; isDragVol=false; });

// Volume
function setVolume(val) {
  volume = Math.max(0,Math.min(1,val));
  if (masterGain) masterGain.gain.value = isMuted?0:volume;
  // Update both sliders
  [$('poVolFill'),$('npbVolFill')].forEach(el => { if(el) el.style.width=`${volume*100}%`; });
  [$('poVolThumb'),$('npbVolThumb')].forEach(el => { if(el) el.style.left=`${volume*100}%`; });
  if ($('poVolVal')) $('poVolVal').textContent = `${Math.round(volume*100)}%`;
  if (isMuted&&volume>0) { isMuted=false; updateVolIcons(); }
}
function toggleMute() {
  isMuted=!isMuted;
  if (masterGain) masterGain.gain.value = isMuted?0:volume;
  if (isMuted) {
    prevVolume=volume;
    [$('poVolFill'),$('npbVolFill')].forEach(el=>{if(el)el.style.width='0%'});
    [$('poVolThumb'),$('npbVolThumb')].forEach(el=>{if(el)el.style.left='0%'});
    if($('poVolVal')) $('poVolVal').textContent='0%';
  } else setVolume(prevVolume);
  updateVolIcons();
}
function updateVolIcons() {
  ['poWave1','poWave2','npbWave1','npbWave2'].forEach(id => {
    const el=$( id); if(!el)return;
    const isWave2 = id.includes('Wave2');
    el.style.display = (isMuted||volume===0||(isWave2&&volume<.5)) ? 'none' : '';
  });
}
$('poVolTrack').addEventListener('mousedown', e=>{ isDragVol=true; setVolume(pctFrom(e,$('poVolTrack'))); });
$('npbVolTrack').addEventListener('mousedown', e=>{ isDragVol=true; setVolume(pctFrom(e,$('npbVolTrack'))); });

// ── Shuffle / Repeat ───────────────────────────────────────────
function toggleShuffle() {
  isShuffled=!isShuffled;
  if(isShuffled){ shuffleOrder=songs.map((_,i)=>i).filter(i=>i!==currentIdx).sort(()=>Math.random()-.5); shuffleOrder.unshift(currentIdx); }
  [$('poShuffle'),$('npbShuffle')].forEach(b=>b&&b.classList.toggle('active',isShuffled));
  showToast(isShuffled ? '🔀 Shuffle on' : '🔀 Shuffle off');
}
function toggleRepeat() {
  repeatMode=(repeatMode+1)%3;
  [$('poRepeat'),$('npbRepeat')].forEach(b=>b&&b.classList.toggle('active',repeatMode>0));
  showToast(['🔁 Repeat off','🔁 Repeat all','🔂 Repeat one'][repeatMode]);
}

// ── Like ───────────────────────────────────────────────────────
function toggleLike() {
  const s = songs[currentIdx];
  if(likedSongs.has(s.id)) likedSongs.delete(s.id); else likedSongs.add(s.id);
  const liked=likedSongs.has(s.id);
  [$('likeBtn'),$('npbLike')].forEach(b=>{if(b){b.classList.toggle('liked',liked);}});
  showToast(liked ? `❤ Liked "${s.title}"` : `Removed from liked`);
}

// ── Full Player Overlay ────────────────────────────────────────
function openPlayer() { playerOverlay.classList.add('open'); }
function closePlayer() { playerOverlay.classList.remove('open'); }
$('npbExpand').addEventListener('click', openPlayer);
$('npbArt').addEventListener('click', openPlayer);
$('poClose').addEventListener('click', closePlayer);
$('poPlayBtn').addEventListener('click', togglePlay);
$('poPrev').addEventListener('click', prevTrack);
$('poNext').addEventListener('click', nextTrack);
$('poShuffle').addEventListener('click', toggleShuffle);
$('poRepeat').addEventListener('click', toggleRepeat);
$('poMute').addEventListener('click', toggleMute);
$('likeBtn').addEventListener('click', toggleLike);

// ── Mini Bar Controls ──────────────────────────────────────────
$('npbPlay').addEventListener('click', togglePlay);
$('npbPrev').addEventListener('click', prevTrack);
$('npbNext').addEventListener('click', nextTrack);
$('npbShuffle').addEventListener('click', toggleShuffle);
$('npbRepeat').addEventListener('click', toggleRepeat);
$('npbMute').addEventListener('click', toggleMute);
$('npbLike').addEventListener('click', toggleLike);

// ── PO Visualizer ──────────────────────────────────────────────
function randomizePOBars() {
  const bars = $('poVisualizer').querySelectorAll('span');
  bars.forEach(b => {
    const min=(Math.random()*.2+.05).toFixed(2), max=(Math.random()*.8+.2).toFixed(2), dur=(Math.random()*.5+.4).toFixed(2);
    b.style.setProperty('--min',min); b.style.setProperty('--max',max); b.style.setProperty('--dur',`${dur}s`);
    b.style.animationDuration=`${dur}s`; b.style.animationDelay=`${(Math.random()*.4).toFixed(2)}s`;
  });
  if (isPlaying) setTimeout(randomizePOBars, 3000+Math.random()*4000);
}

// ── Refresh States ─────────────────────────────────────────────
function refreshCardStates() {
  document.querySelectorAll('.song-card').forEach(c => {
    const idx = parseInt(c.dataset.idx||'-1');
    c.classList.toggle('now-playing', idx===currentIdx&&isPlaying);
  });
}
function refreshLibraryStates() {
  document.querySelectorAll('.lib-row').forEach(r => {
    const idx = parseInt(r.dataset.idx||'-1');
    r.classList.toggle('now-playing', idx===currentIdx);
  });
}

// ── Navigation ─────────────────────────────────────────────────
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const page = link.dataset.page;
    navigateTo(page);
    if (page==='discover') renderDiscover();
    if (page==='artists')  renderArtists();
    if (page==='library')  renderLibrary();
  });
});
document.querySelectorAll('.see-all-btn').forEach(b => {
  b.addEventListener('click', () => {
    const page = b.dataset.page;
    navigateTo(page);
    if (page==='discover') renderDiscover();
    if (page==='artists')  renderArtists();
    if (page==='library')  renderLibrary();
  });
});

// ── Hamburger ──────────────────────────────────────────────────
$('hamburger').addEventListener('click', () => {
  $('navSidebar').classList.toggle('open');
  $('sidebarOverlay').classList.toggle('open');
});
$('sidebarOverlay').addEventListener('click', () => {
  $('navSidebar').classList.remove('open');
  $('sidebarOverlay').classList.remove('open');
});

// ── Search ─────────────────────────────────────────────────────
$('searchInput').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  $('searchClear').classList.toggle('visible', q.length>0);
  if (!q) { if(currentPage==='search') navigateTo('home'); return; }
  const results = songs.filter(s=>s.title.toLowerCase().includes(q)||s.artist.toLowerCase().includes(q)||s.genre.toLowerCase().includes(q));
  $('searchResultsLabel').textContent = `${results.length} result${results.length!==1?'s':''} for "${e.target.value.trim()}"`;
  renderSongListRows($('searchResultsList'), results);
  navigateTo('search');
});
$('searchClear').addEventListener('click', () => {
  $('searchInput').value=''; $('searchClear').classList.remove('visible');
  navigateTo('home');
});

// Library filter & sort
$('libSearch').addEventListener('input', e => {
  const q=e.target.value.toLowerCase();
  renderLibrary(songs.filter(s=>s.title.toLowerCase().includes(q)||s.artist.toLowerCase().includes(q)));
});
$('libSortSelect').addEventListener('change', e => {
  const v=e.target.value, list=[...songs];
  if(v==='title') list.sort((a,b)=>a.title.localeCompare(b.title));
  if(v==='artist') list.sort((a,b)=>a.artist.localeCompare(b.artist));
  if(v==='duration') list.sort((a,b)=>a.bpm-b.bpm);
  renderLibrary(list);
});

// ── Toast ──────────────────────────────────────────────────────
function showToast(msg) {
  const t=$('toast'); t.textContent=msg; t.classList.add('show');
  clearTimeout(toastTmr); toastTmr=setTimeout(()=>t.classList.remove('show'),2200);
}

// ── Keyboard ───────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  const tag=e.target.tagName.toLowerCase();
  if (tag==='input'||tag==='select'||tag==='textarea') return;
  switch(e.key){
    case ' ': case 'k': e.preventDefault(); togglePlay(); break;
    case 'ArrowRight': nextTrack(); break;
    case 'ArrowLeft':  prevTrack(); break;
    case 'm': toggleMute(); break;
    case 's': toggleShuffle(); break;
    case 'r': toggleRepeat(); break;
    case 'Escape': closePlayer(); break;
  }
});

// ── Init ───────────────────────────────────────────────────────
function init() {
  renderHome();
  renderSidebarPlaylist();
  setVolume(0.8);
  updateVolIcons();
  updateAllMeta(songs[0]);
  setTimeout(()=>showToast('Hit play to start listening'), 900);
}
init();
