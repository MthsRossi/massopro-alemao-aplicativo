import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookMarked,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  Image as ImageIcon,
  Lock,
  MessageSquareText,
  Search,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useMassoPro } from "../hooks/useMassoPro";
import atlasData from "../data/atlas_de.json";
import formsData from "../data/forms_de.json";
import messagesData from "../data/messages_de.json";
import socialData from "../data/social_de.json";

type ProTab = "atlas" | "forms" | "messages" | "social";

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

const SALES_BASE = "https://massopro-massageablaeufe.vercel.app";

export function ProKitPage() {
  const { isPt, hasAddon } = useMassoPro();
  const [tab, setTab] = useState<ProTab>("atlas");

  const tabs: Array<{
    id: ProTab;
    label: string;
    badge: string;
    icon: typeof BookMarked;
    unlocked: boolean;
  }> = [
    {
      id: "atlas",
      label: isPt ? "Atlas Visual (56 Mapas)" : "Visueller Atlas (56)",
      badge: "PDF + App",
      icon: BookMarked,
      unlocked: hasAddon("atlas"),
    },
    {
      id: "forms",
      label: isPt ? "Formulários DSGVO (10)" : "DSGVO Formulare (10)",
      badge: "Druckfertig",
      icon: FileCheck2,
      unlocked: hasAddon("forms"),
    },
    {
      id: "messages",
      label: isPt ? "120 Mensagens (Sie/Du)" : "120 Kunden-Vorlagen",
      badge: "Sie & Du",
      icon: MessageSquareText,
      unlocked: hasAddon("messages"),
    },
    {
      id: "social",
      label: isPt ? "Kit Social Media DE" : "Social-Media-Kit",
      badge: "60+30+20",
      icon: Sparkles,
      unlocked: hasAddon("social"),
    },
  ];

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-bold tracking-wider text-gold uppercase">
          <Sparkles className="size-3.5" />
          <span>{isPt ? "Módulos Pro & Upsells" : "MassoPro Pro-Erweiterungen"}</span>
        </div>
        <h1 className="text-2xl font-bold sm:text-3xl">
          {isPt
            ? "Biblioteca Pro: Atlas, DSGVO, Mensagens & Marketing"
            : "Klinik-, Dokumentations- & Praxis-Wachstums-Kits"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isPt
            ? "Acesse interativamente ou baixe os PDFs profissionais em alemão de cada extensão liberada na sua conta."
            : "Nutze alle freigeschalteten Profi-Module direkt interaktiv in der App oder lade die druckfertigen PDFs herunter."}
        </p>
      </header>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors ${
                active
                  ? "bg-gold text-gold-foreground"
                  : "text-muted-foreground hover:bg-card hover:text-foreground"
              }`}
            >
              {t.unlocked ? (
                <Icon className="size-4" />
              ) : (
                <Lock className="size-3.5 opacity-75" />
              )}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "atlas" ? (
        hasAddon("atlas") ? (
          <AtlasModule isPt={isPt} />
        ) : (
          <LockedCard
            isPt={isPt}
            title="Visueller Behandlungs-Atlas (56 Anatomie- & Sicherheitskarten)"
            subtitle="56 illustrierte Karten in 9 Kapiteln mit klaren Ausschlusszonen, Red-Flag-Filter, Druckskala, Ergonomie und 4 Druckvorlagen (72-Seiten-PDF + App)."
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
            title="DSGVO Praxis-Formular-Kit (10 druckfertige Profi-Vorlagen)"
            subtitle="Kundenstammblatt, Anamnese, Red-Flag-Screening, EU-DSGVO Art. 6 & 9, 24h-Storno-/Ausfallhonorar (§ 615 BGB), HPG-Abgrenzung, Verlaufsdoku & 10er-Karten-Pass."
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
            title="120 Kunden-Vorlagen für WhatsApp, SMS & E-Mail (Sie & Du)"
            subtitle="12 Kategorien mit je 10 fertigen Nachrichten in professioneller Sie-Form UND herzlicher Du-Form — inkl. 1-Klick-Kopieren & WhatsApp-Direktstart."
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
            title="Social-Media-Praxis-Kit (HWG-konform für DE/AT/CH)"
            subtitle="60 fertige Beiträge & Karussells, 30 Reels-/Story-Skripte, 90-Tage-Plan, 5 Profil-Bios, 150 DACH-Hashtags & 20 fertige 1080×1350 Beitragsgrafiken."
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
  title,
  subtitle,
  cover,
  unlockUrl,
}: {
  isPt: boolean;
  title: string;
  subtitle: string;
  cover: string;
  unlockUrl: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gold/30 bg-surface">
      <div className="grid items-center gap-6 p-6 md:grid-cols-[280px_1fr]">
        <img
          src={cover}
          alt={title}
          className="aspect-4/3 w-full rounded-xl border border-border object-cover"
        />
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold">
            <Lock className="size-3.5" />
            {isPt ? "Extensão Pro disponível" : "Pro-Erweiterung noch nicht freigeschaltet"}
          </span>
          <h2 className="text-xl font-bold">{title}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
          <a
            href={unlockUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-5 text-sm font-bold text-gold-foreground transition-opacity hover:opacity-90"
          >
            <span>{isPt ? "Ver oferta especial de upgrade" : "Sonderangebot zum Freischalten ansehen"}</span>
            <ExternalLink className="size-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

function AtlasModule({ isPt }: { isPt: boolean }) {
  const maps = atlasData as AtlasMapItem[];
  const [query, setQuery] = useState("");
  const [chapter, setChapter] = useState("all");
  const [selected, setSelected] = useState<AtlasMapItem | null>(maps[0] ?? null);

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
        m.alert.toLowerCase().includes(q)
      );
    });
  }, [maps, chapter, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/30 bg-surface p-5">
        <div>
          <h2 className="text-lg font-bold">
            Visueller Behandlungs-Atlas · 56 Anatomie- & Sicherheitskarten
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {isPt
              ? "Versão interativa + PDF completo de 72 páginas em alta resolução pronto para imprimir."
              : "72-Seiten-Praxis-Atlas inkl. Red-Flag-Filter, Ergonomie, Checklisten, Körperkarte & Kurz-Index."}
          </p>
        </div>
        <a
          href="/downloads/MassoPro_Visueller_Behandlungs_Atlas_DE.pdf"
          download
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground hover:opacity-90"
        >
          <Download className="size-4" />
          <span>{isPt ? "Baixar PDF (72 páginas)" : "Vollständiges PDF laden (72 S.)"}</span>
        </a>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isPt ? "Buscar mapa por região ou alerta..." : "Karte nach Region, Muskel oder Warnsignal suchen..."
            }
            className="h-10 w-full rounded-xl border border-border bg-surface pr-3 pl-9 text-sm outline-none focus:border-gold"
          />
        </div>
        <select
          value={chapter}
          onChange={(e) => setChapter(e.target.value)}
          className="h-10 rounded-xl border border-border bg-surface px-3 text-xs font-semibold outline-none focus:border-gold"
        >
          <option value="all">Alle 9 Kapitel (56 Karten)</option>
          {chapters.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <div className="max-h-[560px] space-y-1.5 overflow-y-auto rounded-2xl border border-border bg-surface p-2">
          {filtered.map((m) => (
            <button
              key={m.num}
              type="button"
              onClick={() => setSelected(m)}
              className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                selected?.num === m.num
                  ? "bg-gold/15 text-foreground"
                  : "hover:bg-card text-muted-foreground"
              }`}
            >
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-gold/20 text-[11px] font-extrabold text-gold">
                {String(m.num).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground">{m.title}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {m.position} · {m.pressureLabel} · {m.time}
                </p>
              </div>
            </button>
          ))}
        </div>

        {selected ? (
          <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-gold uppercase">
                  Kapitel {selected.chapter}
                </p>
                <h3 className="mt-1 text-xl font-bold">
                  Karte {String(selected.num).padStart(2, "0")} — {selected.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{selected.goal}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-lg border border-border bg-card px-2.5 py-1 font-semibold">
                  Lagerung: {selected.position}
                </span>
                <span className="rounded-lg border border-gold/40 bg-gold/10 px-2.5 py-1 font-semibold text-gold">
                  Druck: {selected.pressureLabel}
                </span>
                <span className="rounded-lg border border-border bg-card px-2.5 py-1 font-semibold">
                  {selected.time}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold tracking-wider text-gold uppercase">
                Schlüsselstrukturen & Grenzen
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.labels.map((lbl, idx) => (
                  <span
                    key={lbl}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium"
                  >
                    <strong className="text-gold">{idx + 1}.</strong> {lbl}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card/70 p-4">
              <p className="text-xs font-bold tracking-wider text-gold uppercase">
                Verlauf & Kontakt
              </p>
              <p className="mt-1 text-sm">{selected.pathText}</p>
            </div>

            <div>
              <p className="text-xs font-bold tracking-wider text-gold uppercase">
                6-Schritte-Ablauf
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {selected.steps.map((st, idx) => (
                  <div
                    key={st}
                    className="flex items-start gap-2 rounded-xl border border-border bg-card p-3 text-xs"
                  >
                    <span className="font-extrabold text-gold">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{st}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-red-400 uppercase">
                <AlertTriangle className="size-4" />
                <span>Achtung · Warnsignale (Red Flags)</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-foreground/90">
                {selected.alert}
              </p>
            </div>

            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">Ergonomie:</strong> {selected.ergo}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function FormsModule({ isPt }: { isPt: boolean }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/30 bg-surface p-5">
        <div>
          <h2 className="text-lg font-bold">
            DSGVO Praxis-Formular-Kit · 10 druckfertige Profi-Vorlagen
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {isPt
              ? "Adaptado 100% à Alemanha/UE (EU-DSGVO Art. 6 & 9, § 615 BGB No-Show e HPG)."
              : "Sofort ausdruckbar im A4-Format — inkl. EU-DSGVO Art. 6 & 9, 24h-Stornoschutz (§ 615 BGB) & HPG-Abgrenzung."}
          </p>
        </div>
        <a
          href="/downloads/MassoPro_DSGVO_Praxis_Formular_Kit_DE.pdf"
          download
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground hover:opacity-90"
        >
          <Download className="size-4" />
          <span>{isPt ? "Baixar Kit Completo (PDF)" : "Alle 10 Formulare laden (PDF)"}</span>
        </a>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {formsData.map((f) => (
          <div
            key={f.id}
            className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-4"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold/15 text-xs font-extrabold text-gold">
              {f.id}
            </span>
            <div>
              <p className="text-sm font-bold">{f.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{f.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/30 bg-surface p-5">
        <div>
          <h2 className="text-lg font-bold">
            120 Kunden-Vorlagen für WhatsApp, SMS & E-Mail
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {isPt
              ? "Alterne entre formal (Sie) e informal (Du) e copie com 1 clique ou abra direto no WhatsApp."
              : "Wähle Sie-Form oder Du-Form, kopiere mit 1 Klick oder öffne direkt in WhatsApp."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-border bg-card p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setTone("sie")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 ${
                tone === "sie" ? "bg-gold text-gold-foreground" : "text-muted-foreground"
              }`}
            >
              Sie-Form
            </button>
            <button
              type="button"
              onClick={() => setTone("du")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 ${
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

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={
            isPt
              ? "Buscar nas 120 mensagens (ex: Gutschein, Termin, Bewertung)..."
              : "Alle 120 Vorlagen durchsuchen (z. B. Gutschein, Erinnerung, Absage, Bewertung)..."
          }
          className="h-10 w-full rounded-xl border border-border bg-surface pr-3 pl-9 text-sm outline-none focus:border-gold"
        />
      </div>

      {!q.trim() ? (
        <div className="flex flex-wrap gap-1.5">
          {messagesData.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCatId(c.id)}
              className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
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

      <div className="grid gap-3 md:grid-cols-2">
        {visible.map((m) => {
          const txt = tone === "sie" ? m.sie : m.du;
          const waUrl = `https://wa.me/?text=${encodeURIComponent(txt)}`;
          return (
            <div
              key={m.n}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-gold">
                  <span>VORLAGE #{String(m.n).padStart(3, "0")}</span>
                  <span className="uppercase">{tone === "sie" ? "Sie-Form" : "Du-Form"}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed">{txt}</p>
              </div>
              <div className="flex items-center gap-2 border-t border-border/60 pt-3">
                <button
                  type="button"
                  onClick={() => copyMsg(m.n, txt)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-gold/15 px-3 text-xs font-bold text-gold hover:bg-gold/25"
                >
                  {copiedId === m.n ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  <span>{copiedId === m.n ? "Kopiert!" : "Kopieren"}</span>
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold hover:border-gold"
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

function SocialModule({ isPt }: { isPt: boolean }) {
  const [sub, setSub] = useState<"posts" | "reels" | "graphics" | "bios">("posts");

  function copyText(txt: string) {
    navigator.clipboard.writeText(txt);
    toast.success(isPt ? "Texto copiado!" : "Text kopiert!");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/30 bg-surface p-5">
        <div>
          <h2 className="text-lg font-bold">
            Social-Media-Praxis-Kit (DE · 100 % HWG-konform)
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            60 fertige Beiträge, 30 Reels-/Story-Skripte, 90-Tage-Plan, 5 Bios, DACH-Hashtags & 20 deutsche 1080×1350 Grafiken.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/downloads/MassoPro_Social_Media_Praxis_Kit_DE.pdf"
            download
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground hover:opacity-90"
          >
            <Download className="size-4" />
            <span>Handbuch PDF</span>
          </a>
          <a
            href="/downloads/MassoPro_20_Social_Media_Grafiken_DE.zip"
            download
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 text-xs font-bold text-gold hover:bg-gold/20"
          >
            <ImageIcon className="size-4" />
            <span>20 PNGs (ZIP)</span>
          </a>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["posts", "60 Fertige Beiträge"],
            ["reels", "30 Reels & Stories"],
            ["graphics", "20 Deutsche Grafiken (1080×1350)"],
            ["bios", "5 Bios & Hashtags"],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSub(k)}
            className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold ${
              sub === k
                ? "border-gold bg-gold/15 text-gold"
                : "border-border bg-surface text-muted-foreground"
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {sub === "posts" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {socialData.posts.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-gold">
                  <span>BEITRAG #{String(p.id).padStart(2, "0")} · {p.pillar}</span>
                  <span>{p.format}</span>
                </div>
                <h3 className="mt-1.5 text-sm font-bold">{p.headline}</h3>
                <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                  {p.caption}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-border/60 pt-3">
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
          ))}
        </div>
      ) : null}

      {sub === "reels" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {socialData.reels.map((r) => (
            <div key={r.id} className="space-y-2 rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-gold">
                <span>SKRIPT #{String(r.id).padStart(2, "0")}</span>
                <span>{r.id <= 10 ? "REEL (15–30 SEK.)" : "INSTAGRAM STORY"}</span>
              </div>
              <h3 className="text-sm font-bold">{r.title}</h3>
              <p className="text-xs"><strong className="text-foreground">Hook:</strong> <span className="text-muted-foreground">{r.hook}</span></p>
              <p className="text-xs"><strong className="text-foreground">Ablauf:</strong> <span className="text-muted-foreground">{r.body}</span></p>
              <p className="text-xs font-semibold text-gold">CTA: {r.cta}</p>
            </div>
          ))}
        </div>
      ) : null}

      {sub === "graphics" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {socialData.graphics.map((g) => {
            const imgPath = `/img/social-posts/MassoPro_Post_${g.num}_DE.png`;
            return (
              <div
                key={g.num}
                className="overflow-hidden rounded-2xl border border-border bg-surface"
              >
                <img
                  src={imgPath}
                  alt={g.title}
                  loading="lazy"
                  className="aspect-4/5 w-full object-cover"
                />
                <div className="flex items-center justify-between p-3">
                  <span className="truncate text-xs font-bold">#{g.num} {g.tag}</span>
                  <a
                    href={imgPath}
                    download={`MassoPro_Post_${g.num}_DE.png`}
                    className="inline-flex h-7 items-center gap-1 rounded-lg bg-gold/15 px-2.5 text-[11px] font-bold text-gold hover:bg-gold/25"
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
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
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
    </div>
  );
}
