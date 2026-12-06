import { useMemo, useState } from "react";
import {
  BookOpen,
  CreditCard,
  Gift,
  Heart,
  Home,
  Languages,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  Moon,
  PlayCircle,
  Search,
  Shield,
  Sparkles,
  Sun,
  Unlock,
  X,
} from "lucide-react";
import { useMassoPro, useSequences, useVideos } from "./hooks/useMassoPro";
import { LoginScreen } from "./components/LoginScreen";
import { SetPasswordScreen } from "./components/SetPasswordScreen";
import { SubscriptionExpiredScreen } from "./components/SubscriptionExpiredScreen";
import { CatalogView } from "./components/CatalogView";
import { SequenceCard } from "./components/SequenceCard";
import { SequenceModal } from "./components/SequenceModal";
import { VideosPage } from "./pages/VideosPage";
import { BonusPage } from "./pages/BonusPage";
import { ProKitPage, type ProTab } from "./pages/ProKitPage";
import { AboPage } from "./pages/AboPage";
import { AdminPage } from "./pages/AdminPage";
import { getCoverForSequence, type Sequencia } from "./lib/types";
import { translateCategory } from "./lib/adminI18n";

type NavKey =
  | "start"
  | "sitzungen"
  | "kategorien"
  | "favoriten"
  | "videos"
  | "boni"
  | "prokit"
  | "abo"
  | "admin";

