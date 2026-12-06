import { useState, type FormEvent } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";

export function SetPasswordScreen({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Das Passwort muss mindestens 6 Zeichen lang sein.");
      return;
    }
    if (password !== confirm) {
      toast.error("Die Passwörter stimmen nicht überein.");
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success("Passwort gespeichert. Willkommen bei MassoPro!");
      window.history.replaceState({}, "", "/");
      onDone();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Passwort konnte nicht gespeichert werden.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-2xl sm:p-8">
        <div className="text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-xl bg-therapy/20 text-therapy">
            <CheckCircle2 className="size-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Passwort festlegen</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Wähle jetzt dein persönliches Passwort für deinen MassoPro-Zugang.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">
              Neues Passwort
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mindestens 6 Zeichen"
                className="h-11 w-full rounded-xl border border-border bg-surface pr-3.5 pl-10 text-sm text-foreground outline-none focus:border-gold"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">
              Passwort bestätigen
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Passwort wiederholen"
                className="h-11 w-full rounded-xl border border-border bg-surface pr-3.5 pl-10 text-sm text-foreground outline-none focus:border-gold"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="h-11 w-full cursor-pointer rounded-xl bg-gold font-display text-sm font-bold text-gold-foreground hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Wird gespeichert..." : "Passwort speichern & starten"}
          </button>
        </form>
      </div>
    </div>
  );
}
