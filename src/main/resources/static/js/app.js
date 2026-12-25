// Change these to match your controller's @RequestMapping
const API_BASE   = '/songs';
const UPLOAD_URL = API_BASE;               // POST multipart, field name "song"
// GET -> [{ id, title, songs: [{ id, artist, title, duration }] }]   (404 when there are no albums)
const ALBUMS_URL = '/albums';
// POST JSON AlbumCreationRequest { title }   -> 201, no body
const CREATE_ALBUM_URL = ALBUMS_URL + '/create-album';
const createAlbumBody  = title => ({ title });
const ALBUM_TITLE_MAX  = 32;               // @Size(max = 32) on AlbumCreationRequest.title
// POST JSON AlbumAddSongRequest { songId, albumId, title, artist } -> 201, no body
const ADD_SONG_URL = ALBUMS_URL + '/add-song';
const addSongBody  = (album, song) => ({
    songId:  song.id,
    albumId: album.id,
    title:   song.title,
    artist:  song.artist
});

const $ = id => document.getElementById(id);
const player       = $('player');
const sideList     = $('side-list');
const showAll      = $('show-all');
const tracksEl     = $('tracks');
const heroAvatar   = $('hero-avatar');
const heroEyebrow  = $('hero-eyebrow');
const viewTitle    = $('view-title');
const viewCount    = $('view-count');
const playViewBtn  = $('play-view');
const playViewLbl  = $('play-view-label');
const shuffleBtn   = $('shuffle-btn');
const playBtn      = $('play-btn');
const prevBtn      = $('prev-btn');
const nextBtn      = $('next-btn');
const randomBtn    = $('random-btn');
const loopBtn      = $('loop-btn');
const muteBtn      = $('mute-btn');
const volume       = $('volume');
const volPct       = $('vol-pct');
const seek         = $('seek');
const curTime      = $('cur-time');
const durTime      = $('dur-time');
const npTitle      = $('np-title');
const npSub        = $('np-sub');
const npArt        = document.querySelector('.np-art');
const npArtName    = $('np-art-name');
const favBtn       = $('fav-btn');
const wave         = $('wave');
const upNextEl     = $('up-next');
const uploadBtn    = $('upload-btn');
const uploadInput  = $('upload-input');
const uploadLabel  = $('upload-label');
const contentEl    = document.querySelector('.content');
const viewTabs     = document.querySelectorAll('.view-tab');
const searchInput  = $('search');
const toolbarLabel = $('toolbar-label');
const songsView    = $('songs-view');
const albumsView   = $('albums-view');
const albumsBrowse = $('albums-browse');
const albumGrid    = $('album-grid');
const previewEl    = $('album-preview');

const ICONS = {
    play:  '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
    vol:   '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.47 4.47 0 0 0 2.5-4z"/></svg>',
    mute:  '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z"/></svg>',
    note:  '<svg viewBox="0 0 24 24"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>',
    loop:  '<svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg>',
    loopOne: '<svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"/></svg>',
    more:  '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    plus:  '<svg viewBox="0 0 24 24"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>',
    chevron: '<svg viewBox="0 0 24 24"><path d="M9.3 6.7l1.4-1.4 6.7 6.7-6.7 6.7-1.4-1.4 5.3-5.3z"/></svg>',
    album: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 12.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7zm0-5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>',
    queue: '<svg viewBox="0 0 24 24"><path d="M3 6h12v2H3zm0 4h12v2H3zm0 4h8v2H3zm13 0v-3h2v3h3v2h-3v3h-2v-3h-3v-2z"/></svg>'
};
const WAVE_BARS = 26;
const CHUNK = 40;         // songs per rendered block (off-screen blocks are skipped by the browser)

let groups = [];          // [{ artist, letter, songs: [{ song, index }] }]
let queue = [];           // all songs in display order (A–Z by artist), plus album-only extras
let indexById = new Map();// String(song.id) -> queue index
let songRows = new Map(); // queue index -> row element (current view only)
let previewRows = [];     // [{ id, row }] rows in the album preview
let selectedArtist = null;
let currentIndex = -1;
let context = [];         // queue indices of the list playback started from
let order = [];           // play order of that list (shuffled or not)
let pos = -1;             // position of the current song in `order`
let shuffle = false;
let loopMode = 'off';     // 'off' | 'all' (the playing list) | 'one' (the current song)
let favorites = loadFavorites();
let albums = [];          // from ALBUMS_URL
let selectedAlbumId = null;
let creatingAlbum = false; // "New album" form open in the preview panel
let view = 'songs';       // 'songs' | 'albums'
let query = '';           // current search, lower case

if (navigator.audioSession) {
    navigator.audioSession.type = 'playback';
}

// ---------- helpers ----------
function formatDuration(duration) {
    if (duration == null || duration === '') return '';
    if (String(duration).includes(':')) return duration;
    const seconds = Number(duration);
    if (Number.isNaN(seconds)) return duration;
    return formatTime(seconds);
}

