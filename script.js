/* =====================================================
   SOUNDWAVE — Spotify Clone JavaScript
   Features: Player, Playlists, Likes, Search,
             Dark/Light mode, LocalStorage
   ===================================================== */

"use strict";

/* =====================
   DATA — SONGS
===================== */
const SONGS = [
  { id:1,  title:"Midnight Mirage",     artist:"Aurora Skies",    album:"Neon Dreams",      dur:214, emoji:"🌙", grad:0  },
  { id:2,  title:"Electric Soul",       artist:"The Voltage",     album:"High Voltage",      dur:198, emoji:"⚡", grad:1  },
  { id:3,  title:"Cosmic Drift",        artist:"Nebula Wave",     album:"Starfall",          dur:245, emoji:"🌌", grad:2  },
  { id:4,  title:"Crimson Tide",        artist:"Red Current",     album:"Deep Water",        dur:187, emoji:"🌊", grad:3  },
  { id:5,  title:"Golden Hour",         artist:"Sunset Freq",     album:"Golden Hour",       dur:222, emoji:"🌅", grad:5  },
  { id:6,  title:"Velvet Underground",  artist:"Velvet Theory",   album:"Soft Machine",      dur:263, emoji:"🎸", grad:7  },
  { id:7,  title:"Neon Lights",         artist:"Synth City",      album:"Cyber District",    dur:201, emoji:"💡", grad:4  },
  { id:8,  title:"Paper Planes",        artist:"The Origami",     album:"Fold & Fly",        dur:194, emoji:"✈️", grad:6  },
  { id:9,  title:"Ocean Drive",         artist:"Coast Riders",    album:"Pacific Run",       dur:238, emoji:"🏄", grad:8  },
  { id:10, title:"Burning Bridges",     artist:"Pyro Notes",      album:"Inferno",           dur:209, emoji:"🔥", grad:9  },
  { id:11, title:"Teal Dreams",         artist:"Aqua Bloom",      album:"Deep Teal",         dur:233, emoji:"🌿", grad:10 },
  { id:12, title:"Emerald City",        artist:"Forest Code",     album:"Nature Protocol",   dur:217, emoji:"🌲", grad:11 },
  { id:13, title:"Crystal Clear",       artist:"Aurora Skies",    album:"Neon Dreams",       dur:192, emoji:"💎", grad:2  },
  { id:14, title:"Purple Haze",         artist:"Nebula Wave",     album:"Starfall",          dur:256, emoji:"🫧", grad:7  },
  { id:15, title:"Lost in Tokyo",       artist:"City Walkers",    album:"Urban Atlas",       dur:228, emoji:"🗼", grad:0  },
  { id:16, title:"Afterglow",           artist:"Sunset Freq",     album:"Golden Hour",       dur:241, emoji:"🌇", grad:5  },
  { id:17, title:"Static Emotion",      artist:"Synth City",      album:"Cyber District",    dur:203, emoji:"📡", grad:4  },
  { id:18, title:"Monsoon Season",      artist:"Aqua Bloom",      album:"Deep Teal",         dur:218, emoji:"🌧️", grad:10 },
  { id:19, title:"Orbit",              artist:"Space Tempo",     album:"Gravity Pull",       dur:235, emoji:"🪐", grad:2  },
  { id:20, title:"Night Crawl",         artist:"City Walkers",    album:"Urban Atlas",       dur:207, emoji:"🌃", grad:0  },
  { id:21, title:"Resonance",           artist:"The Voltage",     album:"High Voltage",       dur:199, emoji:"🎵", grad:1  },
  { id:22, title:"Bloom",               artist:"Forest Code",     album:"Nature Protocol",   dur:224, emoji:"🌸", grad:11 },
  { id:23, title:"Phantom Signal",      artist:"Red Current",     album:"Deep Water",        dur:248, emoji:"👻", grad:3  },
  { id:24, title:"The Long Way",        artist:"The Origami",     album:"Fold & Fly",        dur:261, emoji:"🛤️", grad:6  },
];

const GENRES = [
  { name:"Pop",       color:"#e91e63", emoji:"🎤" },
  { name:"Hip-Hop",   color:"#ff6f00", emoji:"🎤" },
  { name:"Electronic",color:"#0077ff", emoji:"🎛️" },
  { name:"Rock",      color:"#b71c1c", emoji:"🎸" },
  { name:"R&B",       color:"#6a1b9a", emoji:"🎶" },
  { name:"Jazz",      color:"#004d40", emoji:"🎷" },
  { name:"Classical", color:"#1565c0", emoji:"🎻" },
  { name:"Lo-fi",     color:"#37474f", emoji:"☁️" },
];

