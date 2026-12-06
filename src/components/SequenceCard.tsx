import { useEffect, useMemo, useRef, useState } from "react";
import { Clock, Heart, MapPin, Users } from "lucide-react";
import { getCoverForSequence, type Sequencia } from "../lib/types";
import {
  translateCategory,
  translateDifficulty,
  translatePublic,
  translateRegion,
  useAdminTranslatedTexts,
} from "../lib/adminI18n";
import { useMassoPro } from "../hooks/useMassoPro";

interface SequenceCardProps {
  sequence: Sequencia;
  onOpen: (s: Sequencia) => void;
}

export function SequenceCard({ sequence, onOpen }: SequenceCardProps) {
  const { isFavorite, toggleFavorite, isPt } = useMassoPro();
  const fav = isFavorite(sequence.id);
  const cardRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isPt) {
      setVisible(false);
      return;
    }
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [isPt]);

  const texts = useMemo(
    () => [sequence.titulo, sequence.objetivo],
    [sequence.titulo, sequence.objetivo],
  );
  const { t } = useAdminTranslatedTexts(texts, isPt && visible);

  const catLabel = translateCategory(sequence.categoria, isPt);
  const regLabel = translateRegion(sequence.regiao, isPt);
  const pubLabel = translatePublic(sequence.publico, isPt);
  const difLabel = translateDifficulty(sequence.dificuldade, isPt);

  return (
    <article
      ref={cardRef}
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
          alt={isPt ? `Capa da categoria ${catLabel}` : `Titelbild der Kategorie ${catLabel}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/55 to-transparent" />
        <span className="absolute top-3 left-3 max-w-[calc(100%-4.5rem)] truncate rounded-lg border border-white/20 bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
          {catLabel}
        </span>
        <button
          type="button"
          aria-label={
            fav
              ? isPt
                ? "Remover dos favoritos"
                : "Aus Favoriten entfernen"
              : isPt
                ? "Adicionar aos favoritos"
                : "Zu Favoriten hinzufügen"
          }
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
          {t(sequence.titulo)}
        </h3>
        <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {t(sequence.objetivo)}
        </p>

        <div className="mt-auto space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{regLabel}</span>
          </div>
          <div className="flex items-center gap-1.5 text-therapy">
            <Users className="size-3.5 shrink-0" />
            <span className="truncate">{pubLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Clock className="size-3.5 text-gold" />
              {sequence.duracao} {isPt ? "min" : "Min."}
            </span>
            {difLabel ? (
              <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                {difLabel}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