function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
}

function toSeconds(duration) {
    if (duration == null || duration === '') return 0;
    if (String(duration).includes(':')) {
        return String(duration).split(':').reduce((t, part) => t * 60 + (Number(part) || 0), 0);
    }
    return Number(duration) || 0;
}

function letterOf(name) {
    const ch = String(name).trim().charAt(0).toUpperCase();
    return /\p{L}/u.test(ch) ? ch : '#';
}

function initials(name) {
    const words = String(name ?? '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '♪';
    return words.slice(0, 2).map(w => [...w][0]).join('').toUpperCase();
}

function plural(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }

function sameId(a, b) { return a != null && b != null && String(a) === String(b); }

function matches(...fields) {
    return fields.some(f => String(f ?? '').toLowerCase().includes(query));
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
}

function setRangeFill(input) {
    const max = Number(input.max) || 0;
    const pct = max > 0 ? (Number(input.value) / max) * 100 : 0;
    input.style.setProperty('--pct', pct + '%');
}

function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function hash(str) {
    let h = 2166136261;
    for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
}

// The backend's ErrorResponse is { error: "..." }; fall back to the status code
async function errorText(res) {
    try {
        const body = await res.json();
        if (body?.error) return body.error;
    } catch {}
    return `HTTP ${res.status}`;
}

async function postJson(url, body) {
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(await errorText(res));
    return res;
}

function loadFavorites() {
    try { return new Set(JSON.parse(localStorage.getItem('favorites') || '[]')); }
    catch { return new Set(); }
}
function saveFavorites() {
    try { localStorage.setItem('favorites', JSON.stringify([...favorites])); } catch {}
}

// All library songs (not album-only extras), in display order
function allIndices() {
    return groups.flatMap(g => g.songs.map(s => s.index));
}

// Artist groups shown in the Songs view (artist filter + search)
function visibleGroups() {
    const base = selectedArtist === null ? groups : groups.filter(g => g.artist === selectedArtist);
    if (!query) return base;
    return base
        .map(g => ({ ...g, songs: g.songs.filter(({ song }) => matches(song.title, song.artist)) }))
        .filter(g => g.songs.length);
}

function visibleAlbums() {
    if (!query) return albums;
    return albums.filter(a => matches(albumName(a), albumArtist(a)));
}

// Indices of the songs in the current view
function viewIndices() {
    if (view === 'albums') return visibleAlbums().flatMap(albumIndices);
    return visibleGroups().flatMap(g => g.songs.map(s => s.index));
}

// ---------- album data ----------
function albumName(album) {
    return album.name ?? album.title ?? 'Untitled album';
}

function albumYear(album) {
    return album.year ?? album.releaseYear ?? '';
}

function rawAlbumSongs(album) {
    if (Array.isArray(album.songs)) return album.songs;
    if (Array.isArray(album._songs)) return album._songs;
    return null;   // not loaded yet
}

// An album song can be a full song object or just an id
function resolveSong(s) {
    const isObj = s !== null && typeof s === 'object';
    const id = isObj ? s.id : s;
    const i = indexById.get(String(id));
    if (i !== undefined) return queue[i];
    return isObj ? s : { id, title: 'Unknown title' };
}

function albumSongs(album) {
    const raw = rawAlbumSongs(album);
    return raw ? raw.map(resolveSong) : null;
}

// Queue index for a song; songs that only exist in an album are appended
function indexOfSong(song) {
    const key = String(song.id);
    if (indexById.has(key)) return indexById.get(key);
    queue.push(song);
    indexById.set(key, queue.length - 1);
    return queue.length - 1;
}

function albumIndices(album) {
    return (albumSongs(album) ?? []).map(indexOfSong);
}

function trackCount(album) {
    const raw = rawAlbumSongs(album);
    if (raw) return raw.length;
    const n = album.songCount ?? album.trackCount;
    return n == null ? null : Number(n);
}

function albumArtist(album) {
    if (album.artist) return typeof album.artist === 'object' ? album.artist.name ?? '' : album.artist;
    const songs = albumSongs(album);
    if (!songs?.length) return '';
    const counts = new Map();
    songs.forEach(s => { if (s.artist) counts.set(s.artist, (counts.get(s.artist) || 0) + 1); });
    let best = '', n = 0;
    counts.forEach((c, artist) => { if (c > n) { best = artist; n = c; } });
    return counts.size > 1 && n < songs.length / 2 ? 'Various artists' : best;
}

// GET /albums already returns every album with its songs, so there is nothing to fetch;
// an album without a "songs" array is treated as empty
function ensureAlbumSongs(album) {
    if (!rawAlbumSongs(album)) album._songs = [];
    return Promise.resolve();
}

// ---------- playback ----------
function setOrder(indices, startIndex) {
    context = indices.slice();
    order = shuffle
        ? [startIndex, ...shuffled(indices.filter(i => i !== startIndex))]
        : indices.slice();
    pos = order.indexOf(startIndex);
}

// atPos: exact spot in `order` (needed because a queued album can repeat songs)
function playSong(index, fromList, atPos) {
    const song = queue[index];
    if (!song) return;

    if (fromList) setOrder(fromList, index);
    else if (atPos != null && order[atPos] === index) pos = atPos;
    else if (order.indexOf(index) !== -1) pos = order.indexOf(index);
    else {
        const all = allIndices();
        setOrder(all.includes(index) ? all : [index], index);
    }

    // "Loop song" belongs to one song: starting a different one switches it off
    if (loopMode === 'one' && index !== currentIndex) setLoop('off');

    currentIndex = index;
    player.src = `${API_BASE}/${song.id}`;
    player.play().catch(() => {});
    updateMediaSession(song);

    renderNowPlaying();
    renderUpNext();
    highlightPlaying();
}

function highlightPlaying() {
    songRows.forEach((row, i) => row.classList.toggle('active', i === currentIndex));
    const id = currentIndex === -1 ? null : queue[currentIndex]?.id;
    previewRows.forEach(({ id: rowId, row }) =>
        row.classList.toggle('active', id != null && rowId === String(id)));
}

async function playView() {
    if (view === 'albums') await Promise.all(visibleAlbums().map(ensureAlbumSongs));
    const list = viewIndices();
    if (!list.length) return;
    const start = shuffle ? list[Math.floor(Math.random() * list.length)] : list[0];
    playSong(start, list);
}

function next() {
    if (pos + 1 < order.length) playSong(order[pos + 1], null, pos + 1);
    else if (loopMode === 'all' && order.length) playSong(order[0], null, 0);
}

function prev() {
    if (player.currentTime > 3 || pos <= 0) { player.currentTime = 0; return; }
    playSong(order[pos - 1], null, pos - 1);
}

function togglePlay() {
    if (currentIndex === -1) { playView(); return; }
    if (player.paused) player.play().catch(() => {});
    else player.pause();
}

function toggleShuffle() {
    shuffle = !shuffle;
    shuffleBtn.classList.toggle('on', shuffle);
    shuffleBtn.setAttribute('aria-pressed', shuffle);
    if (currentIndex !== -1) {
        setOrder(context, currentIndex);
        renderUpNext();
    } else if (shuffle) {
        playView();
    }
}

// Songs on screen: the previewed album, or the (filtered) artist / all songs list
function displayedIndices() {
    if (view !== 'albums') return viewIndices();
    const album = albums.find(a => sameId(a.id, selectedAlbumId));
    return album ? albumIndices(album) : [];
}

// Jump to a random displayed song, never the current one
function playRandom() {
    const list = displayedIndices();
    const others = list.filter(i => i !== currentIndex);
    if (!others.length) { toast('No other songs here to shuffle', true); return; }
    playSong(others[Math.floor(Math.random() * others.length)], list);
}

const LOOP_LABELS = { off: 'Loop off', all: 'Looping the list', one: 'Looping this song' };

function setLoop(mode) {
    loopMode = mode;
    loopBtn.innerHTML = mode === 'one' ? ICONS.loopOne : ICONS.loop;
    loopBtn.classList.toggle('on', mode !== 'off');
    loopBtn.title = LOOP_LABELS[mode];
    loopBtn.setAttribute('aria-label', LOOP_LABELS[mode]);
}

function cycleLoop() {
    setLoop({ off: 'all', all: 'one', one: 'off' }[loopMode]);
    renderUpNext();
    toast(LOOP_LABELS[loopMode]);
}

async function playAlbum(album) {
    await ensureAlbumSongs(album);
    const list = albumIndices(album);
    if (!list.length) { toast('This album has no tracks yet', true); return; }
    const start = shuffle ? list[Math.floor(Math.random() * list.length)] : list[0];
    playSong(start, list);
}

// Put the album's songs right after the current song
async function queueAlbum(album) {
    await ensureAlbumSongs(album);
    const list = albumIndices(album);
    if (!list.length) { toast('This album has no tracks yet', true); return; }
    if (currentIndex === -1) { playSong(list[0], list); return; }
    order.splice(pos + 1, 0, ...list);
    renderUpNext();
    toast(`Queued ${albumName(album)}`);
}

function updateMediaSession(song) {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title ?? 'Unknown title',
        artist: song.artist ?? 'Unknown artist',
    });
    navigator.mediaSession.setActionHandler('play', () => player.play());
    navigator.mediaSession.setActionHandler('pause', () => player.pause());
    navigator.mediaSession.setActionHandler('previoustrack', prev);
    navigator.mediaSession.setActionHandler('nexttrack', next);
}