const DEFAULT_PLAYLISTS = [
  { id:"pl-1", name:"Chill Vibes",    emoji:"🌙", songs:[1,5,9,15,20] },
  { id:"pl-2", name:"Workout Mix",    emoji:"🔥", songs:[2,10,17,21,7] },
  { id:"pl-3", name:"Late Night",     emoji:"🌌", songs:[3,6,14,19,23] },
];

/* =====================
   STATE
===================== */
const LS_LIKED      = "sw_liked";
const LS_PLAYLISTS  = "sw_playlists";
const LS_THEME      = "sw_theme";
const LS_VOLUME     = "sw_volume";
const LS_PLAYED     = "sw_played";

let state = {
  currentSong:     null,
  isPlaying:       false,
  isShuffle:       false,
  isRepeat:        false,
  volume:          0.7,
  progress:        0,
  duration:        0,
  progressTimer:   null,
  liked:           new Set(JSON.parse(localStorage.getItem(LS_LIKED) || "[]")),
  playlists:       JSON.parse(localStorage.getItem(LS_PLAYLISTS)) || deepClone(DEFAULT_PLAYLISTS),
  currentPlaylist: null,   // playlist id being viewed
  currentView:     "home",
  queue:           [],
  queueIndex:      0,
  theme:           localStorage.getItem(LS_THEME) || "dark",
};

function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

/* =====================
   DOM REFS
===================== */
const $ = id => document.getElementById(id);

const playerSong      = $("playerSong");
const playerArtist    = $("playerArtist");
const playerArtInner  = $("playerArtInner");
const playerLike      = $("playerLike");
const btnPlayPause    = $("btnPlayPause");
const iconPlay        = btnPlayPause.querySelector(".icon-play");
const iconPause       = btnPlayPause.querySelector(".icon-pause");
const btnShuffle      = $("btnShuffle");
const btnRepeat       = $("btnRepeat");
const progressFill    = $("progressFill");
const progressThumb   = $("progressThumb");
const progressTrack   = $("progressTrack");
const timeCur         = $("timeCur");
const timeTot         = $("timeTot");
const volFill         = $("volFill");
const volTrack        = $("volTrack");
const toastEl         = $("toast");

/* =====================
   INIT
===================== */
document.addEventListener("DOMContentLoaded", () => {
  applyTheme(state.theme);
  buildSidebar();
  renderHomeView();
  renderSearchView();
  renderLibraryView();
  setVolume(parseFloat(localStorage.getItem(LS_VOLUME) || "0.7"));
  bindAll();
  // Load first song silently
  loadSong(SONGS[0], false);
});

/* =====================
   THEME
===================== */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(LS_THEME, theme);
}

/* =====================
   SIDEBAR
===================== */
function buildSidebar() {
  const list = $("playlistList");
  list.innerHTML = "";
  state.playlists.forEach(pl => {
    const el = document.createElement("div");
    el.className = "playlist-item" + (state.currentPlaylist === pl.id ? " active" : "");
    el.dataset.id = pl.id;
    el.innerHTML = `
      <span class="pl-item-icon">${pl.emoji}</span>
      <span class="pl-item-name">${escHtml(pl.name)}</span>
      <span class="pl-item-count">${pl.songs.length}</span>
    `;
    el.addEventListener("click", () => showPlaylistView(pl.id));
    list.appendChild(el);
  });
}

/* =====================
   HOME VIEW
===================== */
function renderHomeView() {
  // Recent row — last 6 songs shuffled
  buildSongCards($("recentRow"), shuffle([...SONGS]).slice(0, 6), "song");
  // Featured playlists
  buildPlaylistCards($("featuredRow"), state.playlists);
  // New releases
  buildSongCards($("newReleasesRow"), shuffle([...SONGS]).slice(6, 12), "song");
}

function buildSongCards(container, songs, type) {
  container.innerHTML = "";
  songs.forEach(song => {
    const card = document.createElement("div");
    card.className = "music-card";
    const gradient = `art-grad-${song.grad ?? 0}`;
    card.innerHTML = `
      <div class="card-art ${gradient}">
        <span>${song.emoji}</span>
        <button class="card-play-btn" aria-label="Play">
          <svg viewBox="0 0 24 24" fill="currentColor" width="18"><path d="M8 5v14l11-7z"/></svg>
        </button>
      </div>
      <p class="card-title">${escHtml(song.title)}</p>
      <p class="card-sub">${escHtml(song.artist)}</p>
    `;
    card.querySelector(".card-play-btn").addEventListener("click", e => {
      e.stopPropagation();
      playSong(song);
    });
    card.addEventListener("click", () => playSong(song));
    container.appendChild(card);
  });
}

