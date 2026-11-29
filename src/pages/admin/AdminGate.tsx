import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { Loader2, Lock } from "lucide-react";
import logo from "@/assets/hero/logo-tight.png";
import { supabase } from "@/shop/supabase";
import { shop } from "@/shop/backend";

type AdminState = { email: string; signOut: () => Promise<void> };
const AdminContext = createContext<AdminState | null>(null);

/** The signed-in admin (email and sign-out), for the admin screens. */
export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminGate>");
  return ctx;
};

const Shell = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen items-center justify-center bg-[hsl(35_25%_97%)] px-4 font-body">
    <div className="w-full max-w-sm rounded-xl border border-border bg-white p-8 shadow-sm">
      <img src={logo} alt="AYRA" className="mx-auto h-12 w-auto" />
      {children}
    </div>
  </div>
);

/**
 * Shows the admin only to signed-in people listed in the database's `admins` table. Everyone else gets
 * the sign-in form (and the database refuses their requests anyway).
 */
const AdminGate = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setIsAdmin(undefined);
      shop.clearAdmin();
      return;
    }
    let cancelled = false;
    supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data, error: err }) => {
        if (cancelled) return;
        const ok = !err && Boolean(data);
        setIsAdmin(ok);
        if (ok) shop.loadAdmin().catch((e: Error) => setError(e.message));
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) setError(err.message === "Invalid login credentials" ? "That email and password don't match." : err.message);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setPassword("");
  };

  if (session === undefined || (session && isAdmin === undefined)) {
    return (
      <Shell>
        <p className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Checking your sign-in…
        </p>
      </Shell>
    );
  }

  if (session && !isAdmin) {
    return (
      <Shell>
        <h1 className="mt-6 text-center font-heading text-xl font-semibold">No admin access</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          {session.user.email} isn't set up as an AYRA admin. Ask the store owner to add you.
        </p>
        <button type="button" onClick={signOut} className="mt-6 h-10 w-full rounded-md border border-border text-sm font-medium hover:bg-card">
          Sign out
        </button>
      </Shell>
    );
  }

  if (!session) {
    return (
      <Shell>
        <h1 className="mt-6 text-center font-heading text-xl font-semibold">Store admin</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">Sign in to manage orders, prices and settings.</p>
        <form onSubmit={signIn} className="mt-6 grid gap-4">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Email</span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 rounded-md border border-input bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 rounded-md border border-input bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </label>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground transition hover:bg-walnut-light disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock size={15} />} Sign in
          </button>
        </form>
      </Shell>
    );
  }

  return <AdminContext.Provider value={{ email: session.user.email ?? "", signOut }}>{children}</AdminContext.Provider>;
};

export default AdminGate;