// ---------- now playing panel ----------
function renderNowPlaying() {
    const song = queue[currentIndex];
    if (!song) {
        npTitle.textContent = 'Nothing playing';
        npSub.textContent = 'Pick a track to start';
        npArtName.textContent = '—';
        favBtn.classList.remove('on');
        buildWave('');
        return;
    }
    const artist = song.artist ?? 'Unknown artist';
    npTitle.textContent = song.title ?? 'Unknown title';
    npSub.textContent = artist;
    npArtName.textContent = artist;
    const fav = favorites.has(String(song.id));
    favBtn.classList.toggle('on', fav);
    favBtn.setAttribute('aria-pressed', fav);
    buildWave(song.id ?? song.title);
}

// Decorative bars, same shape for the same song, lit up as it plays
function buildWave(seed) {
    wave.innerHTML = '';
    let h = hash(seed);
    for (let i = 0; i < WAVE_BARS; i++) {
        h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
        const bar = document.createElement('i');
        bar.style.height = seed === '' ? '20%' : `${25 + (h % 76)}%`;
        wave.appendChild(bar);
    }
    updateWave();
}

function updateWave() {
    const d = player.duration;
    const p = isFinite(d) && d > 0 ? player.currentTime / d : 0;
    const lit = Math.round(p * WAVE_BARS);
    [...wave.children].forEach((bar, i) => bar.classList.toggle('on', i < lit));
}

