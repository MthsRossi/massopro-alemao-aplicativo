import { AlertCircle, CheckCircle2, Clock, Copy, Heart, MapPin, Printer, Users, X } from "lucide-react";
import { toast } from "sonner";
import {
  formatSequencePlainText,
  getCoverForSequence,
  type Sequencia,
} from "../lib/types";
import { useMassoPro } from "../hooks/useMassoPro";

interface SequenceModalProps {
  sequence: Sequencia | null;
  onClose: () => void;
}

export function SequenceModal({ sequence, onClose }: SequenceModalProps) {
  const { isFavorite, toggleFavorite } = useMassoPro();

  if (!sequence) return null;
  const fav = isFavorite(sequence.id);

  async function handleCopy() {
    if (!sequence) return;
    try {
      await navigator.clipboard.writeText(formatSequencePlainText(sequence));
      toast.success("Protokoll in die Zwischenablage kopiert.");
    } catch {
      toast.error("Kopieren fehlgeschlagen.");
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={sequence.titulo}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-xs sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      >
        {/* Header with Cover Banner */}
        <div className="relative h-44 shrink-0 overflow-hidden bg-surface sm:h-52">
          <img
            src={getCoverForSequence(sequence)}
            alt={sequence.categoria}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/55 to-black/30" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="absolute top-3 right-3 grid size-10 cursor-pointer place-items-center rounded-full bg-black/65 text-white hover:bg-black/85"
          >
            <X className="size-5" />
          </button>

          <div className="absolute inset-x-5 bottom-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-gold px-3 py-0.5 text-xs font-bold text-gold-foreground">
                {sequence.categoria}
              </span>
              {sequence.dificuldade ? (
                <span className="rounded-full bg-black/60 px-3 py-0.5 text-xs font-medium text-white">
                  {sequence.dificuldade}
                </span>
              ) : null}
              {sequence.bonus ? (
                <span className="rounded-full bg-therapy px-3 py-0.5 text-xs font-bold text-therapy-foreground">
                  Bonus-Ablauf
                </span>
              ) : null}
            </div>
            <h2 className="mt-2 text-xl font-bold text-foreground sm:text-2xl">
              {sequence.titulo}
            </h2>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {/* Quick Meta */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-border bg-surface p-3.5 text-xs">
            <div>
              <span className="text-muted-foreground">Körperregion</span>
              <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-foreground">
                <MapPin className="size-3.5 text-gold" />
                {sequence.regiao}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Zielgruppe</span>
              <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-therapy">
                <Users className="size-3.5" />
                {sequence.publico}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Dauer</span>
              <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-foreground">
                <Clock className="size-3.5 text-gold" />
                {sequence.duracao} Min.
              </p>
            </div>
          </div>

          {/* Goal */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-gold uppercase">
              Behandlungsziel
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground">
              {sequence.objetivo}
            </p>
          </div>

          {/* Materials */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-gold uppercase">
              Benötigte Hilfsmittel & Öle
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {sequence.materiais.map((mat) => (
                <span
                  key={mat}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground"
                >
                  {mat}
                </span>
              ))}
            </div>
          </div>

          {/* Step-by-Step */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-gold uppercase">
              Schritt-für-Schritt-Ablauf
            </h3>
            <ol className="mt-3 space-y-2.5">
              {sequence.passos.map((passo, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5 text-sm leading-relaxed"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gold/20 font-display text-xs font-bold text-gold">
                    {idx + 1}
                  </span>
                  <span className="text-foreground">{passo}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Indications & Contraindications */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-therapy/30 bg-therapy/10 p-4">
              <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-therapy uppercase">
                <CheckCircle2 className="size-4" />
                Indikationen
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                {sequence.indicacoes}
              </p>
            </div>
            <div className="rounded-xl border border-danger/35 bg-danger/10 p-4">
              <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-danger uppercase">
                <AlertCircle className="size-4" />
                Kontraindikationen
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                {sequence.contraindicacoes}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavorite(sequence.id)}
              className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                fav
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-border bg-card text-foreground hover:border-gold"
              }`}
            >
              <Heart className={`size-4 ${fav ? "fill-gold" : ""}`} />
              <span>{fav ? "Gespeichert" : "Merken"}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground hover:border-gold"
            >
              <Copy className="size-4" />
              <span>Kopieren</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground hover:border-gold"
            >
              <Printer className="size-4" />
              <span>Drucken</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-xl bg-gold px-4 font-display text-xs font-bold text-gold-foreground hover:opacity-90"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
}
