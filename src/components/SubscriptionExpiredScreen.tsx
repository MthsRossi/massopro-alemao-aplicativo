import { AlertTriangle, ExternalLink, LogOut } from "lucide-react";
import { SALES_PAGE_URL } from "../lib/supabase";
import { useMassoPro } from "../hooks/useMassoPro";

export function SubscriptionExpiredScreen() {
  const { session, abo, signOut } = useMassoPro();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-2xl">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-gold/15 text-gold">
          <AlertTriangle className="size-7" />
        </div>
        <h1 className="mt-5 text-2xl font-bold">Kein aktives MassoPro-Abo gefunden</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          Das Konto <span className="font-semibold text-foreground">{session?.user.email}</span> hat derzeit keinen aktiven Premium-Status
          {abo?.status ? ` (Status: ${abo.status})` : ""}. Falls du gerade erst gekauft hast, warte bitte 1 bis 2 Minuten und lade die Seite neu.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href={SALES_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gold px-5 font-display text-sm font-bold text-gold-foreground hover:opacity-90"
          >
            <span>MassoPro-Abo aktivieren</span>
            <ExternalLink className="size-4" />
          </a>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 text-sm font-medium text-foreground hover:bg-surface-elevated"
          >
            <LogOut className="size-4" />
            <span>Abmelden</span>
          </button>
        </div>
      </div>
    </div>
  );
}