function buildPlaylistCards(container, playlists) {
  container.innerHTML = "";
  playlists.forEach(pl => {
    const card = document.createElement("div");
    card.className = "music-card playlist-card";
    card.innerHTML = `
      <div class="card-art art-grad-${(pl.id.charCodeAt(3) % 12)}">
        <span style="font-size:2.2rem">${pl.emoji}</span>
        <button class="card-play-btn" aria-label="Play">
          <svg viewBox="0 0 24 24" fill="currentColor" width="18"><path d="M8 5v14l11-7z"/></svg>
        </button>
      </div>
      <p class="card-title">${escHtml(pl.name)}</p>
      <p class="card-sub">${pl.songs.length} songs</p>
    `;
    card.querySelector(".card-play-btn").addEventListener("click", e => {
      e.stopPropagation();
      playPlaylist(pl.id);
    });
    card.addEventListener("click", () => showPlaylistView(pl.id));
    container.appendChild(card);
  });
}

/* =====================
   SEARCH VIEW
===================== */
function renderSearchView() {
  const grid = $("genreGrid");
  grid.innerHTML = "";
  GENRES.forEach(g => {
    const el = document.createElement("div");
    el.className = "genre-card";
    el.style.background = g.color;
    el.innerHTML = `${g.name}<span class="genre-emoji">${g.emoji}</span>`;
    el.addEventListener("click", () => {
      filterByGenre(g.name);
    });
    grid.appendChild(el);
  });
}

function performSearch(query) {
  const container = $("searchResults");
  query = query.trim().toLowerCase();
  if (!query) {
    container.innerHTML = `<p class="search-hint">Start typing to search songs, artists or albums…</p>`;
    return;
  }
  const results = SONGS.filter(s =>
    s.title.toLowerCase().includes(query) ||
    s.artist.toLowerCase().includes(query) ||
    s.album.toLowerCase().includes(query)
  );
  if (results.length === 0) {
    container.innerHTML = `<p class="search-hint">No results for "<strong>${escHtml(query)}</strong>"</p>`;
    return;
  }
  container.innerHTML = "";
  results.forEach(song => {
    container.appendChild(buildSearchRow(song));
  });
}

function filterByGenre(genre) {
  // Show all songs in search view as a "genre" filter simulation
  switchView("search");
  const input = $("searchInput");
  input.value = genre;
  performSearch(genre);
}

function buildSearchRow(song) {
  const row = document.createElement("div");
  row.className = "search-track-row";
  const isLiked = state.liked.has(song.id);
  row.innerHTML = `
    <div class="str-art art-grad-${song.grad}">${song.emoji}</div>
    <div class="str-info">
      <p class="str-name">${escHtml(song.title)}</p>
      <p class="str-artist">${escHtml(song.artist)}</p>
    </div>
    <span class="str-dur">${formatDur(song.dur)}</span>
    <button class="str-like ${isLiked ? "liked" : ""}" data-id="${song.id}" aria-label="Like">
      <svg viewBox="0 0 24 24" fill="${isLiked ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" width="15"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>
    </button>
  `;
  row.querySelector(".str-like").addEventListener("click", e => {
    e.stopPropagation();
    toggleLike(song.id);
    const btn = e.currentTarget;
    btn.classList.toggle("liked");
    btn.querySelector("svg").setAttribute("fill", state.liked.has(song.id) ? "currentColor" : "none");
  });
  row.addEventListener("click", () => playSong(song));
  return row;
}

/* =====================
   LIBRARY VIEW
===================== */
function renderLibraryView() {
  const list = $("libraryList");
  list.innerHTML = "";

  // Liked Songs entry
  const likedEl = document.createElement("div");
  likedEl.className = "lib-item";
  likedEl.innerHTML = `
    <div class="lib-art" style="background: var(--liked-grad); border-radius: 50%;">
      <svg viewBox="0 0 24 24" fill="white" width="22"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>
    </div>
    <div class="lib-info">
      <p class="lib-name">Liked Songs</p>
      <p class="lib-meta">Playlist · ${state.liked.size} songs</p>
    </div>
  `;
  likedEl.addEventListener("click", () => switchView("liked"));
  list.appendChild(likedEl);

  state.playlists.forEach(pl => {
    const el = document.createElement("div");
    el.className = "lib-item" + (state.currentPlaylist === pl.id ? " active" : "");
    el.innerHTML = `
      <div class="lib-art art-grad-${pl.id.charCodeAt(3) % 12}" style="border-radius:8px;">
        <span style="font-size:1.6rem">${pl.emoji}</span>
      </div>
      <div class="lib-info">
        <p class="lib-name">${escHtml(pl.name)}</p>
        <p class="lib-meta">Playlist · ${pl.songs.length} songs</p>
      </div>
    `;
    el.addEventListener("click", () => showPlaylistView(pl.id));
    list.appendChild(el);
  });
}

