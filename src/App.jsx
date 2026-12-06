import { useState, useEffect } from "react";

/* ---------- STRUCTURED DATA ----------
   Shapes mirror what movie / event APIs return, so fetchMovies() and fetchEvents()
   below can later call TMDB, BookMyShow-style or ticketing APIs and return the same fields.
   null = not verified yet. Nothing here is guessed. Facts last checked 3 Dec 2026.
   poster / image: paste a licensed image URL (for example from TMDB) to replace the gradient. */
const RAW_MOVIES = [
  { id: 1, title: "Ramayana: Part 1", release: "2026-11-05", genre: "Mythological Epic", director: "Nitesh Tiwari", cast: ["Ranbir Kapoor", "Sai Pallavi", "Yash"], desc: "Nitesh Tiwari's adaptation of the Ramayana, made in two parts. Part 1 opened in Indian theatres on 5 November 2026. Part 2 is planned for Diwali 2027.", rating: null, duration: null, poster: null, c1: "#E50914", c2: "#1a0003" },
  { id: 2, title: "Avengers: Doomsday", release: "2026-12-17", releaseNote: "India release (18 Dec in some other markets)", genre: "Superhero", director: "Anthony Russo, Joe Russo", cast: ["Robert Downey Jr."], desc: "Marvel's next Avengers film, releasing in India in English, Hindi, Tamil and Telugu.", rating: null, duration: null, poster: null, c1: "#1b6ca8", c2: "#020b14" },
  { id: 3, title: "Dune: Part Three", release: "2026-12-18", genre: "Sci-Fi", director: "Denis Villeneuve", cast: ["Timothée Chalamet"], desc: "The final film in Denis Villeneuve's Dune trilogy.", rating: null, duration: null, poster: null, c1: "#d4a017", c2: "#1a1203" },
  { id: 4, title: "King", release: "2026-12-24", genre: "Action Thriller", director: "Siddharth Anand", cast: ["Shah Rukh Khan", "Suhana Khan", "Deepika Padukone"], desc: "An action thriller produced by Red Chillies Entertainment and Marflix Pictures, and Shah Rukh Khan's return to theatres.", rating: null, duration: null, poster: null, c1: "#9b2cff", c2: "#0c0218" },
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
  { id: "arijit-ahd", artistId: 1, title: "Arijit Singh India Tour 2027", city: "Ahmedabad", venue: "Narendra Modi Stadium", date: "2027-01-09", price: null },
  { id: "arijit-chd", artistId: 1, title: "Arijit Singh India Tour 2027", city: "Chandigarh", venue: null, date: "2027-01-23", price: null },
  { id: "arijit-jai", artistId: 1, title: "Arijit Singh India Tour 2027", city: "Jaipur", venue: null, date: "2027-02-07", price: null },
];

// Swap these for real API calls later. Keep the returned shape the same.
async function fetchMovies() { return RAW_MOVIES; }
async function fetchEvents() { return EVENTS; }

const statusOf = (m) => {
  const days = (Date.now() - new Date(m.release + "T00:00:00+05:30")) / 864e5;
  return days < 0 ? "Coming Soon" : days <= 45 ? "Now Showing" : "Released";
};
const MOVIES = RAW_MOVIES.map((m) => ({ ...m, status: statusOf(m) }));
const fmtDate = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const upcomingEvents = () => EVENTS.filter((e) => new Date(e.date + "T23:59:59") >= new Date());
const artistOf = (id) => ARTISTS.find((a) => a.id === id);
const posterStyle = (m, url) => {
  const u = m.poster || m.image || url;
  return u ? { backgroundImage: `linear-gradient(0deg,rgba(0,0,0,.78),transparent 60%), url(${u})`, backgroundSize: "cover", backgroundPosition: "center top" } : { background: poster(m) };
};

/* ---------- IMAGES ----------
   Photos load live from Wikipedia / Wikimedia Commons (free, no API key). If a lookup finds nothing,
   the card keeps its gradient. To force a specific picture, set poster / image on the item above. */
