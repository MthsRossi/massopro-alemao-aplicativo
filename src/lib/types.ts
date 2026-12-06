export interface Sequencia {
  id: string;
  titulo: string;
  categoria: string;
  catKey: string;
  regiao: string;
  publico: string;
  duracao: number;
  objetivo: string;
  materiais: string[];
  passos: string[];
  indicacoes: string;
  contraindicacoes: string;
  dificuldade?: string;
  bonus?: boolean;
}

export interface Video {
  id: string;
  titulo: string;
  categoria: string;
  duracao: number;
  novo?: boolean;
}

export interface Abo {
  status: string;
  access_until: string | null;
  started_at: string | null;
  last_payment_at: string | null;
  buyer_email: string;
  buyer_name?: string | null;
  cakto_subscription_id?: string | null;
}

export interface AnamnesisRecord {
  id: string;
  client_name: string;
  data: {
    age?: string;
    occupation?: string;
    phone?: string;
    mainComplaint?: string;
    painLevel?: number;
    medicalHistory?: string;
    medications?: string;
    allergies?: string;
    pregnancy?: string;
    goal?: string;
    notes?: string;
  };
  created_at: string;
  updated_at: string;
}

export interface ClientSession {
  id: string;
  client_name: string;
  sequence_id: string | null;
  sequence_title: string | null;
  scheduled_date: string;
  scheduled_time: string | null;
  duration_min: number;
  package_name: string | null;
  status: "geplant" | "abgeschlossen" | "abgesagt";
  notes: string | null;
  created_at: string;
}

export const COVER_BY_CATKEY: Record<string, string> = {
  Relajante: "/covers/Entspannung.jpg",
  "Terapéutica": "/covers/Therapeutisch.jpg",
  Deportiva: "/covers/Sportmassage.jpg",
  "Drenaje linfático": "/covers/Lymphdrainage.jpg",
  Miofascial: "/covers/Myofaszial.jpg",
  Embarazada: "/covers/Schwangere.jpg",
  "Adulto mayor": "/covers/Senioren.jpg",
  "Masaje exprés": "/covers/Kurzmassage.jpg",
  "A domicilio": "/covers/Hausbesuch.jpg",
  "Posquirúrgico": "/covers/Postoperativ.jpg",
  Entspannung: "/covers/Entspannung.jpg",
  Therapeutisch: "/covers/Therapeutisch.jpg",
  Sportmassage: "/covers/Sportmassage.jpg",
  Lymphdrainage: "/covers/Lymphdrainage.jpg",
  Myofaszial: "/covers/Myofaszial.jpg",
  Schwangere: "/covers/Schwangere.jpg",
  Senioren: "/covers/Senioren.jpg",
  Kurzmassage: "/covers/Kurzmassage.jpg",
  Hausbesuch: "/covers/Hausbesuch.jpg",
  Postoperativ: "/covers/Postoperativ.jpg",
};

export function getCoverForSequence(s: Sequencia): string {
  return (
    COVER_BY_CATKEY[s.catKey] ||
    COVER_BY_CATKEY[s.categoria] ||
    "/covers/Entspannung.jpg"
  );
}

export const FAIXAS_DURACAO = [
  { label: "Bis 20 Min.", min: 0, max: 20 },
  { label: "21 bis 40 Min.", min: 21, max: 40 },
  { label: "41 bis 60 Min.", min: 41, max: 60 },
  { label: "Über 60 Min.", min: 61, max: 999 },
];

export function formatSequencePlainText(s: Sequencia, isPt = false): string {
  if (isPt) {
    return [
      s.titulo,
      "",
      `Categoria: ${s.categoria}`,
      `Região corporal: ${s.regiao}`,
      `Público-alvo: ${s.publico}`,
      `Duração: ${s.duracao} minutos`,
      "",
      `Objetivo do tratamento: ${s.objetivo}`,
      "",
      "Materiais e óleos:",
      ...s.materiais.map((m) => `- ${m}`),
      "",
      "Passo a passo:",
      ...s.passos.map((p, i) => `${i + 1}. ${p}`),
      "",
      `Indicações: ${s.indicacoes}`,
      `Contraindicações: ${s.contraindicacoes}`,
      "",
      "MassoPro",
    ].join("\n");
  }
  return [
    s.titulo,
    "",
    `Kategorie: ${s.categoria}`,
    `Körperregion: ${s.regiao}`,
    `Zielgruppe: ${s.publico}`,
    `Dauer: ${s.duracao} Minuten`,
    "",
    `Behandlungsziel: ${s.objetivo}`,
    "",
    "Hilfsmittel & Öle:",
    ...s.materiais.map((m) => `- ${m}`),
    "",
    "Schritt für Schritt:",
    ...s.passos.map((p, i) => `${i + 1}. ${p}`),
    "",
    `Indikationen: ${s.indicacoes}`,
    `Kontraindikationen: ${s.contraindicacoes}`,
    "",
    "MassoPro",
  ].join("\n");
}