/* =====================
   LIKED SONGS VIEW
===================== */
function renderLikedView() {
  const likedSongs = SONGS.filter(s => state.liked.has(s.id));
  $("likedCount").textContent = `${likedSongs.length} song${likedSongs.length !== 1 ? "s" : ""}`;
  const list = $("likedTrackList");
  list.innerHTML = "";
  const empty = $("likedEmpty");

  if (likedSongs.length === 0) {
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");
  likedSongs.forEach((song, i) => {
    list.appendChild(buildTrackRow(song, i + 1, {
      source: "liked",
      onPlay: () => {
        state.queue = likedSongs;
        state.queueIndex = i;
        playSong(song);
      }
    }));
  });
}

/* =====================
   PLAYLIST VIEW
===================== */
function showPlaylistView(plId) {
  state.currentPlaylist = plId;
  switchView("playlist");
  buildSidebar();
  renderPlaylistView();
}

function renderPlaylistView() {
  const pl = state.playlists.find(p => p.id === state.currentPlaylist);
  if (!pl) return;

  const plSongs = pl.songs.map(id => SONGS.find(s => s.id === id)).filter(Boolean);
  $("plTitle").textContent = pl.name;
  $("plMeta").textContent  = `${plSongs.length} song${plSongs.length !== 1 ? "s" : ""}`;
  $("playlistHeroArt").textContent = pl.emoji;
  $("playlistHeroArt").className   = `playlist-hero-art art-grad-${pl.id.charCodeAt(3) % 12}`;

  const list   = $("playlistTrackList");
  const empty  = $("plEmpty");
  list.innerHTML = "";

  if (plSongs.length === 0) {
    empty.classList.remove("hidden");
  } else {
    empty.classList.add("hidden");
    plSongs.forEach((song, i) => {
      list.appendChild(buildTrackRow(song, i + 1, {
        source: "playlist",
        onPlay: () => {
          state.queue = plSongs;
          state.queueIndex = i;
          playSong(song);
        },
        onRemove: (songId) => removeSongFromPlaylist(pl.id, songId)
      }));
    });
  }

  // Add songs panel
  buildAddSongsList(pl);
}

function buildTrackRow(song, num, opts = {}) {
  const isLiked   = state.liked.has(song.id);
  const isPlaying = state.currentSong?.id === song.id && state.isPlaying;
  const row = document.createElement("div");
  row.className = "track-row" + (isPlaying ? " playing" : "");
  row.dataset.id = song.id;

  row.innerHTML = `
    <div class="tr-num">
      <span class="num-text">${num}</span>
      <span class="tr-play-icon">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
      </span>
    </div>
    <div class="tr-info">
      <div class="tr-art art-grad-${song.grad}">${song.emoji}</div>
      <div class="tr-text">
        <p class="tr-title">${escHtml(song.title)}</p>
        <p class="tr-artist">${escHtml(song.artist)}</p>
      </div>
    </div>
    <p class="tr-album">${escHtml(song.album)}</p>
    <div class="tr-actions">
      <button class="tr-like-btn ${isLiked ? "liked" : ""}" data-id="${song.id}" aria-label="Like">
        <svg viewBox="0 0 24 24" fill="${isLiked ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" width="14"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>
      </button>
      <span class="tr-dur">${formatDur(song.dur)}</span>
      ${opts.onRemove ? `<button class="tr-menu-btn" data-id="${song.id}" title="Remove from playlist">✕</button>` : ""}
    </div>
  `;

  row.addEventListener("click", e => {
    if (e.target.closest(".tr-like-btn") || e.target.closest(".tr-menu-btn")) return;
    if (opts.onPlay) opts.onPlay();
    else playSong(song);
  });

  row.querySelector(".tr-like-btn").addEventListener("click", e => {
    e.stopPropagation();
    toggleLike(song.id);
    refreshAllLikeButtons(song.id);
    if (state.currentView === "liked") renderLikedView();
  });

  if (opts.onRemove) {
    const menuBtn = row.querySelector(".tr-menu-btn");
    if (menuBtn) {
      menuBtn.addEventListener("click", e => {
        e.stopPropagation();
        opts.onRemove(song.id);
      });
    }
  }
  return row;
}

function buildAddSongsList(pl) {
  const container = $("addSongsList");
  container.innerHTML = "";
  const existing = new Set(pl.songs);
  const available = SONGS.filter(s => !existing.has(s.id));
  if (available.length === 0) {
    container.innerHTML = `<p style="color:var(--text-2);font-size:0.85rem;padding:0.5rem 0">All songs added!</p>`;
    return;
  }
  available.forEach(song => {
    const row = document.createElement("div");
    row.className = "add-song-row";
    row.innerHTML = `
      <div class="asr-art art-grad-${song.grad}">${song.emoji}</div>
      <div class="asr-info">
        <p class="asr-title">${escHtml(song.title)}</p>
        <p class="asr-artist">${escHtml(song.artist)}</p>
      </div>
      <button class="btn-add-song" data-id="${song.id}">Add</button>
    `;
    row.querySelector(".btn-add-song").addEventListener("click", () => {
      addSongToPlaylist(pl.id, song.id);
      row.querySelector(".btn-add-song").classList.add("added");
      row.querySelector(".btn-add-song").textContent = "Added ✓";
    });
    container.appendChild(row);
  });
}

function addSongToPlaylist(plId, songId) {
  const pl = state.playlists.find(p => p.id === plId);
  if (!pl || pl.songs.includes(songId)) return;
  pl.songs.push(songId);
  savePlaylists();
  buildSidebar();
  renderPlaylistView();
  renderLibraryView();
  const song = SONGS.find(s => s.id === songId);
  showToast(`Added "${song.title}" to ${pl.name} ✓`);
}

function removeSongFromPlaylist(plId, songId) {
  const pl = state.playlists.find(p => p.id === plId);
  if (!pl) return;
  pl.songs = pl.songs.filter(id => id !== songId);
  savePlaylists();
  buildSidebar();
  renderPlaylistView();
  renderLibraryView();
}

/* =====================
   VIEW MANAGEMENT
===================== */
function switchView(name) {
  state.currentView = name;
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));

  const viewMap = {
    home:     { el: "viewHome",     nav: '[data-view="home"]' },
    search:   { el: "viewSearch",   nav: '[data-view="search"]' },
    library:  { el: "viewLibrary",  nav: '[data-view="library"]' },
    liked:    { el: "viewLiked",    nav: '[data-view="liked"]' },
    playlist: { el: "viewPlaylist", nav: null },
  };

  const target = viewMap[name];
  if (!target) return;
  const el = $(target.el);
  if (el) el.classList.add("active");
  if (target.nav) {
    const navEl = document.querySelector(target.nav);
    if (navEl) navEl.classList.add("active");
  }

  // Show/hide search bar
  $("searchBar").style.display = name === "search" ? "flex" : "none";

  // View-specific renders
  if (name === "liked")    renderLikedView();
  if (name === "library")  renderLibraryView();

  // Close mobile sidebar
  closeSidebar();
}

