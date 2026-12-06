import { CheckCircle2, CreditCard, ShieldCheck } from "lucide-react";
import { useMassoPro } from "../hooks/useMassoPro";

const STATUS_LABELS_DE: Record<string, string> = {
  active: "Aktiv",
  cancelled: "Gekündigt (bis Laufzeitende aktiv)",
  delayed: "Zahlung verzögert (Kulanzzeit aktiv)",
  paused: "Pausiert",
  expired: "Abgelaufen",
  refunded: "Erstattet",
  chargeback: "Rückbuchung",
};

const STATUS_LABELS_PT: Record<string, string> = {
  active: "Ativo",
  cancelled: "Cancelado (ativo até o fim do período)",
  delayed: "Pagamento atrasado (carência ativa)",
  paused: "Pausado",
  expired: "Expirado",
  refunded: "Reembolsado",
  chargeback: "Estornado (Chargeback)",
};

export function AboPage() {
  const { session, abo, admin, isPt } = useMassoPro();

  const fmtDate = (iso?: string | null) =>
    iso ? new Date(iso).toLocaleDateString(isPt ? "pt-BR" : "de-DE") : "—";

  const statusLabels = isPt ? STATUS_LABELS_PT : STATUS_LABELS_DE;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold sm:text-3xl">
          {isPt ? "Meu Acesso" : "Mein Abonnement"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isPt
            ? "Resumo do seu status de membro MassoPro e validade do acesso."
            : "Übersicht über deinen aktuellen MassoPro-Mitgliedsstatus und Zahlungszeitraum."}
        </p>
      </header>

      <div className="space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold">
              <CreditCard className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold">
                {isPt ? "MassoPro Acesso Completo" : "MassoPro Vollzugang"}
              </h2>
              <p className="truncate text-xs text-muted-foreground">{session?.user.email}</p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-therapy/20 px-3 py-1 text-xs font-bold text-therapy">
            <CheckCircle2 className="size-3.5" />
            {admin && !abo
              ? isPt
                ? "Administrador"
                : "Administrator"
              : statusLabels[abo?.status ?? ""] ?? (isPt ? "Ativo" : "Aktiv")}
          </span>
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-3.5">
            <dt className="text-xs text-muted-foreground">
              {isPt ? "Membro desde" : "Mitglied seit"}
            </dt>
            <dd className="mt-1 font-semibold">{fmtDate(abo?.started_at)}</dd>
          </div>
          <div className="rounded-xl border border-border bg-surface p-3.5">
            <dt className="text-xs text-muted-foreground">
              {isPt ? "Acesso válido até" : "Zugang gültig bis"}
            </dt>
            <dd className="mt-1 font-semibold text-gold">
              {abo?.access_until && abo.access_until.startsWith("2099")
                ? isPt
                  ? "Acesso Vitalício"
                  : "Lebenslanger Zugriff"
                : fmtDate(abo?.access_until)}
            </dd>
          </div>
          <div className="rounded-xl border border-border bg-surface p-3.5">
            <dt className="text-xs text-muted-foreground">
              {isPt ? "Último pagamento" : "Letzte Zahlung"}
            </dt>
            <dd className="mt-1 font-semibold">{fmtDate(abo?.last_payment_at)}</dd>
          </div>
          <div className="rounded-xl border border-border bg-surface p-3.5">
            <dt className="text-xs text-muted-foreground">
              {isPt ? "Plano" : "Tarif"}
            </dt>
            <dd className="mt-1 font-semibold">
              {isPt
                ? "Pagamento único · Acesso vitalício"
                : "Einmalzahlung · Lebenslanger Zugriff"}
            </dd>
          </div>
        </dl>

        <div className="flex items-start gap-3 rounded-xl border border-therapy/25 bg-therapy/10 p-4 text-xs text-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-therapy" />
          <p className="leading-relaxed">
            {isPt
              ? "Seu acesso é gerenciado automaticamente pela Cakto. Para dúvidas sobre faturas ou suporte, responda diretamente ao e-mail de confirmação da compra."
              : "Dein Abo wird automatisch über Cakto verwaltet. Bei Fragen zu Rechnungen oder Kündigung antworte einfach auf deine Kaufbestätigungs-E-Mail."}
          </p>
        </div>
      </div>
    </div>
  );
}
