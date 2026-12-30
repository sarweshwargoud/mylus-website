"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Profile,
  labels,
  categories,
  key,
  url,
  connected,
  schema,
} from "../lib/profile";
import { useProfile } from "./Site";
const db = connected ? createClient(url!, key!) : null;
type Message = {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
};
export default function Editor({ profile }: { profile: Profile }) {
  const [p, set] = useProfile(profile),
    [ready, authorize] = useState(!connected),
    [notice, say] = useState(""),
    [busy, wait] = useState(false),
    [messages, inbox] = useState<Message[]>([]);
  useEffect(() => {
    if (!db) return;
    db.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        const { data: allowed } = await db!.rpc("is_owner");
        if (!allowed) {
          say("Owner access required.");
          return;
        }
        authorize(true);
        const { data: mail, error } = await db!
          .from("messages")
          .select("*")
          .order("id", { ascending: false });
        if (error) say(error.message);
        else inbox(mail);
      }
    });
  }, []);
  function update(i: number, change: Partial<Profile["entries"][number]>) {
    set((prev) => ({
      ...prev,
      entries: prev.entries.map((x, j) => (i === j ? { ...x, ...change } : x)),
    }));
  }
  function upload(field: "photo" | "resume", i?: number) {
    const pdf = field === "resume",
      value = i === undefined ? p[field] : p.entries[i].photo;
    function apply(s: string) {
      if (i === undefined) set((prev) => ({ ...prev, [field]: s }));
      else update(i, { photo: s });
    }
    return (
      <div>
        <label>
          {pdf
            ? "Resume PDF"
            : i === undefined
              ? "Profile photograph"
              : "Entry photograph"}
          <input
            type="file"
            disabled={busy}
            accept={pdf ? "application/pdf" : "image/jpeg,image/png,image/webp"}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              e.target.value = "";
              if (
                f.size > (db ? 5242880 : 1400000) ||
                !(pdf
                  ? f.type === "application/pdf"
                  : ["image/jpeg", "image/webp", "image/png"].includes(f.type))
              )
                return say(
                  "Choose a supported file up to " +
                    (db ? "5" : "1.4") +
                    " MB.",
                );
              wait(true);
              try {
                if (db) {
                  if (
                    !confirm(
                      "Upload this file to public storage now? Removing its link later will not delete the stored file.",
                    )
                  )
                    return;
                  const bucket = db.storage.from("media"),
                    path = crypto.randomUUID() + "." + f.type.split("/")[1];
                  const { error } = await bucket.upload(path, f);
                  if (error) throw error;
                  apply(bucket.getPublicUrl(path).data.publicUrl);
                } else {
                  apply(
                    await new Promise<string>((resolve, reject) => {
                      const reader = new FileReader();
                      reader.onload = () => resolve(String(reader.result));
                      reader.onerror = reject;
                      reader.readAsDataURL(f);
                    }),
                  );
                }
                say("File ready. Save to apply changes.");
              } catch {
                say("Upload failed. Check storage settings.");
              } finally {
                wait(false);
              }
            }}
          />
        </label>
        {value && (
          <>
            {!pdf && (
              <img src={value} alt="Preview" className="w-28 my-3 rounded" />
            )}
            <button type="button" onClick={() => apply("")}>
              Remove {field}
            </button>
          </>
        )}
      </div>
    );
  }
  if (!ready)
    return (
      <form
        className="max-w-md mx-auto p-8 grid gap-6"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const { error } = await db!.auth.signInWithPassword({
            email: String(f.get("email")),
            password: String(f.get("password")),
          });
          if (error) say("Sign in failed.");
          else location.reload();
        }}
      >
        <h2>Owner sign in</h2>
        <label>
          Email
          <input type="email" name="email" required />
        </label>
        <label>
          Password
          <input type="password" name="password" required />
        </label>
        <button className="btn primary">Sign in</button>
        {notice}
      </form>
    );
  return (
    <main className="wrap section">
      <a href="/">← View site</a>
      {db && (
        <button
          className="float-right"
          onClick={async () => {
            await db!.auth.signOut();
            location.reload();
          }}
        >
          Sign out
        </button>
      )}
      <h2>Profile dashboard</h2>
      <p>
        {db
          ? "Saved fields and entries are public. Leave private information blank."
          : "Local preview · Changes stay in this browser. Use small files. No data is published."}
      </p>
      {db && (
        <details>
          <summary>Inbox ({messages.length})</summary>
          {messages.map((m) => (
            <article key={m.id}>
              <strong>
                {m.name} · {m.email}
              </strong>
              <p>{m.created_at}</p>
              <p>{m.message}</p>
            </article>
          ))}
        </details>
      )}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            db &&
            !confirm(
              "Have you verified all details and approved them for public display?",
            )
          )
            return;
          try {
            wait(true);
            const data = schema.parse(p);
            if (db) {
              const { error } = await db
                .from("biography")
                .upsert({ id: 1, data });
              if (error) throw error;
            } else localStorage.bio = JSON.stringify(data);
            say(db ? "Profile updated." : "Saved in this browser.");
          } catch {
            say("Save failed. Check fields, storage space and permissions.");
          } finally {
            wait(false);
          }
        }}
      >
        <fieldset disabled={busy}>
          <div className="grid md:grid-cols-2 gap-6 my-8">
            {upload("photo")}
            {upload("resume")}
            {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
              <label key={k}>
                {labels[k]}
                {["career", "interests", "titles", "languages"].includes(k) &&
                  " (comma separated)"}
                {[
                  "background",
                  "intro",
                  "childhood",
                  "mission",
                  "personality",
                  "philosophy",
                  "vision",
                ].includes(k) ? (
                  <textarea
                    value={p[k]}
                    onChange={(e) => set({ ...p, [k]: e.target.value })}
                  />
                ) : (
                  <input
                    required={k === "name"}
                    type={
                      k === "email"
                        ? "email"
                        : k === "birth"
                          ? "date"
                          : [
                                "linkedin",
                                "instagram",
                                "github",
                                "facebook",
                              ].includes(k)
                            ? "url"
                            : "text"
                    }
                    pattern={
                      ["linkedin", "instagram", "github", "facebook"].includes(
                        k,
                      )
                        ? "https://.+"
                        : undefined
                    }
                    value={p[k]}
                    onChange={(e) => set({ ...p, [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
          <h3>Journey & updates</h3>
          {p.entries.map((x, i) => (
            <article className="grid gap-4 my-4" key={i}>
              <label>
                Category
                <select
                  value={x.category}
                  onChange={(e) =>
                    update(i, { category: e.target.value as typeof x.category })
                  }
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Date or period
                <input
                  value={x.date}
                  onChange={(e) => update(i, { date: e.target.value })}
                />
              </label>
              <label>
                Title
                <input
                  required
                  value={x.title}
                  onChange={(e) => update(i, { title: e.target.value })}
                />
              </label>
              <label>
                Story
                <textarea
                  value={x.body}
                  onChange={(e) => update(i, { body: e.target.value })}
                />
              </label>
              {upload("photo", i)}
              <button
                type="button"
                onClick={() =>
                  set({ ...p, entries: p.entries.filter((_, j) => j !== i) })
                }
              >
                Remove entry
              </button>
            </article>
          ))}
          <button
            className="btn outlineBtn my-5"
            type="button"
            onClick={() =>
              set({
                ...p,
                entries: [
                  ...p.entries,
                  {
                    date: "",
                    category: "Career",
                    title: "",
                    body: "",
                    photo: "",
                  },
                ],
              })
            }
          >
            + Add entry
          </button>
        </fieldset>
        <div className="sticky bottom-0 py-4 flex items-center gap-4 bg-[var(--bg)]">
          <button disabled={busy} className="btn primary shrink-0">
            Save changes
          </button>
          <span role="status">{notice}</span>
        </div>
      </form>
    </main>
  );
}
