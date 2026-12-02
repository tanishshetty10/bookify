import { useState, useEffect } from "react";


const MOVIES = [
  { id: 1, title: "Midnight Protocol", genre: "Thriller", rating: 8.6, duration: "2h 18m", status: "now", trending: true, c1: "#E50914", c2: "#1a0003", desc: "A night-shift hacker uncovers a city-wide blackout planned by her own employer, and has until sunrise to stop it." },
  { id: 2, title: "The Last Monsoon", genre: "Drama", rating: 8.2, duration: "2h 41m", status: "now", trending: true, c1: "#1b6ca8", c2: "#020b14", desc: "Three generations of a Konkan family gather for one final rainy season before the ancestral house is sold." },
  { id: 3, title: "Neon Harbor", genre: "Sci-Fi", rating: 7.9, duration: "2h 05m", status: "now", trending: false, c1: "#9b2cff", c2: "#0c0218", desc: "A dock inspector finds a ship that arrived from tomorrow, carrying cargo no one has ordered yet." },
  { id: 4, title: "Crimson Orbit", genre: "Action", rating: 8.4, duration: "2h 22m", status: "now", trending: true, c1: "#ff6a00", c2: "#1a0700", desc: "When a space station loses contact with Earth, a retired pilot is the only person who knows its blind spots." },
  { id: 5, title: "Echoes of Kutch", genre: "Adventure", rating: 8.0, duration: "2h 10m", status: "upcoming", trending: false, c1: "#d4a017", c2: "#1a1203", desc: "A mapmaker and a desert guide chase a salt-flat legend that keeps moving every full moon." },
  { id: 6, title: "Paper Tigers", genre: "Comedy", rating: 7.5, duration: "1h 52m", status: "upcoming", trending: false, c1: "#2bb673", c2: "#03140b", desc: "Four failed startup founders accidentally become the city's most wanted office-supply thieves." },
  { id: 7, title: "Velvet Hour", genre: "Romance", rating: 7.8, duration: "2h 00m", status: "upcoming", trending: true, c1: "#ff3d81", c2: "#1a0210", desc: "A jazz pianist and a night radio host fall for each other's voices long before they meet." },
  { id: 8, title: "Skyline Heist", genre: "Crime", rating: 8.1, duration: "2h 30m", status: "upcoming", trending: false, c1: "#00c2ff", c2: "#021219", desc: "A crew plans to rob a tower during its own opening night, with 2,000 guests watching." },
];

const CONCERTS = [
  { id: 1, artist: "Lunar Drift", tour: "Afterglow World Tour", origin: "International", genre: "Synth-pop", venue: "Jio World Garden", dates: ["Sat, 13 Feb 2027", "Sun, 14 Feb 2027"], time: "7:30 PM", trending: true, c1: "#7c3aed", c2: "#0b0418", bio: "Synth-pop trio from Stockholm known for towering light shows and sing-along choruses." },
  { id: 2, artist: "Marlowe Vance", tour: "Gravel & Gold", origin: "International", genre: "Rock", venue: "Mahalaxmi Racecourse", dates: ["Fri, 5 Mar 2027"], time: "6:00 PM", trending: true, c1: "#e50914", c2: "#190204", bio: "Texas-born rock vocalist with a decade of sold-out stadium runs and a voice made of gravel." },
  { id: 3, artist: "Aarav Sen", tour: "Raat Ke Rang Live", origin: "Indian", genre: "Indie Pop", venue: "NSCI Dome", dates: ["Sat, 20 Feb 2027", "Sat, 27 Feb 2027"], time: "8:00 PM", trending: true, c1: "#ff9f1c", c2: "#1a0f01", bio: "Mumbai singer-songwriter blending Hindi lyrics with warm, late-night indie production." },
  { id: 4, artist: "Raga Riot", tour: "Sitar Meets Bass", origin: "Indian", genre: "Fusion", venue: "Mehboob Studios Ground", dates: ["Sun, 7 Mar 2027"], time: "7:00 PM", trending: false, c1: "#2ec4b6", c2: "#021412", bio: "Seven-piece collective pairing classical ragas with electronic basslines." },
  { id: 5, artist: "Nova Kane", tour: "Static Hearts", origin: "International", genre: "Electronic", venue: "Dome SVP Stadium", dates: ["Fri, 19 Mar 2027"], time: "9:00 PM", trending: false, c1: "#00e5ff", c2: "#011418", bio: "London producer whose live sets turn arenas into one slow, pulsing heartbeat." },
  { id: 6, artist: "Mira D'souza", tour: "Goa to Gateway", origin: "Indian", genre: "Soul", venue: "Bandra Fort Amphitheatre", dates: ["Sat, 3 Apr 2027"], time: "6:30 PM", trending: false, c1: "#ff4d6d", c2: "#1a0309", bio: "Soul singer from Goa with a sunset-ready voice and a seven-piece horn section." },
];

