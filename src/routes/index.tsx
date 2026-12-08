import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { PRIZES, pickPrizeIndex, normalizeUgPhone } from "@/lib/wheel";

const TITLE = "WATCH & WIN Uganda — Christmas Rewards Are Here!";
const DESC = "Spin the wheel, see your gift, then watch, follow and share to receive it! No sign-up — just a Uganda phone number.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const TIKTOK = "https://www.tiktok.com/@allmauga";
const VIDEO_SECONDS = 43;
const STORE = "watchwin-2026";
const STEPS = ["Spin", "Watch", "Follow", "Share", "Receive"] as const;

type Saved = { prize: number | null; step: number; phone: string | null };

function Home() {
  const [s, setS] = useState<Saved>({ prize: null, step: 0, phone: null });
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const v = JSON.parse(raw) as Saved;
        setS(v);
        if (v.prize !== null) setRotation(-v.prize * 45);
      }
    } catch { /* ignore */ }
  }, []);

  const save = (next: Saved) => {
    setS(next);
    try { localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const spin = () => {
    if (spinning || s.prize !== null) return;
    const idx = pickPrizeIndex(Math.random());
    const jitter = Math.random() * 30 - 15;
    setSpinning(true);
    setRotation(360 * 6 - idx * 45 + jitter);
    window.setTimeout(() => {
      setSpinning(false);
      save({ ...s, prize: idx, step: 1 });
    }, 4600);
  };

  const prize = s.prize !== null ? PRIZES[s.prize] : undefined;

  return (
    <main className="relative mx-auto min-h-screen max-w-md overflow-hidden px-4 pb-16 pt-8">
      <Snow />
      <header className="relative text-center">
        <p className="font-display text-sm font-semibold tracking-[0.25em] text-gold">🎄 WATCH &amp; WIN UGANDA 🎄</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-snow">
          Christmas Rewards <span className="text-gold">Are Here!</span>
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Spin the wheel, see your gift, then watch, follow and share to receive it!
        </p>
      </header>

      <Progress step={s.step} />

      <section aria-label="Prize wheel" className="relative mt-6 flex flex-col items-center">
        <Wheel rotation={rotation} spinning={spinning} />
        {s.prize === null ? (
          <button
            onClick={spin}
            disabled={spinning}
            className="mt-6 w-full rounded-full bg-gold-gradient py-4 font-display text-xl font-bold text-primary-foreground shadow-glow transition active:scale-95 disabled:opacity-70"
          >
            {spinning ? "Spinning…" : "SPIN THE WHEEL 🎁"}
          </button>
        ) : prize ? (
          <div className="mt-6 w-full rounded-2xl border-2 border-gold bg-card p-5 text-center shadow-glow">
            <p className="text-sm font-bold uppercase tracking-widest text-gold">🎉 You won</p>
            <p className="mt-1 font-display text-3xl font-bold">{prize.emoji} {prize.label}</p>
            <p className="mt-2 text-sm text-muted-foreground">Complete the steps below to receive your gift.</p>
          </div>
        ) : null}
      </section>

      {s.step >= 1 && (
        <div className="relative mt-8 space-y-4">
          <WatchStep done={s.step > 1} onDone={() => save({ ...s, step: 2 })} />
          {s.step >= 2 && <FollowStep done={s.step > 2} onDone={() => save({ ...s, step: 3 })} />}
          {s.step >= 3 && <ShareStep prize={prize?.label ?? "a gift"} done={s.step > 3} onDone={() => save({ ...s, step: 4 })} />}
          {s.step >= 4 && (
            <ReceiveStep
              prize={prize?.label ?? "your gift"}
              phone={s.phone}
              onDone={(phone) => save({ ...s, step: 5, phone })}
            />
          )}
        </div>
      )}

      <footer className="relative mt-12 text-center">
        <p className="font-display text-2xl font-bold text-gold">Merry Christmas &amp; good luck! 🎅</p>
        <p className="mt-2 text-xs text-muted-foreground">No sign-up or registration required.</p>
      </footer>
    </main>
  );
}

function Progress({ step }: { step: number }) {
  return (
    <ol className="relative mt-6 grid grid-cols-5 gap-1" aria-label="Your progress">
      {STEPS.map((label, i) => {
        const done = step > i;
        const current = step === i;
        return (
          <li key={label} className="flex flex-col items-center gap-1">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-bold ${
                done ? "border-gold bg-gold text-primary-foreground" : current ? "border-gold bg-berry text-snow" : "border-border bg-muted text-muted-foreground"
              }`}
              aria-current={current ? "step" : undefined}
            >
              {done ? "✓" : i + 1}
            </span>
            <span className={`text-[11px] font-bold ${current || done ? "text-snow" : "text-muted-foreground"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

const FILL: Record<string, string> = { pine: "var(--pine)", berry: "var(--berry)", gold: "var(--gold)", snow: "var(--snow)" };
const INK: Record<string, string> = { pine: "var(--snow)", berry: "var(--snow)", gold: "var(--pine)", snow: "var(--pine)" };

function Wheel({ rotation, spinning }: { rotation: number; spinning: boolean }) {
  const r = 100;
  const seg = (i: number) => {
    const a0 = ((i * 45 - 22.5 - 90) * Math.PI) / 180;
    const a1 = ((i * 45 + 22.5 - 90) * Math.PI) / 180;
    return `M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 0 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`;
  };
  return (
    <div className="relative aspect-square w-full max-w-[340px]">
      <div className="absolute left-1/2 top-[-6px] z-10 h-0 w-0 -translate-x-1/2 border-x-[14px] border-t-[26px] border-x-transparent border-t-berry drop-shadow" aria-hidden />
      <svg
        viewBox="-110 -110 220 220"
        className="h-full w-full drop-shadow-xl"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: spinning ? "transform 4.5s cubic-bezier(0.17, 0.67, 0.12, 1)" : "none",
        }}
        role="img"
        aria-label={`Prize wheel with ${PRIZES.map((p) => p.label).join(", ")}`}
      >
        <circle r="108" fill="var(--gold)" />
        {PRIZES.map((p, i) => (
          <g key={p.id}>
            <path d={seg(i)} fill={FILL[p.color]} stroke="var(--gold)" strokeWidth="1.5" />
            <g transform={`rotate(${i * 45}) translate(0 -64)`}>
              <text textAnchor="middle" fontSize="20" y="-6">{p.emoji}</text>
              {wrap(p.label).map((line, j) => (
                <text key={j} textAnchor="middle" y={12 + j * 9} fontSize="8" fontWeight="800" fill={INK[p.color]}>{line}</text>
              ))}
            </g>
          </g>
        ))}
        <circle r="16" fill="var(--berry)" stroke="var(--gold)" strokeWidth="4" />
        <text textAnchor="middle" y="5" fontSize="14">⭐</text>
      </svg>
    </div>
  );
}

function wrap(label: string): string[] {
  if (label.startsWith("Shopping Voucher")) return ["Shopping", "Voucher", "UGX 5,000"];
  if (label.startsWith("Airtime")) return ["Airtime", "UGX 2,000"];
  if (label === "Christmas Hamper") return ["Christmas", "Hamper"];
  if (label === "Mystery Gift") return ["Mystery", "Gift"];
  return [label];
}

function StepCard({ n, title, done, children }: { n: number; title: string; done: boolean; children: React.ReactNode }) {
  return (
    <section className={`rounded-2xl border p-5 ${done ? "border-border bg-muted/60" : "border-gold bg-card shadow-glow"}`}>
      <h2 className="font-display text-xl font-bold">
        <span className="mr-2 text-gold">Step {n}</span>{title} {done && <span className="text-gold">✓</span>}
      </h2>
      {!done && <div className="mt-3 space-y-3">{children}</div>}
    </section>
  );
}

const primaryBtn = "block w-full rounded-full bg-gold-gradient py-3 text-center font-bold text-primary-foreground transition active:scale-95 disabled:opacity-50";
const secondaryBtn = "block w-full rounded-full bg-berry py-3 text-center font-bold text-snow transition active:scale-95 disabled:opacity-50";

function WatchStep({ done, onDone }: { done: boolean; onDone: () => void }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);
  return (
    <StepCard n={2} title="Watch the video" done={done}>
      <p className="text-sm text-muted-foreground">Watch the sponsored video on TikTok <b className="text-snow">@allmauga</b> ({VIDEO_SECONDS} seconds). Watch it on TikTok so your view counts.</p>
      <a href={TIKTOK} target="_blank" rel="noopener noreferrer" onClick={() => left === null && setLeft(VIDEO_SECONDS)} className={secondaryBtn}>
        ▶ Watch on TikTok
      </a>
      <button onClick={onDone} disabled={left === null || left > 0} className={primaryBtn}>
        {left === null ? "Open the video first" : left > 0 ? `Keep watching… ${left}s` : "I watched it ✓"}
      </button>
    </StepCard>
  );
}

function FollowStep({ done, onDone }: { done: boolean; onDone: () => void }) {
  const [opened, setOpened] = useState(false);
  return (
    <StepCard n={3} title="Follow @allmauga" done={done}>
      <p className="text-sm text-muted-foreground">Follow <b className="text-snow">@allmauga</b> on TikTok for more Christmas rewards.</p>
      <a href={TIKTOK} target="_blank" rel="noopener noreferrer" onClick={() => setOpened(true)} className={secondaryBtn}>
        ➕ Follow on TikTok
      </a>
      <button onClick={onDone} disabled={!opened} className={primaryBtn}>I followed ✓</button>
    </StepCard>
  );
}

function ShareStep({ prize, done, onDone }: { prize: string; done: boolean; onDone: () => void }) {
  const [opened, setOpened] = useState(false);
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.origin), []);
  const msg = `🎄 Merry Christmas! I just won ${prize} on WATCH & WIN Uganda — Christmas 2026 Rewards! 🎁 Spin the wheel, watch, follow and share to receive your gift too. No sign-up needed! ${url}`;
  return (
    <StepCard n={4} title="Share on WhatsApp" done={done}>
      <p className="text-sm text-muted-foreground">Share the Christmas cheer with your friends and groups on WhatsApp.</p>
      <a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpened(true)} className={secondaryBtn}>
        💬 Share on WhatsApp
      </a>
      <button onClick={onDone} disabled={!opened} className={primaryBtn}>I shared ✓</button>
    </StepCard>
  );
}

function ReceiveStep({ prize, phone, onDone }: { prize: string; phone: string | null; onDone: (phone: string) => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  if (phone) {
    return (
      <section className="rounded-2xl border-2 border-gold bg-card p-6 text-center shadow-glow">
        <p className="text-4xl">🎁</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-gold">Your gift is on its way!</h2>
        <p className="mt-2 text-sm text-muted-foreground"><b className="text-snow">{prize}</b> will be sent to <b className="text-snow">{phone}</b>.</p>
      </section>
    );
  }
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = normalizeUgPhone(value);
    if (!n) { setError("Enter a valid Uganda number, e.g. 0772123456 or +256772123456."); return; }
    onDone(n);
  };
  return (
    <StepCard n={5} title="Receive your gift" done={false}>
      <form onSubmit={submit} className="space-y-3" noValidate>
        <label htmlFor="phone" className="block text-sm text-muted-foreground">
          Enter your Uganda phone number to receive <b className="text-snow">{prize}</b>. No sign-up needed.
        </label>
        <input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="07XXXXXXXX or +256…"
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(""); }}
          aria-invalid={!!error}
          className="w-full rounded-xl border-2 border-input bg-background px-4 py-3 text-lg text-snow outline-hidden focus:border-gold"
        />
        {error && <p className="text-sm font-bold text-destructive" role="alert">{error}</p>}
        <button type="submit" className={primaryBtn}>🎁 Receive my gift</button>
      </form>
    </StepCard>
  );
}

function Snow() {
  const flakes = Array.from({ length: 18 }, (_, i) => i);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {flakes.map((i) => (
        <span
          key={i}
          className="snowflake absolute top-0 text-snow/60"
          style={{ left: `${(i * 37) % 100}%`, animationDuration: `${8 + (i % 6) * 2}s`, animationDelay: `${-(i * 1.3)}s`, fontSize: `${8 + (i % 4) * 4}px` }}
        >❄</span>
      ))}
    </div>
  );
}
