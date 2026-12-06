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
import type { AnamnesisRecord, ClientSession } from "../lib/types";
import { CatalogView } from "../components/CatalogView";

type BonusTab = "anamnese" | "planer" | "sequenzen" | "preise";

export function BonusPage() {
  const [tab, setTab] = useState<BonusTab>("anamnese");
  const { data: allSequences = [], isLoading } = useSequences();
  const bonusSequences = allSequences.filter((s) => s.bonus);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold sm:text-3xl">Praxis-Boni & Werkzeuge</h1>
        <p className="text-sm text-muted-foreground">
          Alle 4 enthaltenen Praxis-Tools direkt mit deinem Konto in der Cloud synchronisiert.
        </p>
      </header>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-2">
        {(
          [
            ["anamnese", "Anamnese-Checkliste", ClipboardCheck],
            ["planer", "Behandlungsplaner", Calendar],
            ["sequenzen", `Bonus-Abläufe (${bonusSequences.length})`, Crown],
            ["preise", "Pakete & Preis-Rechner", Calculator],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors ${
              tab === id
                ? "bg-gold text-gold-foreground"
                : "text-muted-foreground hover:bg-card hover:text-foreground"
            }`}
          >
            <Icon className="size-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === "anamnese" ? <AnamneseTool /> : null}
      {tab === "planer" ? <BehandlungsplanerTool /> : null}
      {tab === "sequenzen" ? (
        <CatalogView
          items={bonusSequences}
          loading={isLoading}
          title="Bonus-Massageabläufe"
          description="Zusätzliche Spezialprotokolle für Hausbesuche, Kurzmassagen und anspruchsvolle Sitzungen."
        />
      ) : null}
      {tab === "preise" ? <PaketeUndPreiseTool /> : null}
    </div>
  );
}

function AnamneseTool() {
  const { session } = useMassoPro();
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
      toast.success("Anamnesebogen erfolgreich gespeichert.");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Speichern fehlgeschlagen."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("anamnesis_records").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["anamnesis", userId] });
      toast.success("Eintrag gelöscht.");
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
        className="space-y-4 rounded-2xl border border-border bg-card p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gold">Neuer Anamnesebogen</h2>
            <p className="text-xs text-muted-foreground">
              Dokumentiere Vorgeschichte, Schmerzlevel und Kontraindikationen sicher im Konto.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-xs font-semibold hover:border-gold"
          >
            <Printer className="size-3.5" />
            Drucken
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              Name des Klienten *
            </label>
            <input
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="z. B. Lukas Weber"
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              Alter
            </label>
            <input
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="z. B. 42"
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              Beruf & Alltag
            </label>
            <input
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="z. B. Büroarbeit, viel Sitzen"
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              Schmerzintensität (0 bis 10): <span className="text-gold">{painLevel}</span>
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
            Hauptanliegen & betroffene Region
          </label>
          <textarea
            rows={2}
            value={mainComplaint}
            onChange={(e) => setMainComplaint(e.target.value)}
            placeholder="Lage der Verspannung, Ausstrahlung, Dauer der Beschwerden..."
            className="w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              Vorerkrankungen / OPs / Thrombose
            </label>
            <textarea
              rows={2}
              value={medicalHistory}
              onChange={(e) => setMedicalHistory(e.target.value)}
              placeholder="Bluthochdruck, Diabetes, aktuelle OPs, Schwangerschaft..."
              className="w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              Medikamente & Allergien (Öle/Latex)
            </label>
            <textarea
              rows={2}
              value={medications}
              onChange={(e) => setMedications(e.target.value)}
              placeholder="Gerinnungshemmer, Duftstoff-Allergien..."
              className="w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-gold"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            Allergien / Besondere Hinweise
          </label>
          <input
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            placeholder="z. B. Keine ätherischen Zitrusöle"
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            Gemeinsames Behandlungsziel
          </label>
          <input
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="z. B. Nackenbeweglichkeit verbessern, 4er-Paket"
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <button
          type="submit"
          disabled={saveMutation.isPending}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-gold px-5 font-display text-sm font-bold text-gold-foreground hover:opacity-90 disabled:opacity-50"
        >
          <Plus className="size-4" />
          <span>{saveMutation.isPending ? "Speichert..." : "Anamnesebogen speichern"}</span>
        </button>
      </form>

      {/* Saved Anamnesis Records */}
      <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-bold">Gespeicherte Klienten ({records.length})</h2>
        {records.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
            Noch keine Anamnesebögen gespeichert. Lege links deinen ersten Klienten an.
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
                      {rec.data.age ? ` (${rec.data.age} J.)` : ""}
                    </p>
                    {rec.data.occupation ? (
                      <p className="text-muted-foreground">{rec.data.occupation}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(rec.id)}
                    aria-label="Löschen"
                    className="cursor-pointer rounded-lg p-1.5 text-muted-foreground hover:bg-card hover:text-danger"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                {rec.data.mainComplaint ? (
                  <p className="mt-2 text-foreground">
                    <span className="font-semibold text-gold">Anliegen:</span>{" "}
                    {rec.data.mainComplaint}
                  </p>
                ) : null}
                {rec.data.painLevel !== undefined ? (
                  <p className="mt-1 text-muted-foreground">
                    Schmerzlevel: {rec.data.painLevel}/10
                  </p>
                ) : null}
                {rec.data.medicalHistory ? (
                  <p className="mt-1 text-danger">
                    Hinweise: {rec.data.medicalHistory}
                  </p>
                ) : null}
                {rec.data.goal ? (
                  <p className="mt-1 text-therapy">Ziel: {rec.data.goal}</p>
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
  const { session } = useMassoPro();
  const { data: sequences = [] } = useSequences();
  const qc = useQueryClient();
  const userId = session?.user.id;

  const [clientName, setClientName] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("10:00");
  const [sequenceId, setSequenceId] = useState("");
  const [packageName, setPackageName] = useState("Erhaltungspaket (4 Sitzungen)");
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
      toast.success("Behandlungstermin im Planer eingetragen.");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Fehler beim Speichern."),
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
        <h2 className="text-lg font-bold text-gold">Termin planen</h2>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            Klient *
          </label>
          <input
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Name des Klienten"
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted-foreground">
              Datum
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
              Uhrzeit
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
            Massageablauf zuordnen
          </label>
          <select
            value={sequenceId}
            onChange={(e) => setSequenceId(e.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-xs outline-none focus:border-gold"
          >
            <option value="">Ablauf wählen (optional)</option>
            {sequences.map((s) => (
              <option key={s.id} value={s.id}>
                {s.titulo} ({s.duracao} Min.)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            Paket / Sitzungsart
          </label>
          <input
            value={packageName}
            onChange={(e) => setPackageName(e.target.value)}
            placeholder="z. B. 8er-Behandlungspaket (Sitzung 2/8)"
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            Notizen
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Fokus, Druckwunsch, Folgetermin..."
            className="w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-gold px-5 font-display text-sm font-bold text-gold-foreground hover:opacity-90"
        >
          <Plus className="size-4" />
          <span>Termin speichern</span>
        </button>
      </form>

      <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-bold">Geplante Behandlungen ({sessions.length})</h2>
        {sessions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
            Noch keine Termine geplant. Erstelle links deinen ersten Termin.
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
                      {new Date(item.scheduled_date + "T00:00:00").toLocaleDateString("de-DE")}{" "}
                      {item.scheduled_time ? `um ${item.scheduled_time} Uhr` : ""} ·{" "}
                      {item.duration_min} Min.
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
                      {item.status === "abgeschlossen" ? "Erledigt" : "Geplant"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(item.id)}
                      aria-label="Löschen"
                      className="cursor-pointer rounded-lg p-1 text-muted-foreground hover:text-danger"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                {item.sequence_title ? (
                  <p className="font-medium text-gold">{item.sequence_title}</p>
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
    new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(v);

  return (
    <div className="space-y-6">
      {/* Interactive Pricing & Margin Calculator */}
      <div className="rounded-2xl border border-gold/40 bg-card p-6">
        <h2 className="text-lg font-bold text-gold">
          Interaktiver Paket- und Margen-Rechner
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Berechne deinen wirtschaftlich gesunden Einzelpreis sowie attraktive 4er-, 8er- und 12er-Pakete.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              Fixkosten / Monat (€)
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
              Sitzungen / Monat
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
              Variable Kosten / Sitzung (€)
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
              Wunsch-Stundenlohn (€)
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
              Gewinnmarge (%)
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
            <p className="text-xs text-muted-foreground">Einzelsitzung (60 Min.)</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
              {eur(einzel)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Selbstkosten: {eur(kostenProSitzung)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-therapy">4er-Erhaltungspaket (-10 %)</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-gold">
              {eur(paket4)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {eur(paket4 / 4)} pro Sitzung · 45 Tage gültig
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-therapy">8er-Behandlungspaket (-15 %)</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-gold">
              {eur(paket8)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {eur(paket8 / 8)} pro Sitzung · 90 Tage gültig
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-therapy">12er-Intensivpaket (-20 %)</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-gold">
              {eur(paket12)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {eur(paket12 / 12)} pro Sitzung · 120 Tage gültig
            </p>
          </div>
        </div>
      </div>

      {/* Strategy Guide Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {[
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
        ].map((card) => (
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
