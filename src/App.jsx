import { useState, useEffect, useRef, useMemo } from "react";

/* ---------- STRUCTURED DATA ----------
   Shapes mirror what movie / event APIs return, so you can later swap RAW_MOVIES / EVENTS
   with live TMDB, BookMyShow-style, or ticketing API calls returning the same fields.
   null = not verified yet. Nothing here is guessed. Facts last checked 3 Dec 2026.
   poster / image: paste a licensed image URL (for example from TMDB) to replace the gradient. */
const RAW_MOVIES = [
  { id: 1, title: "Ramayana: Part 1", release: "2026-11-05", genre: "Mythological Epic", director: "Nitesh Tiwari", cast: ["Ranbir Kapoor", "Sai Pallavi", "Yash"], desc: "Nitesh Tiwari's adaptation of the Ramayana, made in two parts. Part 1 opened in Indian theatres on 5 November 2026. Part 2 is planned for Diwali 2027.", format: "2D / IMAX", lang: "Hindi", rating: null, duration: null, poster: "https://upload.wikimedia.org/wikipedia/en/4/48/Ramayana_Part_1_%28poster%29.jpg", c1: "#E50914", c2: "#1a0003" },
  { id: 2, title: "Avengers: Doomsday", release: "2026-12-17", releaseNote: "India release (18 Dec in some other markets)", genre: "Superhero", director: "Anthony Russo, Joe Russo", cast: ["Robert Downey Jr."], desc: "Marvel's next Avengers film, releasing in India in English, Hindi, Tamil and Telugu.", format: "3D / IMAX", lang: "English / Hindi", rating: null, duration: null, poster: null, c1: "#1b6ca8", c2: "#020b14" },
  { id: 3, title: "Dune: Part Three", release: "2026-12-18", genre: "Sci-Fi", director: "Denis Villeneuve", cast: ["Timothée Chalamet"], desc: "The final film in Denis Villeneuve's Dune trilogy.", format: "IMAX 2D", lang: "English", rating: null, duration: null, poster: null, c1: "#d4a017", c2: "#1a1203" },
  { id: 4, title: "King", release: "2026-12-24", genre: "Action Thriller", director: "Siddharth Anand", cast: ["Shah Rukh Khan", "Suhana Khan", "Deepika Padukone"], desc: "An action thriller produced by Red Chillies Entertainment and Marflix Pictures, and Shah Rukh Khan's return to theatres.", format: "2D / Dolby", lang: "Hindi", rating: null, duration: null, poster: null, c1: "#9b2cff", c2: "#0c0218" },
  { id: 5, title: "The Odyssey", release: "2026-07-17", genre: "Mythological Epic", director: "Christopher Nolan", cast: ["Matt Damon", "Tom Holland", "Anne Hathaway"], desc: "Christopher Nolan's epic action-fantasy adaptation of Homer's ancient Greek poem following Odysseus's perilous journey home.", format: "IMAX 70mm", lang: "English / Hindi", rating: null, duration: null, poster: null, c1: "#c97a2b", c2: "#160c02" },
  { id: 6, title: "Spider-Man: Brand New Day", release: "2026-07-31", genre: "Superhero", director: "Destin Daniel Cretton", cast: ["Tom Holland", "Zendaya", "Mark Ruffalo"], desc: "Peter Parker steps into a new chapter in New York City in Marvel Studios and Sony Pictures' fourth Spider-Man installment.", format: "3D / IMAX", lang: "English / Hindi", rating: null, duration: null, poster: null, c1: "#e11d48", c2: "#140309" },
  { id: 7, title: "Avatar: Fire and Ash", release: "2025-12-19", genre: "Sci-Fi", director: "James Cameron", cast: ["Sam Worthington", "Zoe Saldaña"], desc: "James Cameron's third chapter on Pandora introduces the Ash People and new volcanic realms.", format: "IMAX 3D", lang: "English / Hindi", rating: null, duration: null, poster: null, c1: "#ea580c", c2: "#180802" },
  { id: 8, title: "Deadpool & Wolverine", release: "2024-07-26", genre: "Action Comedy", director: "Shawn Levy", cast: ["Ryan Reynolds", "Hugh Jackman"], desc: "Wade Wilson teams up with a reluctant Wolverine on a multiverse-spanning mission for the TVA.", format: "2D / 3D", lang: "English / Hindi", rating: null, duration: null, poster: null, c1: "#eab308", c2: "#1a0404" },
  { id: 9, title: "Oppenheimer", release: "2023-07-21", genre: "Biographical Drama", director: "Christopher Nolan", cast: ["Cillian Murphy", "Emily Blunt", "Robert Downey Jr."], desc: "The story of theoretical physicist J. Robert Oppenheimer and his role in developing the atomic bomb.", format: "IMAX 70mm", lang: "English", rating: null, duration: null, poster: null, c1: "#f97316", c2: "#160702" },
  { id: 10, title: "Jawan", release: "2023-09-07", genre: "Action Thriller", director: "Atlee", cast: ["Shah Rukh Khan", "Nayanthara", "Vijay Sethupathi"], desc: "A vigilante driven by a personal vendetta sets out to rectify societal wrongs with a team of fierce women.", format: "2D / Dolby", lang: "Hindi / Tamil", rating: null, duration: null, poster: null, c1: "#b91c1c", c2: "#130303" },
  { id: 11, title: "RRR", release: "2022-03-25", genre: "Period Action", director: "S. S. Rajamouli", cast: ["N. T. Rama Rao Jr.", "Ram Charan"], desc: "Two legendary Indian revolutionaries forge an unlikely brotherhood before fighting against British colonial rule.", format: "2D / IMAX", lang: "Telugu / Hindi", rating: null, duration: null, poster: null, c1: "#dc2626", c2: "#09121c" },
  { id: 12, title: "Interstellar", release: "2014-11-05", genre: "Sci-Fi", director: "Christopher Nolan", cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"], desc: "A team of astronauts travels through a wormhole near Saturn in search of a habitable new home for humanity.", format: "IMAX 70mm", lang: "English", rating: null, duration: null, poster: null, c1: "#0284c7", c2: "#030b14" },
  { id: 13, title: "Inception", release: "2010-07-16", genre: "Sci-Fi Thriller", director: "Christopher Nolan", cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Cillian Murphy"], desc: "A skilled thief who steals secrets through dream-sharing technology is given a final chance at redemption: planting an idea.", format: "2D / IMAX", lang: "English", rating: null, duration: null, poster: null, c1: "#475569", c2: "#070b12" },
  { id: 14, title: "Avengers: Secret Wars", release: "2027-12-17", genre: "Superhero", director: "Anthony Russo, Joe Russo", cast: ["Robert Downey Jr."], desc: "The culmination of Marvel's Multiverse Saga bringing together heroes across realities.", format: "3D / IMAX", lang: "English / Hindi", rating: null, duration: null, poster: null, c1: "#7c3aed", c2: "#0b031a" },
];

const ARTISTS = [
  { id: 1, name: "Arijit Singh", genre: "Bollywood / Indian pop", desc: "One of India's best-known voices. 2027 marks 20 years since he entered the music business.", image: null, c1: "#E50914", c2: "#190204" },
  { id: 2, name: "Diljit Dosanjh", genre: "Punjabi pop", desc: "Punjabi singer and actor. His RuPay Aura India Tour 2026 played Ahmedabad on 21 November 2026.", image: null, c1: "#ff9f1c", c2: "#1a0f01" },
  { id: 3, name: "Coldplay", genre: "Pop rock", desc: "British band whose Music of the Spheres tour played Mumbai's DY Patil Stadium in January 2025.", image: null, c1: "#00c2ff", c2: "#021219" },
  { id: 4, name: "Karan Aujla", genre: "Punjabi hip-hop", desc: "Became the first Indian artist to headline Rolling Loud.", image: null, c1: "#2ec4b6", c2: "#021412" },
  { id: 5, name: "Sunidhi Chauhan", genre: "Bollywood playback", desc: "One of Hindi cinema's leading playback singers.", image: null, c1: "#ff3d81", c2: "#1a0210" },
  { id: 6, name: "Dua Lipa", genre: "Pop", desc: "British pop star who performed in Mumbai on 30 November 2024.", image: null, c1: "#7c3aed", c2: "#0b0418" },
];

const EVENTS = [
  { id: "arijit-ahd", artistId: 1, title: "Arijit Singh India Tour 2027", city: "Ahmedabad", venue: "Narendra Modi Stadium", date: "2027-01-09", time: "7:30 PM", price: null },
  { id: "arijit-chd", artistId: 1, title: "Arijit Singh India Tour 2027", city: "Chandigarh", venue: "Sector 34 Exhibition Ground", date: "2027-01-23", time: "7:30 PM", price: null },
  { id: "arijit-jai", artistId: 1, title: "Arijit Singh India Tour 2027", city: "Jaipur", venue: "JECC Sitapura", date: "2027-02-07", time: "7:30 PM", price: null },
];

const statusOf = (m) => {
  const days = (Date.now() - new Date(m.release + "T00:00:00+05:30")) / 864e5;
  return days < 0 ? "Coming Soon" : days <= 45 ? "Now Showing" : "Released";
};
const MOVIES = RAW_MOVIES.map((m) => ({
  ...m,
  status: statusOf(m),
  daysLeft: Math.ceil((new Date(m.release + "T00:00:00+05:30") - Date.now()) / 864e5),
}));
const fmtDate = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const upcomingEvents = () => EVENTS.filter((e) => new Date(e.date + "T23:59:59") >= new Date());
const artistOf = (id) => ARTISTS.find((a) => a.id === id);
const posterStyle = (m, url) => {
  const u = m.poster || m.image || url;
  return u ? { backgroundImage: `linear-gradient(0deg,rgba(0,0,0,.82),rgba(0,0,0,.08) 55%), url(${u})`, backgroundSize: "cover", backgroundPosition: "center top" } : { background: poster(m) };
};

/* ---------- IMAGES ----------
   Photos load live from Wikipedia / Wikimedia Commons (free, no API key). If a lookup finds nothing,
   the card keeps its gradient. To force a specific picture, set poster / image on the item above. */
const IMG_Q = {
  m1: { t: "Ramayana (2026 film)", q: "Ramayana Part 1 2026 film" },
  m2: { t: "Avengers: Doomsday", q: "Avengers: Doomsday film" },
  m3: { t: "Dune: Part Three", q: "Dune: Part Three film" },
  m4: { t: "King (2026 film)", q: "King 2026 Shah Rukh Khan Siddharth Anand film" },
  m5: { t: "The Odyssey (2026 film)", q: "The Odyssey 2026 Christopher Nolan film" },
  m6: { t: "Spider-Man: Brand New Day", q: "Spider-Man Brand New Day 2026 film" },
  m7: { t: "Avatar: Fire and Ash", q: "Avatar Fire and Ash film" },
  m8: { t: "Deadpool & Wolverine", q: "Deadpool & Wolverine film" },
  m9: { t: "Oppenheimer (film)", q: "Oppenheimer 2023 film" },
  m10: { t: "Jawan (film)", q: "Jawan 2023 Shah Rukh Khan film" },
  m11: { t: "RRR", q: "RRR 2022 S. S. Rajamouli film" },
  m12: { t: "Interstellar (film)", q: "Interstellar 2014 film" },
  m13: { t: "Inception", q: "Inception 2010 film" },
  m14: { t: "Avengers: Secret Wars", q: "Avengers Secret Wars film" },
  a1: { t: "Arijit Singh", q: "Arijit Singh singer" },
  a2: { t: "Diljit Dosanjh", q: "Diljit Dosanjh singer" },
  a3: { t: "Coldplay", q: "Coldplay band" },
  a4: { t: "Karan Aujla", q: "Karan Aujla singer" },
  a5: { t: "Sunidhi Chauhan", q: "Sunidhi Chauhan singer" },
  a6: { t: "Dua Lipa", q: "Dua Lipa singer" },
};
const imgCache = {};
const byIndex = (r) => Object.values((r.query && r.query.pages) || {}).sort((a, b) => a.index - b.index);
// looks up a Wikipedia page by exact title first, then by search, and returns its main image
async function pageImage(title) {
  const r = await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title.replace(/ /g, "_")));
  if (!r.ok) return null;
  const j = await r.json();
  const u = j.thumbnail && j.thumbnail.source;
  return u ? u.replace(/\/\d+px-/, "/500px-") : null;
}
async function wikiImage(spec) {
  try { const u = await pageImage(spec.t); if (u) return u; } catch { /* try search next */ }
  const r = await fetch("https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=5&format=json&origin=*&srsearch=" + encodeURIComponent(spec.q));
  const titles = ((await r.json()).query || { search: [] }).search.map((x) => x.title);
  for (const t of titles) { try { const u = await pageImage(t); if (u) return u; } catch { /* next */ } }
  return null;
}
async function concertPics(name) {
  const r = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(name + " concert")}&gsrlimit=10&prop=imageinfo&iiprop=url&iiurlwidth=900&format=json&origin=*`);
  return byIndex(await r.json()).map((p) => p.imageinfo && p.imageinfo[0] && p.imageinfo[0].thumburl).filter((u) => u && /\.(jpe?g|png)$/i.test(u)).slice(0, 4);
}
function useImage(key, param, kind) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (key in imgCache) return;
    let on = true;
    const p = kind === "concert" ? concertPics(param) : wikiImage(IMG_Q[key]);
    p.then((r) => { imgCache[key] = r; }).catch(() => { imgCache[key] = null; }).finally(() => { if (on) tick((n) => n + 1); });
    return () => { on = false; };
  }, [key, param, kind]);
  return imgCache[key] || null;
}
const useMovieImg = (m) => useImage("m" + m.id, m.id, "wiki");
const useArtistImg = (a) => useImage("a" + a.id, a.id, "wiki");
const useConcertPics = (a) => useImage("c" + a.id, a.name, "concert");
const trailerUrl = (m) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(m.title + " official trailer");

/* ---------- HELPERS ---------- */
const CINEMAS = [
  { name: "AfterDark IMAX, Lower Parel", screen: "Screen 4", times: ["10:30 AM", "02:00 PM", "05:15 PM", "08:30 PM"] },
  { name: "Starlight Cinemas, Bandra", screen: "Screen 2", times: ["11:15 AM", "02:30 PM", "06:15 PM", "09:45 PM"] },
  { name: "Regal Grand, Andheri", screen: "Screen 1", times: ["10:00 AM", "12:50 PM", "04:10 PM", "07:40 PM", "10:50 PM"] },
];

const CONCERT_VENUES = (city) => [
  { name: `${city} Arena Dome`, screen: "Main Stage", times: ["06:30 PM", "08:30 PM"] },
  { name: `${city} Open Air Amphitheatre`, screen: "Live Grounds", times: ["07:00 PM", "09:00 PM"] },
];

const MOVIE_SEAT_TIERS = [
  { key: "recliner", label: "Recliner", price: 450, rows: [{ row: "G", blocks: [4, 4, 2] }] },
  { key: "sofa", label: "Sofa", price: 300, rows: [{ row: "F", blocks: [4, 4, 4] }, { row: "E", blocks: [4, 4, 4] }] },
  {
    key: "regular",
    label: "Regular",
    price: 200,
    rows: [
      { row: "D", blocks: [4, 4, 4] },
      { row: "C", blocks: [4, 4, 4] },
      { row: "B", blocks: [4, 4, 4] },
      { row: "A", blocks: [4, 4, 4] },
    ],
  },
];

const CONCERT_SEAT_TIERS = [
  { key: "vip", label: "VIP Lounge", price: 4999, rows: [{ row: "G", blocks: [4, 4, 2] }] },
  { key: "gold", label: "Gold Seated", price: 2999, rows: [{ row: "F", blocks: [4, 4, 4] }, { row: "E", blocks: [4, 4, 4] }] },
  {
    key: "general",
    label: "Silver / Regular",
    price: 1499,
    rows: [
      { row: "D", blocks: [4, 4, 4] },
      { row: "C", blocks: [4, 4, 4] },
      { row: "B", blocks: [4, 4, 4] },
      { row: "A", blocks: [4, 4, 4] },
    ],
  },
];

const money = (n) => "₹" + n.toLocaleString("en-IN");
const poster = (m) => `linear-gradient(165deg, ${m.c1} 0%, ${m.c2} 75%)`;

function nextDays() {
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      key: d.toDateString(),
      day: d.toLocaleDateString("en-IN", { weekday: "short" }),
      num: d.getDate(),
      mon: d.toLocaleDateString("en-IN", { month: "short" }),
      full: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    };
  });
}

// deterministic "already booked" seats so the layout looks lived-in
function bookedSeats(seed, tiers) {
  let h = 7;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  const out = new Set();
  for (const tier of tiers) {
    for (const r of tier.rows) {
      const count = r.blocks.reduce((a, b) => a + b, 0);
      for (let c = 1; c <= count; c++) {
        h = (h * 17 + 11) % 9973;
        if (h % 6 === 0) out.add(`${r.row}-${c}`);
      }
    }
  }
  return out;
}

function stableOrderId(seed) {
  let h = 2531;
  for (const ch of seed) h = (h * 33 + ch.charCodeAt(0)) % 9000000;
  return 1000000 + h;
}

/* ---------- SHARED SVG SEAT ICON (IMG 1) ---------- */
function SeatIcon({ recliner }) {
  return (
    <svg viewBox="0 0 28 24" className={"seat-svg" + (recliner ? " rec" : "")} aria-hidden="true">
      <path
        d="M6.5 4.5C6.5 3.12 7.62 2 9 2h10c1.38 0 2.5 1.12 2.5 2.5V12H6.5V4.5z"
        fill="currentColor"
      />
      <path
        d="M3 10.5C3 9.4 3.9 8.5 5 8.5s2 .9 2 2V15h14v-4.5c0-1.1.9-2 2-2s2 .9 2 2V18c0 1.66-1.34 3-3 3H6c-1.66 0-3-1.34-3-3v-7.5z"
        fill="currentColor"
      />
      <rect x="6" y="20.5" width="3.5" height="2" rx="1" fill="currentColor" opacity="0.7" />
      <rect x="18.5" y="20.5" width="3.5" height="2" rx="1" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

/* ---------- ORIGINAL HERO (MOVIES) ---------- */
function FloatPoster({ m, k }) {
  const img = useMovieImg(m);
  return <div className={"float f" + k} style={posterStyle(m, img)}><span>{m.title}</span></div>;
}

function Hero({ scroll, onMovie }) {
  const slides = MOVIES.slice(0, 4);
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);
  const s = slides[i];
  const img = useMovieImg(s);
  return (
    <div className="hero">
      <div className="hero-bg" key={i} style={{ ...posterStyle(s, img), transform: `translateY(${scroll * 0.4}px) scale(1.1)` }} />
      <div className="hero-fade" />
      <div className="hero-text" key={"t" + i}>
        <span className="tag">{s.status}</span>
        <h1>{s.title}</h1>
        <p>{s.desc}</p>
        {s.status === "Coming Soon" && <Countdown to={s.release} />}
        <div className="btns">
          <button className="btn" onClick={() => onMovie(s)}>{s.status === "Coming Soon" ? "View details" : "Book tickets"}</button>
          <a className="btn ghost" href={trailerUrl(s)} target="_blank" rel="noreferrer">▶ Trailer</a>
        </div>
      </div>
      <div className="floaters" style={{ transform: `translateY(${scroll * -0.15}px)` }}>
        {MOVIES.slice(0, 4).map((m, k) => <FloatPoster key={m.id} m={m} k={k} />)}
      </div>
      <div className="dots">{slides.map((_, k) => <button key={k} className={k === i ? "dot on" : "dot"} onClick={() => setI(k)} />)}</div>
    </div>
  );
}

/* ---------- IMG 2 TOUCH-SWIPE COVERFLOW FOR CONCERT ARTISTS (NO BUTTONS) ---------- */
function CoverflowArtist({ artist, diff, cardStep, isDragging, onTap }) {
  const img = useArtistImg(artist);
  const has = upcomingEvents().some((e) => e.artistId === artist.id);
  const abs = Math.abs(diff);
  const clamped = Math.min(abs, 2.5);

  // Smooth Coverflow geometry matching Img 2: large centered poster, layered side posters tucked behind
  const tx = diff * (abs <= 1 ? cardStep : cardStep * 0.89);
  const scale = abs < 1 ? 1 - 0.22 * abs : Math.max(0.56, 0.78 - 0.17 * (abs - 1));
  const zIndex = Math.round(40 - clamped * 10);
  const opacity = abs > 2.35 ? 0 : Math.max(0.52, 1 - abs * 0.2);
  const brightness = Math.max(0.58, 1 - abs * 0.18);
  const isCenter = abs < 0.35;

  return (
    <div
      className={"cf-card" + (isCenter ? " center" : "")}
      onClick={onTap}
      style={{
        transform: `translate3d(${tx}px, 0, 0) scale(${scale})`,
        zIndex,
        opacity,
        filter: `brightness(${brightness})`,
        transition: isDragging
          ? "none"
          : "transform .42s cubic-bezier(.22, 1, .36, 1), opacity .35s ease, filter .35s ease",
        pointerEvents: abs > 2.35 ? "none" : "auto",
      }}
    >
      <div className="cf-poster" style={posterStyle(artist, img)}>
        {!img && (
          <div className="cf-fallback-art">
            <span className="cf-genre-kicker">{artist.genre}</span>
            <h2>{artist.name}</h2>
          </div>
        )}
        <div className="cf-caption">
          <span className={"badge " + (has ? "" : "muted-badge")}>{has ? "Tour Dates Live" : "Book Arena Seats"}</span>
          {isCenter && (
            <div className="cf-meta">
              <h3>{artist.name}</h3>
              <p>{artist.genre}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ArtistSwipeShowcase({ artists, onOpenArtist }) {
  const n = artists.length;
  const [active, setActive] = useState(0);
  const [dragPx, setDragPx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [cardStep, setCardStep] = useState(215);
  const stageRef = useRef(null);
  const dragRef = useRef({ down: false, startX: 0, startTime: 0, moved: false });
  const wheelLockRef = useRef(0);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setCardStep(el.clientWidth < 680 ? 136 : 215);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const virtualPos = active - dragPx / cardStep;
  const base = Math.round(virtualPos);
  const slots = [-2, -1, 0, 1, 2].map((off) => base + off);

  const onPointerDown = (e) => {
    if (e.button && e.button !== 0) return;
    dragRef.current = {
      down: true,
      startX: e.clientX,
      startTime: performance.now(),
      moved: false,
    };
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch { /* ignore */ }
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.down) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    setDragPx(dx);
  };

  const finishDrag = (e) => {
    if (!dragRef.current.down) return;
    dragRef.current.down = false;
    const dx = e.clientX - dragRef.current.startX;
    const dt = Math.max(1, performance.now() - dragRef.current.startTime);
    const velocity = dx / dt;

    let step = 0;
    if (Math.abs(dx) > 42 || Math.abs(velocity) > 0.32) {
      const mag = Math.max(1, Math.round(Math.abs(dx) / cardStep));
      step = dx < 0 ? mag : -mag;
    }
    setDragging(false);
    setDragPx(0);
    if (step !== 0) setActive((prev) => prev + step);
  };

  const onWheel = (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelLockRef.current < 280) return;
    wheelLockRef.current = now;
    setActive((prev) => prev + (e.deltaX > 0 ? 1 : -1));
  };

  const handleCardTap = (slotIdx, item) => {
    if (dragRef.current.moved) return;
    if (slotIdx === active) {
      onOpenArtist(item);
    } else {
      setActive(slotIdx);
    }
  };

  return (
    <div className="cf-stage" ref={stageRef}>
      <div className="cf-grid-lines" aria-hidden="true">
        <span /><span /><span /><span /><span />
      </div>
      <div
        className="cf-track"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onWheel={onWheel}
      >
        {slots.map((slotIdx) => {
          const item = artists[((slotIdx % n) + n) % n];
          const diff = slotIdx - virtualPos;
          return (
            <CoverflowArtist
              key={slotIdx}
              artist={item}
              diff={diff}
              cardStep={cardStep}
              isDragging={dragging}
              onTap={() => handleCardTap(slotIdx, item)}
            />
          );
        })}
      </div>
      <div className="cf-footer">
        <span className="cf-hint">Swipe horizontally to browse artists · Tap centered card to book seats</span>
      </div>
    </div>
  );
}

/* ---------- COMPONENTS ---------- */

function ResultRow({ r }) {
  const img = useImage(r.kind + r.item.id, r.item.id, "wiki");
  return <button onClick={r.open}><i className="thumb" style={posterStyle(r.item, img)} /><span>{r.name}</span><small>{r.type}</small></button>;
}

function Countdown({ to }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = Math.max(0, new Date(to + "T00:00:00+05:30") - now);
  const parts = [["Days", Math.floor(left / 864e5)], ["Hrs", Math.floor(left / 36e5) % 24], ["Min", Math.floor(left / 6e4) % 60], ["Sec", Math.floor(left / 1e3) % 60]];
  return <div className="countdown">{parts.map(([l, v]) => <div key={l}><b>{String(v).padStart(2, "0")}</b><small>{l}</small></div>)}</div>;
}

function Poster({ m, onOpen }) {
  const img = useMovieImg(m);
  const days = m.daysLeft;
  return (
    <div className="poster-wrap" onClick={() => onOpen(m)}>
      <div className="poster" style={posterStyle(m, img)}>
        <span className={"badge " + (m.status === "Coming Soon" ? "soon" : "")}>{m.status}</span>
        <h3>{m.title}</h3>
        <p>{m.genre}</p>
        <p>{m.status === "Coming Soon" ? `Releases ${fmtDate(m.release)} · in ${days} day${days === 1 ? "" : "s"}` : `Released ${fmtDate(m.release)}`}</p>
        <div className="p-hover"><span className="pill-cta">Select Seats</span></div>
      </div>
    </div>
  );
}

function EventCard({ e, onOpen }) {
  const a = artistOf(e.artistId);
  const pics = useConcertPics(a);
  const bg = pics && pics[0] ? { backgroundImage: `linear-gradient(90deg,rgba(8,8,8,.94) 35%,rgba(8,8,8,.45)), url(${pics[0]})`, backgroundSize: "cover", backgroundPosition: "center" } : {};
  return (
    <div className="event glass" style={bg} onClick={() => onOpen(a, e)}>
      <div className="e-date"><b>{new Date(e.date + "T12:00:00").getDate()}</b><small>{new Date(e.date + "T12:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</small></div>
      <div className="e-info">
        <b>{e.title}</b>
        <p className="muted">{e.city}{e.venue ? " · " + e.venue : " · venue to be confirmed"}</p>
        <p className="muted">{e.price ? "From " + money(e.price) : "Tap to pick seats"}</p>
      </div>
    </div>
  );
}

function Section({ id, title, sub, children, action }) {
  const scroll = (d) => document.getElementById(id).scrollBy({ left: d * 600, behavior: "smooth" });
  return (
    <section className="section">
      <div className="sec-head"><div><h2>{title}</h2>{sub && <p className="muted">{sub}</p>}</div>
        <div className="sec-act">{action}<button className="arrow" onClick={() => scroll(-1)}>‹</button><button className="arrow" onClick={() => scroll(1)}>›</button></div></div>
      <div className="row" id={id}>{children}</div>
    </section>
  );
}

/* ---------- PAGES ---------- */
function Home({ scroll, go, openMovie, openArtist }) {
  const now = MOVIES.filter((m) => m.status !== "Coming Soon");
  const soon = MOVIES.filter((m) => m.status === "Coming Soon");
  const ev = upcomingEvents();
  return (
    <div>
      <Hero scroll={scroll} onMovie={openMovie} />
      <div className="page">
        <Section id="r-now" title="Now Showing" sub="In Indian theatres" action={<button className="link" onClick={() => go("movies")}>See all</button>}>
          {now.length ? now.map((m) => <Poster key={m.id} m={m} onOpen={openMovie} />) : <p className="muted">Nothing verified as showing right now.</p>}
        </Section>
        <Section id="r-soon" title="Coming Soon" sub="Countdown to release · Advance seat booking open">
          {soon.map((m) => <Poster key={m.id} m={m} onOpen={openMovie} />)}
        </Section>
        <section className="section">
          <div className="sec-head">
            <div>
              <h2>Featured Concert Artists</h2>
              <p className="muted">Swipe horizontally to browse artists · Tap centered card to book seats</p>
            </div>
            <div className="sec-act"><button className="link" onClick={() => go("concerts")}>See all</button></div>
          </div>
          <ArtistSwipeShowcase artists={ARTISTS} onOpenArtist={openArtist} />
        </section>
        <Section id="r-ev" title="Upcoming Live Events" sub="Only dates confirmed by announcements we found">
          {ev.length ? ev.map((e) => <EventCard key={e.id} e={e} onOpen={openArtist} />) : <p className="muted">No confirmed upcoming events found.</p>}
        </Section>
        <Section id="r-trend" title="Trending Entertainment" sub="Most talked about this season">
          {[MOVIES[0], MOVIES[1], MOVIES[3], MOVIES[4], MOVIES[7], MOVIES[11]].map((m) => <Poster key={m.id} m={m} onOpen={openMovie} />)}
          {ev.slice(0, 1).map((e) => <EventCard key={e.id} e={e} onOpen={openArtist} />)}
        </Section>
      </div>
    </div>
  );
}

function MoviesPage({ openMovie }) {
  const [tab, setTab] = useState("All");
  const [genre, setGenre] = useState("All genres");
  const [q, setQ] = useState("");
  const genres = ["All genres", ...new Set(MOVIES.map((m) => m.genre))];
  const list = MOVIES.filter((m) => (tab === "All" || (tab === "Now Showing" ? m.status !== "Coming Soon" : m.status === "Coming Soon")) && (genre === "All genres" || m.genre === genre) && (m.title + m.cast.join(" ")).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="page">
      <h1 className="page-title">Movies</h1>
      <Tabs items={["All", "Now Showing", "Coming Soon"]} value={tab} onChange={setTab} />
      <div className="filters"><input className="input" placeholder="Search title or cast" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="city" value={genre} onChange={(e) => setGenre(e.target.value)}>{genres.map((g) => <option key={g}>{g}</option>)}</select></div>
      <div className="grid">{list.map((m) => <Poster key={m.id} m={m} onOpen={openMovie} />)}</div>
      {!list.length && <p className="muted">No movies match. Try clearing the filters.</p>}
    </div>
  );
}

function ConcertsPage({ openArtist }) {
  const ev = upcomingEvents();
  return (
    <div className="page">
      <h1 className="page-title">Live Concerts</h1>
      <h2 className="sub-title">Featured Artists</h2>
      <p className="muted">Swipe through artists or tap a tour date below to open the interactive seat booking layout.</p>
      <ArtistSwipeShowcase artists={ARTISTS} onOpenArtist={openArtist} />
      <h2 className="sub-title" id="events">Upcoming Live Events</h2>
      <div className="grid wide">{ev.map((e) => <EventCard key={e.id} e={e} onOpen={openArtist} />)}</div>
      <p className="muted">Arijit Singh's tour also lists Mumbai, Bengaluru, New Delhi, Pune, Indore and Hyderabad between January and May 2027. Those dates will be added once confirmed here.</p>
    </div>
  );
}

function Tabs({ items, value, onChange }) {
  return (
    <div className="tabs">
      {items.map((t) => (
        <button key={t} className={t === value ? "tab on" : "tab"} onClick={() => onChange(t)}>{t}</button>
      ))}
    </div>
  );
}

function TicketView({ kind, data, onDone }) {
  return (
    <div className="confirm">
      <h1 className="glow-text">You're in.</h1>
      <p className="muted">Order #{data.orderId} ({data.id}) confirmed via {data.payment}. Show this ticket at the entrance.</p>
      <div className="ticket-stage">
        <div className="ticket3d">
          <div className="ticket" style={{ background: poster(data.item) }}>
            <div className="t-main">
              <small>{kind === "movie" ? "AFTERDARK CINEMA" : "AFTERDARK LIVE"}</small>
              <h2>{kind === "movie" ? data.item.title : data.item.name}</h2>
              {data.customerName && <p>Guest: <b>{data.customerName}</b></p>}
              <p>{data.where}</p>
              <p>{data.when}</p>
              <p><b>{data.seats}</b></p>
            </div>
            <div className="t-stub">
              <div className="qr">{Array.from({ length: 49 }, (_, i) => <i key={i} className={(i * 7 + data.id.length * 3) % 3 ? "on" : ""} />)}</div>
              <b>{money(data.total)}</b>
            </div>
          </div>
        </div>
      </div>
      <button className="btn" onClick={onDone}>Back to home</button>
    </div>
  );
}

/* ---------- IMG 1 SEAT BOOKING (SHARED FOR EVERY MOVIE & CONCERT) ---------- */
function SeatBooking({
  mode,
  item,
  posterUrl,
  title,
  pills,
  description,
  metaLines,
  venues,
  dates,
  initialVenueIdx = 0,
  initialDateIdx = 0,
  onTrailer,
  onCancel,
  onBooked,
  extraFooter,
}) {
  const tiers = mode === "movie" ? MOVIE_SEAT_TIERS : CONCERT_SEAT_TIERS;
  const [venueIdx, setVenueIdx] = useState(initialVenueIdx);
  const [dateIdx, setDateIdx] = useState(initialDateIdx);
  const currentVenue = venues[venueIdx] || venues[0];
  const currentDate = dates[dateIdx] || dates[0];
  const [selectedTime, setSelectedTime] = useState(currentVenue.times[0]);
  const time = currentVenue.times.includes(selectedTime) ? selectedTime : currentVenue.times[0];
  const [seats, setSeats] = useState([]);
  const [payment, setPayment] = useState("Cash");
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [confirming, setConfirming] = useState(false);

  const selectVenue = (i) => {
    setVenueIdx(i);
    const nextV = venues[i] || venues[0];
    if (!nextV.times.includes(time)) setSelectedTime(nextV.times[0]);
    setSeats([]);
  };

  const selectDate = (i) => {
    setDateIdx(i);
    setSeats([]);
  };

  const seed = `${mode}-${item.id}-${currentVenue.name}-${currentDate.key}-${time}`;
  const taken = useMemo(() => bookedSeats(seed, tiers), [seed, tiers]);
  const orderId = useMemo(() => stableOrderId(seed), [seed]);

  const seatPriceMap = useMemo(() => {
    const map = {};
    for (const tier of tiers) {
      for (const r of tier.rows) {
        map[r.row] = tier;
      }
    }
    return map;
  }, [tiers]);

  const toggleSeat = (seatId) => {
    if (taken.has(seatId)) return;
    if (seats.includes(seatId)) {
      setSeats(seats.filter((s) => s !== seatId));
    } else if (seats.length < 10) {
      setSeats([...seats, seatId]);
    }
  };

  // Group selected seats by tier just like Img 1 ("Recliner: G-5, G-6 -> 40")
  const groupedSelected = useMemo(() => {
    return tiers
      .map((tier) => {
        const picked = seats.filter((s) => seatPriceMap[s.split("-")[0]]?.key === tier.key);
        return { ...tier, picked, subtotal: picked.length * tier.price };
      })
      .filter((g) => g.picked.length > 0);
  }, [seats, tiers, seatPriceMap]);

  const subtotal = groupedSelected.reduce((sum, g) => sum + g.subtotal, 0);
  const discount = 0;
  const tax1 = Math.round(subtotal * 0.05);
  const tax2 = Math.round(subtotal * 0.12);
  const grandTotal = subtotal - discount + tax1 + tax2;

  const handleConfirm = () => {
    if (!seats.length || confirming) return;
    setConfirming(true);
    setTimeout(() => {
      onBooked(mode, {
        id: (mode === "movie" ? "MV" : "CN") + Math.floor(100000 + Math.random() * 900000),
        orderId,
        item,
        where: `${currentVenue.name} · ${currentVenue.screen}`,
        when: `${currentDate.full} · ${time}`,
        seats: "Seats " + seats.join(", "),
        payment,
        customerName: customerName.trim(),
        contactNumber: contactNumber.trim(),
        total: grandTotal,
      });
    }, 550);
  };

  return (
    <div className="booking-shell">
      {/* LEFT PANEL: Img 1 "Book A Show" + Seat Map */}
      <section className="book-left-panel">
        <div className="book-header">
          <div>
            <h1>{mode === "movie" ? "Book A Show" : "Book A Concert"}</h1>
            <p className="book-sub">
              {currentVenue.screen} • {time} ({currentDate.full}) • {currentVenue.name}
            </p>
          </div>
          {onTrailer && (
            <button className="btn ghost small" onClick={() => onTrailer(item)}>▶ Trailer</button>
          )}
        </div>

        {/* Item Info Card matching Img 1 */}
        <div className="show-card">
          <div className="show-poster" style={posterStyle(item, posterUrl)}>
            {!posterUrl && <span>{title}</span>}
          </div>
          <div className="show-info">
            <div className="show-title-row">
              <h2>{title}</h2>
              {pills.map((p) => (
                <span key={p} className="mini-pill">{p}</span>
              ))}
            </div>
            <div className="stars-row" aria-label={item.rating ? `Rated ${item.rating}` : "Rating pending"}>
              {Array.from({ length: 5 }, (_, idx) => (
                <span key={idx} className={idx < (item.rating ? Math.round(item.rating / 2) : 5) ? "star on" : "star"}>★</span>
              ))}
              {!item.rating && <span className="star-note">Featured Release</span>}
            </div>
            <p className="show-desc">{description}</p>
            {metaLines.map((line, i) => (
              <p key={i} className="muted small-note">{line}</p>
            ))}
          </div>
        </div>

        {/* Compact Venue / Date / Time Pickers (pre-selected so seat map is immediately active) */}
        <div className="selector-bar">
          <div className="sel-group">
            <label>{mode === "movie" ? "Theatre" : "Venue"}</label>
            <div className="chips">
              {venues.map((v, i) => (
                <button key={v.name} className={"chip" + (i === venueIdx ? " on" : "")} onClick={() => selectVenue(i)}>
                  {v.name}
                </button>
              ))}
            </div>
          </div>
          <div className="sel-group">
            <label>Date</label>
            <div className="chips">
              {dates.map((d, i) => (
                <button key={d.key} className={"chip" + (i === dateIdx ? " on" : "")} onClick={() => selectDate(i)}>
                  {d.day}, {d.num} {d.mon}
                </button>
              ))}
            </div>
          </div>
          <div className="sel-group">
            <label>Showtime</label>
            <div className="chips">
              {currentVenue.times.map((t) => (
                <button key={t} className={"chip" + (t === time ? " on" : "")} onClick={() => { setSelectedTime(t); setSeats([]); }}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Img 1 Seat Map with Armchair Icons & Tier Labels */}
        <div className="seat-stage">
          {tiers.map((tier, tIdx) => (
            <div key={tier.key} className="seat-tier-block">
              {tier.rows.map((rowDef) => {
                let seatNum = 0;
                return (
                  <div key={rowDef.row} className="seat-row-img1">
                    <div className="seat-blocks">
                      {rowDef.blocks.map((blockCount, bIdx) => (
                        <div key={bIdx} className="seat-block">
                          {Array.from({ length: blockCount }, () => {
                            seatNum += 1;
                            const seatId = `${rowDef.row}-${seatNum}`;
                            const isTaken = taken.has(seatId);
                            const isSel = seats.includes(seatId);
                            const stateCls = isTaken ? "taken" : isSel ? "sel" : "avail";
                            return (
                              <button
                                key={seatId}
                                type="button"
                                className={`armchair ${stateCls}`}
                                disabled={isTaken}
                                title={`${seatId} · ${tier.label} (${money(tier.price)})`}
                                onClick={() => toggleSeat(seatId)}
                              >
                                <SeatIcon recliner={tIdx === 0} />
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                    <span className="row-letter">{rowDef.row}</span>
                  </div>
                );
              })}
              <div className="tier-label">
                {tier.label} ({money(tier.price)}/-)
              </div>
            </div>
          ))}

          {/* Legend */}
          <div className="seat-legend">
            <span><i className="armchair avail demo"><SeatIcon /></i> Available</span>
            <span><i className="armchair sel demo"><SeatIcon /></i> Selected</span>
            <span><i className="armchair taken demo"><SeatIcon /></i> Booked</span>
          </div>

          {/* Glowing curved Screen / Stage arc at bottom matching Img 1 */}
          <div className="arc-wrap">
            <div className="glow-arc" />
            <span className="arc-label">{mode === "movie" ? "SCREEN THIS WAY" : "MAIN STAGE THIS WAY"}</span>
          </div>
        </div>

        {extraFooter}
      </section>

      {/* RIGHT PANEL: Img 1 "Incomplete Order" Checkout Panel */}
      <aside className="order-panel">
        <div className="order-top">
          <h3>Incomplete Order</h3>
          <span className={"order-status" + (seats.length ? " ready" : "")}>
            {seats.length ? "In Progress" : "Select Seats"}
          </span>
        </div>

        <p className="order-id">Order ID #{orderId}</p>

        <div className="order-seats-sec">
          <h4>Selected Seats</h4>
          {groupedSelected.length === 0 ? (
            <p className="muted small-note">Tap armchairs on the map to pick up to 10 seats.</p>
          ) : (
            groupedSelected.map((g) => (
              <div key={g.key} className="order-tier-group">
                <div className="order-tier-head">
                  <span>{g.label}</span>
                  <b>{money(g.subtotal)}</b>
                </div>
                <div className="seat-badges">
                  {g.picked.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="seat-badge"
                      title="Click to remove seat"
                      onClick={() => toggleSeat(s)}
                    >
                      {s.replace("-", " - ")}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="order-totals">
          <div className="o-line"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="o-line"><span>Discount</span><span>{money(discount)}</span></div>
          <div className="o-line"><span>Convenience Fee (5%)</span><span>{money(tax1)}</span></div>
          <div className="o-line"><span>GST (12%)</span><span>{money(tax2)}</span></div>
          <div className="o-grand">
            <span>Grand Total</span>
            <b>{money(grandTotal)}</b>
          </div>
        </div>

        <div className="payment-box">
          <h4>Payment</h4>
          <div className="pay-radios">
            {["Cash", "UPI", "Debit Card/Credit Card"].map((method) => (
              <label key={method} className={"pay-opt" + (payment === method ? " on" : "")}>
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={payment === method}
                  onChange={() => setPayment(method)}
                />
                <span className="radio-dot" />
                <span>{method}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="cust-box">
          <h4>Customer Details <small>(Optional)</small></h4>
          <label className="field-lbl">Customer Name</label>
          <input
            className="field-inp"
            placeholder="Enter full name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
          <label className="field-lbl">Contact Number</label>
          <input
            className="field-inp"
            placeholder="+91 98765 43210"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
          />
        </div>

        <div className="order-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => (seats.length ? setSeats([]) : onCancel())}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-confirm"
            disabled={!seats.length || confirming}
            onClick={handleConfirm}
          >
            {confirming ? "Confirming…" : "Confirm"}
          </button>
        </div>
      </aside>
    </div>
  );
}

/* ---------- MOVIE BOOKING ---------- */
function MovieBooking({ movie, city, onTrailer, onCancel, onBooked }) {
  const days = useMemo(() => nextDays(), []);
  const img = useMovieImg(movie);
  const venues = useMemo(() => CINEMAS.map((c) => ({ ...c, name: `${c.name} (${city})` })), [city]);
  const pills = [movie.format || "2D", movie.lang || "Hindi", movie.status];
  const metaLines = [
    `Release: ${fmtDate(movie.release)}${movie.releaseNote ? " · " + movie.releaseNote : ""}`,
    `Director: ${movie.director} · Cast: ${movie.cast.join(", ")}`,
    movie.status === "Coming Soon"
      ? "Advance booking open (simulated theatre listing)."
      : "Demo checkout: theatres and showtimes are simulated, not live listings.",
  ];

  return (
    <div className="page">
      <SeatBooking
        mode="movie"
        item={movie}
        posterUrl={img}
        title={movie.title}
        pills={pills}
        description={movie.desc}
        metaLines={metaLines}
        venues={venues}
        dates={days}
        onTrailer={onTrailer}
        onCancel={onCancel}
        onBooked={onBooked}
        extraFooter={movie.status === "Coming Soon" ? <div className="soon-strip"><Countdown to={movie.release} /></div> : null}
      />
    </div>
  );
}

/* ---------- CONCERT / ARTIST BOOKING ---------- */
function ArtistPage({ a, selectedEvent, city, onCancel, onBooked }) {
  const ev = upcomingEvents().filter((e) => e.artistId === a.id);
  const img = useArtistImg(a);
  const pics = useConcertPics(a) || [];

  const venues = useMemo(() => {
    if (ev.length) {
      return ev.map((e) => ({
        name: `${e.venue || e.city + " Arena"}, ${e.city}`,
        screen: "Stadium Stage",
        times: [e.time || "07:30 PM", "09:00 PM"],
      }));
    }
    return CONCERT_VENUES(city);
  }, [ev, city]);

  const dates = useMemo(() => {
    if (ev.length) {
      return ev.map((e) => {
        const d = new Date(e.date + "T12:00:00");
        return {
          key: e.id,
          day: d.toLocaleDateString("en-IN", { weekday: "short" }),
          num: d.getDate(),
          mon: d.toLocaleDateString("en-IN", { month: "short" }),
          full: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        };
      });
    }
    return nextDays();
  }, [ev]);

  const initialIdx = selectedEvent ? Math.max(0, ev.findIndex((e) => e.id === selectedEvent.id)) : 0;

  return (
    <div className="page">
      <SeatBooking
        mode="concert"
        item={a}
        posterUrl={pics[0] || img}
        title={ev.length ? ev[0].title : `${a.name} Live`}
        pills={["Live Concert", a.genre, ev.length ? "Confirmed Tour" : `${city} Arena`]}
        description={a.desc}
        metaLines={[
          ev.length
            ? `Tour dates verified for ${ev.map((x) => `${x.city} (${fmtDate(x.date)})`).join(", ")}. Demo seat checkout below.`
            : `No confirmed upcoming India dates found for ${a.name}; simulated ${city} arena seats shown for demo booking.`,
        ]}
        venues={venues}
        dates={dates}
        initialVenueIdx={initialIdx}
        initialDateIdx={initialIdx}
        onCancel={onCancel}
        onBooked={onBooked}
        extraFooter={
          pics.length > 1 ? (
            <div className="artist-gallery-block">
              <h3 className="step">Live on stage</h3>
              <div className="gallery">
                {pics.map((u) => <img key={u} src={u} alt={a.name + " in concert"} loading="lazy" />)}
              </div>
              <p className="muted small-note">Photos matched from Wikimedia Commons and may show a different show or year.</p>
            </div>
          ) : null
        }
      />
    </div>
  );
}

/* ---------- APP ---------- */
export default function App() {
  const [page, setPage] = useState("home");
  const [item, setItem] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [city, setCity] = useState("Mumbai");
  const [query, setQuery] = useState("");
  const [user, setUser] = useState(null);
  const [login, setLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [ticket, setTicket] = useState(null);
  const [scroll, setScroll] = useState(0);

  useEffect(() => {
    const onScroll = () => setScroll(window.scrollY);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (p) => { setPage(p); setItem(null); setSelectedEvent(null); setTicket(null); setQuery(""); window.scrollTo(0, 0); };
  const openMovie = (m) => { setItem(m); setSelectedEvent(null); setPage("movie"); setQuery(""); window.scrollTo(0, 0); };
  const openArtist = (a, ev = null) => { setItem(a); setSelectedEvent(ev); setPage("artist"); setQuery(""); window.scrollTo(0, 0); };
  const booked = (kind, data) => { setTicket({ kind, data }); setPage("ticket"); window.scrollTo(0, 0); };

  const q = query.trim().toLowerCase();
  const found = q ? [
    ...MOVIES.filter((m) => (m.title + m.genre + m.cast.join(" ")).toLowerCase().includes(q)).map((m) => ({ type: "Movie", kind: "m", item: m, name: m.title, open: () => openMovie(m) })),
    ...ARTISTS.filter((a) => (a.name + a.genre).toLowerCase().includes(q)).map((a) => ({ type: "Concert", kind: "a", item: a, name: a.name, open: () => openArtist(a) })),
  ] : [];
  const section = page === "movies" || page === "movie" ? "movies" : page === "concerts" || page === "artist" ? "concerts" : page;

  return (
    <div className="app">
      <style>{css}</style>
      <nav className="nav">
        <div className="logo" onClick={() => go("home")}>AFTER<span>DARK</span></div>
        <div className="links">
          {[["home", "Home"], ["movies", "Movies"], ["concerts", "Concerts"]].map(([k, l]) => (
            <button key={k} className={section === k ? "nl on" : "nl"} onClick={() => go(k)}>{l}</button>
          ))}
        </div>
        <div className="search">
          <input placeholder="Search movies, cast and concerts" value={query} onChange={(e) => setQuery(e.target.value)} />
          {q && (
            <div className="results glass">
              {found.length === 0 && <p className="muted pad-s">No match for "{query}".</p>}
              {found.map((r, i) => <ResultRow key={i} r={r} />)}
            </div>
          )}
        </div>
        <select className="city" value={city} onChange={(e) => setCity(e.target.value)}>
          {["Mumbai", "Delhi", "Bengaluru", "Pune", "Hyderabad"].map((c) => <option key={c}>{c}</option>)}
        </select>
        {user ? <button className="btn small ghost" onClick={() => setUser(null)}>Hi, {user} · Log out</button> : <button className="btn small" onClick={() => setLogin(true)}>Login / Sign up</button>}
      </nav>

      <main key={page + (item ? (item.id || item.name) : "")} className="fade">
        {page === "home" && <Home scroll={scroll} go={go} openMovie={openMovie} openArtist={openArtist} />}
        {page === "movies" && <MoviesPage openMovie={openMovie} />}
        {page === "concerts" && <ConcertsPage openArtist={openArtist} />}
        {page === "movie" && item && (
          <MovieBooking
            movie={item}
            city={city}
            onTrailer={(m) => window.open(trailerUrl(m), "_blank")}
            onCancel={() => go("movies")}
            onBooked={booked}
          />
        )}
        {page === "artist" && item && (
          <ArtistPage
            a={item}
            selectedEvent={selectedEvent}
            city={city}
            onCancel={() => go("concerts")}
            onBooked={booked}
          />
        )}
        {page === "ticket" && ticket && <div className="page"><TicketView kind={ticket.kind} data={ticket.data} onDone={() => go("home")} /></div>}
      </main>

      <footer className="foot">AFTERDARK · Release dates and tour dates were checked on 3 Dec 2026 from news reports and can change. Images load from Wikipedia and Wikimedia Commons and may not always match. Seat booking & checkout are simulated.</footer>

      {login && (
        <div className="overlay" onClick={() => setLogin(false)}>
          <div className="modal glass" onClick={(e) => e.stopPropagation()}>
            <h2>Welcome to AFTERDARK</h2>
            <p className="muted">Log in or create an account with your email.</p>
            <input className="input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="input" type="password" placeholder="Password" />
            <button className="btn wide" disabled={!email.includes("@")} onClick={() => { setUser(email.split("@")[0]); setLogin(false); setEmail(""); }}>Continue</button>
            <button className="link" onClick={() => setLogin(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- STYLES ---------- */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap');
.app{--red:#E50914;--bg:#080808;--panel:#15161f;--panel2:#1b1d28;--border:rgba(255,255,255,.08);background:var(--bg);color:#f2f2f2;min-height:100vh;font-family:'DM Sans',system-ui,sans-serif;overflow-x:hidden}
.app *{box-sizing:border-box}
.app h1,.app h2,.app .logo,.app .poster h3{font-family:'Bebas Neue',Impact,sans-serif;letter-spacing:.04em;font-weight:400}
.app button{font-family:inherit;color:inherit;cursor:pointer}
.muted{color:#9a9eb0;margin:.2rem 0;font-size:.9rem}
.fade{animation:fade .35s ease}
@keyframes fade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.glass{background:rgba(255,255,255,.04);backdrop-filter:blur(14px);border:1px solid var(--border);border-radius:16px}
.pad{padding:1.2rem;margin-bottom:1rem}.pad-s{padding:.8rem}

/* NAV */
.nav{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:1rem;padding:.8rem 2rem;background:rgba(8,8,12,.9);backdrop-filter:blur(16px);border-bottom:1px solid rgba(255,255,255,.07);flex-wrap:wrap}
.logo{font-size:2rem;cursor:pointer;color:#fff}.logo span{color:var(--red);text-shadow:0 0 18px rgba(255,63,108,.6)}
.links{display:flex;gap:.3rem}
.nl{background:none;border:0;padding:.5rem .9rem;border-radius:8px;font-size:1rem;opacity:.7;transition:.2s}
.nl:hover,.nl.on{opacity:1;color:#fff}.nl.on{box-shadow:inset 0 -2px var(--red)}
.search{position:relative;flex:1;min-width:180px}
.search input,.input,.city{width:100%;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#fff;padding:.65rem 1rem;border-radius:999px;font:inherit;outline:none;transition:.2s}
.search input:focus,.input:focus{border-color:var(--red);box-shadow:0 0 0 3px rgba(255,63,108,.22)}
.city{width:auto;background:#14151e}
.results{position:absolute;top:110%;left:0;right:0;padding:.4rem;display:flex;flex-direction:column;background:rgba(18,19,26,.98);z-index:60}
.results button{display:flex;align-items:center;justify-content:space-between;background:none;border:0;padding:.6rem .8rem;border-radius:8px;text-align:left}
.results button:hover{background:rgba(255,63,108,.18)}.results button span{flex:1}.results small{color:#999}
.thumb{width:34px;height:46px;border-radius:6px;flex:none;margin-right:.7rem}

.btn{background:var(--red);border:0;color:#fff;padding:.85rem 1.6rem;border-radius:999px;font-weight:700;box-shadow:0 0 20px rgba(229,9,20,.5);transition:.25s}
.btn:hover:not(:disabled){transform:translateY(-2px) scale(1.03);box-shadow:0 0 34px rgba(229,9,20,.85)}
.btn:disabled{background:#2a2a2a;box-shadow:none;color:#888;cursor:not-allowed}
.btn.small{padding:.5rem 1rem;font-size:.85rem}.btn.wide{width:100%;margin-top:1rem}
.btn.ghost{background:rgba(255,255,255,.1);box-shadow:none;border:1px solid rgba(255,255,255,.25)}
.link{background:none;border:0;color:#bbb;text-decoration:underline;margin-top:.8rem}
a.btn{text-decoration:none;display:inline-block}

/* ORIGINAL HERO (MOVIES) */
.hero{position:relative;height:88vh;min-height:520px;overflow:hidden}
.hero-bg{position:absolute;inset:-5%;animation:zoom 9s ease-out both}
@keyframes zoom{from{opacity:0}to{opacity:1}}
.hero-fade{position:absolute;inset:0;background:linear-gradient(90deg,#080808 8%,rgba(8,8,8,.3) 70%),linear-gradient(0deg,#080808,transparent 40%)}
.hero-text{position:absolute;left:5vw;bottom:18%;max-width:520px;animation:rise .9s cubic-bezier(.2,.8,.2,1)}
@keyframes rise{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
.hero-text h1{font-size:clamp(3.5rem,9vw,7rem);line-height:.9;margin:.6rem 0;text-shadow:0 0 40px rgba(229,9,20,.4)}
.hero-text p{color:#ccc;line-height:1.5}.btns{display:flex;gap:.8rem;margin-top:1.2rem;flex-wrap:wrap}
.tag{background:rgba(229,9,20,.25);border:1px solid var(--red);padding:.25rem .7rem;border-radius:999px;font-size:.8rem}
.floaters{position:absolute;right:4vw;top:12%;width:42vw;height:70%;perspective:1000px;pointer-events:none}
.float{position:absolute;width:150px;height:220px;border-radius:12px;box-shadow:0 30px 60px rgba(0,0,0,.7);display:flex;align-items:flex-end;padding:.7rem;font-family:'Bebas Neue';font-size:1.3rem;animation:bob 6s ease-in-out infinite}
.f0{left:5%;top:10%;transform:rotateY(-25deg) rotateZ(-6deg)}.f1{left:35%;top:0;animation-delay:-1.5s}.f2{left:62%;top:20%;animation-delay:-3s}.f3{left:25%;top:45%;animation-delay:-4.5s}
@keyframes bob{0%,100%{translate:0 0;rotate:y 0deg}50%{translate:0 -24px;rotate:y 14deg}}
.dots{position:absolute;bottom:6%;left:5vw;display:flex;gap:.5rem}
.dot{width:28px;height:4px;border:0;border-radius:2px;background:rgba(255,255,255,.3)}.dot.on{background:var(--red);box-shadow:0 0 10px var(--red)}

/* IMG 2 TOUCH-SWIPE COVERFLOW (ARTIST SECTION) */
.cf-stage{position:relative;height:520px;background:#040406;overflow:hidden;border:1px solid rgba(255,255,255,.08);border-radius:16px;margin-top:1rem;display:flex;flex-direction:column;justify-content:center;user-select:none}
.cf-grid-lines{position:absolute;inset:0;display:grid;grid-template-columns:repeat(5,1fr);pointer-events:none}
.cf-grid-lines span{border-right:1px solid rgba(255,255,255,.06);height:100%}
.cf-grid-lines span:last-child{border-right:0}
.cf-track{position:relative;width:100%;height:420px;display:flex;align-items:center;justify-content:center;touch-action:pan-y;cursor:grab}
.cf-track:active{cursor:grabbing}
.cf-card{position:absolute;width:285px;height:400px;border-radius:6px;will-change:transform,opacity;cursor:pointer}
.cf-poster{position:relative;width:100%;height:100%;border-radius:6px;overflow:hidden;box-shadow:0 28px 65px rgba(0,0,0,.85);display:flex;flex-direction:column;justify-content:flex-end;border:1px solid rgba(255,255,255,.1)}
.cf-card.center .cf-poster{box-shadow:0 36px 90px rgba(0,0,0,.95),0 0 0 1px rgba(255,255,255,.2)}
.cf-fallback-art{position:absolute;inset:0;padding:1.6rem;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
.cf-fallback-art h2{font-size:3rem;line-height:.95;margin:.5rem 0 0;text-shadow:0 6px 24px rgba(0,0,0,.7)}
.cf-genre-kicker{font-size:.75rem;letter-spacing:.18em;text-transform:uppercase;opacity:.8}
.cf-caption{position:relative;z-index:2;padding:1rem 1.1rem;background:linear-gradient(0deg,rgba(0,0,0,.88),transparent)}
.cf-meta h3{font-family:'Bebas Neue',sans-serif;font-size:2rem;margin:.35rem 0 0;line-height:.95}
.cf-meta p{margin:.2rem 0 0;font-size:.82rem;color:#d0d3e0}
.cf-footer{position:absolute;bottom:12px;left:0;right:0;text-align:center;pointer-events:none}
.cf-hint{font-size:.74rem;color:rgba(255,255,255,.45);letter-spacing:.08em;text-transform:uppercase}

.sec-act{display:flex;gap:.5rem;align-items:center}
.arrow{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);font-size:1.4rem;line-height:1}.arrow:hover{background:var(--red);border-color:var(--red)}

/* PAGE & TOUCH-DRAG ROWS */
.page{padding:1.6rem 4vw 3rem;max-width:1440px;margin:0 auto}
.page-title{font-size:3.2rem;margin:.5rem 0 1rem}
.section{margin:2.2rem 0}.sec-head{display:flex;justify-content:space-between;align-items:center}
.sec-head h2{font-size:2rem;margin:0 0 .2rem}
.row{display:flex;gap:1.25rem;overflow-x:auto;padding:1rem .3rem 1.4rem;scrollbar-width:none;cursor:grab;touch-action:pan-y}
.row::-webkit-scrollbar{display:none}
.row:active{cursor:grabbing}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:1.4rem;margin-top:1.4rem}
.grid.wide{grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
.tabs{display:flex;gap:.5rem;flex-wrap:wrap}
.tab{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);padding:.55rem 1.2rem;border-radius:999px;transition:.2s}
.tab.on{background:var(--red);border-color:var(--red);box-shadow:0 0 18px rgba(255,63,108,.45)}

.poster-wrap{flex:0 0 210px;cursor:pointer}
.poster{position:relative;height:310px;border-radius:14px;padding:1rem;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;box-shadow:0 14px 34px rgba(0,0,0,.6);transition:transform .3s,box-shadow .3s}
.poster-wrap:hover .poster{transform:translateY(-8px) scale(1.02);box-shadow:0 24px 44px rgba(255,63,108,.25)}
.poster h3{font-size:1.7rem;margin:0;line-height:1}.poster p{margin:.28rem 0 0;font-size:.78rem;color:#ddd}
.p-hover{position:absolute;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;opacity:0;transition:.25s}
.poster-wrap:hover .p-hover{opacity:1}
.pill-cta{display:inline-block;background:linear-gradient(135deg,#ff416c,#ff4b2b);color:#fff;padding:.45rem 1rem;border-radius:999px;font-size:.82rem;font-weight:700}

.artist-card{flex:0 0 295px;border-radius:16px;overflow:hidden;background:var(--panel);border:1px solid var(--border);cursor:pointer;transition:.3s}
.artist-card:hover{transform:translateY(-6px);border-color:var(--red);box-shadow:0 20px 40px rgba(255,63,108,.22)}
.a-img{position:relative;height:240px;display:flex;align-items:flex-end;padding:1rem;overflow:hidden}
.a-img h3{font-family:'Bebas Neue';font-size:2.1rem;margin:0;position:relative;z-index:1;font-weight:400}
.bars{position:absolute;bottom:0;left:0;right:0;height:75%;display:flex;align-items:flex-end;gap:4px;padding:0 8px;opacity:.32}
.bars i{flex:1;background:rgba(255,255,255,.35);border-radius:3px 3px 0 0;height:20%;animation:eq 1.1s ease-in-out infinite}
@keyframes eq{0%,100%{height:15%}50%{height:88%}}
.a-body{padding:1rem}.a-desc{font-size:.86rem;color:#c3c7d6;min-height:3.4em;line-height:1.4}

.event{flex:0 0 320px;display:flex;gap:1rem;padding:1.1rem;cursor:pointer;transition:.25s;background-size:cover}
.event:hover{border-color:var(--red);transform:translateY(-5px)}
.e-date{background:linear-gradient(135deg,#ff416c,#ff4b2b);border-radius:12px;min-width:68px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:.5rem}
.e-date b{font-size:1.7rem;line-height:1}.e-date small{font-size:.7rem}
.badge{position:absolute;top:.7rem;left:.7rem;background:var(--red);padding:.2rem .6rem;border-radius:999px;font-size:.72rem;font-weight:700;z-index:2}
.badge.soon{background:#1f212c;border:1px solid var(--red)}.badge.muted-badge{background:#2d3040}
.filters{display:flex;gap:.8rem;margin-top:1rem;flex-wrap:wrap}.filters .input{max-width:320px;border-radius:999px}
.sub-title{font-size:2.1rem;margin:2rem 0 .3rem}
.grid .artist-card,.grid .event{flex:none}
.small-note{font-size:.8rem}

/* IMG 1 SEAT BOOKING SHELL */
.booking-shell{display:grid;grid-template-columns:1fr 370px;gap:1.5rem;align-items:start}
.book-left-panel{background:var(--panel);border:1px solid var(--border);border-radius:18px;padding:1.6rem}
.book-header{display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;margin-bottom:1.1rem}
.book-header h1{font-family:'DM Sans',sans-serif;font-weight:700;font-size:1.45rem;letter-spacing:0;margin:0}
.book-sub{margin:.25rem 0 0;color:#8e93a6;font-size:.85rem}

.show-card{display:flex;gap:1.3rem;margin-bottom:1.4rem;align-items:flex-start}
.show-poster{width:142px;height:192px;flex:none;border-radius:14px;border:1px solid rgba(255,255,255,.16);display:flex;align-items:flex-end;padding:.7rem;font-family:'Bebas Neue';font-size:1.25rem;box-shadow:0 16px 32px rgba(0,0,0,.45)}
.show-info{flex:1;min-width:220px}
.show-title-row{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap}
.show-title-row h2{font-family:'DM Sans',sans-serif;font-weight:700;font-size:1.35rem;letter-spacing:0;margin:0}
.mini-pill{background:#242736;border:1px solid rgba(255,255,255,.1);color:#c7cbda;padding:.18rem .55rem;border-radius:6px;font-size:.74rem}
.stars-row{display:flex;align-items:center;gap:.2rem;margin:.4rem 0 .55rem}
.star{color:#3c4052;font-size:.95rem}.star.on{color:#f5a623}
.star-note{font-size:.75rem;color:#8e93a6;margin-left:.4rem}
.show-desc{color:#9ca1b3;font-size:.84rem;line-height:1.55;margin:0 0 .5rem;max-width:62ch}

.selector-bar{display:flex;flex-direction:column;gap:.75rem;background:rgba(255,255,255,.025);border:1px solid var(--border);border-radius:14px;padding:.9rem 1rem;margin-bottom:1.5rem}
.sel-group{display:flex;align-items:center;gap:.75rem;flex-wrap:wrap}
.sel-group label{font-size:.75rem;text-transform:uppercase;letter-spacing:.08em;color:#7e8499;min-width:68px}
.chips{display:flex;gap:.45rem;flex-wrap:wrap}
.chip{background:#1e202c;border:1px solid rgba(255,255,255,.09);color:#c8ccda;padding:.38rem .78rem;border-radius:8px;font-size:.8rem;transition:.18s}
.chip:hover{border-color:var(--red);color:#fff}
.chip.on{background:rgba(255,63,108,.18);border-color:var(--red);color:#fff;box-shadow:0 0 12px rgba(255,63,108,.25)}

/* SEAT MAP (IMG 1 ARMCHAIRS) */
.seat-stage{display:flex;flex-direction:column;align-items:center;padding:.5rem 0 .4rem;overflow-x:auto}
.seat-tier-block{width:100%;display:flex;flex-direction:column;align-items:center;margin-bottom:1.15rem}
.seat-row-img1{display:flex;align-items:center;gap:1rem;margin:.24rem 0}
.seat-blocks{display:flex;align-items:center;gap:1.55rem}
.seat-block{display:flex;align-items:center;gap:.42rem}
.row-letter{width:18px;text-align:center;color:#7b8096;font-size:.82rem;font-weight:600}
.armchair{background:none;border:0;padding:0;width:28px;height:24px;display:inline-grid;place-items:center;transition:transform .15s,color .15s,filter .15s}
.seat-svg{width:26px;height:22px}.seat-svg.rec{width:29px;height:23px}
.armchair.avail{color:#3c4156}
.armchair.avail:hover{color:#7c84a6;transform:scale(1.14)}
.armchair.sel{color:#ff456e;filter:drop-shadow(0 0 8px rgba(255,69,110,.7))}
.armchair.taken{color:#eff1f6;cursor:not-allowed;opacity:.92}
.armchair.demo{cursor:default;width:20px;height:18px}
.armchair.demo .seat-svg{width:18px;height:16px}
.tier-label{align-self:flex-start;margin:.45rem 0 0 1.2rem;font-size:.78rem;color:#9398ab}

.seat-legend{display:flex;gap:1.4rem;justify-content:center;margin:.3rem 0 1.1rem;font-size:.8rem;color:#9ca1b3}
.seat-legend span{display:flex;align-items:center;gap:.35rem}

.arc-wrap{display:flex;flex-direction:column;align-items:center;width:100%;margin-top:.3rem}
.glow-arc{width:210px;height:22px;border-bottom:6px solid #ff4b6e;border-radius:0 0 120px 120px;box-shadow:0 10px 24px rgba(255,75,110,.35);position:relative}
.arc-label{margin-top:.45rem;font-size:.68rem;letter-spacing:.26em;color:#6e7388}

/* RIGHT PANEL: IMG 1 INCOMPLETE ORDER */
.order-panel{background:var(--panel);border:1px solid var(--border);border-radius:18px;padding:1.4rem;position:sticky;top:86px}
.order-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:.35rem}
.order-top h3{margin:0;font-size:1.15rem;font-weight:700}
.order-status{font-size:.8rem;font-weight:600;color:#8e93a6}
.order-status.ready{color:#d89c28}
.order-id{font-size:.82rem;color:#7f8498;margin:0 0 1.1rem}

.order-seats-sec{margin-bottom:1.1rem}
.order-seats-sec h4{margin:0 0 .55rem;font-size:.95rem;font-weight:600}
.order-tier-group{margin-bottom:.75rem}
.order-tier-head{display:flex;justify-content:space-between;font-size:.86rem;color:#c3c7d6;margin-bottom:.4rem}
.seat-badges{display:flex;gap:.45rem;flex-wrap:wrap}
.seat-badge{background:#34384c;border:0;color:#d8dceb;padding:.28rem .65rem;border-radius:6px;font-size:.76rem;font-weight:600;transition:.15s}
.seat-badge:hover{background:#ff456e;color:#fff}

.order-totals{border-top:1px solid var(--border);padding-top:.85rem;margin-bottom:1rem}
.o-line{display:flex;justify-content:space-between;font-size:.84rem;color:#989db0;padding:.24rem 0}
.o-grand{display:flex;justify-content:space-between;align-items:center;margin-top:.65rem;padding-top:.75rem;border-top:1px solid var(--border);font-size:1.08rem}
.o-grand b{font-size:1.25rem;color:#fff}

.payment-box{background:#11121a;border:1px solid var(--border);border-radius:12px;padding:.9rem;margin-bottom:1rem}
.payment-box h4{margin:0 0 .65rem;font-size:.9rem;font-weight:600}
.pay-radios{display:flex;gap:.9rem;flex-wrap:wrap}
.pay-opt{display:flex;align-items:center;gap:.4rem;font-size:.78rem;color:#b2b6c8;cursor:pointer}
.pay-opt input{display:none}
.radio-dot{width:14px;height:14px;border-radius:50%;border:1.5px solid #555a70;display:inline-grid;place-items:center;transition:.15s}
.pay-opt.on{color:#fff}
.pay-opt.on .radio-dot{border-color:#ff456e}
.pay-opt.on .radio-dot::after{content:"";width:7px;height:7px;border-radius:50%;background:#ff456e}

.cust-box{margin-bottom:1.1rem}
.cust-box h4{margin:0 0 .65rem;font-size:.95rem;font-weight:600}
.cust-box small{color:#7c8196;font-weight:400;font-size:.75rem}
.field-lbl{display:block;font-size:.78rem;color:#9da2b5;margin:.5rem 0 .28rem}
.field-inp{width:100%;background:#0e0f15;border:1px solid rgba(255,255,255,.08);color:#fff;padding:.6rem .8rem;border-radius:8px;font:inherit;font-size:.84rem;outline:none}
.field-inp:focus{border-color:#ff456e}

.order-actions{display:grid;grid-template-columns:1fr 1.35fr;gap:.75rem}
.btn-cancel{background:#2d3142;border:0;color:#d6dae8;padding:.72rem 1rem;border-radius:8px;font-weight:600;transition:.18s}
.btn-cancel:hover{background:#3a3f54}
.btn-confirm{background:linear-gradient(90deg,#ff456e,#ff6666);border:0;color:#fff;padding:.72rem 1rem;border-radius:8px;font-weight:700;box-shadow:0 8px 20px rgba(255,69,110,.3);transition:.18s}
.btn-confirm:hover:not(:disabled){filter:brightness(1.08);transform:translateY(-1px)}
.btn-confirm:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}

.countdown{display:flex;gap:.6rem;margin:1rem 0 0}.countdown div{background:rgba(255,255,255,.05);border:1px solid rgba(255,63,108,.45);border-radius:10px;padding:.45rem .75rem;text-align:center;min-width:56px}.countdown b{display:block;font-size:1.3rem}.countdown small{color:#aaa;font-size:.72rem}
.soon-strip{margin-top:1rem}
.artist-gallery-block{margin-top:1.5rem}
.step{font-size:1.05rem;margin:1rem 0 .7rem}
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:.8rem}
.gallery img{width:100%;height:160px;object-fit:cover;border-radius:12px}

/* MODALS & 3D TICKET */
.overlay{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.8);backdrop-filter:blur(6px);display:grid;place-items:center;padding:1rem;animation:fade .25s}
.modal{width:min(440px,100%);padding:1.8rem;background:rgba(20,21,30,.96);display:flex;flex-direction:column;gap:.8rem;align-items:stretch}
.modal h2{margin:0;font-size:2rem}.modal .input{border-radius:10px}

.confirm{text-align:center;padding-top:1.5rem}.confirm h1{font-size:4.5rem;margin:0}
.glow-text{color:var(--red);text-shadow:0 0 30px rgba(255,63,108,.7)}
.ticket-stage{perspective:1400px;margin:2.2rem 0;display:flex;justify-content:center}
.ticket3d{animation:spin 9s ease-in-out infinite;transform-style:preserve-3d}
@keyframes spin{0%,100%{transform:rotateY(-18deg) rotateX(5deg)}50%{transform:rotateY(18deg) rotateX(-4deg)}}
.ticket{display:flex;width:min(620px,92vw);border-radius:18px;overflow:hidden;text-align:left;box-shadow:0 36px 75px rgba(255,63,108,.28);animation:drop .8s cubic-bezier(.2,.9,.3,1.2)}
@keyframes drop{from{opacity:0;transform:translateY(-80px) rotateX(35deg)}to{opacity:1;transform:none}}
.t-main{flex:1;padding:1.5rem;background:rgba(0,0,0,.38)}.t-main h2{font-size:2.4rem;margin:.3rem 0}.t-main p{margin:.2rem 0;color:#eee}.t-main small{letter-spacing:.2em}
.t-stub{width:150px;padding:1rem;background:rgba(0,0,0,.62);border-left:2px dashed rgba(255,255,255,.4);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.8rem}
.qr{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;width:90px}.qr i{aspect-ratio:1;background:#222}.qr i.on{background:#fff}
.foot{text-align:center;color:#666;padding:2rem;border-top:1px solid rgba(255,255,255,.06);font-size:.85rem}

@media(max-width:980px){
  .booking-shell{grid-template-columns:1fr}
  .order-panel{position:static}
}
@media(max-width:860px){
  .floaters{display:none}
  .hero-text{bottom:14%}
}
@media(max-width:680px){
  .nav{padding:.7rem 1rem}
  .cf-stage{height:430px}
  .cf-track{height:350px}
  .cf-card{width:225px;height:320px}
  .show-card{flex-direction:column}
  .seat-blocks{gap:.85rem}
  .seat-block{gap:.25rem}
  .armchair{width:22px;height:20px}
  .seat-svg{width:20px;height:18px}
  .t-stub{width:110px}.t-main h2{font-size:1.8rem}
}
@media(prefers-reduced-motion:reduce){.app *{animation:none!important;transition:none!important}}
`;