function renderUpNext() {
    upNextEl.innerHTML = '';
    let upcoming = [];   // positions in `order`
    if (currentIndex !== -1) {
        upcoming = [1, 2, 3].map(k => pos + k);
        // When the list loops, continue from its start
        if (loopMode === 'all') upcoming = upcoming.slice(0, order.length).map(at => at % order.length);
        upcoming = upcoming.filter(at => at < order.length);
    }
    if (!upcoming.length) {
        upNextEl.appendChild(el('div', 'empty',
            currentIndex === -1 ? 'Nothing queued yet' : 'End of the list'));
        return;
    }
    upcoming.forEach(at => {
        const i = order[at];
        const song = queue[i];
        const item = el('div', 'item');
        item.append(
            el('span', null, song.title ?? 'Unknown title'),
            el('span', 'dur', formatDuration(song.duration))
        );
        item.addEventListener('click', () => playSong(i, null, at));
        upNextEl.appendChild(item);
    });
}

function renderPlayIcon() {
    const playing = !player.paused && !player.ended;
    playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    npArt.classList.toggle('spinning', playing);
}

function renderMuteIcon() {
    muteBtn.innerHTML = (player.muted || player.volume === 0) ? ICONS.mute : ICONS.vol;
    const v = player.muted ? 0 : player.volume;
    volPct.textContent = `${Math.round(v * 100)}%`;
}

// ---------- controls ----------
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', prev);
nextBtn.addEventListener('click', next);
randomBtn.addEventListener('click', playRandom);
loopBtn.addEventListener('click', cycleLoop);
playViewBtn.addEventListener('click', playView);
shuffleBtn.addEventListener('click', toggleShuffle);
muteBtn.addEventListener('click', () => { player.muted = !player.muted; });

favBtn.addEventListener('click', () => {
    const song = queue[currentIndex];
    if (!song) return;
    const id = String(song.id);
    favorites.has(id) ? favorites.delete(id) : favorites.add(id);
    saveFavorites();
    renderNowPlaying();
});

volume.addEventListener('input', () => {
    player.volume = Number(volume.value);
    player.muted = false;
    setRangeFill(volume);
});

let seeking = false;
seek.addEventListener('input', () => {
    seeking = true;
    setRangeFill(seek);
    curTime.textContent = formatTime(seek.value);
});
seek.addEventListener('change', () => {
    player.currentTime = Number(seek.value);
    seeking = false;
});

player.addEventListener('play', renderPlayIcon);
player.addEventListener('pause', renderPlayIcon);
player.addEventListener('volumechange', renderMuteIcon);
player.addEventListener('loadedmetadata', () => {
    seek.max = isFinite(player.duration) ? player.duration : 0;
    durTime.textContent = formatTime(player.duration);
});
player.addEventListener('timeupdate', () => {
    updateWave();
    if (seeking) return;
    seek.value = player.currentTime;
    setRangeFill(seek);
    curTime.textContent = formatTime(player.currentTime);
});

// When a song ends: repeat it, go to the next one, or start the list over
player.addEventListener('ended', () => {
    if (loopMode === 'one') {
        player.currentTime = 0;
        player.play().catch(() => {});
    } else if (pos + 1 < order.length || loopMode === 'all') next();
    else renderPlayIcon();
});

// ---------- upload ----------
uploadBtn.addEventListener('click', () => uploadInput.click());
uploadInput.addEventListener('change', async () => {
    const file = uploadInput.files[0];
    if (!file) return;
    const form = new FormData();
    form.append('song', file);

    uploadBtn.disabled = true;
    uploadLabel.textContent = 'Uploading…';
    try {
        const res = await fetch(UPLOAD_URL, { method: 'POST', body: form });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        uploadLabel.textContent = 'Uploaded';
        await loadSongs();
    } catch (err) {
        uploadLabel.textContent = 'Upload failed';
        console.error('Upload failed:', err);
    } finally {
        uploadInput.value = '';
        setTimeout(() => {
            uploadBtn.disabled = false;
            uploadLabel.textContent = 'Upload Song';
        }, 1800);
    }
});

