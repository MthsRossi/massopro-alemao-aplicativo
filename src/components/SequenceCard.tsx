import { Clock, Heart, MapPin, Users } from "lucide-react";
import { getCoverForSequence, type Sequencia } from "../lib/types";
import { useMassoPro } from "../hooks/useMassoPro";

interface SequenceCardProps {
  sequence: Sequencia;
  onOpen: (s: Sequencia) => void;
}

export function SequenceCard({ sequence, onOpen }: SequenceCardProps) {
  const { isFavorite, toggleFavorite } = useMassoPro();
  const fav = isFavorite(sequence.id);

  return (
    <article
      onClick={() => onOpen(sequence)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(sequence);
        }
      }}
      className="card-lift flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card outline-none focus-visible:border-gold"
    >
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-surface">
        <img
          src={getCoverForSequence(sequence)}
          alt={`Titelbild der Kategorie ${sequence.categoria}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/55 to-transparent" />
        <span className="absolute top-3 left-3 max-w-[calc(100%-4.5rem)] truncate rounded-lg border border-white/20 bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
          {sequence.categoria}
        </span>
        <button
          type="button"
          aria-label={fav ? "Aus Favoriten entfernen" : "Zu Favoriten hinzufügen"}
          aria-pressed={fav}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(sequence.id);
          }}
          className="absolute top-3 right-3 flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xs transition-colors hover:bg-black/80 hover:text-gold"
        >
          <Heart className={`size-4 ${fav ? "fill-gold text-gold" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-foreground">
          {sequence.titulo}
        </h3>
        <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {sequence.objetivo}
        </p>

        <div className="mt-auto space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{sequence.regiao}</span>
          </div>
          <div className="flex items-center gap-1.5 text-therapy">
            <Users className="size-3.5 shrink-0" />
            <span className="truncate">{sequence.publico}</span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Clock className="size-3.5 text-gold" />
              {sequence.duracao} Min.
            </span>
            {sequence.dificuldade ? (
              <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                {sequence.dificuldade}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