/* =====================
   PLAYER
===================== */
function loadSong(song, autoPlay = false) {
  if (!song) return;
  state.currentSong = song;
  state.progress    = 0;
  state.duration    = song.dur;

  // Update player UI
  playerSong.textContent   = song.title;
  playerArtist.textContent = song.artist;
  playerArtInner.textContent = song.emoji;
  playerArtInner.className   = `art-inner art-grad-${song.grad}`;

  timeTot.textContent  = formatDur(song.dur);
  timeCur.textContent  = "0:00";
  progressFill.style.width = "0%";

  updateLikeBtn();
  updatePlayingHighlight();

  if (autoPlay) startPlayback();
  else stopPlayback();
}

function playSong(song) {
  loadSong(song, true);
}

function playPlaylist(plId) {
  const pl = state.playlists.find(p => p.id === plId);
  if (!pl || pl.songs.length === 0) return;
  const plSongs = pl.songs.map(id => SONGS.find(s => s.id === id)).filter(Boolean);
  state.queue      = plSongs;
  state.queueIndex = 0;
  playSong(plSongs[0]);
}

function startPlayback() {
  state.isPlaying = true;
  iconPlay.classList.add("hidden");
  iconPause.classList.remove("hidden");
  playerArtInner.classList.add("spinning");
  clearInterval(state.progressTimer);

  const tickMs = 500;
  state.progressTimer = setInterval(() => {
    state.progress += tickMs / 1000;
    if (state.progress >= state.duration) {
      state.progress = state.duration;
      if (state.isRepeat) {
        state.progress = 0;
        startPlayback();
        return;
      }
      onSongEnd();
      return;
    }
    updateProgressUI();
  }, tickMs);
}

