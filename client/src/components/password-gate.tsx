import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Lock } from "lucide-react";
import logoPath from "@assets/logo_top_1750876993008.png";

/*
 * A soft password gate for pages that are live but not yet public.
 *
 * It keeps casual visitors and search engines out (the page is noindex while
 * gated, and its code chunk is only fetched once unlocked). It is not real
 * access control: everything ships to the browser, so anyone determined can
 * read it. Only the SHA-256 of the password is in the bundle.
 */

interface PasswordGateProps {
  /** SHA-256 hex digest of the password. */
  passwordHash: string;
  /** localStorage key that remembers an unlocked browser. */
  storageKey: string;
  children: ReactNode;
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function readUnlocked(storageKey: string, passwordHash: string): boolean {
  try {
    return localStorage.getItem(storageKey) === passwordHash;
  } catch {
    return false;
  }
}

export function PasswordGate({ passwordHash, storageKey, children }: PasswordGateProps) {
  const [unlocked, setUnlocked] = useState(() => readUnlocked(storageKey, passwordHash));
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  // Keep gated pages out of search results for as long as the gate exists.
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  if (unlocked) return <>{children}</>;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking || !value) return;
    setChecking(true);
    try {
      if ((await sha256Hex(value)) === passwordHash) {
        try {
          localStorage.setItem(storageKey, passwordHash);
        } catch {
          // Private mode: unlock for this visit only.
        }
        setUnlocked(true);
      } else {
        setError("Nepareiza parole.");
        setValue("");
      }
    } catch {
      setError("Neizdevās pārbaudīt paroli. Atveriet lapu, izmantojot https://.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f8f5] px-5">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 ring-1 ring-[#e4e8e2]">
        <img src={logoPath} alt="BEZ PARĀDA.LV" className="h-9 w-auto" />

        <div className="mt-8 flex h-10 w-10 items-center justify-center rounded-full bg-[#f1f7ef]">
          <Lock className="h-4 w-4 text-[#013720]" />
        </div>
        <h1 className="mt-4 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-[#0d1f16]">
          Lapa vēl nav publiska
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[#5d6b62]">Ievadiet paroli, lai to apskatītu.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-3">
          <input
            type="password"
            autoFocus
            autoComplete="off"
            aria-label="Parole"
            placeholder="Parole"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError("");
            }}
            className="h-12 w-full rounded-xl border border-[#d6ddd4] bg-white px-4 text-[16px] text-[#0d1f16] outline-none transition-colors placeholder:text-[#a3ada6] focus:border-[#013720] focus:ring-2 focus:ring-[#013720]/10"
          />
          {error && <p className="text-[13px] text-[#b42318]">{error}</p>}
          <button
            type="submit"
            disabled={checking || !value}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#94f27f] px-6 text-[15px] font-semibold text-[#013720] transition-colors hover:bg-[#84e66d] disabled:opacity-60"
          >
            Atvērt
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
