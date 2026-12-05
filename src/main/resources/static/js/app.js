// Change this to match your controller's @RequestMapping
const API_BASE = '/songs';

const player    = document.getElementById('player');
const artistsEl = document.getElementById('artists');
const sideList  = document.getElementById('side-list');
const showAll   = document.getElementById('show-all');
const viewTitle = document.getElementById('view-title');
const viewCount = document.getElementById('view-count');
const badgeText = document.getElementById('badge-text');
const playBtn   = document.getElementById('play-btn');
const muteBtn   = document.getElementById('mute-btn');
const volume    = document.getElementById('volume');
const seek      = document.getElementById('seek');
const timeEl    = document.getElementById('time');
const npTitle   = document.getElementById('np-title');
const npSub     = document.getElementById('np-sub');

const ICONS = {
    play:  '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
    vol:   '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.47 4.47 0 0 0 2.5-4z"/></svg>',
    mute:  '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z"/></svg>'
};
// Avatar colours cycle per letter group: pink, sage, teal
const AVATAR_STYLES = [
    { bg: 'var(--red-soft)', fg: 'var(--red)' },
    { bg: 'var(--sage)',     fg: 'var(--sage-ink)' },
    { bg: 'var(--teal)',     fg: 'var(--teal-ink)' }
];

let groups = [];        // [{ artist, letter, songs: [{song, index}] }]
let queue = [];         // all songs in display order (A–Z by artist)
let currentIndex = -1;
let songRows = [];      // row element per queue index
let selectedArtist = null;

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

// ---------- playback ----------
function playSong(index) {
    const song = queue[index];
    if (!song) return;
    currentIndex = index;

    player.src = `${API_BASE}/${song.id}`;
    player.play().catch(() => {});
    updateMediaSession(song);

    npTitle.textContent = song.title ?? 'Unknown title';
    npSub.textContent = song.artist ?? 'Unknown artist';

    songRows.forEach((row, i) => row.classList.toggle('active', i === index));
}

function togglePlay() {
    if (currentIndex === -1) {
        const first = selectedArtist
            ? groups.find(g => g.artist === selectedArtist)?.songs[0]?.index
            : 0;
        if (first != null && queue.length) playSong(first);
        return;
    }
    if (player.paused) player.play().catch(() => {});
    else player.pause();
}

function updateMediaSession(song) {
    if (!('mediaSession' in navigator)) return;

    navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title ?? 'Unknown title',
        artist: song.artist ?? 'Unknown artist',
    });

    navigator.mediaSession.setActionHandler('play', () => player.play());
    navigator.mediaSession.setActionHandler('pause', () => player.pause());
    navigator.mediaSession.setActionHandler('previoustrack', () => {
        if (currentIndex > 0) playSong(currentIndex - 1);
    });
    navigator.mediaSession.setActionHandler('nexttrack', () => {
        if (currentIndex + 1 < queue.length) playSong(currentIndex + 1);
    });
}

function renderPlayIcon() {
    const playing = !player.paused && !player.ended;
    playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
}

function renderMuteIcon() {
    muteBtn.innerHTML = (player.muted || player.volume === 0) ? ICONS.mute : ICONS.vol;
}

playBtn.addEventListener('click', togglePlay);
muteBtn.addEventListener('click', () => { player.muted = !player.muted; });

volume.addEventListener('input', () => {
    player.volume = Number(volume.value);
    player.muted = false;
    setRangeFill(volume);
});

let seeking = false;
seek.addEventListener('input', () => {
    seeking = true;
    setRangeFill(seek);
    timeEl.textContent = `${formatTime(seek.value)} / ${formatTime(player.duration)}`;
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
});
player.addEventListener('timeupdate', () => {
    if (seeking) return;
    seek.value = player.currentTime;
    setRangeFill(seek);
    timeEl.textContent = `${formatTime(player.currentTime)} / ${formatTime(player.duration)}`;
});

// Auto-play next song when one ends
player.addEventListener('ended', () => {
    if (currentIndex + 1 < queue.length) playSong(currentIndex + 1);
    else renderPlayIcon();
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

function renderCards() {
    artistsEl.innerHTML = '';
    songRows = [];

    if (!queue.length) {
        artistsEl.appendChild(el('div', 'status', 'No songs found.'));
        return;
    }

    const letterOrder = [...new Set(groups.map(g => g.letter))];

    groups.forEach(g => {
        const card = el('section', 'artist-card');
        card.dataset.artist = g.artist;

        const style = AVATAR_STYLES[letterOrder.indexOf(g.letter) % AVATAR_STYLES.length];
        const avatar = el('div', 'avatar', g.letter);
        avatar.style.background = style.bg;
        avatar.style.color = style.fg;

        const head = el('div', 'artist-head');
        head.append(
            avatar,
            el('span', 'artist-name', g.artist),
            el('span', 'track-count', plural(g.songs.length, 'track'))
        );
        card.appendChild(head);

        g.songs.forEach(({ song, index }) => {
            const row = el('div', 'song');
            row.append(
                el('span', 'tri'),
                el('span', 'title', song.title ?? 'Unknown title'),
                el('span', 'dur', formatDuration(song.duration))
            );
            row.classList.toggle('active', index === currentIndex);
            row.addEventListener('click', () => playSong(index));
            songRows[index] = row;
            card.appendChild(row);
        });

        artistsEl.appendChild(card);
    });
}

function selectArtist(artist) {
    selectedArtist = artist;

    document.querySelectorAll('.side-item').forEach(item =>
        item.classList.toggle('selected', item.dataset.artist === artist));
    document.querySelectorAll('.artist-card').forEach(card =>
        card.hidden = artist !== null && card.dataset.artist !== artist);

    if (artist === null) {
        viewTitle.textContent = 'All Artists (A–Z)';
        viewCount.textContent = plural(queue.length, 'track');
    } else {
        const g = groups.find(x => x.artist === artist);
        viewTitle.textContent = artist;
        viewCount.textContent = plural(g.songs.length, 'track');
    }
    document.querySelector('.content').scrollTop = 0;
}

showAll.addEventListener('click', () => selectArtist(null));

async function loadSongs() {
    try {
        const response = await fetch(`${API_BASE}/all`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const buckets = await response.json();

        groups = buildGroups(buckets);
        badgeText.textContent = `${plural(groups.length, 'Artist')} · Sorted A→Z`;
        renderSidebar();
        renderCards();
        selectArtist(null);
    } catch (err) {
        badgeText.textContent = 'Offline';
        artistsEl.innerHTML = '';
        artistsEl.appendChild(el('div', 'status error', `Could not load songs: ${err.message}`));
    }
}

renderPlayIcon();
renderMuteIcon();
setRangeFill(volume);
setRangeFill(seek);
loadSongs();