function stopPlayback() {
  state.isPlaying = false;
  iconPlay.classList.remove("hidden");
  iconPause.classList.add("hidden");
  playerArtInner.classList.remove("spinning");
  clearInterval(state.progressTimer);
}

function togglePlayPause() {
  if (!state.currentSong) return;
  if (state.isPlaying) stopPlayback();
  else startPlayback();
}

function onSongEnd() {
  if (state.queue.length > 0) {
    playNext();
  } else {
    stopPlayback();
  }
}

function playNext() {
  if (state.queue.length === 0) {
    // Use full library
    const idx = SONGS.findIndex(s => s.id === state.currentSong?.id);
    const next = state.isShuffle
      ? SONGS[Math.floor(Math.random() * SONGS.length)]
      : SONGS[(idx + 1) % SONGS.length];
    playSong(next);
    return;
  }
  if (state.isShuffle) {
    state.queueIndex = Math.floor(Math.random() * state.queue.length);
  } else {
    state.queueIndex = (state.queueIndex + 1) % state.queue.length;
  }
  playSong(state.queue[state.queueIndex]);
}

function playPrev() {
  if (state.progress > 3) {
    state.progress = 0;
    updateProgressUI();
    return;
  }
  if (state.queue.length === 0) {
    const idx = SONGS.findIndex(s => s.id === state.currentSong?.id);
    playSong(SONGS[(idx - 1 + SONGS.length) % SONGS.length]);
    return;
  }
  state.queueIndex = (state.queueIndex - 1 + state.queue.length) % state.queue.length;
  playSong(state.queue[state.queueIndex]);
}

function updateProgressUI() {
  const pct = (state.progress / state.duration) * 100;
  progressFill.style.width = `${pct}%`;
  progressFill.parentElement.style.setProperty("--pct", `${pct}%`);
  timeCur.textContent = formatDur(Math.floor(state.progress));
}

function seekTo(clientX) {
  const rect = progressTrack.getBoundingClientRect();
  const pct  = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  state.progress = pct * state.duration;
  updateProgressUI();
}

function setVolume(vol) {
  state.volume = Math.max(0, Math.min(1, vol));
  volFill.style.width  = `${state.volume * 100}%`;
  localStorage.setItem(LS_VOLUME, state.volume);
}

/* =====================
   LIKES
===================== */
function toggleLike(songId) {
  if (state.liked.has(songId)) {
    state.liked.delete(songId);
  } else {
    state.liked.add(songId);
    const song = SONGS.find(s => s.id === songId);
    showToast(`Added "${song?.title}" to Liked Songs ♡`);
  }
  localStorage.setItem(LS_LIKED, JSON.stringify([...state.liked]));
  updateLikeBtn();
  refreshAllLikeButtons(songId);
}

function updateLikeBtn() {
  if (!state.currentSong) return;
  const isLiked = state.liked.has(state.currentSong.id);
  playerLike.classList.toggle("liked", isLiked);
  const svg = playerLike.querySelector("svg");
  svg.setAttribute("fill", isLiked ? "currentColor" : "none");
}

function refreshAllLikeButtons(songId) {
  const isLiked = state.liked.has(songId);
  document.querySelectorAll(`[data-id="${songId}"]`).forEach(el => {
    if (el.classList.contains("tr-like-btn") || el.classList.contains("str-like")) {
      el.classList.toggle("liked", isLiked);
      el.querySelector("svg")?.setAttribute("fill", isLiked ? "currentColor" : "none");
    }
  });
  // Update liked count in library
  const libMeta = document.querySelector(".lib-item .lib-meta");
  if (libMeta && libMeta.closest(".lib-item")?.querySelector(".lib-name")?.textContent === "Liked Songs") {
    libMeta.textContent = `Playlist · ${state.liked.size} songs`;
  }
}

function updatePlayingHighlight() {
  document.querySelectorAll(".track-row").forEach(row => {
    row.classList.toggle("playing", row.dataset.id == state.currentSong?.id);
  });
}

/* =====================
   PLAYLISTS
===================== */
function savePlaylists() {
  localStorage.setItem(LS_PLAYLISTS, JSON.stringify(state.playlists));
}

