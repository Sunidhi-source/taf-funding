import { useEffect, useLayoutEffect, useRef, useState, memo } from "react";
import { createPortal } from "react-dom";
import {
  Routes,
  Route,
  NavLink,
  Link,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { api } from "./api.js";
import { check, formatPhone, cleanPhone } from "./validate.js";
import { useFx } from "./fx.js";
import home from "./pages/home.html?raw";
import { RULES, ICONS } from "./rulesData.js";
import { CONTACT } from "./contactInfo.js";
import PromoPopup from "./PromoPopup.jsx";
import { heroFilm } from "./heroFilm.js";
import affiliate from "./pages/affiliate.html?raw";

const CHECKOUT = import.meta.env.VITE_CRM_CHECKOUT_URL;
const CRM_SIGNUP = import.meta.env.VITE_CRM_SIGNUP_URL;
const CRM_LOGIN = import.meta.env.VITE_CRM_LOGIN_URL;
const DISCORD = "https://discord.com/invite/Qr5YwCgb5";
const DISCORD_PATH =
  "M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.292a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .079.009c.12.1.245.199.372.293a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z";
const AFF = affiliate.replaceAll("{{WA}}", "https://wa.me/23057782498");
const Raw = memo(({ h }) => <div dangerouslySetInnerHTML={{ __html: h }} />);
const SZ = ["5K", "10K", "25K", "50K", "78K", "100K"];
const SPLIT = ["Profit split", "Up to 90%"];
const PLANS = [
  {
    n: "1-Step",
    t: "Funding fast",
    p: [49, 85, 179, 299, 405, 479],
    r: [
      ["Profit target", "9%"],
      ["Max daily DD", "4%"],
      ["Max overall DD", "8%"],
      ["Platform", "MT5"],
      ["News trading", "Allowed"],
      SPLIT,
    ],
  },
  {
    n: "2-Step",
    t: "Industry standard",
    p: [39, 69, 155, 259, 329, 419],
    r: [
      ["Phase 1 target", "8%"],
      ["Phase 2 target", "5%"],
      ["Daily DD", "6%"],
      ["Max overall DD", "10%"],
      ["Time limit", "None"],
      ["Platform", "MT5"],
      ["News trading", "Allowed"],
      SPLIT,
    ],
  },
  {
    n: "Limitless",
    tag: "Hybrid Models",
    t: "High freedom",
    v: [
      {
        n: "Limitless",
        t: "High freedom",
        base: 9,
        p: [59, 119, 215, 349, 419, 549],
        r: [
          ["Profit target", "10%"],
          ["Evaluation drawdown", "None"],
          ["Daily DD (challenge phase)", "None"],
          ["Overall DD (challenge phase)", "None"],
          ["Time limit", "None"],
          ["Platform", "MT5"],
          SPLIT,
          ["Payouts", "Every 18 days (12 days with add-on)"],
          ["Challenge fee", "Refundable after 2nd payout (add-on)"],
        ],
      },
      {
        n: "Limitless Pro",
        tag: "Best Seller",
        t: "Small accounts, on-demand payouts",
        base: 9,
        s: ["1.5K", "2.1K", "3.5K", "7K", "14K", "21K"],
        p: [29, 39, 49, 89, 139, 159],
        r: [
          ["Profit target", "7%"],
          ["Daily DD (challenge phase)", "None"],
          ["Max overall DD (challenge phase)", "None"],
          ["Time limit", "None"],
          ["Platform", "MT5"],
          ["Leverage", "1:100"],
          ["Weekend holding", "Allowed"],
          ["Profit split", "69% on every payout"],
          ["Payouts", "On demand"],
          ["Challenge fee", "Non-refundable"],
        ],
      },
    ],
  },
];

/* decorative parallax backdrop; hidden until fx.js activates it */
const FxBg = memo(() => (
  <div id="fx-bg" aria-hidden="true" hidden>
    <div className="fx-scene">
      <img src="/track-wide.webp" alt="" decoding="async" loading="lazy" />
    </div>
    <div className="fx-shade" />
    <div className="fx-glow" />
    <div className="fx-rings">
      <div className="fx-ring r1">
        <svg
          className="fx-spin"
          viewBox="0 0 1000 1000"
          fill="none"
          stroke="#cfcfd4"
        >
          <circle cx="500" cy="500" r="486" strokeOpacity=".1" />
          <circle
            className="fx-tick"
            cx="500"
            cy="500"
            r="466"
            strokeWidth="12"
            strokeOpacity=".16"
            strokeDasharray="1.5 22.9"
          />
          <circle
            className="fx-tick"
            cx="500"
            cy="500"
            r="462"
            strokeWidth="20"
            strokeOpacity=".22"
            strokeDasharray="3 238.9"
          />
        </svg>
      </div>
      <div className="fx-ring r2">
        <svg className="fx-spin" viewBox="0 0 1000 1000" fill="none">
          <circle
            cx="500"
            cy="500"
            r="400"
            stroke="#cfcfd4"
            strokeOpacity=".09"
          />
          <circle
            cx="500"
            cy="500"
            r="400"
            stroke="#e50914"
            strokeOpacity=".24"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="700 1813"
          />
        </svg>
      </div>
      <div className="fx-ring r3">
        <svg className="fx-spin" viewBox="0 0 1000 1000" fill="none">
          <circle
            cx="500"
            cy="500"
            r="320"
            stroke="#cfcfd4"
            strokeOpacity=".1"
            strokeDasharray="1 11"
          />
        </svg>
      </div>
      <div className="fx-ring r4">
        <svg
          className="fx-spin"
          viewBox="0 0 1000 1000"
          fill="none"
          stroke="#cfcfd4"
        >
          <circle cx="500" cy="500" r="240" strokeOpacity=".07" />
          <circle
            cx="500"
            cy="500"
            r="240"
            strokeOpacity=".14"
            strokeWidth="3"
            strokeDasharray="300 1208"
          />
        </svg>
      </div>
    </div>
    <div className="fx-streaks">
      <i />
      <i />
      <i />
    </div>
    <canvas className="fx-dust" />
  </div>
));

function Plans({ openAuth }) {
  const [m, setM] = useState(0),
    [vi, setVi] = useState(0),
    [z, setZ] = useState(2);
  useEffect(() => {
    // the promo popup's $9 offer is the Limitless plan
    const show = () => {
      setM(PLANS.findIndex((q) => q.n === "Limitless"));
      setVi(0);
      setZ(2);
    };
    window.addEventListener("taf:limitless", show);
    return () => window.removeEventListener("taf:limitless", show);
  }, []);
  const grp = PLANS[m],
    x = grp.v ? grp.v[vi] : grp,
    sizes = x.s || SZ,
    full = x.p[z],
    price = x.base || full,
    act = x.base ? full - x.base : 0;
  const buy = () =>
    CHECKOUT
      ? (location.href = `${CHECKOUT}?plan=${encodeURIComponent(x.n + " Challenge")}&size=${sizes[z]}&price=${price}${act ? `&activation_fee=${act}` : ""}`)
      : openAuth("signup");
  return (
    <>
      <div className="tabs">
        <div className="pills" role="group" aria-label="Challenge type">
          {PLANS.map((q, i) => (
            <button
              key={i}
              aria-pressed={m === i}
              className={m === i ? "on" : ""}
              onClick={() => {
                setM(i);
                setVi(0);
                setZ(2);
              }}
            >
              {q.n}
              {q.tag && (
                <span className="ptag">
                  <i />
                  <span>
                    {q.tag.split(" ").map((w) => (
                      <em key={w}>{w}</em>
                    ))}
                  </span>
                </span>
              )}
            </button>
          ))}
        </div>
        {grp.v && (
          <div className="pills" role="group" aria-label="Limitless option">
            {grp.v.map((q, i) => (
              <button
                key={i}
                aria-pressed={vi === i}
                className={vi === i ? "on" : ""}
                onClick={() => {
                  setVi(i);
                  setZ(2);
                }}
              >
                {q.n}
                {q.tag && (
                  <span className="ptag">
                    <i />
                    <span>
                      {q.tag.split(" ").map((w) => (
                        <em key={w}>{w}</em>
                      ))}
                    </span>
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
        <div className="pills" role="group" aria-label="Account size">
          {sizes.map((q, i) => (
            <button
              key={i}
              aria-pressed={z === i}
              className={z === i ? "on" : ""}
              onClick={() => setZ(i)}
            >
              ${q}
            </button>
          ))}
        </div>
      </div>
      <div className="card glass-card pcard">
        <div className="phead">
          <b>{x.n} Challenge</b>
          <div className="pprice">${price}</div>
          <span>{x.t}</span>
        </div>
        {act > 0 && <div className="pact">(Activation fee ${act})</div>}
        <dl>
          {x.r.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <button className="buy" onClick={buy}>
          Buy plan <i className="ar">&rarr;</i>
        </button>
      </div>
    </>
  );
}
function HomePage({ openAuth }) {
  const [slot, setSlot] = useState(null);
  useEffect(() => setSlot(document.getElementById("planGrid")), []);
  useLayoutEffect(() => heroFilm(), []);
  return (
    <>
      <Raw h={home} />
      {slot && createPortal(<Plans openAuth={openAuth} />, slot)}
      <PromoPopup />
    </>
  );
}

const Ico = ({ d }) => (
  <svg
    className="i"
    viewBox="0 0 24 24"
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: d }}
  />
);
const Chev = () => (
  <svg className="chev" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 6l6 6-6 6" />
  </svg>
);
const by = "By The Absel Funding";
function RulesHub() {
  const { cat, art } = useParams();
  const c = RULES.find((x) => x.id === cat);
  if (cat && !c) return <Navigate to="/trading-rules" replace />;
  const a = c && art && c.articles.find((x) => x.id === art);
  if (art && !a) return <Navigate to={"/trading-rules/" + c.id} replace />;
  if (c && !art && c.articles.length === 1)
    return (
      <Navigate
        to={"/trading-rules/" + c.id + "/" + c.articles[0].id}
        replace
      />
    );
  const to = (x, y) => "/trading-rules/" + x.id + (y ? "/" + y.id : "");
  if (a) {
    const nx = c.articles[c.articles.indexOf(a) + 1];
    const solo = c.articles.length === 1;
    return (
      <section className="hc">
        <div className="wrap hc-narrow">
          <div className="crumbs" role="navigation" aria-label="Breadcrumb">
            <Link to="/trading-rules">Trading rules</Link>
            {!solo && (
              <>
                <i>›</i>
                <Link to={to(c)}>{c.title}</Link>
              </>
            )}
          </div>
          <article className="hc-art">
            <div className="hc-arthead">
              <span className="ic">
                <Ico d={ICONS[c.icon]} />
              </span>
              <div>
                <h1>{a.title}</h1>
                <p>
                  {by} · {c.title}
                </p>
              </div>
            </div>
            <div
              className="hc-body"
              dangerouslySetInnerHTML={{ __html: a.body }}
            />
          </article>
          <div className="hc-foot">
            {nx ? (
              <Link className="hc-next" to={to(c, nx)}>
                <small>Next article</small>
                <b>{nx.title}</b>
              </Link>
            ) : (
              <span />
            )}
            <Link className="btn" to={solo ? "/trading-rules" : to(c)}>
              &larr; Back to {solo ? "Trading rules" : c.title}
            </Link>
          </div>
          <p className="hc-help">
            Still need help?{" "}
            <Link to="/contact-us">Contact our support team</Link>.
          </p>
        </div>
      </section>
    );
  }
  if (c)
    return (
      <section className="hc">
        <div className="wrap hc-narrow">
          <div className="crumbs" role="navigation" aria-label="Breadcrumb">
            <Link to="/trading-rules">Trading rules</Link>
          </div>
          <div className="hc-cathead">
            <span className="ic big">
              <Ico d={ICONS[c.icon]} />
            </span>
            <div>
              <h1>{c.title}</h1>
              <p>{c.sub}</p>
            </div>
            <em>
              {c.articles.length} article{c.articles.length > 1 ? "s" : ""}
            </em>
          </div>
          <div className="hc-list">
            {c.articles.map((x) => (
              <Link key={x.id} className="hc-row" to={to(c, x)}>
                <span>{x.title}</span>
                <Chev />
              </Link>
            ))}
          </div>
          <p className="hc-help">
            Can’t find what you need?{" "}
            <Link to="/contact-us">Contact our support team</Link>.
          </p>
        </div>
      </section>
    );
  return (
    <>
      <section className="hc-hero">
        <div className="wrap hc-herogrid">
          <div>
            <h1>
              <span className="t1">Know the rules</span>
              <span className="red">before you trade</span>
            </h1>
            <p className="sub">
              Our guidelines keep every evaluation fair, transparent and focused
              on performance. Browse the topics below, or reach out if you need
              a hand.
            </p>
            <Link className="btn p btn-glossy" to="/contact-us">
              Contact us <i className="ar">&rarr;</i>
            </Link>
          </div>
          <img
            className="side-img"
            src="/car-rear.webp"
            alt=""
            loading="lazy"
          />
        </div>
      </section>
      <section className="hc">
        <div className="wrap">
          <div className="hc-banner">
            <h2>Hi there, what do you need help with today?</h2>
          </div>
          <div className="hc-grid">
            {RULES.map((x) => (
              <Link
                key={x.id}
                className="card glass-card hc-card"
                to={x.articles.length === 1 ? to(x, x.articles[0]) : to(x)}
              >
                <span className="ic">
                  <Ico d={ICONS[x.icon]} />
                </span>
                <h3>{x.title}</h3>
                <p>{x.sub}</p>
                <div className="meta">
                  <img src="/favicon-48.png" alt="" width="20" height="20" />
                  <span>{by}</span>
                  <i>•</i>
                  <span>
                    {x.articles.length} article
                    {x.articles.length > 1 ? "s" : ""}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

const CI = {
  email: {
    l: "Email us",
    d: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    h: (v) => "mailto:" + v,
  },
  address: {
    l: "Visit us",
    d: '<path d="M12 21s7-6.200 7-11a7 7 0 0 0-14 0c0 4.800 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>',
  },
  whatsapp: {
    l: "WhatsApp us",
    d: '<path d="M4 20l1.300-4A8 8 0 1 1 8 18.700z"/><path d="M9 9c0 3 3 6 6 6l1-1.500-2-1-1 .8c-.8-.4-1.600-1.200-2-2l.8-1-1-2z"/>',
    h: (v) => "https://wa.me/" + v.replace(/\D/g, ""),
  },
};
function ContactCards() {
  return (
    <div className="ct-cards">
      {Object.keys(CI)
        .filter((k) => CONTACT[k])
        .map((k) => {
          const i = CI[k],
            v = CONTACT[k],
            T = i.h ? "a" : "div";
          return (
            <T
              key={k}
              className="card glass-card ct-card"
              {...(i.h
                ? {
                    href: i.h(v),
                    ...(k === "whatsapp"
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {}),
                  }
                : {})}
            >
              <span className="ic">
                <svg
                  className="i"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: i.d }}
                />
              </span>
              <small>{i.l}</small>
              <b>{v}</b>
            </T>
          );
        })}
    </div>
  );
}

function Field({ id, label, hint, error, children }) {
  return (
    <div className={"field" + (error ? " bad" : "")}>
      {children}
      {error ? (
        <div className="e" id={id + "-e"}>
          {error}
        </div>
      ) : (
        hint && <div className="h">{hint}</div>
      )}
    </div>
  );
}
function Contact() {
  const [v, setV] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    website: "",
  });
  const [err, setErr] = useState({}),
    [m, setM] = useState({ t: "", ok: false }),
    [busy, setBusy] = useState(false);
  const set = (k) => (e) => {
    let val = e.target.value;
    if (k === "phone") val = val.replace(/[^\d+\-()\s]/g, "");
    setV((o) => ({ ...o, [k]: val }));
    if (err[k]) setErr((o) => ({ ...o, [k]: check[k](val) }));
  };
  const blur = (k) => () => {
    let val = v[k];
    if (k === "phone" && val && !check.phone(val)) {
      val = formatPhone(val);
      setV((o) => ({ ...o, phone: val }));
    }
    if (k === "name")
      setV((o) => ({ ...o, name: val.trim().replace(/\s+/g, " ") }));
    if (k === "email") setV((o) => ({ ...o, email: val.trim() }));
    setErr((o) => ({ ...o, [k]: val || k !== "website" ? check[k](val) : "" }));
  };
  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    ["name", "email", "phone", "message"].forEach((k) => {
      const x = check[k](v[k]);
      if (x) errs[k] = x;
    });
    setErr(errs);
    setM({ t: "", ok: false });
    const bad = Object.keys(errs)[0];
    if (bad) {
      e.target.elements[bad]?.focus();
      return;
    }
    setBusy(true);
    setM({ t: "Sending…", ok: true });
    try {
      await api("/contact", {
        name: v.name.trim(),
        email: v.email.trim().toLowerCase(),
        phone: cleanPhone(v.phone),
        message: v.message.trim(),
        website: v.website,
      });
      setM({ t: "Message sent. We'll reply by email soon.", ok: true });
      setV({ name: "", email: "", phone: "", message: "", website: "" });
      setErr({});
    } catch (x) {
      if (x.errors) setErr(x.errors);
      setM({ t: x.message, ok: false });
    }
    setBusy(false);
  };
  return (
    <>
      <div className="pt ctr">
        <div className="wrap">
          <h1>
            <span className="t1">Contact</span>
            <span className="red">us</span>
          </h1>
          <p className="sub">
            We’re more than just a prop firm. Questions about plans, rules or
            payouts? Reach out and our team will get back to you.
          </p>
        </div>
      </div>
      <section style={{ border: 0, paddingTop: 36 }}>
        <div className="wrap">
          <ContactCards />
          <div className="ct-form">
            <div className="card glass-card">
              <h3 style={{ marginBottom: 18 }}>Send us a message</h3>
              <form onSubmit={submit} noValidate>
                <Field id="name" error={err.name}>
                  <input
                    name="name"
                    value={v.name}
                    onChange={set("name")}
                    onBlur={blur("name")}
                    placeholder="Full name"
                    autoComplete="name"
                    maxLength={80}
                    aria-invalid={!!err.name}
                    aria-describedby="name-e"
                  />
                </Field>
                <Field id="email" error={err.email}>
                  <input
                    name="email"
                    type="email"
                    inputMode="email"
                    value={v.email}
                    onChange={set("email")}
                    onBlur={blur("email")}
                    placeholder="Email address"
                    autoComplete="email"
                    maxLength={254}
                    aria-invalid={!!err.email}
                    aria-describedby="email-e"
                  />
                </Field>
                <Field
                  id="phone"
                  error={err.phone}
                  hint="Include your country code, e.g. +91 98765 43210"
                >
                  <input
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    value={v.phone}
                    onChange={set("phone")}
                    onBlur={blur("phone")}
                    placeholder="Phone number"
                    autoComplete="tel"
                    maxLength={22}
                    aria-invalid={!!err.phone}
                    aria-describedby="phone-e"
                  />
                </Field>
                <Field id="message" error={err.message}>
                  <textarea
                    name="message"
                    value={v.message}
                    onChange={set("message")}
                    onBlur={blur("message")}
                    placeholder="Message"
                    maxLength={2000}
                    aria-invalid={!!err.message}
                    aria-describedby="message-e"
                  />
                </Field>
                <input
                  className="hp"
                  name="website"
                  value={v.website}
                  onChange={set("website")}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
                <button
                  className="btn p btn-glossy"
                  disabled={busy}
                  style={{ padding: 15, borderRadius: 999, fontSize: "1rem" }}
                >
                  {busy ? "Sending…" : "Send message"}
                </button>
                <div className={"msg " + (m.ok ? "ok" : "err")} role="status">
                  {m.t}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function AuthModal({ mode, setMode, onDone }) {
  const ref = useRef(),
    [msg, setMsg] = useState("");
  useEffect(() => {
    const d = ref.current;
    mode && !d.open ? d.showModal() : !mode && d.open && d.close();
    setMsg("");
  }, [mode]);
  const submit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (mode === "signup") {
      const r = new URLSearchParams(location.search).get("ref");
      if (r) d.ref = r;
    }
    try {
      const r = await api("/auth/" + mode, d);
      if (r.token) localStorage.setItem("taf_token", r.token);
      localStorage.setItem("taf_user", JSON.stringify(r.user));
      onDone(r.user);
      setMode(null);
      if (r.redirect) location.href = r.redirect;
    } catch (x) {
      setMsg(x.message);
    }
  };
  return (
    <dialog
      ref={ref}
      onClose={() => setMode(null)}
      onClick={(e) => e.target === ref.current && setMode(null)}
    >
      <button className="x" aria-label="Close" onClick={() => setMode(null)}>
        ×
      </button>
      <div className="tabs">
        {["login", "signup"].map((t) => (
          <button
            key={t}
            className={"btn " + (mode === t ? "p" : "")}
            onClick={() => setMode(t)}
          >
            {t === "login" ? "Login" : "Sign up"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} key={mode}>
        {mode === "signup" && (
          <input
            name="name"
            placeholder="Full name"
            autoComplete="name"
            required
          />
        )}
        <input
          name="email"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password (min 8 characters)"
          minLength={8}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          required
        />
        <button
          className="btn p btn-glossy"
          style={{ padding: 14, borderRadius: 999 }}
        >
          {mode === "signup" ? "Create account" : "Log in"}
        </button>
        <div className="msg err" role="status">
          {msg}
        </div>
      </form>
    </dialog>
  );
}

export default function App() {
  const [mode, setMode] = useState(null),
    [user, setUser] = useState(() => {
      try {
        return JSON.parse(localStorage.getItem("taf_user"));
      } catch {
        return null;
      }
    }),
    [open, setOpen] = useState(false),
    loc = useLocation();
  useEffect(() => {
    if (user && window.LiveChatWidget) {
      window.LiveChatWidget.call("set_customer_name", user.name);
      window.LiveChatWidget.call("set_customer_email", user.email);
    }
  }, [user]);
  const goAuth = (m) => {
    const url = m === "signup" ? CRM_SIGNUP : CRM_LOGIN;
    if (!url) return setMode(m);
    const ref = new URLSearchParams(location.search).get("ref");
    location.href =
      ref && m === "signup" ? `${url}?ref=${encodeURIComponent(ref)}` : url;
  };
  useEffect(() => {
    setOpen(false);
    if (loc.hash === "#plans")
      document.getElementById("plans")?.scrollIntoView();
    else scrollTo(0, 0);
  }, [loc.pathname, loc.hash]);
  useEffect(() => {
    const h = (e) => {
      const a = e.target.closest("[data-auth]"),
        g = e.target.closest("[data-go]");
      if (a) goAuth(a.dataset.auth);
      if (g) {
        e.preventDefault();
        document.getElementById(g.dataset.go)?.scrollIntoView();
      }
    };
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);
  useFx(loc.pathname);
  const logout = () => {
    localStorage.removeItem("taf_token");
    localStorage.removeItem("taf_user");
    setUser(null);
  };
  const logo = (h) => (
    <Link className="logo" to="/">
      <img
        src="/logo-v2.webp"
        alt="TAF – The Absel Funding"
        width={Math.round(h * 3.3)}
        height={h}
        style={{ height: h }}
      />
    </Link>
  );
  return (
    <>
      <FxBg />
      <div className="dc-bar">
        <a href={DISCORD} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={DISCORD_PATH} />
          </svg>
          <span>Join our Discord community</span>
          <b>
            Join now <i className="ar">&rarr;</i>
          </b>
        </a>
      </div>
      <header>
        <div className="wrap">
          {logo(54)}
          <nav className={open ? "open" : ""} aria-label="Main">
            <NavLink end to="/">
              Home
            </NavLink>
            <NavLink to="/trading-rules">Trading Rules</NavLink>
            <NavLink to="/affiliate-program">Affiliate Program</NavLink>
            <NavLink to="/contact-us">Contact Us</NavLink>
          </nav>
          <div className="acts">
            {user ? (
              <>
                <span className="sub" style={{ alignSelf: "center" }}>
                  Hi, {user.name.split(" ")[0]}
                </span>
                <button className="btn" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <button className="btn" data-auth="login">
                  Login
                </button>
                <button className="btn p btn-glossy" data-auth="signup">
                  Sign up
                </button>
              </>
            )}
          </div>
          <button
            className="menu"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage openAuth={goAuth} />} />
          <Route path="/trading-rules" element={<RulesHub />} />
          <Route path="/trading-rules/:cat" element={<RulesHub />} />
          <Route path="/trading-rules/:cat/:art" element={<RulesHub />} />
          <Route path="/affiliate-program" element={<Raw h={AFF} />} />
          <Route path="/contact-us" element={<Contact />} />
          <Route path="*" element={<HomePage openAuth={goAuth} />} />
        </Routes>
      </main>
      <footer>
        <div className="wrap foot">
          {logo(48)}
          <nav aria-label="Footer">
            <Link to="/">Home</Link>
            <Link to="/trading-rules">Trading Rules</Link>
            <Link to="/affiliate-program">Affiliate Program</Link>
            <Link to="/contact-us">Contact Us</Link>
          </nav>
          <div className="social" aria-label="Social links">
            <a
              href={DISCORD}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Discord"
            >
              <svg viewBox="0 0 24 24">
                <path d={DISCORD_PATH} />
              </svg>
            </a>
            <a
              href="https://youtube.com/@theabselfunding"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
            >
              <svg viewBox="0 0 24 24">
                <path d="M21.600 7.200a2.500 2.500 0 0 0-1.800-1.800C18.200 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200C2 8.800 2 12 2 12s0 3.200.4 4.800a2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800c.4-1.600.4-4.800.4-4.800s0-3.200-.4-4.800zM10 15V9l5.200 3z" />
              </svg>
            </a>
            <a
              href="https://x.com/abselfunding"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
            >
              <svg viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://t.me/theabselfunding"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram"
            >
              <svg viewBox="0 0 24 24">
                <path d="M21.9 4.3 18.7 19.5c-.2 1-.9 1.300-1.700.8l-4.800-3.600-2.300 2.200c-.3.300-.5.500-1 .5l.3-4.900 8.900-8c.4-.3-.1-.5-.6-.2L6.500 13.200l-4.700-1.500c-1-.3-1-1 .2-1.500L20.400 3.100c.9-.3 1.700.2 1.500 1.200z" />
              </svg>
            </a>
          </div>
          <button className="btn" data-auth="signup">
            Start challenge <i className="ar">&rarr;</i>
          </button>
        </div>
        <div className="wrap legal">
          <span>© 2026 The Absel Funding. All rights reserved.</span>
          <span>
            Trading involves risk. Challenge accounts are simulated and past
            performance is not a guarantee of future results.
          </span>
          <span>
            Trade. Grow. Earn.<span className="slash">//</span>
          </span>
          <span className="credit">
            3D car:{" "}
            <a
              href="https://sketchfab.com/3d-models/porshe-gt3-rs-699799e735854ef582ae2aeea90b05d2"
              target="_blank"
              rel="noopener noreferrer"
            >
              “PORSHE GT3 RS” by blenderbett
            </a>
            ,{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
            >
              CC BY 4.0
            </a>
            , modified
          </span>
        </div>
      </footer>
      <AuthModal mode={mode} setMode={setMode} onDone={setUser} />
    </>
  );
}