const IMG_Q = {
  m1: { t: "Ramayana: Part One", q: "Ramayana Part 1 2026 Nitesh Tiwari film" },
  m2: { t: "Avengers: Doomsday", q: "Avengers: Doomsday film" },
  m3: { t: "Dune: Part Three", q: "Dune: Part Three film" },
  m4: { t: "King (2026 film)", q: "King 2026 Shah Rukh Khan Siddharth Anand film" },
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
  try { const u = await pageImage(spec.t); if (u) return u; } catch (e) { /* try search next */ }
  const r = await fetch("https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=5&format=json&origin=*&srsearch=" + encodeURIComponent(spec.q));
  const titles = ((await r.json()).query || { search: [] }).search.map((x) => x.title);
  for (const t of titles) { try { const u = await pageImage(t); if (u) return u; } catch (e) { /* next */ } }
  return null;
}
async function concertPics(name) {
  const r = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(name + " concert")}&gsrlimit=10&prop=imageinfo&iiprop=url&iiurlwidth=900&format=json&origin=*`);
  return byIndex(await r.json()).map((p) => p.imageinfo && p.imageinfo[0] && p.imageinfo[0].thumburl).filter((u) => u && /\.(jpe?g|png)$/i.test(u)).slice(0, 4);
}
function useImage(key, loader) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (key in imgCache) return;
    let on = true;
    loader().then((r) => { imgCache[key] = r; }).catch(() => { imgCache[key] = null; }).finally(() => { if (on) tick((n) => n + 1); });
    return () => { on = false; };
  }, [key]);
  return imgCache[key] || null;
}
const useMovieImg = (m) => useImage("m" + m.id, () => wikiImage(IMG_Q["m" + m.id]));
const useArtistImg = (a) => useImage("a" + a.id, () => wikiImage(IMG_Q["a" + a.id]));
const useConcertPics = (a) => useImage("c" + a.id, () => concertPics(a.name));
const trailerUrl = (m) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(m.title + " official trailer");

/* ---------- HELPERS ---------- */
const CINEMAS = [
  { name: "AfterDark IMAX, Lower Parel", times: ["10:30 AM", "1:45 PM", "5:00 PM", "8:30 PM"] },
  { name: "Starlight Cinemas, Bandra", times: ["11:15 AM", "2:30 PM", "6:15 PM", "9:45 PM"] },
  { name: "Regal Grand, Andheri", times: ["10:00 AM", "12:50 PM", "4:10 PM", "7:40 PM", "10:50 PM"] },
];

const ROWS = "ABCDEFGH".split("");
const COLS = 10;
const seatPrice = (row) => (row < 3 ? 200 : row < 6 ? 300 : 450);
const money = (n) => "₹" + n.toLocaleString("en-IN");
const poster = (m) => `linear-gradient(165deg, ${m.c1} 0%, ${m.c2} 75%)`;

function nextDays() {
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return { key: d.toDateString(), day: d.toLocaleDateString("en-IN", { weekday: "short" }), num: d.getDate(), mon: d.toLocaleDateString("en-IN", { month: "short" }) };
  });
}

// deterministic "already booked" seats so the layout looks lived-in
function bookedSeats(seed) {
  let h = 7;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  const out = [];
  for (let r = 0; r < ROWS.length; r++)
    for (let c = 1; c <= COLS; c++) {
      h = (h * 17 + 11) % 9973;
      if (h % 5 === 0) out.push(ROWS[r] + c);
    }
  return out;
}


/* ---------- COMPONENTS ---------- */

function ResultRow({ r }) {
  const img = useImage(r.kind + r.item.id, () => wikiImage(IMG_Q[r.kind + r.item.id]));
  return <button onClick={r.open}><i className="thumb" style={posterStyle(r.item, img)} /><span>{r.name}</span><small>{r.type}</small></button>;
}

function Countdown({ to }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = Math.max(0, new Date(to + "T00:00:00+05:30") - now);
  const parts = [["Days", Math.floor(left / 864e5)], ["Hrs", Math.floor(left / 36e5) % 24], ["Min", Math.floor(left / 6e4) % 60], ["Sec", Math.floor(left / 1e3) % 60]];
  return <div className="countdown">{parts.map(([l, v]) => <div key={l}><b>{String(v).padStart(2, "0")}</b><small>{l}</small></div>)}</div>;
}

function Poster({ m, onOpen }) {
  const img = useMovieImg(m);
  const days = Math.ceil((new Date(m.release + "T00:00:00+05:30") - Date.now()) / 864e5);
  return (
    <div className="poster-wrap" onClick={() => onOpen(m)}>
      <div className="poster" style={posterStyle(m, img)}>
        <span className={"badge " + (m.status === "Coming Soon" ? "soon" : "")}>{m.status}</span>
        <h3>{m.title}</h3>
        <p>{m.genre}</p>
        <p>{m.status === "Coming Soon" ? `Releases ${fmtDate(m.release)} · in ${days} day${days === 1 ? "" : "s"}` : `Released ${fmtDate(m.release)}`}</p>
        <div className="p-hover"><button className="btn small">{m.status === "Coming Soon" ? "View details" : "Book now"}</button></div>
      </div>
    </div>
  );
}

function ArtistCard({ a, onExplore, onEvents }) {
  const img = useArtistImg(a);
  const has = upcomingEvents().some((e) => e.artistId === a.id);
  return (
    <div className="artist-card" onClick={() => onExplore(a)}>
      <div className="a-img" style={posterStyle(a, img)}>
        <span className={"badge " + (has ? "" : "muted-badge")}>{has ? "Dates announced" : "No dates found"}</span>
        <div className="bars">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ animationDelay: i * 0.08 + "s" }} />)}</div>
        <h3>{a.name}</h3>
      </div>
      <div className="a-body">
        <p className="muted">{a.genre}</p>
        <p className="a-desc">{a.desc}</p>
        <div className="btns">
          <button className="btn small" onClick={(e) => { e.stopPropagation(); onExplore(a); }}>Explore Artist</button>
          <button className="btn small ghost" onClick={(e) => { e.stopPropagation(); onEvents(); }}>View Events</button>
        </div>
      </div>
    </div>
  );
}

function EventCard({ e, onOpen }) {
  const a = artistOf(e.artistId);
  const pics = useConcertPics(a);
  const bg = pics && pics[0] ? { backgroundImage: `linear-gradient(90deg,rgba(8,8,8,.94) 35%,rgba(8,8,8,.45)), url(${pics[0]})`, backgroundSize: "cover", backgroundPosition: "center" } : {};
  return (
    <div className="event glass" style={bg} onClick={() => onOpen(a)}>
      <div className="e-date"><b>{new Date(e.date + "T12:00:00").getDate()}</b><small>{new Date(e.date + "T12:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</small></div>
      <div className="e-info">
        <b>{e.title}</b>
        <p className="muted">{e.city}{e.venue ? " · " + e.venue : " · venue to be confirmed"}</p>
        <p className="muted">{e.price ? "From " + money(e.price) : "Ticket price not verified"}</p>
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

function FloatPoster({ m, k }) {
  const img = useMovieImg(m);
  return <div className={"float f" + k} style={posterStyle(m, img)}><span>{m.title}</span></div>;
}

function Hero({ scroll, onMovie }) {
  const live = MOVIES.filter((m) => m.status !== "Released");
  const slides = live.length ? live : MOVIES;
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6000); return () => clearInterval(t); }, []);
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

function Home({ scroll, go, openMovie, openArtist, goEvents }) {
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
        <Section id="r-soon" title="Coming Soon" sub="Countdown to release">
          {soon.map((m) => <Poster key={m.id} m={m} onOpen={openMovie} />)}
        </Section>
        <Section id="r-art" title="Featured Concert Artists" sub="Featured artists are not necessarily on tour in India right now" action={<button className="link" onClick={() => go("concerts")}>See all</button>}>
          {ARTISTS.map((a) => <ArtistCard key={a.id} a={a} onExplore={openArtist} onEvents={goEvents} />)}
        </Section>
        <Section id="r-ev" title="Upcoming Live Events" sub="Only dates confirmed by announcements we found">
          {ev.length ? ev.map((e) => <EventCard key={e.id} e={e} onOpen={openArtist} />) : <p className="muted">No confirmed upcoming events found.</p>}
        </Section>
        <Section id="r-trend" title="Trending Entertainment" sub="Most talked about this season">
          {[MOVIES[0], MOVIES[1], MOVIES[3]].map((m) => <Poster key={m.id} m={m} onOpen={openMovie} />)}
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

function ConcertsPage({ openArtist, goEvents }) {
  const ev = upcomingEvents();
  return (
    <div className="page">
      <h1 className="page-title">Live Concerts</h1>
      <h2 className="sub-title">Featured Artists</h2>
      <p className="muted">Being featured does not mean an artist has India dates. We only list dates we could confirm.</p>
      <div className="grid wide">{ARTISTS.map((a) => <ArtistCard key={a.id} a={a} onExplore={openArtist} onEvents={goEvents} />)}</div>
      <h2 className="sub-title" id="events">Upcoming Live Events</h2>
      <div className="grid wide">{ev.map((e) => <EventCard key={e.id} e={e} onOpen={openArtist} />)}</div>
      <p className="muted">Arijit Singh's tour also lists Mumbai, Bengaluru, New Delhi, Pune, Indore and Hyderabad between January and May 2027. Those dates will be added once confirmed here.</p>
    </div>
  );
}

function ArtistPage({ a }) {
  const ev = upcomingEvents().filter((e) => e.artistId === a.id);
  const img = useArtistImg(a);
  const pics = useConcertPics(a) || [];
  return (
    <div className="page">
      <div className="c-hero" style={posterStyle(a, pics[0] || img)}>
        <div className="bars big">{Array.from({ length: 40 }, (_, i) => <i key={i} style={{ animationDelay: (i % 9) * 0.11 + "s" }} />)}</div>
        <div className="c-hero-text"><span className="tag">{a.genre}</span><h1>{a.name}</h1></div>
      </div>
      <div className="glass pad about">
        {(a.image || img) && <img className="avatar-lg" src={a.image || img} alt={a.name} />}
        <div><h3>About</h3><p className="desc">{a.desc}</p></div>
      </div>
      {pics.length > 1 && <><h3 className="step">Live on stage</h3>
        <div className="gallery">{pics.map((u) => <img key={u} src={u} alt={a.name + " in concert"} loading="lazy" />)}</div>
        <p className="muted small-note">Photos are matched automatically from Wikimedia Commons and may show a different show or year.</p></>}
      <h3 className="step">Upcoming events in India</h3>
      {ev.length ? <div className="grid wide">{ev.map((e) => <EventCard key={e.id} e={e} onOpen={() => {}} />)}</div> : <p className="notice glass">No confirmed upcoming India dates found for {a.name}. Check the artist's official channels.</p>}
      <p className="muted">Tickets are sold by the official ticketing partner, not on this demo site.</p>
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
      <p className="muted">Booking {data.id} confirmed. Show this ticket at the entrance.</p>
      <div className="ticket-stage">
        <div className="ticket3d">
          <div className="ticket" style={{ background: poster(data.item) }}>
            <div className="t-main">
              <small>{kind === "movie" ? "AFTERDARK CINEMA" : "AFTERDARK LIVE"}</small>
              <h2>{kind === "movie" ? data.item.title : data.item.artist}</h2>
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

function Checkout({ total, onPay, onClose }) {
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState("UPI");
  const [name, setName] = useState("");
  const pay = () => { setBusy(true); setTimeout(onPay, 1600); };
  return (
    <div className="overlay" onClick={busy ? undefined : onClose}>
      <div className="modal glass" onClick={(e) => e.stopPropagation()}>
        <h2>Payment</h2>
        <p className="muted">This is a simulated checkout. No money is charged.</p>
        <Tabs items={["UPI", "Card", "Net Banking"]} value={method} onChange={setMethod} />
        <input className="input" placeholder="Name on booking" value={name} onChange={(e) => setName(e.target.value)} />
        {method === "UPI" && <input className="input" placeholder="yourname@upi" />}
        {method === "Card" && <input className="input" placeholder="4242 4242 4242 4242" />}
        {method === "Net Banking" && <select className="input"><option>HDFC Bank</option><option>ICICI Bank</option><option>SBI</option></select>}
        <button className="btn wide" disabled={busy} onClick={pay}>{busy ? "Processing…" : "Pay " + money(total)}</button>
        {!busy && <button className="link" onClick={onClose}>Cancel</button>}
      </div>
    </div>
  );
}

/* ---------- MOVIE BOOKING ---------- */
function MovieBooking({ movie, city, onTrailer, onBooked }) {
  const days = nextDays();
  const img = useMovieImg(movie);
  const [cinema, setCinema] = useState(null);
  const [day, setDay] = useState(days[0]);
  const [time, setTime] = useState(null);
  const [seats, setSeats] = useState([]);
  const [paying, setPaying] = useState(false);

  const taken = time ? bookedSeats(movie.title + cinema.name + day.key + time) : [];
  const total = seats.reduce((s, id) => s + seatPrice(ROWS.indexOf(id[0])), 0);
  const fee = Math.round(total * 0.05);

  const toggle = (id) => {
    if (taken.includes(id)) return;
    if (seats.includes(id)) setSeats(seats.filter((s) => s !== id));
    else if (seats.length < 8) setSeats([...seats, id]);
  };
  const pickCinema = (c) => { setCinema(c); setTime(null); setSeats([]); };
  const pickTime = (t) => { setTime(t); setSeats([]); };

  const finish = () => onBooked("movie", {
    id: "MV" + Math.floor(100000 + Math.random() * 900000),
    item: movie, where: cinema.name + ", " + city, when: `${day.day} ${day.num} ${day.mon} · ${time}`,
    seats: "Seats " + seats.join(", "), total: total + fee,
  });

  return (
    <div className="page">
      <div className="detail-top">
        <div className="poster big" style={posterStyle(movie, img)}><h3>{movie.title}</h3><p>{movie.genre}</p></div>
        <div className="info">
          <h1>{movie.title}</h1>
          <p className="meta"><span className="pill">{movie.status}</span><span className="pill">{movie.genre}</span><span className="pill">{movie.rating ? "★ " + movie.rating : "Rating not available yet"}</span>{movie.duration && <span className="pill">{movie.duration}</span>}</p>
          <p className="desc">{movie.desc}</p>
          <p className="muted">Release: {fmtDate(movie.release)}{movie.releaseNote ? " · " + movie.releaseNote : ""}</p>
          <p className="muted">Director: {movie.director} · Cast: {movie.cast.join(", ")}</p>
          {movie.status === "Coming Soon" && <Countdown to={movie.release} />}
          <button className="btn ghost" onClick={() => onTrailer(movie)}>▶ Watch trailer</button>
          {!movie.rating && <p className="muted small-note">Ratings appear once a verified source is connected.</p>}
        </div>
      </div>

      {movie.status === "Coming Soon" && <p className="notice glass">Bookings and showtimes open closer to release. Nothing is bookable yet.</p>}
      {movie.status !== "Coming Soon" && <p className="notice glass">Demo checkout: theatres and showtimes below are simulated, not live listings.</p>}
      <div className={"book-grid" + (movie.status === "Coming Soon" ? " hide" : "")}>
        <div>
          <h3 className="step">1. Choose a theatre</h3>
          <div className="stack">
            {CINEMAS.map((c) => (
              <button key={c.name} className={"opt glass" + (cinema === c ? " on" : "")} onClick={() => pickCinema(c)}>
                <b>{c.name}</b><span className="muted">{city} · Dolby Atmos</span>
              </button>
            ))}
          </div>

          {cinema && (<>
            <h3 className="step">2. Pick a date</h3>
            <div className="chips">
              {days.map((d) => (
                <button key={d.key} className={"date" + (d === day ? " on" : "")} onClick={() => { setDay(d); setTime(null); setSeats([]); }}>
                  <small>{d.day}</small><b>{d.num}</b><small>{d.mon}</small>
                </button>
              ))}
            </div>
            <h3 className="step">3. Select a show</h3>
            <div className="chips">
              {cinema.times.map((t) => <button key={t} className={"chip" + (t === time ? " on" : "")} onClick={() => pickTime(t)}>{t}</button>)}
            </div>
          </>)}

          {time && (<>
            <h3 className="step">4. Select your seats</h3>
            <div className="screen">SCREEN</div>
            <div className="seatmap">
              {ROWS.map((r, ri) => (
                <div className="seat-row" key={r}>
                  <span className="rl">{r}</span>
                  {Array.from({ length: COLS }, (_, i) => {
                    const id = r + (i + 1);
                    const cls = taken.includes(id) ? "seat taken" : seats.includes(id) ? "seat sel" : "seat";
                    return <button key={id} className={cls + (i === 4 ? " gap" : "")} title={id + " · " + money(seatPrice(ri))} onClick={() => toggle(id)} />;
                  })}
                </div>
              ))}
            </div>
            <div className="legend"><span><i className="seat" /> Available</span><span><i className="seat sel" /> Selected</span><span><i className="seat taken" /> Booked</span></div>
            <p className="muted">Rows A–C {money(200)} · D–F {money(300)} · G–H recliners {money(450)}</p>
          </>)}
        </div>

        <aside className="summary glass">
          <h3>Booking summary</h3>
          <p className="muted">{movie.title}</p>
          <div className="line"><span>Theatre</span><b>{cinema ? cinema.name : "—"}</b></div>
          <div className="line"><span>Date</span><b>{day.day} {day.num} {day.mon}</b></div>
          <div className="line"><span>Show</span><b>{time || "—"}</b></div>
          <div className="line"><span>Seats</span><b>{seats.length ? seats.join(", ") : "—"}</b></div>
          <div className="line"><span>Tickets</span><b>{money(total)}</b></div>
          <div className="line"><span>Convenience fee</span><b>{money(fee)}</b></div>
          <div className="line total"><span>Total</span><b>{money(total + fee)}</b></div>
          <button className="btn wide" disabled={!seats.length} onClick={() => setPaying(true)}>{seats.length ? "Confirm booking" : "Select seats to continue"}</button>
        </aside>
      </div>
      {paying && <Checkout total={total + fee} onPay={finish} onClose={() => setPaying(false)} />}
    </div>
  );
}


/* ---------- APP ---------- */
export default function App() {
  const [page, setPage] = useState("home");
  const [item, setItem] = useState(null);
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

  const go = (p) => { setPage(p); setItem(null); setTicket(null); setQuery(""); window.scrollTo(0, 0); };
  const openMovie = (m) => { setItem(m); setPage("movie"); setQuery(""); window.scrollTo(0, 0); };
  const openArtist = (a) => { setItem(a); setPage("artist"); setQuery(""); window.scrollTo(0, 0); };
  const goEvents = () => { setPage("concerts"); setItem(null); setTimeout(() => { const el = document.getElementById("events"); if (el) el.scrollIntoView({ behavior: "smooth" }); }, 120); };
  const booked = (kind, data) => { setTicket({ kind, data }); setPage("ticket"); window.scrollTo(0, 0); };

  const q = query.trim().toLowerCase();
  const found = q ? [
    ...MOVIES.filter((m) => (m.title + m.genre + m.cast.join(" ")).toLowerCase().includes(q)).map((m) => ({ type: "Movie", kind: "m", item: m, name: m.title, open: () => openMovie(m) })),
    ...ARTISTS.filter((a) => (a.name + a.genre).toLowerCase().includes(q)).map((a) => ({ type: "Artist", kind: "a", item: a, name: a.name, open: () => openArtist(a) })),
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
          <input placeholder="Search movies, cast and artists" value={query} onChange={(e) => setQuery(e.target.value)} />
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
        {page === "home" && <Home scroll={scroll} go={go} openMovie={openMovie} openArtist={openArtist} goEvents={goEvents} />}
        {page === "movies" && <MoviesPage openMovie={openMovie} />}
        {page === "concerts" && <ConcertsPage openArtist={openArtist} goEvents={goEvents} />}
        {page === "movie" && <MovieBooking movie={item} city={city} onTrailer={(m) => window.open(trailerUrl(m), "_blank")} onBooked={booked} />}
        {page === "artist" && <ArtistPage a={item} />}
        {page === "ticket" && ticket && <div className="page"><TicketView kind={ticket.kind} data={ticket.data} onDone={() => go("home")} /></div>}
      </main>

      <footer className="foot">AFTERDARK · Release dates and tour dates were checked on 3 Dec 2026 from news reports and can change. Ratings and ticket prices appear only once verified. Images load from Wikipedia and Wikimedia Commons and may not always match. Checkout is a simulation.</footer>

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
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;700&display=swap');
.app{--red:#E50914;--bg:#080808;background:var(--bg);color:#f2f2f2;min-height:100vh;font-family:'DM Sans',system-ui,sans-serif;overflow-x:hidden}
.app *{box-sizing:border-box}
.app h1,.app h2,.app .logo,.app .poster h3{font-family:'Bebas Neue',Impact,sans-serif;letter-spacing:.04em;font-weight:400}
.app button{font-family:inherit;color:inherit;cursor:pointer}
.muted{color:#9a9a9a;margin:.2rem 0;font-size:.9rem}
.fade{animation:fade .45s ease}
@keyframes fade{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.glass{background:rgba(255,255,255,.05);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.1);border-radius:16px}
.pad{padding:1.2rem;margin-bottom:1rem}.pad-s{padding:.8rem}

.nav{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:1rem;padding:.8rem 2rem;background:rgba(8,8,8,.85);backdrop-filter:blur(16px);border-bottom:1px solid rgba(255,255,255,.07);flex-wrap:wrap}
.logo{font-size:2rem;cursor:pointer;color:#fff}.logo span{color:var(--red);text-shadow:0 0 18px rgba(229,9,20,.7)}
.links{display:flex;gap:.3rem}
.nl{background:none;border:0;padding:.5rem .9rem;border-radius:8px;font-size:1rem;opacity:.7;transition:.2s}
.nl:hover,.nl.on{opacity:1;color:#fff}.nl.on{box-shadow:inset 0 -2px var(--red)}
.search{position:relative;flex:1;min-width:180px}
.search input,.input,.city{width:100%;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#fff;padding:.65rem 1rem;border-radius:999px;font:inherit;outline:none;transition:.2s}
.search input:focus,.input:focus{border-color:var(--red);box-shadow:0 0 0 3px rgba(229,9,20,.25)}
.city{width:auto;background:#141414}
.results{position:absolute;top:110%;left:0;right:0;padding:.4rem;display:flex;flex-direction:column;background:rgba(18,18,18,.97)}
.results button{display:flex;justify-content:space-between;background:none;border:0;padding:.6rem .8rem;border-radius:8px;text-align:left}
.results button:hover{background:rgba(229,9,20,.2)}.results small{color:#999}

.btn{background:var(--red);border:0;color:#fff;padding:.85rem 1.6rem;border-radius:999px;font-weight:700;box-shadow:0 0 20px rgba(229,9,20,.5);transition:.25s}
.btn:hover:not(:disabled){transform:translateY(-2px) scale(1.03);box-shadow:0 0 34px rgba(229,9,20,.85)}
.btn:disabled{background:#2a2a2a;box-shadow:none;color:#888;cursor:not-allowed}
.btn.small{padding:.5rem 1rem;font-size:.85rem}.btn.wide{width:100%;margin-top:1rem}
.btn.ghost{background:rgba(255,255,255,.1);box-shadow:none;border:1px solid rgba(255,255,255,.25)}
.link{background:none;border:0;color:#bbb;text-decoration:underline;margin-top:.8rem}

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

.page{padding:1.5rem 5vw 3rem;max-width:1400px;margin:0 auto}
.page-title{font-size:3.5rem;margin:1rem 0}
.section{margin:2.5rem 0}.sec-head{display:flex;justify-content:space-between;align-items:center}
.sec-head h2{font-size:2.2rem;margin:0 0 1rem}
.row{display:flex;gap:1.3rem;overflow-x:auto;padding:1rem .5rem 1.5rem;scrollbar-width:thin;perspective:1200px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:1.5rem;margin-top:1.5rem;perspective:1200px}
.grid.wide{grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
.tabs{display:flex;gap:.5rem;flex-wrap:wrap}
.tab{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);padding:.55rem 1.2rem;border-radius:999px;transition:.2s}
.tab.on{background:var(--red);border-color:var(--red);box-shadow:0 0 18px rgba(229,9,20,.55)}

.poster-wrap{flex:0 0 190px;cursor:pointer}
.poster{position:relative;height:280px;border-radius:14px;padding:1rem;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;box-shadow:0 14px 34px rgba(0,0,0,.6);transition:transform .35s,box-shadow .35s}
.poster-wrap:hover .poster{transform:rotateY(-12deg) rotateX(4deg) translateY(-10px) scale(1.04);box-shadow:0 30px 50px rgba(229,9,20,.35)}
.poster h3{font-size:1.7rem;margin:0;line-height:1}.poster p{margin:.3rem 0 0;font-size:.8rem;color:#ddd}
.p-rate{position:absolute;top:.7rem;right:.7rem;background:rgba(0,0,0,.6);padding:.2rem .5rem;border-radius:6px;font-size:.8rem}
.p-hover{position:absolute;inset:0;background:rgba(0,0,0,.65);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6rem;opacity:0;transition:.25s}
.poster-wrap:hover .p-hover{opacity:1}

.card{border-radius:16px;overflow:hidden;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);cursor:pointer;transition:.3s}
.card:hover{transform:translateY(-8px);border-color:var(--red);box-shadow:0 20px 40px rgba(229,9,20,.25)}
.concert-card{flex:0 0 280px}
.c-banner{position:relative;height:150px;overflow:hidden}.c-banner .tag{position:absolute;top:.7rem;left:.7rem;background:rgba(0,0,0,.6)}
.c-body{padding:1rem}.c-body h3{margin:0;font-size:1.2rem}.from{color:var(--red);font-weight:700;margin:.5rem 0 0}
.bars{position:absolute;bottom:0;left:0;right:0;height:80%;display:flex;align-items:flex-end;gap:4px;padding:0 8px}
.bars i{flex:1;background:rgba(255,255,255,.35);border-radius:3px 3px 0 0;height:20%;animation:eq 1.1s ease-in-out infinite}
@keyframes eq{0%,100%{height:15%}50%{height:90%}}
.artist{flex:0 0 150px;text-align:center;display:flex;flex-direction:column;gap:.3rem;cursor:pointer}
.avatar{width:130px;height:130px;margin:0 auto .5rem;border-radius:50%;display:grid;place-items:center;font:3rem 'Bebas Neue';box-shadow:0 0 0 3px rgba(255,255,255,.1);transition:.3s}
.artist:hover .avatar{box-shadow:0 0 0 3px var(--red),0 0 30px rgba(229,9,20,.6);transform:scale(1.08)}

.detail-top{display:flex;gap:2rem;flex-wrap:wrap;margin-bottom:2rem}
.poster.big{width:240px;flex:none;height:340px}.info{flex:1;min-width:260px}.info h1{font-size:4rem;margin:0}
.meta{display:flex;gap:.5rem;flex-wrap:wrap}.pill{background:rgba(255,255,255,.1);padding:.3rem .8rem;border-radius:999px;font-size:.85rem}
.desc{color:#c8c8c8;line-height:1.6;max-width:60ch}
.book-grid{display:grid;grid-template-columns:1fr 340px;gap:2rem;align-items:start}
.step{font-size:1.1rem;margin:1.8rem 0 .8rem}
.stack{display:flex;flex-direction:column;gap:.7rem}
.opt{display:flex;justify-content:space-between;padding:1rem 1.2rem;text-align:left;transition:.2s}
.opt:hover{border-color:var(--red)}.opt.on{border-color:var(--red);background:rgba(229,9,20,.15);box-shadow:0 0 22px rgba(229,9,20,.3)}
.chips{display:flex;gap:.6rem;flex-wrap:wrap}
.chip,.date{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15);padding:.6rem 1.1rem;border-radius:10px;transition:.2s}
.date{display:flex;flex-direction:column;align-items:center;min-width:64px;padding:.5rem}.date b{font-size:1.4rem}
.chip:hover,.date:hover{border-color:var(--red)}.chip.on,.date.on{background:var(--red);border-color:var(--red);box-shadow:0 0 16px rgba(229,9,20,.6)}
.screen{width:70%;margin:1rem auto 1.5rem;text-align:center;padding:.4rem;color:#999;font-size:.8rem;letter-spacing:.4em;border-top:4px solid var(--red);border-radius:50% 50% 0 0/20px 20px 0 0;box-shadow:0 -14px 30px rgba(229,9,20,.3)}
.seatmap{display:flex;flex-direction:column;gap:.45rem;align-items:center;overflow-x:auto}
.seat-row{display:flex;gap:.4rem;align-items:center}.rl{width:18px;color:#777;font-size:.8rem}
.seat{width:26px;height:26px;border-radius:6px 6px 3px 3px;background:#262626;border:1px solid #3a3a3a;padding:0;display:inline-block;transition:.15s}
.seat.gap{margin-right:1.2rem}
button.seat:hover{background:#555;transform:scale(1.15)}
.seat.sel{background:var(--red);border-color:var(--red);box-shadow:0 0 12px var(--red)}
.seat.taken{background:#111;border-color:#1c1c1c;cursor:not-allowed;opacity:.5}
.legend{display:flex;gap:1.2rem;justify-content:center;margin:1.2rem 0 .4rem;font-size:.85rem;color:#aaa}.legend i{vertical-align:middle;margin-right:.3rem}

.summary{position:sticky;top:90px;padding:1.4rem}.summary h3{margin:0 0 .3rem}
.line{display:flex;justify-content:space-between;gap:1rem;padding:.55rem 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:.9rem}
.line span{color:#999}.line b{text-align:right}.line.total{font-size:1.2rem;border:0}.line.total b{color:var(--red)}

.c-hero{position:relative;height:340px;border-radius:20px;overflow:hidden;margin-bottom:2rem}
.bars.big{height:100%;opacity:.5}
.c-hero-text{position:absolute;left:2rem;bottom:1.5rem}.c-hero-text h1{font-size:5rem;margin:.4rem 0 0;line-height:.9;text-shadow:0 4px 30px rgba(0,0,0,.6)}
.tier{display:flex;justify-content:space-between;align-items:center;padding:1.1rem 1.3rem;border-left:4px solid #666;transition:.2s}
.tier.vip{border-left-color:#d4a017}.tier.premium{border-left-color:var(--red)}
.tier.on{background:rgba(229,9,20,.12);box-shadow:0 0 22px rgba(229,9,20,.25)}
.tier-right{display:flex;align-items:center;gap:1.2rem}
.stepper{display:flex;align-items:center;gap:.7rem;background:rgba(0,0,0,.4);border-radius:999px;padding:.2rem}
.stepper button{width:32px;height:32px;border-radius:50%;border:0;background:var(--red);font-size:1.1rem}
.stepper span{min-width:1.2rem;text-align:center}

.overlay{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.8);backdrop-filter:blur(6px);display:grid;place-items:center;padding:1rem;animation:fade .25s}
.modal{width:min(440px,100%);padding:1.8rem;background:rgba(20,20,20,.95);display:flex;flex-direction:column;gap:.8rem;align-items:stretch}
.modal h2{margin:0;font-size:2rem}.modal .input{border-radius:10px}
.modal.trailer{width:min(720px,100%)}
.player{height:320px;border-radius:12px;position:relative;display:grid;place-items:center;overflow:hidden}
.player h2{position:absolute;top:1rem;left:1.2rem}
.play{width:76px;height:76px;border-radius:50%;background:rgba(229,9,20,.9);display:grid;place-items:center;font-size:1.8rem;animation:pulse 1.6s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(229,9,20,.7)}100%{box-shadow:0 0 0 30px rgba(229,9,20,0)}}
.progress{position:absolute;bottom:0;left:0;right:0;height:5px;background:rgba(255,255,255,.2)}.progress i{display:block;height:100%;background:var(--red);animation:load 12s linear infinite}
@keyframes load{from{width:0}to{width:100%}}

.confirm{text-align:center;padding-top:1.5rem}.confirm h1{font-size:5rem;margin:0}
.glow-text{color:var(--red);text-shadow:0 0 30px rgba(229,9,20,.8)}
.ticket-stage{perspective:1400px;margin:2.5rem 0;display:flex;justify-content:center}
.ticket3d{animation:spin 9s ease-in-out infinite;transform-style:preserve-3d}
@keyframes spin{0%,100%{transform:rotateY(-22deg) rotateX(6deg)}50%{transform:rotateY(22deg) rotateX(-4deg)}}
.ticket{display:flex;width:min(620px,92vw);border-radius:18px;overflow:hidden;text-align:left;box-shadow:0 40px 80px rgba(229,9,20,.35);animation:drop .9s cubic-bezier(.2,.9,.3,1.2)}
@keyframes drop{from{opacity:0;transform:translateY(-120px) rotateX(50deg)}to{opacity:1;transform:none}}
.t-main{flex:1;padding:1.5rem;background:rgba(0,0,0,.35)}.t-main h2{font-size:2.6rem;margin:.3rem 0}.t-main p{margin:.2rem 0;color:#eee}.t-main small{letter-spacing:.2em}
.t-stub{width:150px;padding:1rem;background:rgba(0,0,0,.6);border-left:2px dashed rgba(255,255,255,.4);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.8rem}
.qr{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;width:90px}.qr i{aspect-ratio:1;background:#222}.qr i.on{background:#fff}
.foot{text-align:center;color:#666;padding:2rem;border-top:1px solid rgba(255,255,255,.06);font-size:.85rem}

.hide{display:none}.thumb{width:34px;height:46px;border-radius:6px;flex:none;margin-right:.7rem}.results button{align-items:center}.results button span{flex:1}
.avatar-lg{width:110px;height:110px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 3px var(--red),0 0 24px rgba(229,9,20,.5)}.about{display:flex;gap:1.4rem;align-items:center}
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:.8rem}.gallery img{width:100%;height:170px;object-fit:cover;border-radius:12px;transition:.3s}.gallery img:hover{transform:scale(1.04) rotate(-.5deg);box-shadow:0 14px 30px rgba(229,9,20,.35)}
.event{background-size:cover}.notice{padding:1rem 1.2rem;margin:1rem 0;color:#ddd}.small-note{font-size:.8rem}
.badge{position:absolute;top:.7rem;left:.7rem;background:var(--red);padding:.2rem .6rem;border-radius:999px;font-size:.72rem;font-weight:700;z-index:2}.badge.soon{background:#1f1f1f;border:1px solid var(--red)}.badge.muted-badge{background:#333}
.countdown{display:flex;gap:.6rem;margin:1rem 0}.countdown div{background:rgba(255,255,255,.08);border:1px solid rgba(229,9,20,.5);border-radius:10px;padding:.5rem .8rem;text-align:center;min-width:58px}.countdown b{display:block;font-size:1.5rem}.countdown small{color:#aaa}
.poster-wrap{flex:0 0 220px}.poster{height:330px}.poster p{font-size:.78rem}
.sec-act{display:flex;gap:.5rem;align-items:center}.arrow{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);font-size:1.4rem;line-height:1}.arrow:hover{background:var(--red);border-color:var(--red)}
.row{scroll-behavior:smooth;scroll-snap-type:x proximity}.row>*{scroll-snap-align:start}
.artist-card{flex:0 0 300px;border-radius:18px;overflow:hidden;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);cursor:pointer;transition:.35s}
.artist-card:hover{transform:perspective(900px) rotateY(-6deg) translateY(-10px);border-color:var(--red);box-shadow:0 24px 44px rgba(229,9,20,.3)}
.a-img{position:relative;height:260px;display:flex;align-items:flex-end;padding:1rem;overflow:hidden}.a-img h3{font-family:'Bebas Neue';font-size:2.2rem;margin:0;position:relative;z-index:1;font-weight:400}.a-img .bars{opacity:.35}
.a-body{padding:1rem}.a-desc{font-size:.88rem;color:#ccc;min-height:3.6em;line-height:1.4}
.event{flex:0 0 320px;display:flex;gap:1rem;padding:1.1rem;cursor:pointer;transition:.3s}.event:hover{border-color:var(--red);transform:translateY(-6px)}
.e-date{background:var(--red);border-radius:12px;min-width:68px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:.5rem}.e-date b{font-size:1.8rem}.e-date small{font-size:.7rem}
.filters{display:flex;gap:.8rem;margin-top:1rem;flex-wrap:wrap}.filters .input{max-width:320px;border-radius:999px}
.sub-title{font-size:2.2rem;margin:2rem 0 .3rem}
a.btn{text-decoration:none;display:inline-block}
.grid .artist-card,.grid .event{flex:none}
@media(max-width:860px){
 .book-grid{grid-template-columns:1fr}.summary{position:static}
 .floaters{display:none}.nav{padding:.7rem 1rem}.hero-text{bottom:14%}
 .c-hero-text h1{font-size:3.2rem}.info h1{font-size:3rem}.t-stub{width:110px}.t-main h2{font-size:1.8rem}
}
@media(prefers-reduced-motion:reduce){.app *{animation:none!important;transition:none!important}}
`;