function createPlaylist(name, emoji) {
  const id = "pl-" + Date.now();
  const pl = { id, name, emoji, songs: [] };
  state.playlists.push(pl);
  savePlaylists();
  buildSidebar();
  renderLibraryView();
  buildPlaylistCards($("featuredRow"), state.playlists);
  showToast(`Playlist "${name}" created!`);
  return pl;
}

function deletePlaylist(plId) {
  state.playlists = state.playlists.filter(p => p.id !== plId);
  savePlaylists();
  buildSidebar();
  renderLibraryView();
  switchView("library");
  showToast("Playlist deleted");
}

/* =====================
   SHUFFLE ALL
===================== */
function shuffleAll() {
  state.queue      = shuffle([...SONGS]);
  state.queueIndex = 0;
  state.isShuffle  = true;
  btnShuffle.classList.add("active");
  playSong(state.queue[0]);
  showToast("Shuffling all songs 🔀");
}

/* =====================
   ADD TO PLAYLIST DROPDOWN
===================== */
let dropdownSongId = null;

function showAddToPlaylistDropdown(songId, anchorEl) {
  dropdownSongId = songId;
  const dd = $("addToPlDropdown");
  const list = $("dropdownPlList");
  list.innerHTML = "";

  state.playlists.forEach(pl => {
    const item = document.createElement("div");
    item.className = "dropdown-item";
    const alreadyIn = pl.songs.includes(songId);
    item.innerHTML = `<span class="di-icon">${pl.emoji}</span>${escHtml(pl.name)}${alreadyIn ? " ✓" : ""}`;
    if (!alreadyIn) {
      item.addEventListener("click", () => {
        addSongToPlaylist(pl.id, songId);
        dd.classList.add("hidden");
      });
    }
    list.appendChild(item);
  });

  // Position dropdown near player
  dd.classList.remove("hidden");
  const rect = anchorEl.getBoundingClientRect();
  dd.style.left   = `${rect.left}px`;
  dd.style.bottom = `100px`;
}

/* =====================
   TOAST
===================== */
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
}

/* =====================
   MODALS
===================== */
function openCreatePlaylistModal() {
  $("playlistNameInput").value = "";
  $("pnpIcon").textContent = "🎵";
  document.querySelectorAll(".emoji-opt").forEach(b => b.classList.toggle("active", b.dataset.emoji === "🎵"));
  $("modalCreatePlaylist").classList.remove("hidden");
  setTimeout(() => $("playlistNameInput").focus(), 100);
}
function closeCreatePlaylistModal() {
  $("modalCreatePlaylist").classList.add("hidden");
}

/* =====================
   SIDEBAR MOBILE
===================== */
function openSidebar() {
  $("sidebar").classList.add("open");
  $("sidebarOverlay").classList.add("show");
  document.body.style.overflow = "hidden";
}
function closeSidebar() {
  $("sidebar").classList.remove("open");
  $("sidebarOverlay").classList.remove("show");
  document.body.style.overflow = "";
}