// ---------- track "..." menu ----------
// One shared menu element, moved into whichever row's "..." was pressed.
const menu = el('div', 'track-menu');
menu.hidden = true;
menu.setAttribute('role', 'menu');
menu.innerHTML = `
    <div class="menu-item has-sub">
        <button type="button" class="menu-btn" aria-haspopup="true" aria-expanded="false">
            ${ICONS.plus}<span>Add to album</span>${ICONS.chevron}
        </button>
        <div class="submenu"><div class="submenu-list"></div></div>
    </div>`;
const subItem   = menu.querySelector('.has-sub');
const subBtn    = subItem.querySelector('.menu-btn');
const albumList = menu.querySelector('.submenu-list');
let menuRow = null;
let menuSong = null;

// Clicks inside the menu must not start playing the row's song
menu.addEventListener('click', e => e.stopPropagation());

// Hover opens the album list; click/tap toggles it (for touch screens)
subBtn.addEventListener('click', () => {
    const open = subItem.classList.toggle('open');
    subBtn.setAttribute('aria-expanded', open);
});

function renderAlbumList() {
    albumList.innerHTML = '';
    if (!albums.length) {
        albumList.appendChild(el('div', 'menu-empty', 'No albums'));
        return;
    }
    albums.forEach(album => {
        const btn = el('button', 'menu-btn');
        btn.type = 'button';
        btn.setAttribute('role', 'menuitem');
        btn.innerHTML = ICONS.album;
        btn.append(el('span', null, albumName(album)));
        btn.addEventListener('click', () => addToAlbum(album, menuSong));
        albumList.appendChild(btn);
    });
}

function openMenu(row, song) {
    if (menuRow === row && !menu.hidden) { closeMenu(); return; }
    closeMenu();

    menuRow = row;
    menuSong = song;
    row.classList.add('menu-open');
    row.appendChild(menu);
    menu.classList.remove('up', 'left');
    renderAlbumList();
    menu.hidden = false;

    // Keep it inside the track area: open upwards near the bottom,
    // and open the album list to the left when there's no room on the right
    const c = contentEl.getBoundingClientRect();
    const m = menu.getBoundingClientRect();
    if (m.bottom > c.bottom - 4 && m.top - m.height > c.top) menu.classList.add('up');
    if (c.right - m.right < m.width + 12) menu.classList.add('left');

    loadAlbums();   // refresh in the background
}

function closeMenu() {
    if (menu.hidden) return;
    menu.hidden = true;
    subItem.classList.remove('open');
    subBtn.setAttribute('aria-expanded', 'false');
    menuRow?.classList.remove('menu-open');
    menuRow = null;
    menuSong = null;
}

document.addEventListener('click', closeMenu);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

async function addToAlbum(album, song) {
    if (!song) return;
    closeMenu();
    try {
        await postJson(ADD_SONG_URL, addSongBody(album, song));
        toast(`Added to ${albumName(album)}`);
        loadAlbums();
    } catch (err) {
        toast(`Could not add to album: ${err.message}`, true);
        console.error('Add to album failed:', err);
    }
}

// ---------- toast ----------
const toastEl = el('div', 'toast');
toastEl.hidden = true;
document.body.appendChild(toastEl);
let toastTimer;
function toast(message, isError = false) {
    toastEl.textContent = message;
    toastEl.classList.toggle('error', isError);
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2200);
}

// ---------- data ----------
// The backend already groups and sorts:
// [{ artist: "Pop Smoke", songs: [{ id, artist, title, duration }, ...] }, ...]
// Here we only flatten the songs into the play queue, keeping that order.
function buildGroups(buckets) {
    queue = [];
    indexById = new Map();
    return buckets.map(bucket => {
        const artist = bucket.artist ?? 'Unknown artist';
        return {
            artist,
            letter: letterOf(artist),
            songs: (bucket.songs ?? []).map(song => {
                queue.push(song);
                const key = String(song.id);
                if (!indexById.has(key)) indexById.set(key, queue.length - 1);
                return { song, index: queue.length - 1 };
            })
        };
    });
}

// ---------- rendering: sidebar + songs ----------
function renderSidebar() {
    sideList.innerHTML = '';
    let lastLetter = null;
    groups.forEach(g => {
        if (g.letter !== lastLetter) {
            sideList.appendChild(el('div', 'letter', g.letter));
            lastLetter = g.letter;
        }
        const item = el('button', 'side-item');
        item.dataset.artist = g.artist;
        item.append(el('span', null, g.artist), el('span', 'n', g.songs.length));
        item.addEventListener('click', () => selectArtist(g.artist));
        sideList.appendChild(item);
    });
}

