"use client";

import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { GOOGLE_CLIENT_ID } from "@/lib/site";
import { supabase } from "@/lib/supabase";

type Auth = { session: Session | null; siap: boolean; keluar: () => Promise<void> };
const Ctx = createContext<Auth>({ session: null, siap: false, keluar: async () => {} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSiap(true);
    });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const keluar = useCallback(async () => {
    await supabase().auth.signOut();
    window.google?.accounts.id.disableAutoSelect();
  }, []);

  return <Ctx.Provider value={{ session, siap, keluar }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

// ---------- Sign in with Google (Google Identity Services + signInWithIdToken) ----------

type GsiResponse = { credential: string };
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (o: Record<string, unknown>) => void;
          renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
          disableAutoSelect: () => void;
        };
      };
    };
  }
}

let gsiScript: Promise<void> | null = null;
function muatGsi(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  gsiScript ??= new Promise((ok, gagal) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => ok();
    s.onerror = () => {
      gsiScript = null;
      gagal(new Error("Gagal memuat Google Sign-In"));
    };
    document.head.appendChild(s);
  });
  return gsiScript;
}

async function sha256Hex(teks: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(teks));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Tombol "Masuk dengan Google". Sekali masuk, akun langsung terdaftar. */
export function TombolGoogle({ onMasuk }: { onMasuk?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    let batal = false;
    (async () => {
      if (!GOOGLE_CLIENT_ID) {
        setGalat("Login Google belum diaktifkan.");
        return;
      }
      try {
        await muatGsi();
        const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24))));
        const hashed = await sha256Hex(nonce);
        if (batal || !ref.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          nonce: hashed,
          use_fedcm_for_button: true,
          callback: async (r: GsiResponse) => {
            const { error } = await supabase().auth.signInWithIdToken({
              provider: "google",
              token: r.credential,
              nonce,
            });
            if (error) setGalat("Gagal masuk: " + error.message);
            else onMasuk?.();
          },
        });
        window.google.accounts.id.renderButton(ref.current, {
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          locale: "id",
          width: Math.min(320, ref.current.clientWidth || 320),
        });
      } catch (e) {
        setGalat((e as Error).message);
      }
    })();
    return () => {
      batal = true;
    };
  }, [onMasuk]);

  return (
    <div className="masuk-google">
      <div ref={ref} />
      {galat ? <p className="galat">{galat}</p> : null}
    </div>
  );
}
