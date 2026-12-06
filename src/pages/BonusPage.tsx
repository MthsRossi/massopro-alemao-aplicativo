import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calculator,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Crown,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";
import { useMassoPro, useSequences } from "../hooks/useMassoPro";
import { getCachedPt } from "../lib/adminI18n";
import { printAnamnesisSheet } from "../lib/printSheet";
import type { AnamnesisRecord, ClientSession } from "../lib/types";
import { CatalogView } from "../components/CatalogView";

type BonusTab = "anamnese" | "planer" | "sequenzen" | "preise";

export function BonusPage() {
  const { isPt } = useMassoPro();
  const [tab, setTab] = useState<BonusTab>("anamnese");
  const { data: allSequences = [], isLoading } = useSequences();
  const bonusSequences = allSequences.filter((s) => s.bonus);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold sm:text-3xl">
          {isPt ? "Bônus Práticos & Ferramentas" : "Praxis-Boni & Werkzeuge"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isPt
            ? "Todas as 4 ferramentas práticas incluídas e sincronizadas diretamente com sua conta na nuvem."
            : "Alle 4 enthaltenen Praxis-Tools direkt mit deinem Konto in der Cloud synchronisiert."}
        </p>
      </header>

      {/* Visual Bonus Cards Switcher (swipeable on mobile, 4-col grid on desktop) */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
        {(
          [
            {
              id: "anamnese" as BonusTab,
              label: isPt ? "Checklist de Anamnese" : "Anamnese-Checkliste",
              sub: isPt ? "Fichas na nuvem + Imprimir" : "Cloud-Bögen + Drucken",
              img: "/img/bonus-anamnesis-640.webp",
              Icon: ClipboardCheck,
            },
            {
              id: "planer" as BonusTab,
              label: isPt ? "Planejador de Sessões" : "Behandlungsplaner",
              sub: isPt ? "Histórico por cliente" : "Termine & Verlauf",
              img: "/img/bonus-organizador-640.webp",
              Icon: Calendar,
            },
            {
              id: "sequenzen" as BonusTab,
              label: isPt
                ? `Sequências Bônus (${bonusSequences.length})`
                : `Bonus-Abläufe (${bonusSequences.length})`,
              sub: isPt ? "Protocolos extras" : "Spezialprotokolle",
              img: "/img/bonus-bono-640.webp",
              Icon: Crown,
            },
            {
              id: "preise" as BonusTab,
              label: isPt ? "Pacotes & Preços" : "Pakete & Preis-Rechner",
              sub: isPt ? "Calculadora DACH" : "Kalkulator & Pakete",
              img: "/img/bonus-guia-640.webp",
              Icon: Calculator,
            },
          ]
        ).map(({ id, label, sub, img, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`group relative w-[205px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-2xl border text-left transition-all md:w-auto ${
                active
                  ? "border-gold ring-2 ring-gold/30 shadow-lg"
                  : "border-border bg-card hover:border-gold/50"
              }`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
                <img
                  src={img}
                  alt={label}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <span className="absolute top-2.5 right-2.5 grid size-7 place-items-center rounded-lg bg-black/65 text-gold backdrop-blur-xs">
                  <Icon className="size-3.5" />
                </span>
                <div className="absolute inset-x-3 bottom-2.5">
                  <p className="font-display text-sm font-bold leading-tight text-white">
                    {label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/80">{sub}</p>
                </div>
              </div>
              <div className={`h-1 w-full ${active ? "bg-gold" : "bg-transparent"}`} />
            </button>
          );
        })}
      </div>

      {tab === "anamnese" ? <AnamneseTool /> : null}
      {tab === "planer" ? <BehandlungsplanerTool /> : null}
      {tab === "sequenzen" ? (
        <CatalogView
          items={bonusSequences}
          loading={isLoading}
          title={isPt ? "Sequências Bônus" : "Bonus-Massageabläufe"}
          description={
            isPt
              ? "Protocolos especiais extras para atendimento em domicílio, massagens rápidas e sessões avançadas."
              : "Zusätzliche Spezialprotokolle für Hausbesuche, Kurzmassagen und anspruchsvolle Sitzungen."
          }
        />
      ) : null}
      {tab === "preise" ? <PaketeUndPreiseTool /> : null}
    </div>
  );
}

function AnamneseTool() {
  const { session, isPt } = useMassoPro();
  const qc = useQueryClient();
  const userId = session?.user.id;

  const [clientName, setClientName] = useState("");
  const [age, setAge] = useState("");
  const [occupation, setOccupation] = useState("");
  const [mainComplaint, setMainComplaint] = useState("");
  const [painLevel, setPainLevel] = useState(5);
  const [medicalHistory, setMedicalHistory] = useState("");
  const [medications, setMedications] = useState("");
  const [allergies, setAllergies] = useState("");
  const [goal, setGoal] = useState("");

  const { data: records = [] } = useQuery({
    queryKey: ["anamnesis", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anamnesis_records")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as AnamnesisRecord[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("anamnesis_records").insert({
        user_id: userId!,
        client_name: clientName.trim(),
        data: {
          age,
          occupation,
          mainComplaint,
          painLevel,
          medicalHistory,
          medications,
          allergies,
          goal,
        },
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["anamnesis", userId] });
      setClientName("");
      setAge("");
      setOccupation("");
      setMainComplaint("");
      setPainLevel(5);
      setMedicalHistory("");
      setMedications("");
      setAllergies("");
      setGoal("");
      toast.success(
        isPt
          ? "Ficha de anamnese salva com sucesso."
          : "Anamnesebogen erfolgreich gespeichert.",
      );
    },
    onError: (err) =>
      toast.error(
        err instanceof Error
          ? err.message
          : isPt
            ? "Falha ao salvar."
            : "Speichern fehlgeschlagen.",
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("anamnesis_records").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["anamnesis", userId] });
      toast.success(isPt ? "Registro excluído." : "Eintrag gelöscht.");
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!clientName.trim()) return;
    saveMutation.mutate();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-gold">
              {isPt ? "Nova Ficha de Anamnese" : "Neuer Anamnesebogen"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isPt
                ? "Registre histórico clínico, nível de dor e contraindicações com segurança na conta."
                : "Dokumentiere Vorgeschichte, Schmerzlevel und Kontraindikationen sicher im Konto."}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              printAnamnesisSheet(
                {
                  clientName,
                  age,
                  occupation,
                  mainComplaint,
                  painLevel,
                  medicalHistory,
                  medications,
                  allergies,
                  goal,
                },
                isPt,
              )
            }
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-xs font-semibold hover:border-gold"
          >
            <Printer className="size-3.5" />
            {isPt ? "Imprimir" : "Drucken"}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              {isPt ? "Nome do cliente *" : "Name des Klienten *"}
            </label>
            <input
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder={isPt ? "ex.: Lucas Weber" : "z. B. Lukas Weber"}
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              {isPt ? "Idade" : "Alter"}
            </label>
            <input
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder={isPt ? "ex.: 42" : "z. B. 42"}
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              {isPt ? "Profissão e rotina" : "Beruf & Alltag"}
            </label>
            <input
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder={
                isPt ? "ex.: Escritório, muito tempo sentado" : "z. B. Büroarbeit, viel Sitzen"
              }
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              {isPt ? "Intensidade da dor (0 a 10): " : "Schmerzintensität (0 bis 10): "}
              <span className="text-gold">{painLevel}</span>
            </label>
            <input
              type="range"
              min={0}
              max={10}
              value={painLevel}
              onChange={(e) => setPainLevel(Number(e.target.value))}
              className="mt-2 w-full accent-gold"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            {isPt ? "Queixa principal e região afetada" : "Hauptanliegen & betroffene Region"}
          </label>
          <textarea
            rows={2}
            value={mainComplaint}
            onChange={(e) => setMainComplaint(e.target.value)}
            placeholder={
              isPt
                ? "Local da tensão, irradiação, tempo de duração dos sintomas..."
                : "Lage der Verspannung, Ausstrahlung, Dauer der Beschwerden..."
            }
            className="w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              {isPt
                ? "Doenças prévias / Cirurgias / Trombose"
                : "Vorerkrankungen / OPs / Thrombose"}
            </label>
            <textarea
              rows={2}
              value={medicalHistory}
              onChange={(e) => setMedicalHistory(e.target.value)}
              placeholder={
                isPt
                  ? "Hipertensão, diabetes, cirurgias recentes, gestação..."
                  : "Bluthochdruck, Diabetes, aktuelle OPs, Schwangerschaft..."
              }
              className="w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              {isPt
                ? "Medicamentos e alergias (óleos/látex)"
                : "Medikamente & Allergien (Öle/Latex)"}
            </label>
            <textarea
              rows={2}
              value={medications}
              onChange={(e) => setMedications(e.target.value)}
              placeholder={
                isPt
                  ? "Anticoagulantes, alergias a fragrâncias..."
                  : "Gerinnungshemmer, Duftstoff-Allergien..."
              }
              className="w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-gold"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            {isPt ? "Alergias / Observações especiais" : "Allergien / Besondere Hinweise"}
          </label>
          <input
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            placeholder={
              isPt ? "ex.: Não usar óleos essenciais cítricos" : "z. B. Keine ätherischen Zitrusöle"
            }
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            {isPt ? "Objetivo combinado do tratamento" : "Gemeinsames Behandlungsziel"}
          </label>
          <input
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder={
              isPt
                ? "ex.: Melhorar mobilidade cervical, pacote de 4 sessões"
                : "z. B. Nackenbeweglichkeit verbessern, 4er-Paket"
            }
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <button
          type="submit"
          disabled={saveMutation.isPending}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-gold px-5 font-display text-sm font-bold text-gold-foreground hover:opacity-90 disabled:opacity-50"
        >
          <Plus className="size-4" />
          <span>
            {saveMutation.isPending
              ? isPt
                ? "Salvando..."
                : "Speichert..."
              : isPt
                ? "Salvar ficha de anamnese"
                : "Anamnesebogen speichern"}
          </span>
        </button>
      </form>

      {/* Saved Anamnesis Records */}
      <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-bold">
          {isPt
            ? `Clientes salvos (${records.length})`
            : `Gespeicherte Klienten (${records.length})`}
        </h2>
        {records.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
            {isPt
              ? "Nenhuma ficha de anamnese salva ainda. Cadastre seu primeiro cliente ao lado."
              : "Noch keine Anamnesebögen gespeichert. Lege links deinen ersten Klienten an."}
          </p>
        ) : (
          <div className="space-y-3">
            {records.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-border bg-surface p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {rec.client_name}
                      {rec.data.age ? ` (${rec.data.age} ${isPt ? "anos" : "J."})` : ""}
                    </p>
                    {rec.data.occupation ? (
                      <p className="text-muted-foreground">{rec.data.occupation}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(rec.id)}
                    aria-label={isPt ? "Excluir" : "Löschen"}
                    className="cursor-pointer rounded-lg p-1.5 text-muted-foreground hover:bg-card hover:text-danger"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                {rec.data.mainComplaint ? (
                  <p className="mt-2 text-foreground">
                    <span className="font-semibold text-gold">
                      {isPt ? "Queixa:" : "Anliegen:"}
                    </span>{" "}
                    {rec.data.mainComplaint}
                  </p>
                ) : null}
                {rec.data.painLevel !== undefined ? (
                  <p className="mt-1 text-muted-foreground">
                    {isPt ? "Nível de dor:" : "Schmerzlevel:"} {rec.data.painLevel}/10
                  </p>
                ) : null}
                {rec.data.medicalHistory ? (
                  <p className="mt-1 text-danger">
                    {isPt ? "Observações:" : "Hinweise:"} {rec.data.medicalHistory}
                  </p>
                ) : null}
                {rec.data.goal ? (
                  <p className="mt-1 text-therapy">
                    {isPt ? "Objetivo:" : "Ziel:"} {rec.data.goal}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BehandlungsplanerTool() {
  const { session, isPt } = useMassoPro();
  const { data: sequences = [] } = useSequences();
  const qc = useQueryClient();
  const userId = session?.user.id;

  const [clientName, setClientName] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("10:00");
  const [sequenceId, setSequenceId] = useState("");
  const [packageName, setPackageName] = useState("");
  const [notes, setNotes] = useState("");

  const { data: sessions = [] } = useQuery({
    queryKey: ["client_sessions", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("client_sessions")
        .select("*")
        .order("scheduled_date", { ascending: true });
      if (error) throw error;
      return (data ?? []) as ClientSession[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const seq = sequences.find((s) => s.id === sequenceId);
      const { error } = await supabase.from("client_sessions").insert({
        user_id: userId!,
        client_name: clientName.trim(),
        sequence_id: seq?.id ?? null,
        sequence_title: seq?.titulo ?? null,
        scheduled_date: date,
        scheduled_time: time,
        duration_min: seq?.duracao ?? 60,
        package_name: packageName.trim() || null,
        notes: notes.trim() || null,
        status: "geplant",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["client_sessions", userId] });
      setClientName("");
      setNotes("");
      toast.success(
        isPt
          ? "Atendimento agendado no planejador."
          : "Behandlungstermin im Planer eingetragen.",
      );
    },
    onError: (err) =>
      toast.error(
        err instanceof Error
          ? err.message
          : isPt
            ? "Erro ao salvar."
            : "Fehler beim Speichern.",
      ),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ClientSession["status"] }) => {
      const { error } = await supabase.from("client_sessions").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["client_sessions", userId] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("client_sessions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["client_sessions", userId] }),
  });

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!clientName.trim()) return;
    createMutation.mutate();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-2xl border border-border bg-card p-6"
      >
        <h2 className="text-lg font-bold text-gold">
          {isPt ? "Agendar sessão" : "Termin planen"}
        </h2>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            {isPt ? "Cliente *" : "Klient *"}
          </label>
          <input
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder={isPt ? "Nome do cliente" : "Name des Klienten"}
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              {isPt ? "Data" : "Datum"}
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              {isPt ? "Horário" : "Uhrzeit"}
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            {isPt ? "Vincular sequência de massagem" : "Massageablauf zuordnen"}
          </label>
          <select
            value={sequenceId}
            onChange={(e) => setSequenceId(e.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-xs outline-none focus:border-gold"
          >
            <option value="">
              {isPt ? "Escolher sequência (opcional)" : "Ablauf wählen (optional)"}
            </option>
            {sequences.map((s) => (
              <option key={s.id} value={s.id}>
                {(isPt ? getCachedPt(s.titulo) ?? s.titulo : s.titulo)} ({s.duracao}{" "}
                {isPt ? "min" : "Min."})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            {isPt ? "Pacote / Tipo de sessão" : "Paket / Sitzungsart"}
          </label>
          <input
            value={packageName}
            onChange={(e) => setPackageName(e.target.value)}
            placeholder={
              isPt
                ? "ex.: Pacote de 8 sessões (Sessão 2/8)"
                : "z. B. 8er-Behandlungspaket (Sitzung 2/8)"
            }
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            {isPt ? "Observações" : "Notizen"}
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              isPt
                ? "Foco da sessão, preferência de pressão, retorno..."
                : "Fokus, Druckwunsch, Folgetermin..."
            }
            className="w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-gold px-5 font-display text-sm font-bold text-gold-foreground hover:opacity-90"
        >
          <Plus className="size-4" />
          <span>{isPt ? "Salvar agendamento" : "Termin speichern"}</span>
        </button>
      </form>

      <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-bold">
          {isPt
            ? `Sessões agendadas (${sessions.length})`
            : `Geplante Behandlungen (${sessions.length})`}
        </h2>
        {sessions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
            {isPt
              ? "Nenhuma sessão agendada ainda. Crie seu primeiro agendamento ao lado."
              : "Noch keine Termine geplant. Erstelle links deinen ersten Termin."}
          </p>
        ) : (
          <div className="space-y-3">
            {sessions.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {item.client_name}
                    </p>
                    <p className="text-muted-foreground">
                      {new Date(item.scheduled_date + "T00:00:00").toLocaleDateString(
                        isPt ? "pt-BR" : "de-DE",
                      )}{" "}
                      {item.scheduled_time
                        ? isPt
                          ? `às ${item.scheduled_time}`
                          : `um ${item.scheduled_time} Uhr`
                        : ""}{" "}
                      · {item.duration_min} {isPt ? "min" : "Min."}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        statusMutation.mutate({
                          id: item.id,
                          status:
                            item.status === "abgeschlossen" ? "geplant" : "abgeschlossen",
                        })
                      }
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        item.status === "abgeschlossen"
                          ? "bg-therapy/20 text-therapy"
                          : "bg-gold/15 text-gold"
                      }`}
                    >
                      <CheckCircle2 className="size-3" />
                      {item.status === "abgeschlossen"
                        ? isPt
                          ? "Concluído"
                          : "Erledigt"
                        : isPt
                          ? "Agendado"
                          : "Geplant"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(item.id)}
                      aria-label={isPt ? "Excluir" : "Löschen"}
                      className="cursor-pointer rounded-lg p-1 text-muted-foreground hover:text-danger"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                {item.sequence_title ? (
                  <p className="font-medium text-gold">
                    {isPt ? getCachedPt(item.sequence_title) ?? item.sequence_title : item.sequence_title}
                  </p>
                ) : null}
                {item.package_name ? (
                  <p className="text-therapy">{item.package_name}</p>
                ) : null}
                {item.notes ? (
                  <p className="text-muted-foreground">{item.notes}</p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PaketeUndPreiseTool() {
  const { isPt } = useMassoPro();
  const [fixkosten, setFixkosten] = useState(1200);
  const [sitzungenMonat, setSitzungenMonat] = useState(60);
  const [variabelProSitzung, setVariabelProSitzung] = useState(6);
  const [wunschStundenlohn, setWunschStundenlohn] = useState(45);
  const [margeProzent, setMargeProzent] = useState(25);

  const kostenProSitzung = fixkosten / Math.max(1, sitzungenMonat) + variabelProSitzung;
  const basisPreis = (kostenProSitzung + wunschStundenlohn) * (1 + margeProzent / 100);
  const einzel = Math.ceil(basisPreis);
  const paket4 = Math.round(einzel * 4 * 0.9);
  const paket8 = Math.round(einzel * 8 * 0.85);
  const paket12 = Math.round(einzel * 12 * 0.8);

  const eur = (v: number) =>
    new Intl.NumberFormat(isPt ? "pt-BR" : "de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(v);

  const guides = isPt
    ? [
        {
          title: "Passo 1: Base de custos realista",
          points: [
            "Inclua aluguel, energia, lavanderia, óleos, software e contabilidade no cálculo.",
            "Planeje com 70% de ocupação realista em vez de 100%.",
            "Considere o tempo de preparo e organização entre sessões como hora trabalhada.",
          ],
        },
        {
          title: "Passo 2: Ofereça pacotes ativamente",
          points: [
            "Ofereça o pacote logo ao final da primeira sessão, quando o alívio ainda está fresco.",
            "Agende a próxima sessão imediatamente antes de o cliente ir embora.",
            "Defina por escrito uma regra clara de cancelamento com 24 horas de antecedência.",
          ],
        },
      ]
    : [
        {
          title: "Schritt 1: Realistische Kostenbasis",
          points: [
            "Miete, Strom, Wäsche, Öle, Software und Buchhaltung sauber einrechnen.",
            "Mit realistischen 70 % Auslastung planen statt 100 %.",
            "Vor- und Nachbereitungszeit zwischen Terminen als Arbeitszeit werten.",
          ],
        },
        {
          title: "Schritt 2: Pakete aktiv anbieten",
          points: [
            "Das Paket direkt am Ende der ersten Sitzung anbieten, wenn die Erleichterung spürbar ist.",
            "Folgetermin sofort vor dem Verabschieden verbindlich eintragen.",
            "Klare 24-Stunden-Stornierungsregel schriftlich festhalten.",
          ],
        },
      ];

  return (
    <div className="space-y-6">
      {/* Interactive Pricing & Margin Calculator */}
      <div className="rounded-2xl border border-gold/40 bg-card p-6">
        <h2 className="text-lg font-bold text-gold">
          {isPt
            ? "Calculadora Interativa de Pacotes e Margem"
            : "Interaktiver Paket- und Margen-Rechner"}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {isPt
            ? "Calcule seu valor sustentável por sessão avulsa e pacotes atrativos de 4, 8 e 12 sessões."
            : "Berechne deinen wirtschaftlich gesunden Einzelpreis sowie attraktive 4er-, 8er- und 12er-Pakete."}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              {isPt ? "Custos fixos / mês (€)" : "Fixkosten / Monat (€)"}
            </label>
            <input
              type="number"
              min={0}
              value={fixkosten}
              onChange={(e) => setFixkosten(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              {isPt ? "Sessões / mês" : "Sitzungen / Monat"}
            </label>
            <input
              type="number"
              min={1}
              value={sitzungenMonat}
              onChange={(e) => setSitzungenMonat(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              {isPt ? "Custo variável / sessão (€)" : "Variable Kosten / Sitzung (€)"}
            </label>
            <input
              type="number"
              min={0}
              value={variabelProSitzung}
              onChange={(e) => setVariabelProSitzung(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              {isPt ? "Valor/hora desejado (€)" : "Wunsch-Stundenlohn (€)"}
            </label>
            <input
              type="number"
              min={0}
              value={wunschStundenlohn}
              onChange={(e) => setWunschStundenlohn(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              {isPt ? "Margem de lucro (%)" : "Gewinnmarge (%)"}
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={margeProzent}
              onChange={(e) => setMargeProzent(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-muted-foreground">
              {isPt ? "Sessão avulsa (60 min)" : "Einzelsitzung (60 Min.)"}
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
              {eur(einzel)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {isPt ? "Custo base:" : "Selbstkosten:"} {eur(kostenProSitzung)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-therapy">
              {isPt ? "Pacote 4 sessões (-10%)" : "4er-Erhaltungspaket (-10 %)"}
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-gold">
              {eur(paket4)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {eur(paket4 / 4)}{" "}
              {isPt ? "por sessão · válido 45 dias" : "pro Sitzung · 45 Tage gültig"}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-therapy">
              {isPt ? "Pacote 8 sessões (-15%)" : "8er-Behandlungspaket (-15 %)"}
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-gold">
              {eur(paket8)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {eur(paket8 / 8)}{" "}
              {isPt ? "por sessão · válido 90 dias" : "pro Sitzung · 90 Tage gültig"}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-therapy">
              {isPt ? "Pacote 12 sessões (-20%)" : "12er-Intensivpaket (-20 %)"}
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-gold">
              {eur(paket12)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {eur(paket12 / 12)}{" "}
              {isPt ? "por sessão · válido 120 dias" : "pro Sitzung · 120 Tage gültig"}
            </p>
          </div>
        </div>
      </div>

      {/* Strategy Guide Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {guides.map((card) => (
          <section key={card.title} className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-base font-bold text-gold">{card.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {card.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-therapy" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