function trackRow(song, index, number, list) {
    const row = el('div', 'track');
    const name = el('div', 'name');
    name.append(el('span', 'tri'), el('span', null, song.title ?? 'Unknown title'));

    const more = el('button', 'more-btn');
    more.type = 'button';
    more.setAttribute('aria-label', 'More options');
    more.innerHTML = ICONS.more;
    more.addEventListener('click', e => {
        e.stopPropagation();
        openMenu(row, song);
    });

    row.append(
        el('span', 'num', String(number).padStart(2, '0')),
        name,
        el('span', 'dur', formatDuration(song.duration)),
        more
    );
    row.classList.toggle('active', index === currentIndex);
    row.addEventListener('click', () => playSong(index, list));
    songRows.set(index, row);
    return row;
}

function renderTracks() {
    closeMenu();
    tracksEl.innerHTML = '';
    songRows = new Map();

    if (!queue.length) {
        tracksEl.appendChild(el('div', 'status', 'No songs found.'));
        return;
    }

    const shown = visibleGroups();
    if (!shown.length) {
        tracksEl.appendChild(el('div', 'status', `No songs match “${searchInput.value.trim()}”`));
        return;
    }
    const list = shown.flatMap(g => g.songs.map(s => s.index));

    shown.forEach(g => {
        if (selectedArtist === null) {
            const label = el('div', 'group-label');
            label.append(el('span', null, g.artist), el('span', 'n', g.songs.length));
            tracksEl.appendChild(label);
        }
        // Split long artists into blocks so off-screen blocks aren't drawn
        for (let start = 0; start < g.songs.length; start += CHUNK) {
            const grid = el('div', 'track-grid');
            g.songs.slice(start, start + CHUNK).forEach(({ song, index }, i) =>
                grid.appendChild(trackRow(song, index, start + i + 1, list)));
            tracksEl.appendChild(grid);
        }
    });
}

// ---------- rendering: albums ----------
function coverEl(album, className) {
    const cover = el('div', className);
    const disc = el('div', 'disc');
    disc.appendChild(el('span'));
    cover.append(disc, el('div', 'initials', initials(albumArtist(album) || albumName(album))));
    return cover;
}

function albumCard(album) {
    const card = el('button', 'album-card');
    card.type = 'button';
    card.dataset.id = album.id;
    const count = trackCount(album);
    card.append(
        coverEl(album, 'cover'),
        el('div', 'album-name', albumName(album)),
        el('div', 'album-meta', [albumArtist(album), albumYear(album)].filter(Boolean).join(' · ') || '\u00a0'),
        el('div', 'album-count', count == null ? '' : plural(count, 'track'))
    );
    card.classList.toggle('selected', sameId(album.id, selectedAlbumId));
    card.addEventListener('click', () => selectAlbum(album.id));
    card.addEventListener('dblclick', () => playAlbum(album));
    return card;
}

function refreshCard(album) {
    const old = albumGrid.querySelector(`.album-card[data-id="${CSS.escape(String(album.id))}"]`);
    if (old) old.replaceWith(albumCard(album));
}

function renderAlbums() {
    albumGrid.innerHTML = '';

    if (!albums.some(a => sameId(a.id, selectedAlbumId))) selectedAlbumId = albums[0]?.id ?? null;

    const list = visibleAlbums();
    if (!albums.length) {
        // no albums (or none could be loaded): leave the grid empty
    } else if (!list.length) {
        albumGrid.appendChild(el('div', 'status', `No albums match “${searchInput.value.trim()}”`));
    } else {
        const frag = document.createDocumentFragment();
        list.forEach(album => frag.appendChild(albumCard(album)));
        albumGrid.appendChild(frag);
    }
    renderPreview();
}

function selectAlbum(id) {
    selectedAlbumId = id;
    albumGrid.querySelectorAll('.album-card').forEach(card =>
        card.classList.toggle('selected', sameId(card.dataset.id, id)));
    renderPreview();
}

function previewRow(album, song, i) {
    const row = el('div', 'track ptrack');
    const name = el('div', 'name');
    name.append(el('span', 'tri'), el('span', null, song.title ?? 'Unknown title'));
    row.append(
        el('span', 'num', String(i + 1).padStart(2, '0')),
        name,
        el('span', 'dur', formatDuration(song.duration))
    );
    row.addEventListener('click', () => {
        const list = albumIndices(album);
        playSong(list[i], list);
    });
    previewRows.push({ id: String(song.id), row });
    return row;
}

// ---------- create album ----------
function newAlbumButton() {
    const btn = el('button', 'new-album-btn');
    btn.type = 'button';
    btn.innerHTML = `${ICONS.plus}<span>New album</span>`;
    btn.addEventListener('click', () => { creatingAlbum = true; renderPreview(); });
    return btn;
}

