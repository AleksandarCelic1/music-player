// Change these to match your controller's @RequestMapping
const API_BASE   = '/songs';
const UPLOAD_URL = API_BASE;               // POST multipart, field name "song"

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

const ICONS = {
    play:  '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
    vol:   '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.47 4.47 0 0 0 2.5-4z"/></svg>',
    mute:  '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z"/></svg>',
    note:  '<svg viewBox="0 0 24 24"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>'
};
const WAVE_BARS = 26;

let groups = [];          // [{ artist, letter, songs: [{ song, index }] }]
let queue = [];           // all songs in display order (A–Z by artist)
let songRows = new Map(); // queue index -> row element (current view only)
let selectedArtist = null;
let currentIndex = -1;
let context = [];         // queue indices of the list playback started from
let order = [];           // play order of that list (shuffled or not)
let pos = -1;             // position of the current song in `order`
let shuffle = false;
let favorites = loadFavorites();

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

function letterOf(name) {
    const ch = String(name).trim().charAt(0).toUpperCase();
    return /\p{L}/u.test(ch) ? ch : '#';
}

function plural(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }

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

function loadFavorites() {
    try { return new Set(JSON.parse(localStorage.getItem('favorites') || '[]')); }
    catch { return new Set(); }
}
function saveFavorites() {
    try { localStorage.setItem('favorites', JSON.stringify([...favorites])); } catch {}
}

// Indices of the songs in the current view
function viewIndices() {
    if (selectedArtist === null) return queue.map((_, i) => i);
    const g = groups.find(x => x.artist === selectedArtist);
    return g ? g.songs.map(s => s.index) : [];
}

// ---------- playback ----------
function setOrder(indices, startIndex) {
    context = indices.slice();
    order = shuffle
        ? [startIndex, ...shuffled(indices.filter(i => i !== startIndex))]
        : indices.slice();
    pos = order.indexOf(startIndex);
}

function playSong(index, fromList) {
    const song = queue[index];
    if (!song) return;

    if (fromList) setOrder(fromList, index);
    else if (order.indexOf(index) === -1) setOrder(queue.map((_, i) => i), index);
    else pos = order.indexOf(index);

    currentIndex = index;
    player.src = `${API_BASE}/${song.id}`;
    player.play().catch(() => {});
    updateMediaSession(song);

    renderNowPlaying();
    renderUpNext();
    songRows.forEach((row, i) => row.classList.toggle('active', i === index));
}

function playView() {
    const list = viewIndices();
    if (!list.length) return;
    const start = shuffle ? list[Math.floor(Math.random() * list.length)] : list[0];
    playSong(start, list);
}

function next() {
    if (pos + 1 < order.length) playSong(order[pos + 1]);
}

function prev() {
    if (player.currentTime > 3 || pos <= 0) { player.currentTime = 0; return; }
    playSong(order[pos - 1]);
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
    const upcoming = currentIndex === -1 ? [] : order.slice(pos + 1, pos + 4);
    if (!upcoming.length) {
        upNextEl.appendChild(el('div', 'empty',
            currentIndex === -1 ? 'Nothing queued yet' : 'End of the list'));
        return;
    }
    upcoming.forEach(i => {
        const song = queue[i];
        const item = el('div', 'item');
        item.append(
            el('span', null, song.title ?? 'Unknown title'),
            el('span', 'dur', formatDuration(song.duration))
        );
        item.addEventListener('click', () => playSong(i));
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

// Auto-play next song when one ends
player.addEventListener('ended', () => {
    if (pos + 1 < order.length) next();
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

// ---------- data ----------
// The backend already groups and sorts:
// [{ artist: "Pop Smoke", songs: [{ id, artist, title, duration }, ...] }, ...]
// Here we only flatten the songs into the play queue, keeping that order.
function buildGroups(buckets) {
    queue = [];
    return buckets.map(bucket => {
        const artist = bucket.artist ?? 'Unknown artist';
        return {
            artist,
            letter: letterOf(artist),
            songs: (bucket.songs ?? []).map(song => {
                queue.push(song);
                return { song, index: queue.length - 1 };
            })
        };
    });
}

// ---------- rendering ----------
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
    row.append(
        el('span', 'num', String(number).padStart(2, '0')),
        name,
        el('span', 'dur', formatDuration(song.duration))
    );
    row.classList.toggle('active', index === currentIndex);
    row.addEventListener('click', () => playSong(index, list));
    songRows.set(index, row);
    return row;
}

function renderTracks() {
    tracksEl.innerHTML = '';
    songRows = new Map();

    if (!queue.length) {
        tracksEl.appendChild(el('div', 'status', 'No songs found.'));
        return;
    }

    const list = viewIndices();
    const shown = selectedArtist === null
        ? groups
        : groups.filter(g => g.artist === selectedArtist);

    shown.forEach(g => {
        if (selectedArtist === null) {
            const label = el('div', 'group-label');
            label.append(el('span', null, g.artist), el('span', 'n', g.songs.length));
            tracksEl.appendChild(label);
        }
        g.songs.forEach(({ song, index }, i) =>
            tracksEl.appendChild(trackRow(song, index, i + 1, list)));
    });
}

function selectArtist(artist) {
    selectedArtist = artist;

    document.querySelectorAll('.side-item').forEach(item =>
        item.classList.toggle('selected', item.dataset.artist === artist));

    if (artist === null) {
        heroAvatar.innerHTML = ICONS.note;
        heroEyebrow.textContent = 'Library';
        viewTitle.textContent = 'All Artists';
        viewCount.textContent = `${plural(groups.length, 'artist')} · ${plural(queue.length, 'track')}`;
        playViewLbl.textContent = 'Play All';
    } else {
        const g = groups.find(x => x.artist === artist);
        heroAvatar.textContent = g.letter;
        heroEyebrow.textContent = 'Artist Collection';
        viewTitle.textContent = artist;
        viewCount.textContent = plural(g.songs.length, 'track');
        playViewLbl.textContent = 'Play Artist';
    }

    renderTracks();
    document.querySelector('.content').scrollTop = 0;
}

showAll.addEventListener('click', () => selectArtist(null));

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
            if (currentIndex !== -1) setOrder(queue.map((_, i) => i), currentIndex);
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

renderPlayIcon();
renderMuteIcon();
renderNowPlaying();
renderUpNext();
setRangeFill(volume);
setRangeFill(seek);
loadSongs();