import { useState, type FormEvent } from "react";
import { KeyRound, Lock, Mail, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { SALES_PAGE_URL, supabase } from "../lib/supabase";

export function LoginScreen() {
  const [mode, setMode] = useState<"password" | "reset">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;
    setLoading(true);
    try {
      if (mode === "password") {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
        toast.success("Willkommen zurück bei MassoPro.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/passwort-setzen`,
        });
        if (error) throw error;
        toast.success("Wir haben dir einen Link zum Zurücksetzen per E-Mail gesendet.");
        setMode("password");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Anmeldung fehlgeschlagen.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-2xl sm:p-8">
        <div className="text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-gold font-display text-xl font-extrabold text-gold-foreground">
            M
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">
            Masso<span className="text-gold">Pro</span> Mitgliederbereich
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {mode === "password"
              ? "Melde dich mit deiner Kauf-E-Mail an, um alle 260 Abläufe und Boni zu öffnen."
              : "Gib deine E-Mail-Adresse ein, um ein neues Passwort festzulegen."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">
              E-Mail-Adresse
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@beispiel.de"
                className="h-11 w-full rounded-xl border border-border bg-surface pr-3.5 pl-10 text-sm text-foreground outline-none focus:border-gold"
              />
            </div>
          </div>

          {mode === "password" ? (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">
                Passwort
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Dein Passwort"
                  className="h-11 w-full rounded-xl border border-border bg-surface pr-3.5 pl-10 text-sm text-foreground outline-none focus:border-gold"
                />
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gold font-display text-sm font-bold text-gold-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <KeyRound className="size-4" />
            <span>
              {loading
                ? "Bitte warten..."
                : mode === "password"
                  ? "Anmelden"
                  : "Passwort-Link senden"}
            </span>
          </button>
        </form>

        <div className="mt-5 flex flex-col items-center gap-2 text-center text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => setMode(mode === "password" ? "reset" : "password")}
            className="cursor-pointer font-medium text-gold hover:underline"
          >
            {mode === "password"
              ? "Passwort vergessen oder erster Zugang?"
              : "Zurück zur Anmeldung"}
          </button>
          <a
            href={SALES_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Sparkles className="size-3.5 text-therapy" />
            <span>Noch kein Mitglied? MassoPro entdecken</span>
          </a>
        </div>
      </div>
    </div>
  );
}
