import { useQuery } from "@tanstack/react-query";
import { Activity, ExternalLink, Languages, Shield, Users } from "lucide-react";
import { SALES_PAGE_URL, supabase } from "../lib/supabase";
import { useMassoPro } from "../hooks/useMassoPro";

export function AdminPage() {
  const { isPt } = useMassoPro();

  const { data: subs = [] } = useQuery({
    queryKey: ["admin_subs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: events = [] } = useQuery({
    queryKey: ["admin_events"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cakto_events")
        .select("id,event_type,buyer_email,status,error,received_at")
        .order("received_at", { ascending: false })
        .limit(30);
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold uppercase">
            <Shield className="size-4" />
            {isPt ? "Administração" : "Administration"}
          </div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            {isPt ? "Painel Cakto & Membros" : "Cakto & Mitglieder-Übersicht"}
          </h1>
        </div>
        <a
          href={`${SALES_PAGE_URL}?admin=pt`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-gold/50 bg-gold/15 px-4 text-xs font-bold text-gold hover:bg-gold/25"
        >
          <Languages className="size-4" />
          <span>Abrir Página de Vendas em PT (Admin)</span>
          <ExternalLink className="size-3.5" />
        </a>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Users className="size-4 text-gold" />
            {isPt ? `Acessos / Compradores (${subs.length})` : `Abonnements (${subs.length})`}
          </h2>
          <div className="mt-4 space-y-2.5 text-xs">
            {subs.length === 0 ? (
              <p className="text-muted-foreground">
                {isPt
                  ? "Nenhum acesso registrado ainda."
                  : "Noch keine Abonnements vorhanden."}
              </p>
            ) : (
              subs.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-foreground">{s.buyer_email}</p>
                    <p className="text-muted-foreground">
                      {isPt ? "Válido até: " : "Gültig bis: "}
                      {s.access_until && String(s.access_until).startsWith("2099")
                        ? isPt
                          ? "Vitalício"
                          : "Lebenslang"
                        : s.access_until
                          ? new Date(s.access_until).toLocaleDateString(
                              isPt ? "pt-BR" : "de-DE",
                            )
                          : "—"}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-therapy/20 px-2.5 py-0.5 font-semibold text-therapy">
                    {s.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Activity className="size-4 text-gold" />
            {isPt
              ? `Últimos Webhooks da Cakto (${events.length})`
              : `Letzte Cakto-Webhooks (${events.length})`}
          </h2>
          <div className="mt-4 space-y-2.5 text-xs">
            {events.length === 0 ? (
              <p className="text-muted-foreground">
                {isPt
                  ? "Nenhum evento da Cakto recebido ainda."
                  : "Noch keine Cakto-Events empfangen."}
              </p>
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-border bg-surface p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-gold">{ev.event_type}</span>
                    <span className="rounded-full bg-card px-2 py-0.5 text-[11px]">
                      {ev.status}
                    </span>
                  </div>
                  <p className="mt-1 text-muted-foreground">
                    {ev.buyer_email ?? (isPt ? "sem e-mail" : "ohne E-Mail")} ·{" "}
                    {new Date(ev.received_at).toLocaleString(isPt ? "pt-BR" : "de-DE")}
                  </p>
                  {ev.error ? <p className="mt-1 text-danger">{ev.error}</p> : null}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