const CINEMAS = [
  { name: "AfterDark IMAX, Lower Parel", times: ["10:30 AM", "1:45 PM", "5:00 PM", "8:30 PM"] },
  { name: "Starlight Cinemas, Bandra", times: ["11:15 AM", "2:30 PM", "6:15 PM", "9:45 PM"] },
  { name: "Regal Grand, Andheri", times: ["10:00 AM", "12:50 PM", "4:10 PM", "7:40 PM", "10:50 PM"] },
];

const TIERS = [
  { name: "General", price: 1499, perks: "Standing area, open view" },
  { name: "VIP", price: 4999, perks: "Close to stage, fast entry, 1 drink" },
  { name: "Premium", price: 8999, perks: "Front pit, meet and greet, merch kit" },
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

/* ---------- SMALL COMPONENTS ---------- */
function Poster({ m, onOpen, onTrailer }) {
  return (
    <div className="poster-wrap" onClick={() => onOpen(m)}>
      <div className="poster" style={{ background: poster(m) }}>
        <span className="p-rate">★ {m.rating}</span>
        <h3>{m.title}</h3>
        <p>{m.genre} · {m.duration}</p>
        <div className="p-hover">
          <button className="btn small" onClick={(e) => { e.stopPropagation(); onOpen(m); }}>Book now</button>
          <button className="btn ghost small" onClick={(e) => { e.stopPropagation(); onTrailer(m); }}>Trailer</button>
        </div>
      </div>
    </div>
  );
}

function ConcertCard({ c, onOpen }) {
  return (
    <div className="card concert-card" onClick={() => onOpen(c)}>
      <div className="c-banner" style={{ background: poster(c) }}>
        <div className="bars">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ animationDelay: i * 0.09 + "s" }} />)}</div>
        <span className="tag">{c.origin}</span>
      </div>
      <div className="c-body">
        <h3>{c.artist}</h3>
        <p className="muted">{c.tour}</p>
        <p className="muted">{c.dates[0]} · {c.venue}</p>
        <p className="from">From {money(TIERS[0].price)}</p>
      </div>
    </div>
  );
}