function createAlbumForm() {
    const form = el('form', 'create-form');
    const input = el('input');
    input.type = 'text';
    input.placeholder = 'Album title';
    input.maxLength = ALBUM_TITLE_MAX;
    input.setAttribute('aria-label', 'Album title');

    const okBtn = el('button', 'primary-btn', 'Create');
    okBtn.type = 'submit';
    const cancelBtn = el('button', 'ghost-btn', 'Cancel');
    cancelBtn.type = 'button';
    cancelBtn.addEventListener('click', () => { creatingAlbum = false; renderPreview(); });
    input.addEventListener('keydown', e => { if (e.key === 'Escape') cancelBtn.click(); });

    const actions = el('div', 'create-actions');
    actions.append(okBtn, cancelBtn);
    form.append(el('div', 'create-label', 'New album'), input, actions);

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const title = input.value.trim();
        if (!title) { input.focus(); return; }
        okBtn.disabled = cancelBtn.disabled = true;
        okBtn.textContent = 'Creating…';
        const ok = await createAlbum(title);
        if (!ok) {
            okBtn.disabled = cancelBtn.disabled = false;
            okBtn.textContent = 'Create';
        }
    });
    return form;
}

async function createAlbum(title) {
    try {
        await postJson(CREATE_ALBUM_URL, createAlbumBody(title));   // 201, no body

        creatingAlbum = false;
        await loadAlbums();

        // The response has no id, so find the new album by its title (titles are unique)
        const match = albums.find(a => albumName(a) === title);
        if (match) {
            selectAlbum(match.id);
            albumGrid.querySelector(`.album-card[data-id="${CSS.escape(String(match.id))}"]`)
                ?.scrollIntoView({ block: 'nearest' });
        } else {
            renderPreview();
        }
        toast(`Created ${title}`);
        return true;
    } catch (err) {
        toast(`Could not create album: ${err.message}`, true);
        console.error('Create album failed:', err);
        return false;
    }
}

function renderPreview() {
    previewEl.innerHTML = '';
    previewRows = [];

    const album = albums.find(a => sameId(a.id, selectedAlbumId));

    const head = el('div', 'preview-head');
    const headRight = el('div', 'preview-head-right');
    if (album && albumYear(album)) headRight.appendChild(el('span', 'preview-year', String(albumYear(album))));
    if (!creatingAlbum) headRight.appendChild(newAlbumButton());
    head.append(el('span', 'preview-label', 'Album preview'), headRight);
    previewEl.appendChild(head);

    if (creatingAlbum) {
        const form = createAlbumForm();
        previewEl.appendChild(form);
        form.querySelector('input').focus();
    }

    if (!album) {
        if (!creatingAlbum) {
            previewEl.appendChild(el('div', 'preview-empty',
                albums.length ? 'Select an album to preview' : 'No albums yet'));
        }
        return;
    }

    const songs = albumSongs(album);

    const count = trackCount(album);
    const total = songs ? songs.reduce((t, s) => t + toSeconds(s.duration), 0) : 0;
    const meta = [];
    if (count != null) meta.push(plural(count, 'track'));
    if (total > 0) meta.push(formatTime(total));

    const text = el('div', 'preview-text');
    text.append(
        el('div', 'preview-title', albumName(album)),
        el('div', 'preview-artist', albumArtist(album) || '—'),
        el('div', 'preview-meta', meta.join(' · '))
    );
    const info = el('div', 'preview-info');
    info.append(coverEl(album, 'cover small'), text);

    const playAlbumBtn = el('button', 'primary-btn');
    playAlbumBtn.type = 'button';
    playAlbumBtn.innerHTML = `${ICONS.play}<span>Play Album</span>`;
    playAlbumBtn.addEventListener('click', () => playAlbum(album));

    const queueBtn = el('button', 'ghost-btn');
    queueBtn.type = 'button';
    queueBtn.innerHTML = `${ICONS.queue}<span>Queue Album</span>`;
    queueBtn.addEventListener('click', () => queueAlbum(album));

    const actions = el('div', 'preview-actions');
    actions.append(playAlbumBtn, queueBtn);

    const listHead = el('div', 'preview-list-head');
    listHead.append(el('span', null, '#'), el('span', null, 'Tracklist'), el('span', 'right', 'Time'));

    const list = el('div', 'preview-tracks');
    if (!songs) {
        list.appendChild(el('div', 'status', 'Loading tracks…'));
        ensureAlbumSongs(album).then(() => {
            if (view !== 'albums') return;
            refreshCard(album);
            renderHeader();
            if (sameId(selectedAlbumId, album.id)) renderPreview();
        });
    } else if (!songs.length) {
        list.appendChild(el('div', 'status', 'No tracks in this album yet'));
    } else {
        songs.forEach((song, i) => list.appendChild(previewRow(album, song, i)));
    }

    previewEl.append(info, actions, listHead, list);
    highlightPlaying();
}

