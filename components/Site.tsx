"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  motion,
  MotionConfig,
  animate,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  Moon,
  Sun,
  ArrowUpRight,
  ArrowRight,
  Download,
  Menu,
  X,
  MapPin,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Dumbbell,
  Monitor,
  Building2,
  ChevronDown,
  Mail,
  Mouse,
  Compass,
} from "lucide-react";
import {
  Profile,
  connected,
  split,
  labels,
  schema,
  categories,
} from "../lib/profile";
export function useProfile(profile: Profile) {
  const [p, set] = useState(profile);
  useEffect(() => {
    if (connected) return;
    try {
      const draft = localStorage.getItem("bio");
      if (draft) set(schema.parse(JSON.parse(draft)));
    } catch {
      // Keep the server profile if storage is blocked or an older draft is invalid.
    }
  }, []);
  return [p, set] as const;
}
function Count({ n }: { n: number }) {
  const ref = useRef<HTMLSpanElement>(null),
    visible = useInView(ref, { once: true }),
    reduce = useReducedMotion();
  useEffect(() => {
    if (visible && !reduce) {
      const a = animate(0, n, {
        duration: 0.65,
        onUpdate: (v) => {
          if (ref.current) ref.current.textContent = String(Math.round(v));
        },
      });
      return () => a.stop();
    }
  }, [n, visible, reduce]);
  return <span ref={ref}>{n}</span>;
}
function Titles({ list }: { list: string[] }) {
  const [i, set] = useState(0),
    reduce = useReducedMotion();
  useEffect(() => {
    if (reduce || list.length < 2) return;
    const timer = setInterval(() => set((n) => (n + 1) % list.length), 3800);
    return () => clearInterval(timer);
  }, [list.length, reduce]);
  return list.length ? (
    <div className="title">
      <motion.span
        key={list[i]}
        initial={{ opacity: 0.4, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {list[i]}
      </motion.span>
    </div>
  ) : null;
}
function Social({ p }: { p: Profile }) {
  return (
    <div className="flex gap-4 flex-wrap">
      {(["linkedin", "instagram", "github", "facebook"] as const).map(
        (k) =>
          p[k].startsWith("https://") && (
            <a key={k} href={p[k]}>
              {labels[k]} ↗
            </a>
          ),
      )}
    </div>
  );
}
function Contact({ p }: { p: Profile }) {
  const [status, set] = useState("");
  return (
    <>
      <h2>Contact Me</h2>
      {p.email && <a href={"mailto:" + p.email}>{p.email}</a>}
      <Social p={p} />
      <form
        className="grid gap-4 mt-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          set("Sending…");
          try {
            const res = await fetch("/api/contact", {
              method: "POST",
              body: JSON.stringify(Object.fromEntries(new FormData(f))),
            });
            if (!res.ok) throw Error();
            f.reset();
            set("Message sent.");
          } catch {
            set("Delivery failed. Please try again later.");
          }
        }}
      >
        <label>
          Your name
          <input name="name" maxLength={100} required />
        </label>
        <label>
          Email
          <input type="email" name="email" maxLength={254} required />
        </label>
        <label>
          Message
          <textarea name="message" maxLength={3000} required rows={4} />
        </label>
        {connected ? (
          <button disabled={status === "Sending…"} className="btn primary">
            Send message <ArrowRight />
          </button>
        ) : (
          <>
            <small>
              Preview only. You can save your message as a draft until the inbox
              is connected.
            </small>
            <button
              type="button"
              className="btn primary"
              onClick={(e) => {
                const a = document.createElement("a");
                a.href =
                  "data:text/plain;charset=utf-8," +
                  encodeURIComponent(
                    Array.from(
                      new FormData(e.currentTarget.form!).values(),
                    ).join("\n"),
                  );
                a.download = "message.txt";
                a.click();
              }}
            >
              Download draft <Download />
            </button>
          </>
        )}
        <p role="status">{status}</p>
      </form>
    </>
  );
}
export default function Site({
  profile,
  about = false,
}: {
  profile: Profile;
  about?: boolean;
}) {
  const [p] = useProfile(profile),
    [menu, toggle] = useState(false),
    [top, scroll] = useState(false),
    [active, setActive] = useState(about ? "About Me" : "Home");
  const dialog = useRef<HTMLDialogElement>(null);
  const fields = split(p.career),
    interests = split(p.interests),
    [first, ...rest] = p.name.split(" ");
  useEffect(() => {
    function update() {
      scroll(scrollY > 500);
      if (!about)
        setActive(
          ["Interests", "My Journey"].find(
            (x) =>
              (document
                .getElementById(x === "Interests" ? "interests" : "journey")
                ?.getBoundingClientRect().top ?? Infinity) <
              innerHeight * 0.55,
          ) || "Home",
        );
    }
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, [about]);
  const links = [
    ["Home", "/"],
    ["About Me", "/about"],
    ["My Journey", "/#journey"],
    ...(interests.length ? [["Interests", "/#interests"]] : []),
  ];
  async function resume() {
    if (p.resume) {
      const a = document.createElement("a");
      a.download = "Resume.pdf";
      a.href = p.resume.startsWith("https:")
        ? p.resume + "?download=Resume.pdf"
        : p.resume;
      a.click();
      return;
    }
    const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
    const pdf = await PDFDocument.create(),
      font = await pdf.embedFont(StandardFonts.TimesRoman),
      page = pdf.addPage();
    let y = 760;
    for (const [line, size] of [
      [p.name, 31],
      [p.city, 14],
      [p.email, 14],
      ["Professional background", 21],
      ...fields.map((x) => [x, 15]),
      ["Languages", 21],
      [p.languages, 15],
      ["Interests", 21],
      ...interests.map((x) => [x, 15]),
    ] as [string, number][]) {
      if (!line) continue;
      if (size === 21) y -= 22;
      page.drawText(line.replace(/[^\x20-\x7e]/g, ""), {
        x: 48,
        y,
        size,
        font,
        color: rgb(0.07, 0.14, 0.24),
      });
      y -= size + 10;
    }
    const a = document.createElement("a");
    a.href = await pdf.saveAsBase64({ dataUri: true });
    a.download = "Resume.pdf";
    a.click();
  }
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <Link className="logo" href="/" aria-label="Home">
            {p.name
              .split(" ")
              .map((w) => w[0])
              .join("")}
            <b>.</b>
          </Link>
          <nav className={menu ? "open" : ""}>
            {links.map(([name, path]) => (
              <Link
                key={name}
                href={path}
                onClick={() => toggle(false)}
                aria-current={active === name ? "location" : undefined}
              >
                {name}
              </Link>
            ))}
          </nav>
          <div className="actions">
            <button
              aria-label="Toggle color theme"
              className="theme"
              onClick={() => {
                const dark = document.documentElement.classList.toggle("dark");
                try {
                  localStorage.setItem("theme", dark ? "dark" : "light");
                } catch {
                  // A private frame may only support an in-memory theme.
                }
              }}
            >
              <Moon />
              <Sun />
            </button>
            <button
              className="primary btn"
              onClick={() => {
                toggle(false);
                dialog.current?.showModal();
              }}
            >
              Contact Me <ArrowUpRight />
            </button>
            <button
              className="mobile"
              aria-label="Menu"
              aria-expanded={menu}
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <motion.main
        id="main"
        initial={{ opacity: 0.8 }}
        animate={{ opacity: 1 }}
      >
        {about ? (
          <section className="wrap section">
            <div className="eyebrow">About Me</div>
            <h1>
              {p.name}
              <b>.</b>
            </h1>
            {p.photo && <img className="portrait" src={p.photo} alt={p.name} />}
            <p className="lead">{p.intro}</p>
            <div className="facts">
              {(
                [
                  "preferred",
                  "city",
                  "nationality",
                  "languages",
                  "birth",
                  "place",
                  "career",
                  "interests",
                  "background",
                  "childhood",
                  "personality",
                  "strengths",
                  "values",
                  "philosophy",
                  "inspirations",
                  "hobbies",
                  "mission",
                  "vision",
                ] as const
              ).map(
                (k) =>
                  p[k] && (
                    <article key={k}>
                      <h3>{labels[k]}</h3>
                      <p>{p[k]}</p>
                    </article>
                  ),
              )}
            </div>
          </section>
        ) : (
          <>
            <section className="hero">
              <div
                className="art"
                role="img"
                aria-label="Charminar in Hyderabad"
              />
              <div className="wrap heroInner">
                <div className="copy">
                  {p.photo && (
                    <img className="avatar" src={p.photo} alt={p.name} />
                  )}
                  {p.city && (
                    <div className="location">
                      <MapPin size={17} />
                      {p.city}
                    </div>
                  )}
                  <h1>
                    {first}
                    {rest.length > 0 && (
                      <>
                        <br />
                        {rest.join(" ")}
                      </>
                    )}
                    <b>.</b>
                  </h1>
                  <Titles list={split(p.titles)} />
                  <p className="lead">{p.intro}</p>
                  <div className="flex gap-4 flex-wrap">
                    <Link href="/about" className="btn primary">
                      About Me <ArrowRight />
                    </Link>
                    <button className="btn outlineBtn" onClick={resume}>
                      Download Resume <Download />
                    </button>
                  </div>
                  <Social p={p} />
                </div>
                <a className="scroll" href="#journey">
                  <Mouse size={21} />
                  Scroll to explore <ArrowDown size={14} />
                </a>
              </div>
            </section>
            <section id="journey" className="paper">
              <div className="wrap section">
                <div className="eyebrow">Professional background</div>
                <h2>
                  My Journey<b>.</b>
                </h2>
                <div className="cards">
                  {fields.map((x, i) => {
                    const Icon =
                      [BookOpen, Dumbbell, Monitor, Building2][i] || Compass;
                    return (
                      <motion.article
                        key={i}
                        whileHover={{ rotateX: 3, y: -4 }}
                      >
                        <Icon />
                        <h3>{x}</h3>
                      </motion.article>
                    );
                  })}
                </div>
                {categories.map((c) => {
                  const entries = p.entries.filter((x) => x.category === c);
                  return (
                    entries.length > 0 && (
                      <div key={c} className="timeline">
                        <h3>
                          {
                            {
                              Achievement: "Featured achievements",
                              Update: "Latest updates",
                              "Family memory": "Family memories",
                              Ambition: "Future ambitions",
                              Career: "Career highlights",
                              Education: "Education",
                            }[c]
                          }
                        </h3>
                        {entries.map((x, i) => (
                          <details key={i}>
                            <summary>
                              {x.date && <small>{x.date}</small>}
                              {x.title}
                              <ChevronDown />
                            </summary>
                            <p>{x.body}</p>
                            {x.photo && <img src={x.photo} alt={x.title} />}
                          </details>
                        ))}
                      </div>
                    )
                  );
                })}
              </div>
            </section>
            {!!interests.length && (
              <section className="wrap section" id="interests">
                <div className="eyebrow">Beyond work</div>
                <h2>
                  Interests<b>.</b>
                </h2>
                <div className="flex gap-3 flex-wrap">
                  {interests.map((x, i) => (
                    <span className="pill" key={i}>
                      {x}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </motion.main>
      <footer>
        <div className="wrap flex flex-wrap justify-between gap-6">
          <div>
            <h3>{p.preferred || p.name}</h3>
            <p>{p.tagline}</p>
            <Social p={p} />
          </div>
          <div className="flex gap-6">
            {[
              [fields.length, "Fields"],
              [split(p.languages).length, "Languages"],
              [interests.length, "Interests"],
            ].map(
              ([n, x]) =>
                !!n && (
                  <div key={x}>
                    <Count n={Number(n)} />
                    {x}
                  </div>
                ),
            )}
          </div>
        </div>
      </footer>
      {top && (
        <button
          className="up"
          aria-label="Back to top"
          onClick={() => window.scrollTo(0, 0)}
        >
          <ArrowUp />
        </button>
      )}
      <dialog ref={dialog} aria-label="Contact Me">
        <button
          className="float-right"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <Contact p={p} />
      </dialog>
    </MotionConfig>
  );
}
