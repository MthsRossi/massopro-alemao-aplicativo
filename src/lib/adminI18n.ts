import { useEffect, useMemo, useState } from "react";
import type { Sequencia, Video } from "./types";

export const CATEGORY_PT: Record<string, string> = {
  Entspannungsmassage: "Massagem Relaxante",
  "Therapeutische Massage": "Massagem Terapêutica",
  Sportmassage: "Massagem Esportiva",
  Lymphdrainage: "Drenagem Linfática",
  "Myofasziale Massage": "Liberação Miofascial",
  Schwangerschaftsmassage: "Massagem para Gestantes",
  Seniorenmassage: "Massagem para Idosos",
  Kurzmassage: "Massagem Rápida (Express)",
  "Hausbesuch-Massage": "Atendimento em Domicílio",
  "Postoperative Massage": "Massagem Pós-Operatória",
  Relajante: "Massagem Relaxante",
  "Terapéutica": "Massagem Terapêutica",
  Deportiva: "Massagem Esportiva",
  "Drenaje linfático": "Drenagem Linfática",
  Miofascial: "Liberação Miofascial",
  Embarazada: "Massagem para Gestantes",
  "Adulto mayor": "Massagem para Idosos",
  "Masaje exprés": "Massagem Rápida (Express)",
  "A domicilio": "Atendimento em Domicílio",
  "Posquirúrgico": "Massagem Pós-Operatória",
};

export const REGION_PT: Record<string, string> = {
  Arme: "Braços",
  Beine: "Pernas",
  "Füße": "Pés",
  "Ganzkörper": "Corpo Inteiro",
  "Gesäß": "Glúteos",
  "Hände": "Mãos",
  Kopf: "Cabeça",
  Lendenbereich: "Região Lombar",
  Nacken: "Pescoço",
  "Rücken": "Costas",
  Schultern: "Ombros",
};

export const PUBLIC_PT: Record<string, string> = {
  Erwachsene: "Adultos",
  Schwangere: "Gestantes",
  Senioren: "Idosos",
  Sportler: "Atletas",
};

export const DIFFICULTY_PT: Record<string, string> = {
  "Anfänger": "Iniciante",
  Mittelstufe: "Intermediário",
  Fortgeschritten: "Avançado",
};

export const DURATION_RANGE_PT: Record<string, string> = {
  "Bis 20 Min.": "Até 20 min",
  "21 bis 40 Min.": "21 a 40 min",
  "41 bis 60 Min.": "41 a 60 min",
  "Über 60 Min.": "Acima de 60 min",
};

export const VIDEO_TITLE_PT: Record<string, string> = {
  JIMM_lvCahQ: "Como estruturar uma massagem profissional nas costas",
  Zx69yihEArQ: "Massagem nas costas passo a passo: técnicas básicas perfeitas",
  b80qFBkaAtY: "Manobras clássicas de massagem nas costas (escola de massoterapia)",
  ZDPr3UHZxqw: "Massagem nas pernas com manobras profissionais essenciais",
  tsiYNnUpXHM: "Massagem craniana e facial: sequência fluida de manobras",
  "i-nLNqwhiN0": "Massagem na cabeça e pescoço com óleo: aula completa",
  M7uOKC7YkbU: "As 5 técnicas mais eficazes para massagem cervical",
  DWbcLjE40c4: "Massagem de ombros e pescoço 2.0: alívio profundo",
  "G-yZcUhO8lc": "Massagem de ombros e pescoço na cadeira: protocolo prático",
  eHPs0gfd50g: "Massagem nas mãos passo a passo: alívio para mãos e braços",
  gyFlcV4rJ7g: "Drenagem linfática manual: as 5 manobras principais explicadas",
  "6CfsoDlRu7M": "Drenagem linfática nas pernas passo a passo",
  pxDJ3Zmze9Y: "Massagem de panturrilha e pernas para atletas: técnicas avançadas",
  tklr14Iok3U: "Técnicas miofasciais integradas à massagem de panturrilha",
  YO8dQaT9Yxw: "Massagem na gestação: costas, ombros e pernas com segurança",
  XfH9U4AYz_Q: "Reflexologia plantar e massagem suave nos pés passo a passo",
};

export function translateCategory(val: string, isPt: boolean): string {
  return isPt ? CATEGORY_PT[val] ?? val : val;
}

export function translateRegion(val: string, isPt: boolean): string {
  return isPt ? REGION_PT[val] ?? val : val;
}

export function translatePublic(val: string, isPt: boolean): string {
  return isPt ? PUBLIC_PT[val] ?? val : val;
}

export function translateDifficulty(val: string | undefined, isPt: boolean): string | undefined {
  if (!val) return val;
  return isPt ? DIFFICULTY_PT[val] ?? val : val;
}

export function translateDurationRange(val: string, isPt: boolean): string {
  return isPt ? DURATION_RANGE_PT[val] ?? val : val;
}

export function translateVideoTitle(video: Video, isPt: boolean): string {
  return isPt ? VIDEO_TITLE_PT[video.id] ?? video.titulo : video.titulo;
}

/* -------------------------------------------------------------------------- */
/* Admin-only on-demand German -> Portuguese translator with persistent cache */
/* Never executes for regular German users (only when isPt === true).         */
/* -------------------------------------------------------------------------- */

const CACHE_KEY = "massopro_admin_pt_cache_v1";
const SEP = "\n[[MP_SEP]]\n";
const MAX_BATCH_CHARS = 1400;

const memCache = new Map<string, string>();
let cacheLoaded = false;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function ensureCacheLoaded() {
  if (cacheLoaded || typeof window === "undefined") return;
  cacheLoaded = true;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, string>;
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "string") memCache.set(k, v);
    }
  } catch {
    // ignore corrupted cache
  }
}