function Section({ title, children, action }) {
  return (
    <section className="section">
      <div className="sec-head"><h2>{title}</h2>{action}</div>
      <div className="row">{children}</div>
    </section>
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
        <div className="poster big" style={{ background: poster(movie) }}><h3>{movie.title}</h3><p>{movie.genre}</p></div>
        <div className="info">
          <h1>{movie.title}</h1>
          <p className="meta"><span className="pill">★ {movie.rating}</span><span className="pill">{movie.genre}</span><span className="pill">{movie.duration}</span></p>
          <p className="desc">{movie.desc}</p>
          <button className="btn ghost" onClick={() => onTrailer(movie)}>▶ Watch trailer</button>
        </div>
      </div>

      <div className="book-grid">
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

/* ---------- CONCERT BOOKING ---------- */
function ConcertBooking({ concert, city, onBooked }) {
  const [date, setDate] = useState(concert.dates[0]);
  const [qty, setQty] = useState({ General: 0, VIP: 0, Premium: 0 });
  const [paying, setPaying] = useState(false);

  const count = Object.values(qty).reduce((a, b) => a + b, 0);
  const sub = TIERS.reduce((s, t) => s + t.price * qty[t.name], 0);
  const fee = Math.round(sub * 0.05);
  const change = (name, d) => {
    const next = qty[name] + d;
    if (next < 0 || count + d > 8) return;
    setQty({ ...qty, [name]: next });
  };
  const picked = TIERS.filter((t) => qty[t.name] > 0).map((t) => `${qty[t.name]}× ${t.name}`).join(", ");

  const finish = () => onBooked("concert", {
    id: "CN" + Math.floor(100000 + Math.random() * 900000),
    item: concert, where: concert.venue + ", " + city, when: `${date} · ${concert.time}`,
    seats: picked, total: sub + fee,
  });

  return (
    <div className="page">
      <div className="c-hero" style={{ background: poster(concert) }}>
        <div className="bars big">{Array.from({ length: 40 }, (_, i) => <i key={i} style={{ animationDelay: (i % 9) * 0.11 + "s" }} />)}</div>
        <div className="c-hero-text">
          <span className="tag">{concert.origin} artist</span>
          <h1>{concert.artist}</h1>
          <p>{concert.tour}</p>
        </div>
      </div>

      <div className="book-grid">
        <div>
          <div className="glass pad">
            <h3>About the artist</h3>
            <p className="desc">{concert.bio}</p>
            <p className="muted">Genre: {concert.genre}</p>
          </div>
          <div className="glass pad">
            <h3>Venue</h3>
            <p><b>{concert.venue}</b>, {city}</p>
            <p className="muted">Doors open 90 minutes before showtime · Show starts {concert.time}</p>
          </div>

          <h3 className="step">1. Choose a date</h3>
          <div className="chips">
            {concert.dates.map((d) => <button key={d} className={"chip" + (d === date ? " on" : "")} onClick={() => setDate(d)}>{d}</button>)}
          </div>

          <h3 className="step">2. Choose ticket category and quantity</h3>
          <div className="stack">
            {TIERS.map((t) => (
              <div key={t.name} className={"tier glass " + t.name.toLowerCase() + (qty[t.name] ? " on" : "")}>
                <div><b>{t.name}</b><p className="muted">{t.perks}</p></div>
                <div className="tier-right">
                  <b>{money(t.price)}</b>
                  <div className="stepper">
                    <button onClick={() => change(t.name, -1)}>−</button>
                    <span>{qty[t.name]}</span>
                    <button onClick={() => change(t.name, 1)}>+</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="muted">Maximum 8 tickets per booking.</p>
        </div>

        <aside className="summary glass">
          <h3>Booking summary</h3>
          <p className="muted">{concert.artist}</p>
          <div className="line"><span>Date</span><b>{date}</b></div>
          <div className="line"><span>Time</span><b>{concert.time}</b></div>
          {TIERS.filter((t) => qty[t.name] > 0).map((t) => (
            <div className="line" key={t.name}><span>{qty[t.name]}× {t.name}</span><b>{money(t.price * qty[t.name])}</b></div>
          ))}
          <div className="line"><span>Convenience fee</span><b>{money(fee)}</b></div>
          <div className="line total"><span>Total</span><b>{money(sub + fee)}</b></div>
          <button className="btn wide" disabled={!count} onClick={() => setPaying(true)}>{count ? "Confirm booking" : "Add tickets to continue"}</button>
        </aside>
      </div>
      {paying && <Checkout total={sub + fee} onPay={finish} onClose={() => setPaying(false)} />}
    </div>
  );
}

/* ---------- PAGES ---------- */
function Hero({ scroll, onMovie, onConcert, onTrailer }) {
  const slides = [MOVIES[0], CONCERTS[0], MOVIES[3], CONCERTS[2]];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, []);
  const s = slides[i];
  const isMovie = !!s.title;
  return (
    <div className="hero">
      <div className="hero-bg" key={i} style={{ background: poster(s), transform: `translateY(${scroll * 0.4}px) scale(1.1)` }} />
      <div className="hero-fade" />
      <div className="hero-text" key={"t" + i}>
        <span className="tag">{isMovie ? "Now showing" : "Live in " + s.venue}</span>
        <h1>{isMovie ? s.title : s.artist}</h1>
        <p>{isMovie ? s.desc : s.tour + " · " + s.dates[0]}</p>
        <div className="btns">
          <button className="btn" onClick={() => (isMovie ? onMovie(s) : onConcert(s))}>{isMovie ? "Book tickets" : "Get tickets"}</button>
          {isMovie && <button className="btn ghost" onClick={() => onTrailer(s)}>▶ Trailer</button>}
        </div>
      </div>
      <div className="floaters" style={{ transform: `translateY(${scroll * -0.15}px)` }}>
        {MOVIES.slice(0, 4).map((m, k) => (
          <div key={m.id} className={"float f" + k} style={{ background: poster(m) }}><span>{m.title}</span></div>
        ))}
      </div>
      <div className="dots">{slides.map((_, k) => <button key={k} className={k === i ? "dot on" : "dot"} onClick={() => setI(k)} />)}</div>
    </div>
  );
}

function Home({ scroll, go, openMovie, openConcert, trailer }) {
  const artists = CONCERTS;
  return (
    <div>
      <Hero scroll={scroll} onMovie={openMovie} onConcert={openConcert} onTrailer={trailer} />
      <div className="page">
        <Section title="Trending movies" action={<button className="link" onClick={() => go("movies")}>See all</button>}>
          {MOVIES.filter((m) => m.trending).map((m) => <Poster key={m.id} m={m} onOpen={openMovie} onTrailer={trailer} />)}
        </Section>
        <Section title="Upcoming movies">
          {MOVIES.filter((m) => m.status === "upcoming").map((m) => <Poster key={m.id} m={m} onOpen={openMovie} onTrailer={trailer} />)}
        </Section>
        <Section title="Trending concerts" action={<button className="link" onClick={() => go("concerts")}>See all</button>}>
          {CONCERTS.filter((c) => c.trending).map((c) => <ConcertCard key={c.id} c={c} onOpen={openConcert} />)}
        </Section>
        <Section title="Upcoming concerts">
          {CONCERTS.slice(2).map((c) => <ConcertCard key={c.id} c={c} onOpen={openConcert} />)}
        </Section>
        <Section title="Featured artists">
          {artists.map((a) => (
            <div key={a.id} className="artist" onClick={() => openConcert(a)}>
              <div className="avatar" style={{ background: poster(a) }}>{a.artist[0]}</div>
              <b>{a.artist}</b><span className="muted">{a.genre}</span>
            </div>
          ))}
        </Section>
      </div>
    </div>
  );
}

function MoviesPage({ openMovie, trailer }) {
  const [tab, setTab] = useState("Now Showing");
  const list = MOVIES.filter((m) => tab === "Now Showing" ? m.status === "now" : tab === "Upcoming" ? m.status === "upcoming" : m.trending);
  return (
    <div className="page">
      <h1 className="page-title">Movies</h1>
      <Tabs items={["Now Showing", "Upcoming", "Trending"]} value={tab} onChange={setTab} />
      <div className="grid">{list.map((m) => <Poster key={m.id} m={m} onOpen={openMovie} onTrailer={trailer} />)}</div>
    </div>
  );
}

function ConcertsPage({ openConcert }) {
  const [tab, setTab] = useState("Upcoming");
  const list = CONCERTS.filter((c) => tab === "Upcoming" ? true : tab === "Trending" ? c.trending : tab === "International Artists" ? c.origin === "International" : c.origin === "Indian");
  return (
    <div className="page">
      <h1 className="page-title">Concerts</h1>
      <Tabs items={["Upcoming", "Trending", "International Artists", "Indian Artists"]} value={tab} onChange={setTab} />
      <div className="grid wide">{list.map((c) => <ConcertCard key={c.id} c={c} onOpen={openConcert} />)}</div>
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
  const [trailerOf, setTrailerOf] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [scroll, setScroll] = useState(0);

  useEffect(() => {
    const onScroll = () => setScroll(window.scrollY);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (p) => { setPage(p); setItem(null); setTicket(null); setQuery(""); window.scrollTo(0, 0); };
  const openMovie = (m) => { setItem(m); setPage("movie"); setQuery(""); window.scrollTo(0, 0); };
  const openConcert = (c) => { setItem(c); setPage("concert"); setQuery(""); window.scrollTo(0, 0); };
  const booked = (kind, data) => { setTicket({ kind, data }); setPage("ticket"); window.scrollTo(0, 0); };

  const q = query.trim().toLowerCase();
  const found = q ? [
    ...MOVIES.filter((m) => (m.title + m.genre).toLowerCase().includes(q)).map((m) => ({ type: "Movie", name: m.title, open: () => openMovie(m) })),
    ...CONCERTS.filter((c) => (c.artist + c.tour + c.genre).toLowerCase().includes(q)).map((c) => ({ type: "Concert", name: c.artist, open: () => openConcert(c) })),
  ] : [];

  const section = page === "movies" || page === "movie" ? "movies" : page === "concerts" || page === "concert" ? "concerts" : page;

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
          <input placeholder="Search movies and concerts" value={query} onChange={(e) => setQuery(e.target.value)} />
          {q && (
            <div className="results glass">
              {found.length === 0 && <p className="muted pad-s">No match for "{query}". Try a title, artist or genre.</p>}
              {found.map((r, i) => <button key={i} onClick={r.open}><span>{r.name}</span><small>{r.type}</small></button>)}
            </div>
          )}
        </div>
        <select className="city" value={city} onChange={(e) => setCity(e.target.value)}>
          {["Mumbai", "Delhi", "Bengaluru", "Pune", "Hyderabad"].map((c) => <option key={c}>{c}</option>)}
        </select>
        {user ? <button className="btn small ghost" onClick={() => setUser(null)}>Hi, {user} · Log out</button> : <button className="btn small" onClick={() => setLogin(true)}>Login / Sign up</button>}
      </nav>

      <main key={page + (item ? item.id : "")} className="fade">
        {page === "home" && <Home scroll={scroll} go={go} openMovie={openMovie} openConcert={openConcert} trailer={setTrailerOf} />}
        {page === "movies" && <MoviesPage openMovie={openMovie} trailer={setTrailerOf} />}
        {page === "concerts" && <ConcertsPage openConcert={openConcert} />}
        {page === "movie" && <MovieBooking movie={item} city={city} onTrailer={setTrailerOf} onBooked={booked} />}
        {page === "concert" && <ConcertBooking concert={item} city={city} onBooked={booked} />}
        {page === "ticket" && ticket && <div className="page"><TicketView kind={ticket.kind} data={ticket.data} onDone={() => go("home")} /></div>}
      </main>

      <footer className="foot">AFTERDARK · Movies and concerts, booked in minutes. Sample data only.</footer>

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

      {trailerOf && (
        <div className="overlay" onClick={() => setTrailerOf(null)}>
          <div className="modal glass trailer" onClick={(e) => e.stopPropagation()}>
            <div className="player" style={{ background: poster(trailerOf) }}>
              <h2>{trailerOf.title}</h2>
              <div className="play">▶</div>
              <div className="progress"><i /></div>
            </div>
            <p className="muted">Official trailer (simulated player)</p>
            <button className="btn small" onClick={() => { const m = trailerOf; setTrailerOf(null); openMovie(m); }}>Book tickets</button>
            <button className="link" onClick={() => setTrailerOf(null)}>Close</button>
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

@media(max-width:860px){
 .book-grid{grid-template-columns:1fr}.summary{position:static}
 .floaters{display:none}.nav{padding:.7rem 1rem}.hero-text{bottom:14%}
 .c-hero-text h1{font-size:3.2rem}.info h1{font-size:3rem}.t-stub{width:110px}.t-main h2{font-size:1.8rem}
}
@media(prefers-reduced-motion:reduce){.app *{animation:none!important;transition:none!important}}
`;
