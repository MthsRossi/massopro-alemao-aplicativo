import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookMarked,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  Gauge,
  Image as ImageIcon,
  Lock,
  MessageSquareText,
  Printer,
  Search,
  Sparkles,
  Unlock,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useMassoPro } from "../hooks/useMassoPro";
import atlasData from "../data/atlas_de.json";
import atlasSvgsRaw from "../data/atlas_svgs.json";
import formsData from "../data/forms_de.json";
import messagesData from "../data/messages_de.json";
import socialData from "../data/social_de.json";

export type ProTab = "atlas" | "forms" | "messages" | "social";

interface AtlasMapItem {
  num: number;
  chapter: string;
  title: string;
  goal: string;
  position: string;
  pressure: string;
  pressureLabel: string;
  time: string;
  labels: string[];
  pathText: string;
  steps: string[];
  alert: string;
  ergo: string;
}

const atlasSvgs = atlasSvgsRaw as Record<string, string>;
const SALES_BASE = "https://massopro-massageablaeufe.vercel.app";

function parsePressureLevel(pressure: string): number {
  const nums = pressure.match(/\d+/g)?.map(Number) ?? [2];
  return Math.min(5, Math.max(1, Math.round(nums[nums.length - 1] ?? 2)));
}

function PressureGauge({ pressure, label }: { pressure: string; label: string }) {
  const level = parsePressureLevel(pressure);
  return (
    <div className="inline-flex items-center gap-2">
      <div className="flex items-center gap-0.5" aria-label={`Druckstufe ${level} von 5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`h-2 w-2.5 rounded-xs transition-colors ${
              i <= level
                ? level >= 4
                  ? "bg-amber-500"
                  : "bg-therapy"
                : "bg-border"
            }`}
          />
        ))}
      </div>
      <span className="text-[11px] font-semibold text-muted-foreground">{label}</span>
    </div>
  );
}

export function ProKitPage({ initialTab = "atlas" }: { initialTab?: ProTab }) {
  const { isPt, hasAddon } = useMassoPro();
  const [tab, setTab] = useState<ProTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const unlockedCount = (["atlas", "forms", "messages", "social"] as ProTab[]).filter((k) =>
    hasAddon(k),
  ).length;

  const modules: Array<{
    id: ProTab;
    title: string;
    shortTitle: string;
    metric: string;
    cover: string;
    icon: typeof BookMarked;
    unlocked: boolean;
  }> = [
    {
      id: "atlas",
      title: isPt ? "Atlas Visual Anatômico" : "Visueller Atlas",
      shortTitle: "Atlas (56)",
      metric: "56 Karten · 72 S. PDF",
      cover: "/img/downsell-1-atlas.jpg",
      icon: BookMarked,
      unlocked: hasAddon("atlas"),
    },
    {
      id: "forms",
      title: isPt ? "Formulários DSGVO" : "DSGVO Formulare",
      shortTitle: "DSGVO (10)",
      metric: "10 A4-Vorlagen",
      cover: "/img/upsell-1-klinik-paket.jpg",
      icon: FileCheck2,
      unlocked: hasAddon("forms"),
    },
    {
      id: "messages",
      title: isPt ? "120 Mensagens Prontas" : "120 Kunden-Vorlagen",
      shortTitle: "Vorlagen (120)",
      metric: "Sie & Du · WhatsApp",
      cover: "/img/downsell-2-nachrichten.jpg",
      icon: MessageSquareText,
      unlocked: hasAddon("messages"),
    },
    {
      id: "social",
      title: isPt ? "Kit Social Media DE" : "Social-Media-Kit",
      shortTitle: "Social Kit",
      metric: "20 PNGs · 60 Posts",
      cover: "/img/upsell-2-wachstums-kit.jpg",
      icon: Sparkles,
      unlocked: hasAddon("social"),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-bold tracking-wider text-gold uppercase">
            <Sparkles className="size-3.5" />
            <span>{isPt ? "Módulos Pro & Upsells" : "MassoPro Pro-Erweiterungen"}</span>
          </div>
          <h1 className="text-xl font-bold sm:text-3xl">
            {isPt
              ? "Biblioteca Visual Pro"
              : "Klinik-, Dokumentations- & Wachstums-Kits"}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isPt
              ? "Explore mapas anatômicos visuais, formulários A4 prontos, modelos de WhatsApp e artes para redes sociais."
              : "Interaktive Anatomie-Karten, druckfertige A4-Formulare, WhatsApp-Vorlagen & fertige Social-Media-Grafiken."}
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold">
          <span className="size-2 rounded-full bg-therapy" />
          <span>
            {unlockedCount}/4 {isPt ? "módulos liberados" : "Module freigeschaltet"}
          </span>
        </div>
      </header>

      {/* Visual Module Showcase Switcher (swipeable on mobile, 4-col grid on desktop) */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
        {modules.map((m) => {
          const active = tab === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setTab(m.id)}
              className={`group relative w-[210px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-2xl border text-left transition-all md:w-auto ${
                active
                  ? "border-gold ring-2 ring-gold/30 shadow-lg"
                  : "border-border bg-card hover:border-gold/50"
              }`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
                <img
                  src={m.cover}
                  alt={m.title}
                  className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                    !m.unlocked ? "brightness-75 saturate-75" : ""
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/15" />

                {/* Status pill */}
                <span
                  className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-sm ${
                    m.unlocked
                      ? "bg-emerald-600/90 text-white"
                      : "bg-black/75 text-amber-300 border border-amber-400/40"
                  }`}
                >
                  {m.unlocked ? (
                    <>
                      <Unlock className="size-2.5" />
                      <span>{isPt ? "Liberado" : "Aktiv"}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="size-2.5" />
                      <span>{isPt ? "Bloqueado" : "Gesperrt"}</span>
                    </>
                  )}
                </span>

                {/* Bottom Title on Cover */}
                <div className="absolute inset-x-3 bottom-2.5">
                  <p className="font-display text-sm font-bold leading-tight text-white">
                    {m.title}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-white/80">
                    {m.metric}
                  </p>
                </div>
              </div>
              {active ? (
                <div className="h-1 w-full bg-gold" />
              ) : (
                <div className="h-1 w-full bg-transparent" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Module Content */}
      {tab === "atlas" ? (
        hasAddon("atlas") ? (
          <AtlasModule isPt={isPt} />
        ) : (
          <LockedCard
            isPt={isPt}
            moduleKey="atlas"
            title="Visueller Behandlungs-Atlas (56 Anatomie- & Sicherheitskarten)"
            subtitle="56 illustrierte Anatomie-Karten in 9 Kapiteln mit klaren Ausschlusszonen, Red-Flag-Filter, Druckskala 1–5, Ergonomie & 72-Seiten-Druck-PDF."
            bullets={[
              "56 farbige Anatomie-Diagramme direkt in der App & als 72-S.-PDF",
              "Rote Warnzonen & Red-Flag-Filter auf einen Blick",
              "Interaktive 6-Schritte-Checkliste pro Körperregion",
            ]}
            cover="/img/downsell-1-atlas.jpg"
            unlockUrl={`${SALES_BASE}/upsell-1`}
          />
        )
      ) : null}

      {tab === "forms" ? (
        hasAddon("forms") ? (
          <FormsModule isPt={isPt} />
        ) : (
          <LockedCard
            isPt={isPt}
            moduleKey="forms"
            title="DSGVO Praxis-Formular-Kit (10 druckfertige A4-Vorlagen)"
            subtitle="Kundenstammblatt, Anamnese, Red-Flag-Screening, EU-DSGVO Art. 6 & 9, 24h-Storno-/Ausfallhonorar (§ 615 BGB), HPG-Abgrenzung, Verlaufsdoku & 10er-Karten-Pass."
            bullets={[
              "10 sofort druckbare A4-Formulare im edlen Praxis-Design",
              "Rechtskonform für DE, AT & CH (DSGVO Art. 6 & 9, § 615 BGB)",
              "Einzelvorschau, Direktdruck & Sammel-PDF enthalten",
            ]}
            cover="/img/upsell-1-klinik-paket.jpg"
            unlockUrl={`${SALES_BASE}/upsell-1`}
          />
        )
      ) : null}

      {tab === "messages" ? (
        hasAddon("messages") ? (
          <MessagesModule isPt={isPt} />
        ) : (
          <LockedCard
            isPt={isPt}
            moduleKey="messages"
            title="120 Kunden-Vorlagen für WhatsApp, SMS & E-Mail (Sie & Du)"
            subtitle="12 Praxis-Kategorien mit je 10 fertigen Nachrichten in professioneller Sie-Form UND herzlicher Du-Form — inkl. 1-Klick-Kopieren & WhatsApp-Direktstart."
            bullets={[
              "240 fertige Texte: jede Vorlage komplett in Sie-Form & Du-Form",
              "Anti-No-Show, Google-Bewertungen, Reaktivierung & Gutscheine",
              "1-Klick-Kopieren + WhatsApp-Direktstart + 27-Seiten-PDF",
            ]}
            cover="/img/downsell-2-nachrichten.jpg"
            unlockUrl={`${SALES_BASE}/upsell-2`}
          />
        )
      ) : null}

      {tab === "social" ? (
        hasAddon("social") ? (
          <SocialModule isPt={isPt} />
        ) : (
          <LockedCard
            isPt={isPt}
            moduleKey="social"
            title="Social-Media-Praxis-Kit (HWG-konform für DE/AT/CH)"
            subtitle="20 fertige 1080×1350 Beitragsgrafiken, 60 fertige Beiträge & Karussells, 30 Reels-/Story-Skripte, 90-Tage-Plan, 5 Profil-Bios & 150 DACH-Hashtags."
            bullets={[
              "20 sofort postbare 1080×1350 PNG-Grafiken im MassoPro-Stil",
              "60 HWG-konforme Beiträge & 30 Reels-/Story-Skripte",
              "Komplettes Handbuch-PDF + PNG-ZIP zum direkten Download",
            ]}
            cover="/img/upsell-2-wachstums-kit.jpg"
            unlockUrl={`${SALES_BASE}/upsell-2`}
          />
        )
      ) : null}
    </div>
  );
}

function LockedCard({
  isPt,
  moduleKey,
  title,
  subtitle,
  bullets,
  cover,
  unlockUrl,
}: {
  isPt: boolean;
  moduleKey: ProTab;
  title: string;
  subtitle: string;
  bullets: string[];
  cover: string;
  unlockUrl: string;
}) {
  return (
    <div className="space-y-5">
      {/* Main Locked Hero */}
      <div className="overflow-hidden rounded-2xl border border-gold/35 bg-surface shadow-lg">
        <div className="grid items-center gap-5 p-4 sm:p-6 md:grid-cols-[300px_1fr]">
          <div className="relative overflow-hidden rounded-xl border border-border">
            <img
              src={cover}
              alt={title}
              className="aspect-4/3 w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/80 px-3 py-1 text-[11px] font-bold text-amber-300 backdrop-blur-sm">
              <Lock className="size-3" />
              <span>{isPt ? "Módulo Pro bloqueado" : "Noch nicht freigeschaltet"}</span>
            </span>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <h2 className="text-lg font-bold leading-snug sm:text-2xl">{title}</h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {subtitle}
              </p>
            </div>

            <ul className="space-y-2">
              {bullets.map((b) => (
                <li key={b} className="flex items-start gap-2 text-xs sm:text-sm">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
                    <Check className="size-3 stroke-[3]" />
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <a
              href={unlockUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gold px-5 text-sm font-bold text-gold-foreground shadow-md transition-opacity hover:opacity-90 sm:w-auto"
            >
              <Unlock className="size-4" />
              <span>
                {isPt
                  ? "Desbloquear este módulo com oferta especial"
                  : "Jetzt mit Sonderangebot freischalten"}
              </span>
              <ExternalLink className="size-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Blurred Visual Teaser Preview */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
            <Eye className="size-3.5" />
            <span>{isPt ? "Prévia visual do conteúdo bloqueado" : "Vorschau auf die Inhalte im Modul"}</span>
          </span>
          <span className="text-[11px] text-muted-foreground">
            {isPt ? "Liberação imediata após o upgrade" : "Sofortige Freischaltung"}
          </span>
        </div>

        <div className="relative">
          {moduleKey === "social" ? (
            <div className="grid grid-cols-2 gap-3 blur-[4px] select-none pointer-events-none opacity-80 sm:grid-cols-4">
              {["01", "02", "03", "04"].map((n) => (
                <img
                  key={n}
                  src={`/img/social-posts/MassoPro_Post_${n}_DE.png`}
                  alt="Social preview"
                  className="aspect-4/5 w-full rounded-xl border border-border object-cover"
                />
              ))}
            </div>
          ) : null}

          {moduleKey === "messages" ? (
            <div className="grid gap-3 blur-[4px] select-none pointer-events-none opacity-80 sm:grid-cols-2">
              {[
                {
                  tag: "01 · ERSTKONTAKT (SIE-FORM)",
                  text: "Guten Tag [Name], vielen Dank für Ihre Anfrage! Gerne reserviere ich Ihnen einen passenden Wunschtermin für eine entspannende Behandlung...",
                },
                {
                  tag: "03 · ANTI-NO-SHOW ERINNERUNG",
                  text: "Hallo [Name], wir freuen uns auf Ihren Massagetermin morgen um [Uhrzeit]. Falls sich etwas ändert, geben Sie uns bitte bis 24h vorher Bescheid...",
                },
                {
                  tag: "07 · GOOGLE-BEWERTUNG",
                  text: "Liebe/r [Name], es war wunderbar, Sie heute in der Praxis begrüßen zu dürfen! Wenn Ihnen die Behandlung gutgetan hat, freuen wir uns riesig...",
                },
                {
                  tag: "11 · GUTSCHEIN-AKTION",
                  text: "Schenken Sie echte Erholung: Unsere beliebten Wellness-Gutscheine sind ab sofort wieder direkt abholbereit oder digital per E-Mail verfügbar...",
                },
              ].map((sample) => (
                <div
                  key={sample.tag}
                  className="rounded-2xl border border-therapy/30 bg-therapy/10 p-4"
                >
                  <p className="text-[10px] font-bold text-therapy">{sample.tag}</p>
                  <p className="mt-1.5 text-xs leading-relaxed">{sample.text}</p>
                </div>
              ))}
            </div>
          ) : null}

          {moduleKey === "forms" ? (
            <div className="grid grid-cols-2 gap-3 blur-[4px] select-none pointer-events-none opacity-80 sm:grid-cols-4">
              {["01", "02", "06", "07"].map((n) => (
                <img
                  key={n}
                  src={`/img/forms/form-${n}.jpg`}
                  alt="Form preview"
                  className="aspect-[3/4] w-full rounded-xl border border-border object-cover"
                />
              ))}
            </div>
          ) : null}

          {moduleKey === "atlas" ? (
            <div className="grid grid-cols-2 gap-3 blur-[4px] select-none pointer-events-none opacity-80 sm:grid-cols-4">
              {["10", "22", "35", "42"].map((n) => (
                <div
                  key={n}
                  className="atlas-svg-stage aspect-[4/3] rounded-xl border border-border bg-[#FAF8F4] p-2"
                  dangerouslySetInnerHTML={{ __html: atlasSvgs[n] ?? "" }}
                />
              ))}
            </div>
          ) : null}

          {/* Frosted Overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-background/45 p-4 text-center backdrop-blur-[2px]">
            <div className="grid size-12 place-items-center rounded-2xl bg-gold text-gold-foreground shadow-lg">
              <Lock className="size-5" />
            </div>
            <p className="mt-3 max-w-sm text-sm font-bold text-foreground">
              {isPt
                ? "Desbloqueie para acessar, copiar e baixar todos os arquivos"
                : "Freischalten für sofortigen Vollzugriff & alle Downloads"}
            </p>
            <a
              href={unlockUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-5 text-xs font-bold text-gold-foreground shadow hover:opacity-90"
            >
              <span>{isPt ? "Liberar acesso agora" : "Zugang jetzt freischalten"}</span>
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. ATLAS MODULE — VISUAL 56 ANATOMICAL SVG CARDS + INTERACTIVE DETAIL MODAL
 * ========================================================================== */
function AtlasModule({ isPt }: { isPt: boolean }) {
  const maps = atlasData as AtlasMapItem[];
  const [query, setQuery] = useState("");
  const [chapter, setChapter] = useState("all");
  const [activeCard, setActiveCard] = useState<AtlasMapItem | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const chapters = useMemo(
    () => Array.from(new Set(maps.map((m) => m.chapter))),
    [maps],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return maps.filter((m) => {
      if (chapter !== "all" && m.chapter !== chapter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.chapter.toLowerCase().includes(q) ||
        m.goal.toLowerCase().includes(q) ||
        m.alert.toLowerCase().includes(q) ||
        m.labels.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [maps, chapter, query]);

  const activeIdx = activeCard
    ? filtered.findIndex((m) => m.num === activeCard.num)
    : -1;

  function toggleStep(cardNum: number, stepIdx: number) {
    const key = `${cardNum}-${stepIdx}`;
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div className="space-y-5">
      {/* Visual Hero Banner */}
      <div className="overflow-hidden rounded-2xl border border-gold/30 bg-surface">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-3.5">
            <img
              src="/img/downsell-1-atlas.jpg"
              alt="Visueller Atlas"
              className="hidden size-16 shrink-0 rounded-xl border border-border object-cover sm:block"
            />
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-therapy">
                <Unlock className="size-3" />
                <span>{isPt ? "Módulo liberado · 56 diagramas" : "Freigeschaltet · 56 Bildkarten"}</span>
              </span>
              <h2 className="mt-0.5 text-base font-bold sm:text-lg">
                Visueller Behandlungs-Atlas · 56 Anatomie- & Sicherheitskarten
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {isPt
                  ? "Clique em qualquer mapa visual para abrir o diagrama ampliado, escala de pressão e checklist interativo."
                  : "Tippe auf eine Karte für das vergrößerte Anatomie-Diagramm, Druckskala, Red Flags & Checkliste."}
              </p>
            </div>
          </div>

          <a
            href="/downloads/MassoPro_Visueller_Behandlungs_Atlas_DE.pdf"
            download
            className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground hover:opacity-90 sm:w-auto"
          >
            <Download className="size-4" />
            <span>{isPt ? "Baixar PDF (72 p.)" : "Druck-PDF laden (72 S.)"}</span>
          </a>
        </div>
      </div>

      {/* Search + Swipeable Chapter Pills */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isPt
                ? "Buscar mapa por região, músculo ou alerta..."
                : "Karte nach Region, Muskel oder Red Flag suchen..."
            }
            className="h-10 w-full rounded-xl border border-border bg-surface pr-3.5 pl-10 text-sm outline-none focus:border-gold"
          />
        </div>

        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
          <button
            type="button"
            onClick={() => setChapter("all")}
            className={`shrink-0 cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
              chapter === "all"
                ? "border-gold bg-gold text-gold-foreground"
                : "border-border bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            Alle ({maps.length})
          </button>
          {chapters.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setChapter(c)}
              className={`shrink-0 cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                chapter === c
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Card Grid — EVERY card shows its anatomical SVG! */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => {
          const svg = atlasSvgs[String(m.num)];
          return (
            <article
              key={m.num}
              onClick={() => setActiveCard(m)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveCard(m);
                }
              }}
              className="card-lift group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card text-left"
            >
              {/* Visual Anatomical Diagram Thumbnail Stage */}
              <div className="relative aspect-[16/11] w-full overflow-hidden border-b border-border bg-[#FAF8F4] p-3">
                {svg ? (
                  <div
                    className="atlas-svg-stage h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                    dangerouslySetInnerHTML={{ __html: svg }}
                  />
                ) : null}

                <span className="absolute top-2.5 left-2.5 rounded-lg bg-[#0D4A38] px-2 py-0.5 font-display text-[11px] font-extrabold text-white shadow-xs">
                  #{String(m.num).padStart(2, "0")}
                </span>
                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0D4A38] shadow-xs">
                  <Clock className="size-2.5" />
                  {m.time}
                </span>
                <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-lg bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white opacity-90 backdrop-blur-xs sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                  <Eye className="size-3" />
                  <span>{isPt ? "Abrir mapa" : "Öffnen"}</span>
                </span>
              </div>

              {/* Concise Card Info */}
              <div className="flex flex-1 flex-col justify-between gap-2.5 p-4">
                <div>
                  <p className="truncate text-[10px] font-bold uppercase tracking-wider text-gold">
                    {m.chapter}
                  </p>
                  <h3 className="mt-0.5 line-clamp-2 font-display text-sm font-bold leading-snug text-foreground">
                    {m.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {m.goal}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                  <span className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {m.position}
                  </span>
                  <PressureGauge pressure={m.pressure} label={m.pressureLabel} />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Full Visual Atlas Card Modal */}
      {activeCard ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveCard(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-border bg-card shadow-2xl sm:rounded-2xl"
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <p className="truncate text-[10px] font-bold uppercase tracking-wider text-gold">
                  Kapitel {activeCard.chapter} · Karte {String(activeCard.num).padStart(2, "0")}/56
                </p>
                <h3 className="truncate font-display text-base font-bold sm:text-lg">
                  {activeCard.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCard(null)}
                aria-label="Schließen"
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-border bg-card hover:border-gold"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Scrollable Visual Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
              {/* Large Crisp Anatomical Diagram Stage */}
              <div className="overflow-hidden rounded-2xl border border-border bg-[#FAF8F4]">
                <div className="atlas-svg-stage mx-auto aspect-[16/11] max-h-[300px] w-full p-4">
                  {atlasSvgs[String(activeCard.num)] ? (
                    <div
                      className="h-full w-full"
                      dangerouslySetInnerHTML={{
                        __html: atlasSvgs[String(activeCard.num)],
                      }}
                    />
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DFD2] bg-[#F2EFE7] px-4 py-2 text-[11px] font-semibold text-[#162620]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-[#0D4A38]" />
                    Behandlungszone
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-[#C84B31]" />
                    Vorsicht / Ausschlusszone
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Gauge className="size-3.5 text-[#0D4A38]" />
                    Druck: {activeCard.pressureLabel}
                  </span>
                </div>
              </div>

              {/* Meta Chips */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-surface p-3">
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Lagerung</p>
                  <p className="mt-0.5 text-xs font-bold">{activeCard.position}</p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3">
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Druckskala</p>
                  <div className="mt-1">
                    <PressureGauge
                      pressure={activeCard.pressure}
                      label={activeCard.pressureLabel}
                    />
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3">
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Richtzeit</p>
                  <p className="mt-0.5 text-xs font-bold">{activeCard.time}</p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-foreground/90">{activeCard.goal}</p>

              {/* Landmarks */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gold">
                  Schlüsselstrukturen & Grenzen
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeCard.labels.map((lbl, idx) => (
                    <span
                      key={lbl}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium"
                    >
                      <strong className="text-gold">{idx + 1}.</strong> {lbl}
                    </span>
                  ))}
                </div>
              </div>

              {/* Contact / Direction */}
              <div className="rounded-xl border border-border bg-surface p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-gold">
                  Verlauf & Kontakt
                </p>
                <p className="mt-1 text-xs leading-relaxed sm:text-sm">{activeCard.pathText}</p>
              </div>

              {/* Interactive 6-Step Checklist */}
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-gold">
                    6-Schritte-Ablauf
                  </p>
                  <span className="text-[11px] text-muted-foreground">
                    {isPt ? "Toque para marcar" : "Zum Abhaken antippen"}
                  </span>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {activeCard.steps.map((st, idx) => {
                    const done = !!checkedSteps[`${activeCard.num}-${idx}`];
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => toggleStep(activeCard.num, idx)}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition-colors ${
                          done
                            ? "border-therapy/50 bg-therapy/15 text-foreground"
                            : "border-border bg-surface hover:border-gold/50"
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md text-[10px] font-extrabold ${
                            done
                              ? "bg-therapy text-therapy-foreground"
                              : "bg-gold/15 text-gold"
                          }`}
                        >
                          {done ? <Check className="size-3 stroke-[3]" /> : idx + 1}
                        </span>
                        <span className={done ? "line-through opacity-75" : ""}>{st}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Red Flag Warning */}
              <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-400">
                  <AlertTriangle className="size-4 shrink-0" />
                  <span>Achtung · Warnsignale (Red Flags)</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-foreground/90">
                  {activeCard.alert}
                </p>
              </div>

              <p className="rounded-xl border border-border bg-surface p-3 text-xs text-muted-foreground">
                <strong className="text-foreground">Ergonomie-Tipp:</strong> {activeCard.ergo}
              </p>
            </div>

            {/* Modal Footer Prev / Next */}
            <div className="flex items-center justify-between gap-2 border-t border-border bg-surface px-4 py-3 sm:px-6">
              <button
                type="button"
                disabled={activeIdx <= 0}
                onClick={() => activeIdx > 0 && setActiveCard(filtered[activeIdx - 1])}
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-bold disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
                <span>Vorherige</span>
              </button>
              <span className="text-xs font-semibold text-muted-foreground">
                {activeIdx + 1} / {filtered.length}
              </span>
              <button
                type="button"
                disabled={activeIdx < 0 || activeIdx >= filtered.length - 1}
                onClick={() =>
                  activeIdx >= 0 &&
                  activeIdx < filtered.length - 1 &&
                  setActiveCard(filtered[activeIdx + 1])
                }
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl bg-gold px-3 text-xs font-bold text-gold-foreground disabled:opacity-40"
              >
                <span>Nächste</span>
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 2. FORMS MODULE — REAL A4 VISUAL DOCUMENT GALLERY + PRINT LIGHTBOX
 * ========================================================================== */
function FormsModule({ isPt }: { isPt: boolean }) {
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const activeForm = previewIdx !== null ? formsData[previewIdx] : null;

  function printSingleForm(id: string, title: string) {
    const win = window.open("", "_blank", "width=850,height=1100");
    if (!win) {
      toast.error(isPt ? "Permita pop-ups para imprimir." : "Bitte Pop-ups zum Drucken erlauben.");
      return;
    }
    const imgUrl = `${window.location.origin}/img/forms/form-${id}.jpg`;
    win.document.write(`<!doctype html>
<html lang="de"><head><meta charset="utf-8"/><title>MassoPro Formular ${id} – ${title}</title>
<style>
  @page { size: A4; margin: 0; }
  html, body { margin: 0; padding: 0; background: #fff; }
  img { width: 210mm; height: 297mm; object-fit: contain; display: block; margin: 0 auto; }
</style></head>
<body><img src="${imgUrl}" onload="setTimeout(()=>window.print(),150)"/></body></html>`);
    win.document.close();
  }

  return (
    <div className="space-y-5">
      {/* Visual Hero Banner */}
      <div className="overflow-hidden rounded-2xl border border-gold/30 bg-surface">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-3.5">
            <img
              src="/img/upsell-1-klinik-paket.jpg"
              alt="DSGVO Formulare"
              className="hidden size-16 shrink-0 rounded-xl border border-border object-cover sm:block"
            />
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-therapy">
                <Unlock className="size-3" />
                <span>{isPt ? "Módulo liberado · 10 documentos A4" : "Freigeschaltet · 10 A4-Dokumente"}</span>
              </span>
              <h2 className="mt-0.5 text-base font-bold sm:text-lg">
                DSGVO Praxis-Formular-Kit · 10 druckfertige Profi-Vorlagen
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {isPt
                  ? "Clique em qualquer folha A4 para ampliar, conferir ou imprimir individualmente."
                  : "Tippe auf ein Formular für die Vollbild-Vorschau, Einzel-Druck oder lade das komplette PDF."}
              </p>
            </div>
          </div>
          <a
            href="/downloads/MassoPro_DSGVO_Praxis_Formular_Kit_DE.pdf"
            download
            className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground hover:opacity-90 sm:w-auto"
          >
            <Download className="size-4" />
            <span>{isPt ? "Baixar Kit Completo (PDF)" : "Alle 10 Formulare (PDF)"}</span>
          </a>
        </div>
      </div>

      {/* Visual A4 Document Gallery */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {formsData.map((f, idx) => (
          <article
            key={f.id}
            onClick={() => setPreviewIdx(idx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setPreviewIdx(idx);
              }
            }}
            className="card-lift group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card text-left"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-border bg-[#FAF8F4] p-2">
              <img
                src={`/img/forms/form-${f.id}.jpg`}
                alt={f.title}
                loading="lazy"
                className="h-full w-full rounded-lg border border-black/10 object-cover object-top shadow-sm transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute top-3 left-3 rounded-lg bg-[#0D4A38] px-2 py-0.5 font-display text-[10px] font-extrabold text-white shadow">
                A4 · {f.id}
              </span>
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
                <Eye className="size-3" />
                <span className="hidden sm:inline">Vorschau</span>
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-3">
              <div>
                <h3 className="line-clamp-2 font-display text-xs font-bold leading-snug text-foreground sm:text-sm">
                  {f.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                  {f.subtitle}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* A4 Document Lightbox Modal */}
      {activeForm && previewIdx !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewIdx(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-0 backdrop-blur-xs sm:items-center sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-border bg-card shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gold">
                  Formular {activeForm.id} von {formsData.length} · A4 Druckvorlage
                </p>
                <h3 className="truncate font-display text-sm font-bold sm:text-base">
                  {activeForm.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewIdx(null)}
                aria-label="Schließen"
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-border bg-card hover:border-gold"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#EDEAE2] p-3 sm:p-5">
              <img
                src={`/img/forms/form-${activeForm.id}.jpg`}
                alt={activeForm.title}
                className="mx-auto w-full max-w-[540px] rounded-xl border border-black/15 shadow-xl"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-4 py-3 sm:px-5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={previewIdx <= 0}
                  onClick={() => setPreviewIdx(previewIdx - 1)}
                  className="grid size-9 cursor-pointer place-items-center rounded-xl border border-border bg-card disabled:opacity-40"
                  aria-label="Vorheriges Formular"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={previewIdx >= formsData.length - 1}
                  onClick={() => setPreviewIdx(previewIdx + 1)}
                  className="grid size-9 cursor-pointer place-items-center rounded-xl border border-border bg-card disabled:opacity-40"
                  aria-label="Nächstes Formular"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => printSingleForm(activeForm.id, activeForm.title)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-xs font-bold hover:border-gold"
                >
                  <Printer className="size-3.5" />
                  <span>{isPt ? "Imprimir folha" : "Drucken"}</span>
                </button>
                <a
                  href="/downloads/MassoPro_DSGVO_Praxis_Formular_Kit_DE.pdf"
                  download
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gold px-3.5 text-xs font-bold text-gold-foreground hover:opacity-90"
                >
                  <Download className="size-3.5" />
                  <span>PDF</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 3. MESSAGES MODULE — WHATSAPP-STYLE CHAT BUBBLES + SIE/DU SWITCHER
 * ========================================================================== */
function MessagesModule({ isPt }: { isPt: boolean }) {
  const [tone, setTone] = useState<"sie" | "du">("sie");
  const [catId, setCatId] = useState<string>(messagesData[0].id);
  const [q, setQ] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const visible = useMemo(() => {
    const query = q.trim().toLowerCase();
    const cats = query
      ? messagesData
      : messagesData.filter((c) => c.id === catId);
    return cats.flatMap((c) =>
      c.items
        .filter((it) => {
          if (!query) return true;
          return (
            it.sie.toLowerCase().includes(query) ||
            it.du.toLowerCase().includes(query) ||
            c.name.toLowerCase().includes(query)
          );
        })
        .map((it) => ({ ...it, catName: c.name })),
    );
  }, [catId, q]);

  function copyMsg(num: number, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(num);
    toast.success(isPt ? "Mensagem copiada!" : "Nachricht in Zwischenablage kopiert!");
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-5">
      {/* Visual Hero Banner */}
      <div className="overflow-hidden rounded-2xl border border-gold/30 bg-surface">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-3.5">
            <img
              src="/img/downsell-2-nachrichten.jpg"
              alt="120 Kunden-Vorlagen"
              className="hidden size-16 shrink-0 rounded-xl border border-border object-cover sm:block"
            />
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-therapy">
                <Unlock className="size-3" />
                <span>240 Varianten · Sie & Du</span>
              </span>
              <h2 className="mt-0.5 text-base font-bold sm:text-lg">
                120 Kunden-Vorlagen für WhatsApp, SMS & E-Mail
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {isPt
                  ? "Alterne Sie/Du e copie ou abra direto no WhatsApp com 1 clique."
                  : "Wähle Sie-Form oder Du-Form, kopiere mit 1 Klick oder starte direkt in WhatsApp."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-border bg-card p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setTone("sie")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 transition-colors ${
                  tone === "sie" ? "bg-gold text-gold-foreground" : "text-muted-foreground"
                }`}
              >
                Sie-Form
              </button>
              <button
                type="button"
                onClick={() => setTone("du")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 transition-colors ${
                  tone === "du" ? "bg-gold text-gold-foreground" : "text-muted-foreground"
                }`}
              >
                Du-Form
              </button>
            </div>
            <a
              href="/downloads/MassoPro_120_Kunden_Vorlagen_DE.pdf"
              download
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground hover:opacity-90"
            >
              <Download className="size-4" />
              <span>PDF (27 S.)</span>
            </a>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={
            isPt
              ? "Buscar nas 120 mensagens (ex: Gutschein, Termin, Bewertung)..."
              : "Alle 120 Vorlagen durchsuchen (z. B. Gutschein, Erinnerung, Absage)..."
          }
          className="h-10 w-full rounded-xl border border-border bg-surface pr-3.5 pl-10 text-sm outline-none focus:border-gold"
        />
      </div>

      {/* Swipeable Category Pills */}
      {!q.trim() ? (
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
          {messagesData.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCatId(c.id)}
              className={`shrink-0 cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                catId === c.id
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.id}. {c.name}
            </button>
          ))}
        </div>
      ) : null}

      {/* WhatsApp Chat Bubble Cards */}
      <div className="grid gap-3.5 md:grid-cols-2">
        {visible.map((m) => {
          const txt = tone === "sie" ? m.sie : m.du;
          const waUrl = `https://wa.me/?text=${encodeURIComponent(txt)}`;
          return (
            <div
              key={m.n}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-gold">VORLAGE #{String(m.n).padStart(3, "0")}</span>
                  <span className="rounded-full bg-therapy/15 px-2.5 py-0.5 text-[10px] uppercase text-therapy">
                    {tone === "sie" ? "Sie-Form" : "Du-Form"}
                  </span>
                </div>

                {/* Chat Bubble */}
                <div className="relative rounded-2xl rounded-tl-sm border border-therapy/25 bg-therapy/10 p-3.5">
                  <p className="text-xs leading-relaxed text-foreground sm:text-sm">{txt}</p>
                  <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-therapy">
                    <span>WhatsApp / SMS</span>
                    <CheckCheck className="size-3.5" />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => copyMsg(m.n, txt)}
                  className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gold/15 px-3 text-xs font-bold text-gold hover:bg-gold/25"
                >
                  {copiedId === m.n ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  <span>{copiedId === m.n ? "Kopiert!" : "Kopieren"}</span>
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-therapy/40 bg-therapy/15 px-3 text-xs font-bold text-therapy hover:bg-therapy/25"
                >
                  <span>WhatsApp</span>
                  <ExternalLink className="size-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. SOCIAL MODULE — VISUAL GALLERY FIRST + LIGHTBOX + THUMBNAILED POSTS
 * ========================================================================== */
function SocialModule({ isPt }: { isPt: boolean }) {
  const [sub, setSub] = useState<"graphics" | "posts" | "reels" | "bios">("graphics");
  const [lightboxGraphic, setLightboxGraphic] = useState<{
    num: string;
    tag: string;
    title: string;
  } | null>(null);

  function copyText(txt: string) {
    navigator.clipboard.writeText(txt);
    toast.success(isPt ? "Texto copiado!" : "Text kopiert!");
  }

  return (
    <div className="space-y-5">
      {/* Visual Hero Banner */}
      <div className="overflow-hidden rounded-2xl border border-gold/30 bg-surface">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-3.5">
            <img
              src="/img/upsell-2-wachstums-kit.jpg"
              alt="Social Media Kit"
              className="hidden size-16 shrink-0 rounded-xl border border-border object-cover sm:block"
            />
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-therapy">
                <Unlock className="size-3" />
                <span>100 % HWG-konform · DE/AT/CH</span>
              </span>
              <h2 className="mt-0.5 text-base font-bold sm:text-lg">
                Social-Media-Praxis-Kit
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                20 deutsche 1080×1350 Grafiken, 60 Beiträge, 30 Reels-/Story-Skripte, 5 Bios & DACH-Hashtags.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/downloads/MassoPro_20_Social_Media_Grafiken_DE.zip"
              download
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground hover:opacity-90 sm:flex-initial"
            >
              <ImageIcon className="size-4" />
              <span>20 PNGs (ZIP)</span>
            </a>
            <a
              href="/downloads/MassoPro_Social_Media_Praxis_Kit_DE.pdf"
              download
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 text-xs font-bold text-gold hover:bg-gold/20 sm:flex-initial"
            >
              <Download className="size-4" />
              <span>Handbuch PDF</span>
            </a>
          </div>
        </div>
      </div>

      {/* Swipeable Sub-Tabs */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
        {(
          [
            ["graphics", "20 Grafiken (1080×1350)"],
            ["posts", "60 Beiträge"],
            ["reels", "30 Reels & Stories"],
            ["bios", "5 Bios & Hashtags"],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSub(k)}
            className={`shrink-0 cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              sub === k
                ? "border-gold bg-gold text-gold-foreground"
                : "border-border bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* 20 Visual Graphics Gallery */}
      {sub === "graphics" ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {socialData.graphics.map((g) => {
            const imgPath = `/img/social-posts/MassoPro_Post_${g.num}_DE.png`;
            return (
              <div
                key={g.num}
                className="card-lift group overflow-hidden rounded-2xl border border-border bg-card"
              >
                <button
                  type="button"
                  onClick={() => setLightboxGraphic(g)}
                  className="relative block aspect-4/5 w-full cursor-pointer overflow-hidden"
                >
                  <img
                    src={imgPath}
                    alt={g.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
                    <Eye className="size-3" />
                    <span>Zoom</span>
                  </span>
                </button>
                <div className="flex items-center justify-between gap-2 p-2.5 sm:p-3">
                  <span className="truncate text-[11px] font-bold sm:text-xs">
                    #{g.num} {g.tag}
                  </span>
                  <a
                    href={imgPath}
                    download={`MassoPro_Post_${g.num}_DE.png`}
                    className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg bg-gold/15 px-2 text-[11px] font-bold text-gold hover:bg-gold/25"
                  >
                    <Download className="size-3" />
                    <span>PNG</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* 60 Posts Paired with Matching Visual Thumbnail */}
      {sub === "posts" ? (
        <div className="grid gap-3.5 md:grid-cols-2">
          {socialData.posts.map((p) => {
            const thumbNum = String(((p.id - 1) % 20) + 1).padStart(2, "0");
            const thumbPath = `/img/social-posts/MassoPro_Post_${thumbNum}_DE.png`;
            return (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={thumbPath}
                    alt={p.headline}
                    loading="lazy"
                    className="aspect-4/5 w-16 shrink-0 rounded-lg border border-border object-cover sm:w-20"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-bold text-gold">
                      <span>#{String(p.id).padStart(2, "0")} · {p.pillar}</span>
                      <span className="rounded bg-card px-1.5 py-0.5 text-muted-foreground">
                        {p.format}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold leading-snug">{p.headline}</h3>
                  </div>
                </div>

                <p className="whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                  {p.caption}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                  <span className="text-[11px] font-semibold text-gold">CTA: {p.cta}</span>
                  <button
                    type="button"
                    onClick={() => copyText(`${p.headline}\n\n${p.caption}`)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-gold/15 px-3 text-xs font-bold text-gold hover:bg-gold/25"
                  >
                    <Copy className="size-3.5" />
                    <span>Kopieren</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {sub === "reels" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {socialData.reels.map((r) => (
            <div key={r.id} className="space-y-2 rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-gold">
                <span>SKRIPT #{String(r.id).padStart(2, "0")}</span>
                <span className="rounded-full bg-gold/10 px-2 py-0.5 text-[10px]">
                  {r.id <= 10 ? "REEL (15–30 SEK.)" : "INSTAGRAM STORY"}
                </span>
              </div>
              <h3 className="text-sm font-bold">{r.title}</h3>
              <p className="text-xs">
                <strong className="text-foreground">Hook:</strong>{" "}
                <span className="text-muted-foreground">{r.hook}</span>
              </p>
              <p className="text-xs">
                <strong className="text-foreground">Ablauf:</strong>{" "}
                <span className="text-muted-foreground">{r.body}</span>
              </p>
              <p className="text-xs font-semibold text-gold">CTA: {r.cta}</p>
            </div>
          ))}
        </div>
      ) : null}

      {sub === "bios" ? (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            {socialData.bios.map((b, idx) => (
              <div key={idx} className="space-y-3 rounded-2xl border border-border bg-surface p-4">
                <p className="text-[11px] font-bold text-gold">BIO-VARIANTE 0{idx + 1}</p>
                <p className="whitespace-pre-line text-sm leading-relaxed">{b}</p>
                <button
                  type="button"
                  onClick={() => copyText(b)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-gold/15 px-3 text-xs font-bold text-gold"
                >
                  <Copy className="size-3.5" />
                  <span>Bio kopieren</span>
                </button>
              </div>
            ))}
          </div>
          <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
            <h3 className="text-sm font-bold">Lokale DACH-Hashtag-Sets</h3>
            {Object.entries(socialData.hashtags).map(([group, tags]) => (
              <div key={group} className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase text-gold">{group}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(tags as string[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => copyText(t)}
                      className="cursor-pointer rounded-full border border-border bg-card px-2.5 py-1 text-xs hover:border-gold"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Social Graphic Lightbox */}
      {lightboxGraphic ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxGraphic(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
              <p className="truncate text-xs font-bold">
                #{lightboxGraphic.num} · {lightboxGraphic.tag}
              </p>
              <button
                type="button"
                onClick={() => setLightboxGraphic(null)}
                className="grid size-8 cursor-pointer place-items-center rounded-lg bg-card"
              >
                <X className="size-4" />
              </button>
            </div>
            <img
              src={`/img/social-posts/MassoPro_Post_${lightboxGraphic.num}_DE.png`}
              alt={lightboxGraphic.title}
              className="aspect-4/5 w-full object-cover"
            />
            <div className="flex items-center justify-between gap-2 bg-surface p-3.5">
              <span className="text-xs text-muted-foreground">1080 × 1350 px · PNG</span>
              <a
                href={`/img/social-posts/MassoPro_Post_${lightboxGraphic.num}_DE.png`}
                download={`MassoPro_Post_${lightboxGraphic.num}_DE.png`}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground"
              >
                <Download className="size-3.5" />
                <span>PNG herunterladen</span>
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
