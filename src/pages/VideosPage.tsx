import { useMemo, useState } from "react";
import { Clock3, Play, Search, X } from "lucide-react";
import { useVideos } from "../hooks/useMassoPro";
import type { Video } from "../lib/types";

export function VideosPage() {
  const { data: videos = [], isLoading } = useVideos();
  const [query, setQuery] = useState("");
  const [categoria, setCategoria] = useState("");
  const [duracao, setDuracao] = useState("");
  const [selected, setSelected] = useState<Video | null>(null);

  const categorias = useMemo(
    () => [...new Set(videos.map((v) => v.categoria))].sort((a, b) => a.localeCompare(b, "de")),
    [videos],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((v) => {
      if (q && !v.titulo.toLowerCase().includes(q)) return false;
      if (categoria && v.categoria !== categoria) return false;
      if (duracao === "kurz" && v.duracao > 15) return false;
      if (duracao === "mittel" && (v.duracao < 16 || v.duracao > 30)) return false;
      if (duracao === "lang" && v.duracao <= 30) return false;
      return true;
    });
  }, [videos, query, categoria, duracao]);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold sm:text-3xl">Technik-Videokurse</h1>
        <p className="text-sm text-muted-foreground">
          Alle praxisnahen Videolektionen zur Verfeinerung deiner Grifftechnik.
        </p>
      </header>

      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nach Kurstitel suchen"
            className="h-10 w-full rounded-xl border border-border bg-card pr-3 pl-9 text-xs text-foreground outline-none focus:border-gold"
          />
        </div>

        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="h-10 rounded-xl border border-border bg-card px-3 text-xs text-foreground outline-none focus:border-gold"
        >
          <option value="">Alle Kategorien</option>
          {categorias.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={duracao}
          onChange={(e) => setDuracao(e.target.value)}
          className="h-10 rounded-xl border border-border bg-card px-3 text-xs text-foreground outline-none focus:border-gold"
        >
          <option value="">Alle Längen</option>
          <option value="kurz">Bis 15 Minuten</option>
          <option value="mittel">16 bis 30 Minuten</option>
          <option value="lang">Über 30 Minuten</option>
        </select>
      </div>

      <p className="text-xs text-muted-foreground">
        {isLoading
          ? "Videokurse werden geladen..."
          : `${filtered.length} ${filtered.length === 1 ? "Kurs gefunden" : "Kurse gefunden"}`}
      </p>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((video) => (
          <article
            key={video.id}
            onClick={() => setSelected(video)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSelected(video);
              }
            }}
            className="card-lift group cursor-pointer overflow-hidden rounded-2xl border border-border bg-card"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-surface">
              <img
                src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                alt={video.titulo}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition-colors group-hover:bg-black/45">
                <span className="grid size-12 place-items-center rounded-full bg-gold text-gold-foreground shadow-lg">
                  <Play className="ml-0.5 size-5 fill-current" />
                </span>
              </div>
              {video.novo ? (
                <span className="absolute top-3 left-3 rounded-full bg-therapy px-2.5 py-0.5 text-[10px] font-bold text-therapy-foreground uppercase">
                  Neu
                </span>
              ) : null}
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-xs font-medium text-white">
                <Clock3 className="size-3" />
                {video.duracao} Min.
              </span>
            </div>
            <div className="p-4">
              <span className="text-xs font-semibold text-therapy">
                {video.categoria}
              </span>
              <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-foreground">
                {video.titulo}
              </h3>
            </div>
          </article>
        ))}
      </div>

      {selected ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${selected.id}?autoplay=1&rel=0`}
                title={selected.titulo}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="text-xs font-semibold text-therapy">
                  {selected.categoria} · {selected.duracao} Min.
                </p>
                <h2 className="mt-1 text-lg font-bold text-foreground">
                  {selected.titulo}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-xs font-semibold text-foreground hover:border-gold"
              >
                <X className="size-4" />
                Schließen
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