export function App() {
  const {
    ready,
    session,
    accessLoading,
    premium,
    admin,
    signOut,
    favorites,
    search,
    setSearch,
    theme,
    toggleTheme,
    isPt,
    toggleLang,
    hasAddon,
    recoveryMode,
    clearRecoveryMode,
  } = useMassoPro();

  const [nav, setNav] = useState<NavKey>(() => {
    if (typeof window !== "undefined") {
      const tab = new URLSearchParams(window.location.search).get("tab");
      if (tab === "pro-kit" || tab === "prokit") return "prokit";
    }
    return "start";
  });
  const [proTab, setProTab] = useState<ProTab>("atlas");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [setPasswordMode, setSetPasswordMode] = useState(() =>
    typeof window !== "undefined"
      ? window.location.pathname.includes("passwort-setzen")
      : false,
  );
  const [openSequence, setOpenSequence] = useState<Sequencia | null>(null);

  const { data: allSequences = [], isLoading: seqLoading } = useSequences();
  const { data: videos = [] } = useVideos();

  const coreSequences = useMemo(
    () => allSequences.filter((s) => !s.bonus),
    [allSequences],
  );
  const favoriteSequences = useMemo(
    () => allSequences.filter((s) => favorites.includes(s.id)),
    [allSequences, favorites],
  );

  const categorySummary = useMemo(() => {
    const map = new Map<string, { name: string; count: number; sample: Sequencia }>();
    for (const s of allSequences) {
      const existing = map.get(s.categoria);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(s.categoria, { name: s.categoria, count: 1, sample: s });
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [allSequences]);

  if (!ready || accessLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        {isPt ? "Carregando MassoPro..." : "MassoPro wird geladen..."}
      </div>
    );
  }

  if ((setPasswordMode || recoveryMode) && session) {
    return (
      <SetPasswordScreen
        onDone={() => {
          setSetPasswordMode(false);
          clearRecoveryMode();
        }}
      />
    );
  }

  if (!session) {
    return <LoginScreen />;
  }

  if (!premium && !admin) {
    return <SubscriptionExpiredScreen />;
  }

  const navItems: Array<{ key: NavKey; label: string; icon: typeof Home }> = [
    { key: "start", label: isPt ? "Visão Geral" : "Übersicht", icon: Home },
    { key: "sitzungen", label: isPt ? "Sequências" : "Massageabläufe", icon: BookOpen },
    { key: "kategorien", label: isPt ? "Categorias" : "Kategorien", icon: LayoutGrid },
    {
      key: "favoriten",
      label: isPt ? `Favoritos (${favorites.length})` : `Favoriten (${favorites.length})`,
      icon: Heart,
    },
    { key: "videos", label: isPt ? "Videoaulas" : "Videokurse", icon: PlayCircle },
    { key: "boni", label: isPt ? "Bônus Práticos" : "Praxis-Boni", icon: Gift },
    { key: "prokit", label: isPt ? "Módulos Pro" : "Pro-Erweiterungen", icon: Sparkles },
    { key: "abo", label: isPt ? "Meu Acesso" : "Mein Abo", icon: CreditCard },
    ...(admin ? [{ key: "admin" as NavKey, label: "Admin", icon: Shield }] : []),
  ];

  function go(key: NavKey, category = "") {
    setSelectedCategory(category);
    setNav(key);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goProTab(targetTab: ProTab) {
    setProTab(targetTab);
    go("prokit");
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface p-4 md:flex">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <span className="grid size-9 place-items-center rounded-xl bg-gold font-display text-base font-extrabold text-gold-foreground">
            M
          </span>
          <div>
            <p className="font-display text-lg font-bold leading-none">
              Masso<span className="text-gold">Pro</span>
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {isPt ? "Biblioteca Prática" : "Praxis-Bibliothek"}
            </p>
          </div>
        </div>

        <nav className="mt-6 flex-1 space-y-1">
          {navItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => go(key)}
              className={`flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                nav === key
                  ? "bg-gold/15 font-semibold text-gold"
                  : "text-muted-foreground hover:bg-card hover:text-foreground"
              }`}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </nav>

        <div className="border-t border-border pt-3 text-xs text-muted-foreground">
          <p className="truncate px-2">{session.user.email}</p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 md:hidden"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-72 flex-col bg-surface p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-bold">
                Masso<span className="text-gold">Pro</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="grid size-9 place-items-center rounded-xl bg-card"
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="mt-5 space-y-1">
              {navItems.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => go(key)}
                  className={`flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium ${
                    nav === key
                      ? "bg-gold/15 font-semibold text-gold"
                      : "text-muted-foreground hover:bg-card"
                  }`}
                >
                  <Icon className="size-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={isPt ? "Abrir menu" : "Menü öffnen"}
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-surface md:hidden"
            >
              <Menu className="size-5" />
            </button>

            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (nav === "start" && e.target.value.trim()) setNav("sitzungen");
                }}
                placeholder={
                  isPt
                    ? "Buscar protocolo ou técnica..."
                    : "Ablauf, Region oder Ziel suchen..."
                }
                className="h-10 w-full rounded-xl border border-border bg-surface pr-3 pl-9 text-sm text-foreground outline-none focus:border-gold"
              />
            </div>

            {admin ? (
              <button
                type="button"
                onClick={toggleLang}
                title={
                  isPt
                    ? "Voltar para Alemão (visão do cliente)"
                    : "Traduzir todo o aplicativo para Português (somente Admin)"
                }
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-gold/50 bg-gold/15 px-3 text-xs font-bold text-gold hover:bg-gold/25"
              >
                <Languages className="size-4" />
                <span>{isPt ? "PT (Admin)" : "DE → PT"}</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isPt ? "Alternar tema claro/escuro" : "Design wechseln"}
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-border bg-surface text-foreground hover:border-gold"
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            <button
              type="button"
              onClick={signOut}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-muted-foreground hover:border-gold hover:text-foreground"
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">{isPt ? "Sair" : "Abmelden"}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-7 md:pb-8 lg:px-8">
          {nav === "start" ? (
            <div className="space-y-8">
              <section className="overflow-hidden rounded-2xl border border-gold/25 bg-gradient-to-br from-surface via-card to-surface p-5 sm:p-7">
                <div className="grid items-center gap-6 lg:grid-cols-[1.25fr_0.75fr]">
                  <div>
                    <p className="text-xs font-bold tracking-widest text-gold uppercase">
                      {isPt ? "Bem-vindo ao MassoPro (Modo Admin PT)" : "Willkommen bei MassoPro"}
                    </p>
                    <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">
                      {isPt
                        ? "Sua biblioteca digital de massagem está pronta."
                        : "Deine digitale Massage-Bibliothek ist einsatzbereit."}
                    </h1>
                    <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {isPt
                        ? `Acesse todos os ${allSequences.length} protocolos em alemão, ${videos.length} videoaulas alemãs e os 4 bônus interativos.`
                        : `Greife sofort auf alle ${allSequences.length} professionellen Massageabläufe, ${videos.length} Technik-Videokurse sowie deine interaktiven Praxis-Boni zu.`}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => go("sitzungen")}
                        className="cursor-pointer rounded-xl border border-border bg-background/60 p-3.5 text-left transition-colors hover:border-gold"
                      >
                        <p className="font-display text-xl font-extrabold text-gold sm:text-2xl">
                          {allSequences.length}
                        </p>
                        <p className="text-[11px] text-muted-foreground sm:text-xs">
                          {isPt ? "Protocolos" : "Massageabläufe"}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => go("kategorien")}
                        className="cursor-pointer rounded-xl border border-border bg-background/60 p-3.5 text-left transition-colors hover:border-gold"
                      >
                        <p className="font-display text-xl font-extrabold text-therapy sm:text-2xl">
                          {categorySummary.length}
                        </p>
                        <p className="text-[11px] text-muted-foreground sm:text-xs">
                          {isPt ? "Categorias" : "Fachkategorien"}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => go("videos")}
                        className="cursor-pointer rounded-xl border border-border bg-background/60 p-3.5 text-left transition-colors hover:border-gold"
                      >
                        <p className="font-display text-xl font-extrabold text-foreground sm:text-2xl">
                          {videos.length}
                        </p>
                        <p className="text-[11px] text-muted-foreground sm:text-xs">
                          {isPt ? "Videoaulas (DE)" : "Videokurse"}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => go("favoriten")}
                        className="cursor-pointer rounded-xl border border-border bg-background/60 p-3.5 text-left transition-colors hover:border-gold"
                      >
                        <p className="font-display text-xl font-extrabold text-gold sm:text-2xl">
                          {favorites.length}
                        </p>
                        <p className="text-[11px] text-muted-foreground sm:text-xs">
                          {isPt ? "Favoritos" : "Favoriten"}
                        </p>
                      </button>
                    </div>
                  </div>

                  <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-background/40">
                    <img
                      src="/img/hero-mockup-800.webp"
                      alt="MassoPro App Übersicht"
                      className="aspect-[16/10] w-full object-cover lg:aspect-[4/3]"
                    />
                  </div>
                </div>
              </section>

              {/* Pro-Erweiterungen Visual Showcase Strip */}
              <section className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold sm:text-xl">
                      {isPt ? "Módulos Pro & Extensões" : "Pro-Erweiterungen"}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {isPt
                        ? "Atlas anatômico, formulários DSGVO, 120 mensagens e kit Social Media."
                        : "Anatomie-Atlas, DSGVO-Formulare, 120 Vorlagen & Social-Media-Kit."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => go("prokit")}
                    className="shrink-0 cursor-pointer text-xs font-semibold text-gold hover:underline"
                  >
                    {isPt ? "Abrir central" : "Alle ansehen"}
                  </button>
                </div>

                <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
                  {(
                    [
                      {
                        id: "atlas" as ProTab,
                        title: "Visueller Atlas",
                        sub: "56 Anatomie-Karten",
                        img: "/img/downsell-1-atlas.jpg",
                      },
                      {
                        id: "forms" as ProTab,
                        title: "DSGVO Formulare",
                        sub: "10 A4-Druckvorlagen",
                        img: "/img/upsell-1-klinik-paket.jpg",
                      },
                      {
                        id: "messages" as ProTab,
                        title: "120 Kunden-Vorlagen",
                        sub: "WhatsApp · Sie & Du",
                        img: "/img/downsell-2-nachrichten.jpg",
                      },
                      {
                        id: "social" as ProTab,
                        title: "Social-Media-Kit",
                        sub: "20 PNGs & 60 Posts",
                        img: "/img/upsell-2-wachstums-kit.jpg",
                      },
                    ]
                  ).map((item) => {
                    const unlocked = hasAddon(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => goProTab(item.id)}
                        className="card-lift group relative w-[205px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-2xl border border-border bg-card text-left md:w-auto"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          <img
                            src={item.img}
                            alt={item.title}
                            loading="lazy"
                            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                              !unlocked ? "brightness-75 saturate-75" : ""
                            }`}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                          <span
                            className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold backdrop-blur-xs ${
                              unlocked
                                ? "bg-emerald-600/90 text-white"
                                : "border border-amber-400/40 bg-black/75 text-amber-300"
                            }`}
                          >
                            {unlocked ? (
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
                          <div className="absolute inset-x-3 bottom-2.5">
                            <p className="font-display text-sm font-bold text-white">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-white/80">{item.sub}</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Category quick tiles */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold sm:text-xl">
                    {isPt ? "Explorar categorias" : "Kategorien entdecken"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => go("sitzungen")}
                    className="cursor-pointer text-xs font-semibold text-gold hover:underline"
                  >
                    {isPt ? "Ver todas" : "Alle anzeigen"}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                  {categorySummary.map((cat) => (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => go("sitzungen", cat.name)}
                      className="card-lift group cursor-pointer overflow-hidden rounded-2xl border border-border bg-card text-left"
                    >
                      <div className="relative aspect-square w-full overflow-hidden">
                        <img
                          src={getCoverForSequence(cat.sample)}
                          alt={translateCategory(cat.name, isPt)}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute inset-x-3 bottom-3">
                          <p className="font-display text-sm font-bold text-white">
                            {translateCategory(cat.name, isPt)}
                          </p>
                          <p className="text-[11px] text-white/75">
                            {cat.count} {isPt ? "protocolos" : "Protokolle"}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Featured / First 4 Sequences */}
              {allSequences.length > 0 ? (
                <section className="space-y-4">
                  <h2 className="text-xl font-bold">
                    {isPt ? "Sequências populares" : "Beliebte Behandlungsabläufe"}
                  </h2>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {allSequences.slice(0, 4).map((seq) => (
                      <SequenceCard
                        key={seq.id}
                        sequence={seq}
                        onOpen={setOpenSequence}
                      />
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          ) : null}

          {nav === "sitzungen" ? (
            <CatalogView
              key={selectedCategory || "all"}
              items={coreSequences.length ? coreSequences : allSequences}
              loading={seqLoading}
              title={isPt ? "Todas as Sequências" : "Alle Massageabläufe"}
              description={
                isPt
                  ? "Escolha uma sessão para ver o passo a passo completo das manobras, materiais e contraindicações."
                  : "Wähle eine Sitzung für vollständige Schritt-für-Schritt-Griffe, Hilfsmittel und Kontraindikationen."
              }
              initialCategory={selectedCategory}
            />
          ) : null}

          {nav === "kategorien" ? (
            <div className="space-y-6">
              <header className="space-y-1.5">
                <h1 className="text-2xl font-bold sm:text-3xl">
                  {isPt ? "Categorias" : "Fachkategorien"}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {isPt
                    ? "Clique em uma categoria para filtrar diretamente todos os protocolos correspondentes."
                    : "Klicke auf eine Kategorie, um alle dazugehörigen Protokolle direkt zu filtern."}
                </p>
              </header>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {categorySummary.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => go("sitzungen", cat.name)}
                    className="card-lift group flex cursor-pointer items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left"
                  >
                    <img
                      src={getCoverForSequence(cat.sample)}
                      alt={translateCategory(cat.name, isPt)}
                      className="size-20 shrink-0 rounded-xl object-cover"
                    />
                    <div>
                      <h2 className="text-base font-bold text-foreground">
                        {translateCategory(cat.name, isPt)}
                      </h2>
                      <p className="mt-1 text-xs text-gold">
                        {cat.count}{" "}
                        {isPt
                          ? "protocolos prontos para uso"
                          : "sofort einsetzbare Protokolle"}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {nav === "favoriten" ? (
            <CatalogView
              items={favoriteSequences}
              loading={seqLoading}
              title={isPt ? "Meus Favoritos" : "Meine Favoriten"}
              description={
                isPt
                  ? "Suas sequências favoritas salvas e sincronizadas automaticamente com sua conta."
                  : "Deine gespeicherten Lieblingsabläufe, automatisch mit deinem Konto synchronisiert."
              }
            />
          ) : null}

          {nav === "videos" ? <VideosPage /> : null}
          {nav === "boni" ? <BonusPage /> : null}
          {nav === "prokit" ? <ProKitPage initialTab={proTab} /> : null}
          {nav === "abo" ? <AboPage /> : null}
          {nav === "admin" && admin ? <AdminPage /> : null}
        </main>

        <footer className="hidden border-t border-border py-6 text-center text-xs text-muted-foreground md:block">
          {isPt
            ? "MassoPro · Biblioteca Digital Prática para Profissionais de Massoterapia (Visualização Admin em PT)"
            : "MassoPro · Digitale Praxis-Bibliothek für professionelle Massagefachkräfte"}
        </footer>
      </div>

      {/* Native-Style Mobile Bottom Navigation Bar */}
      <nav
        aria-label={isPt ? "Navegação rápida mobile" : "Mobile Schnellnavigation"}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 px-2 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {(
            [
              { key: "start" as NavKey, label: isPt ? "Início" : "Start", icon: Home },
              { key: "sitzungen" as NavKey, label: isPt ? "Abläufe" : "Abläufe", icon: BookOpen },
              { key: "prokit" as NavKey, label: "Pro-Kit", icon: Sparkles },
              { key: "boni" as NavKey, label: "Boni", icon: Gift },
            ]
          ).map(({ key, label, icon: Icon }) => {
            const active = nav === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition-colors ${
                  active ? "bg-gold/15 text-gold" : "text-muted-foreground"
                }`}
              >
                <Icon className="size-4" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold text-muted-foreground"
          >
            <Menu className="size-4" />
            <span>{isPt ? "Mais" : "Menü"}</span>
          </button>
        </div>
      </nav>

      <SequenceModal sequence={openSequence} onClose={() => setOpenSequence(null)} />
    </div>
  );
}

export default App;