function scheduleCachePersist() {
  if (typeof window === "undefined") return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      const entries = [...memCache.entries()];
      const trimmed = entries.length > 2500 ? entries.slice(entries.length - 2500) : entries;
      localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(trimmed)));
    } catch {
      // storage quota exceeded - ignore
    }
  }, 500);
}

interface PendingJob {
  text: string;
  resolvers: Array<(translated: string) => void>;
}

const pendingMap = new Map<string, PendingJob>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;

async function translateSingleRequest(text: string): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=de&tl=pt&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as [Array<[string, string]>];
  if (!Array.isArray(data?.[0])) return text;
  return data[0].map((chunk) => chunk[0] ?? "").join("");
}

async function processQueue() {
  if (flushing) return;
  flushing = true;
  try {
    while (pendingMap.size > 0) {
      const batch: PendingJob[] = [];
      let totalChars = 0;

      for (const [key, job] of pendingMap.entries()) {
        const addition = job.text.length + SEP.length;
        if (batch.length > 0 && totalChars + addition > MAX_BATCH_CHARS) break;
        batch.push(job);
        totalChars += addition;
        pendingMap.delete(key);
        if (batch.length >= 12) break;
      }

      if (batch.length === 0) break;

      try {
        if (batch.length === 1) {
          const translated = await translateSingleRequest(batch[0].text);
          memCache.set(batch[0].text, translated);
          scheduleCachePersist();
          for (const resolve of batch[0].resolvers) resolve(translated);
        } else {
          const joined = batch.map((b) => b.text).join(SEP);
          const translatedJoined = await translateSingleRequest(joined);
          const parts = translatedJoined.split(/\n?\[\[\s*MP_SEP\s*\]\]\n?/i);
          if (parts.length === batch.length) {
            batch.forEach((job, idx) => {
              const out = parts[idx].trim() || job.text;
              memCache.set(job.text, out);
              for (const resolve of job.resolvers) resolve(out);
            });
            scheduleCachePersist();
          } else {
            // Fallback individually if separator got mangled
            for (const job of batch) {
              try {
                const out = await translateSingleRequest(job.text);
                memCache.set(job.text, out);
                for (const resolve of job.resolvers) resolve(out);
              } catch {
                for (const resolve of job.resolvers) resolve(job.text);
              }
            }
            scheduleCachePersist();
          }
        }
      } catch {
        for (const job of batch) {
          for (const resolve of job.resolvers) resolve(job.text);
        }
      }
    }
  } finally {
    flushing = false;
  }
}

export function translateGermanToPt(text: string): Promise<string> {
  const clean = text.trim();
  if (!clean) return Promise.resolve(text);
  ensureCacheLoaded();
  const cached = memCache.get(clean);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const existing = pendingMap.get(clean);
    if (existing) {
      existing.resolvers.push(resolve);
    } else {
      pendingMap.set(clean, { text: clean, resolvers: [resolve] });
    }
    if (!flushTimer) {
      flushTimer = setTimeout(() => {
        flushTimer = null;
        void processQueue();
      }, 40);
    }
  });
}

export function getCachedPt(text: string): string | undefined {
  ensureCacheLoaded();
  return memCache.get(text.trim());
}

export function useAdminTranslatedTexts(texts: string[], enabled: boolean) {
  ensureCacheLoaded();
  const key = texts.join("\u0001");
  const [map, setMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (enabled) {
      for (const t of texts) {
        const hit = getCachedPt(t);
        if (hit) initial[t] = hit;
      }
    }
    return initial;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const unique = [...new Set(texts.filter((t) => t && t.trim().length > 0))];
    const missing: string[] = [];
    const immediate: Record<string, string> = {};

    for (const t of unique) {
      const hit = getCachedPt(t);
      if (hit) immediate[t] = hit;
      else missing.push(t);
    }

    if (Object.keys(immediate).length > 0) {
      setMap((prev) => ({ ...prev, ...immediate }));
    }

    if (missing.length === 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all(
      missing.map(async (t) => [t, await translateGermanToPt(t)] as const),
    ).then((pairs) => {
      if (cancelled) return;
      setMap((prev) => {
        const next = { ...prev };
        for (const [orig, tr] of pairs) next[orig] = tr;
        return next;
      });
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  return {
    t: (orig: string) => (enabled ? map[orig] ?? getCachedPt(orig) ?? orig : orig),
    loading,
  };
}

export function useAdminTranslatedSequence(
  sequence: Sequencia | null,
  enabled: boolean,
): { translated: Sequencia | null; translating: boolean } {
  const texts = useMemo(() => {
    if (!sequence || !enabled) return [];
    return [
      sequence.titulo,
      sequence.objetivo,
      sequence.indicacoes,
      sequence.contraindicacoes,
      ...sequence.materiais,
      ...sequence.passos,
    ];
  }, [sequence, enabled]);

  const { t, loading } = useAdminTranslatedTexts(texts, enabled && !!sequence);

  const translated = useMemo<Sequencia | null>(() => {
    if (!sequence) return null;
    if (!enabled) return sequence;
    return {
      ...sequence,
      titulo: t(sequence.titulo),
      categoria: translateCategory(sequence.categoria, true),
      regiao: translateRegion(sequence.regiao, true),
      publico: translatePublic(sequence.publico, true),
      dificuldade: translateDifficulty(sequence.dificuldade, true),
      objetivo: t(sequence.objetivo),
      indicacoes: t(sequence.indicacoes),
      contraindicacoes: t(sequence.contraindicacoes),
      materiais: sequence.materiais.map((m) => t(m)),
      passos: sequence.passos.map((p) => t(p)),
    };
  }, [sequence, enabled, t]);

  return { translated, translating: enabled && loading };
}