// ---------- header + views ----------
function renderHeader() {
    if (view === 'albums') {
        heroAvatar.innerHTML = ICONS.album;
        heroEyebrow.textContent = 'Library';
        viewTitle.textContent = 'All Albums';
        const counts = albums.map(trackCount);
        const tracks = counts.every(n => n != null) ? counts.reduce((a, b) => a + b, 0) : null;
        viewCount.textContent = plural(albums.length, 'album') + (tracks != null ? ` · ${plural(tracks, 'track')}` : '');
        playViewLbl.textContent = 'Play All';
        return;
    }
    const g = selectedArtist === null ? null : groups.find(x => x.artist === selectedArtist);
    if (!g) {
        heroAvatar.innerHTML = ICONS.note;
        heroEyebrow.textContent = 'Library';
        viewTitle.textContent = 'All Artists';
        viewCount.textContent = `${plural(groups.length, 'artist')} · ${plural(allIndices().length, 'track')}`;
        playViewLbl.textContent = 'Play All';
    } else {
        heroAvatar.textContent = g.letter;
        heroEyebrow.textContent = 'Artist Collection';
        viewTitle.textContent = g.artist;
        viewCount.textContent = plural(g.songs.length, 'track');
        playViewLbl.textContent = 'Play Artist';
    }
}

function renderCurrent() {
    if (view === 'albums') renderAlbums();
    else renderTracks();
}

function applyView(v) {
    view = v;
    try { localStorage.setItem('view', v); } catch {}
    viewTabs.forEach(tab => {
        const on = tab.dataset.view === v;
        tab.classList.toggle('active', on);
        tab.setAttribute('aria-selected', on);
    });
    contentEl.classList.toggle('albums-mode', v === 'albums');
    songsView.hidden = v !== 'songs';
    albumsView.hidden = v !== 'albums';
    query = '';
    searchInput.value = '';
    searchInput.placeholder = v === 'albums' ? 'Search albums' : 'Search songs';
    toolbarLabel.textContent = v === 'albums' ? 'Select an album to preview' : 'Tracks';
    closeMenu();
}

function setView(v) {
    if (v === view) return;
    if (v === 'albums') selectedArtist = null;
    applyView(v);
    selectArtist(selectedArtist);
}

viewTabs.forEach(tab => tab.addEventListener('click', () => setView(tab.dataset.view)));

function selectArtist(artist) {
    selectedArtist = artist;
    // Picking an artist in the sidebar always shows their songs
    if (artist !== null && view !== 'songs') applyView('songs');

    document.querySelectorAll('.side-item').forEach(item =>
        item.classList.toggle('selected', item.dataset.artist === artist));

    renderHeader();
    renderCurrent();
    contentEl.scrollTop = 0;
    albumsBrowse.scrollTop = 0;
}

showAll.addEventListener('click', () => selectArtist(null));

let searchTimer;
searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        query = searchInput.value.trim().toLowerCase();
        renderCurrent();
        contentEl.scrollTop = 0;
        albumsBrowse.scrollTop = 0;
    }, 120);
});

// ---------- loading ----------
async function loadSongs() {
    const currentId = queue[currentIndex]?.id;
    try {
        const response = await fetch(`${API_BASE}/all`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const buckets = await response.json();

        groups = buildGroups(buckets);

        // Keep the playing song in place after a reload (e.g. after an upload)
        if (currentId != null) {
            currentIndex = queue.findIndex(s => s.id === currentId);
            if (currentIndex !== -1) setOrder(allIndices(), currentIndex);
            else { order = []; pos = -1; }
        }

        if (selectedArtist !== null && !groups.some(g => g.artist === selectedArtist)) {
            selectedArtist = null;
        }
        renderSidebar();
        selectArtist(selectedArtist);
        renderUpNext();
    } catch (err) {
        heroAvatar.innerHTML = ICONS.note;
        viewTitle.textContent = 'Offline';
        viewCount.textContent = '';
        tracksEl.innerHTML = '';
        tracksEl.appendChild(el('div', 'status error', `Could not load songs: ${err.message}`));
    }
}

async function loadAlbums() {
    try {
        const res = await fetch(ALBUMS_URL);
        if (res.status === 404) {
            albums = [];   // AlbumsUnavailable: there are no albums yet
        } else {
            if (!res.ok) throw new Error(await errorText(res));
            const data = await res.json();
            albums = Array.isArray(data) ? data : [];
        }
    } catch (err) {
        albums = [];   // offline / server error -> just show no albums
        console.warn('Albums not loaded:', err.message);
    }
    if (!menu.hidden) renderAlbumList();
    if (view === 'albums') {
        renderHeader();
        renderAlbums();
    }
}

// ---------- start ----------
let savedView = 'songs';
try { if (localStorage.getItem('view') === 'albums') savedView = 'albums'; } catch {}
applyView(savedView);

renderPlayIcon();
renderMuteIcon();
setLoop('off');
renderNowPlaying();
renderUpNext();
setRangeFill(volume);
setRangeFill(seek);
loadSongs();
loadAlbums();