/* =====================
   BIND ALL EVENTS
===================== */
function bindAll() {
  // Theme toggle
  $("themeToggle").addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  // Sidebar mobile
  $("hamburger").addEventListener("click", openSidebar);
  $("sidebarClose").addEventListener("click", closeSidebar);
  $("sidebarOverlay").addEventListener("click", closeSidebar);

  // Nav items
  document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", e => {
      e.preventDefault();
      const view = item.dataset.view;
      if (view) switchView(view);
    });
  });

  // New playlist buttons
  $("btnNewPlaylist").addEventListener("click", openCreatePlaylistModal);
  $("btnCreatePl").addEventListener("click", openCreatePlaylistModal);

  // Create playlist modal
  $("closeCPModal").addEventListener("click", closeCreatePlaylistModal);
  $("cancelCPModal").addEventListener("click", closeCreatePlaylistModal);
  $("modalCreatePlaylist").addEventListener("click", e => {
    if (e.target === $("modalCreatePlaylist")) closeCreatePlaylistModal();
  });

  document.querySelectorAll(".emoji-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".emoji-opt").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      $("pnpIcon").textContent = btn.dataset.emoji;
    });
  });

  $("confirmCPModal").addEventListener("click", () => {
    const name  = $("playlistNameInput").value.trim() || `My Playlist #${state.playlists.length + 1}`;
    const emoji = $("pnpIcon").textContent;
    createPlaylist(name, emoji);
    closeCreatePlaylistModal();
    showPlaylistView(state.playlists[state.playlists.length - 1].id);
  });

  // Delete playlist
  $("btnDeletePlaylist").addEventListener("click", () => {
    if (state.currentPlaylist && confirm("Delete this playlist?")) {
      deletePlaylist(state.currentPlaylist);
    }
  });

  // Play playlist / shuffle
  $("btnPlayPlaylist").addEventListener("click", () => {
    if (state.currentPlaylist) playPlaylist(state.currentPlaylist);
  });
  $("btnShufflePlaylist").addEventListener("click", () => {
    if (!state.currentPlaylist) return;
    const pl = state.playlists.find(p => p.id === state.currentPlaylist);
    if (!pl || pl.songs.length === 0) return;
    const plSongs = shuffle(pl.songs.map(id => SONGS.find(s => s.id === id)).filter(Boolean));
    state.queue      = plSongs;
    state.queueIndex = 0;
    state.isShuffle  = true;
    btnShuffle.classList.add("active");
    playSong(plSongs[0]);
  });

  // Shuffle all (hero)
  $("btnShuffleAll").addEventListener("click", shuffleAll);

  // Player controls
  btnPlayPause.addEventListener("click", togglePlayPause);
  $("btnNext").addEventListener("click", playNext);
  $("btnPrev").addEventListener("click", playPrev);

  $("btnShuffle").addEventListener("click", () => {
    state.isShuffle = !state.isShuffle;
    btnShuffle.classList.toggle("active", state.isShuffle);
    showToast(state.isShuffle ? "Shuffle on" : "Shuffle off");
  });
  $("btnRepeat").addEventListener("click", () => {
    state.isRepeat = !state.isRepeat;
    btnRepeat.classList.toggle("active", state.isRepeat);
    showToast(state.isRepeat ? "Repeat on" : "Repeat off");
  });

  // Like from player
  playerLike.addEventListener("click", () => {
    if (!state.currentSong) return;
    toggleLike(state.currentSong.id);
    playerLike.classList.add("like-pop");
    playerLike.addEventListener("animationend", () => playerLike.classList.remove("like-pop"), { once: true });
    if (state.currentView === "liked") renderLikedView();
  });

  // Progress bar scrub
  let scrubbing = false;
  progressTrack.addEventListener("mousedown", e => {
    scrubbing = true;
    seekTo(e.clientX);
  });
  document.addEventListener("mousemove", e => { if (scrubbing) seekTo(e.clientX); });
  document.addEventListener("mouseup", () => { scrubbing = false; });
  progressTrack.addEventListener("touchstart", e => {
    seekTo(e.touches[0].clientX);
  }, { passive: true });

  // Volume
  let volDrag = false;
  volTrack.addEventListener("mousedown", e => {
    volDrag = true;
    const rect = volTrack.getBoundingClientRect();
    setVolume((e.clientX - rect.left) / rect.width);
  });
  document.addEventListener("mousemove", e => {
    if (!volDrag) return;
    const rect = volTrack.getBoundingClientRect();
    setVolume((e.clientX - rect.left) / rect.width);
  });
  document.addEventListener("mouseup", () => { volDrag = false; });

  $("btnMute").addEventListener("click", () => {
    setVolume(state.volume > 0 ? 0 : 0.7);
  });

  // Add to playlist
  $("btnAddToPlaylist").addEventListener("click", e => {
    if (!state.currentSong) return;
    showAddToPlaylistDropdown(state.currentSong.id, e.currentTarget);
  });
  document.addEventListener("click", e => {
    const dd = $("addToPlDropdown");
    if (!dd.classList.contains("hidden") && !e.target.closest("#addToPlDropdown") && !e.target.closest("#btnAddToPlaylist")) {
      dd.classList.add("hidden");
    }
  });

  // Search input
  const searchInput = $("searchInput");
  searchInput.addEventListener("input", () => performSearch(searchInput.value));

  // Keyboard shortcuts
  document.addEventListener("keydown", e => {
    if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
    if (e.code === "Space") { e.preventDefault(); togglePlayPause(); }
    if (e.code === "ArrowRight") { state.progress = Math.min(state.duration, state.progress + 10); updateProgressUI(); }
    if (e.code === "ArrowLeft")  { state.progress = Math.max(0, state.progress - 10); updateProgressUI(); }
  });

  // Nav back/fwd (simple view history)
  $("btnBack").addEventListener("click", () => history.back());
  $("btnFwd").addEventListener("click",  () => history.forward());
}

/* =====================
   UTILITIES
===================== */
function formatDur(secs) {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function escHtml(str) {
  return str.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[c]);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
