import { useMemo, useState } from "react";
import { Filter, RotateCcw } from "lucide-react";
import { FAIXAS_DURACAO, type Sequencia } from "../lib/types";
import { useMassoPro } from "../hooks/useMassoPro";
import { SequenceCard } from "./SequenceCard";
import { SequenceModal } from "./SequenceModal";

interface CatalogViewProps {
  items: Sequencia[];
  loading?: boolean;
  title: string;
  description: string;
  initialCategory?: string;
}

export function CatalogView({
  items,
  loading = false,
  title,
  description,
  initialCategory = "",
}: CatalogViewProps) {
  const { search } = useMassoPro();
  const [categoria, setCategoria] = useState(initialCategory);
  const [regiao, setRegiao] = useState("");
  const [publico, setPublico] = useState("");
  const [duracao, setDuracao] = useState("");
  const [selected, setSelected] = useState<Sequencia | null>(null);

  const categorias = useMemo(
    () => [...new Set(items.map((s) => s.categoria))].sort((a, b) => a.localeCompare(b, "de")),
    [items],
  );
  const regioes = useMemo(
    () => [...new Set(items.map((s) => s.regiao))].sort((a, b) => a.localeCompare(b, "de")),
    [items],
  );
  const publicos = useMemo(
    () => [...new Set(items.map((s) => s.publico))].sort((a, b) => a.localeCompare(b, "de")),
    [items],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const faixa = FAIXAS_DURACAO.find((f) => f.label === duracao);
    return items.filter((s) => {
      if (categoria && s.categoria !== categoria) return false;
      if (regiao && s.regiao !== regiao) return false;
      if (publico && s.publico !== publico) return false;
      if (faixa && (s.duracao < faixa.min || s.duracao > faixa.max)) return false;
      if (q) {
        const hay = `${s.titulo} ${s.categoria} ${s.regiao} ${s.publico} ${s.objetivo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, search, categoria, regiao, publico, duracao]);

  const hasFilters = Boolean(categoria || regiao || publico || duracao);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </header>

      {/* Filter bar */}
      <div className="rounded-2xl border border-border bg-surface p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Filter className="size-3.5 text-gold" />
            Filter
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setCategoria("");
                setRegiao("");
                setPublico("");
                setDuracao("");
              }}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-gold hover:underline"
            >
              <RotateCcw className="size-3" />
              Zurücksetzen
            </button>
          ) : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Nach Kategorie filtern"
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
            aria-label="Nach Körperregion filtern"
            value={regiao}
            onChange={(e) => setRegiao(e.target.value)}
            className="h-10 rounded-xl border border-border bg-card px-3 text-xs text-foreground outline-none focus:border-gold"
          >
            <option value="">Alle Körperregionen</option>
            {regioes.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            aria-label="Nach Zielgruppe filtern"
            value={publico}
            onChange={(e) => setPublico(e.target.value)}
            className="h-10 rounded-xl border border-border bg-card px-3 text-xs text-foreground outline-none focus:border-gold"
          >
            <option value="">Alle Zielgruppen</option>
            {publicos.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            aria-label="Nach Dauer filtern"
            value={duracao}
            onChange={(e) => setDuracao(e.target.value)}
            className="h-10 rounded-xl border border-border bg-card px-3 text-xs text-foreground outline-none focus:border-gold"
          >
            <option value="">Alle Dauern</option>
            {FAIXAS_DURACAO.map((f) => (
              <option key={f.label} value={f.label}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {loading
          ? "Abläufe werden geladen..."
          : `${filtered.length} ${filtered.length === 1 ? "Ablauf gefunden" : "Abläufe gefunden"}`}
      </p>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((s) => (
            <SequenceCard key={s.id} sequence={s} onOpen={setSelected} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          Kein Massageablauf entspricht den aktuellen Filtern.
        </div>
      )}

      <SequenceModal sequence={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
