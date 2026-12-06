import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";
import type { Abo, Sequencia, Video } from "../lib/types";

interface MassoProContextValue {
  ready: boolean;
  session: Session | null;
  accessLoading: boolean;
  premium: boolean;
  admin: boolean;
  addons: string[];
  hasAddon: (slug: string) => boolean;
  abo: Abo | null;
  signOut: () => Promise<void>;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  search: string;
  setSearch: (val: string) => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
  lang: "de" | "pt";
  isPt: boolean;
  toggleLang: () => void;
  recoveryMode: boolean;
  clearRecoveryMode: () => void;
}

const MassoProContext = createContext<MassoProContextValue | null>(null);

export function MassoProProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [search, setSearch] = useState("");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [adminLang, setAdminLang] = useState<"de" | "pt">(() => {
    if (typeof window === "undefined") return "de";
    return localStorage.getItem("massopro_admin_lang") === "pt" ? "pt" : "de";
  });
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "dark";
    return localStorage.getItem("massopro_theme") === "light" ? "light" : "dark";
  });

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove("dark", "light");
    html.classList.add(theme);
    localStorage.setItem("massopro_theme", theme);
  }, [theme]);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setRecoveryMode(true);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        qc.invalidateQueries();
      }
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    return () => listener.subscription.unsubscribe();
  }, [qc]);

  const userId = session?.user.id;

  const accessQuery = useQuery({
    queryKey: ["access", userId],
    enabled: !!userId,
    queryFn: async () => {
      if (!userId) return { premium: false, admin: false, addons: [] as string[], abo: null };
      const [p, a, s, ad] = await Promise.all([
        supabase.rpc("has_premium", { _user_id: userId }),
        supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
        supabase
          .from("subscriptions")
          .select("status,access_until,started_at,last_payment_at,buyer_email,buyer_name,cakto_subscription_id")
          .eq("user_id", userId)
          .order("access_until", { ascending: false, nullsFirst: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("user_addons")
          .select("addon_slug")
          .eq("status", "active"),
      ]);
      const activeAddons = (ad.data ?? []).map((r) => String(r.addon_slug));
      return {
        premium: Boolean(p.data),
        admin: Boolean(a.data),
        addons: activeAddons,
        abo: (s.data as Abo | null) ?? null,
      };
    },
  });

  const favQuery = useQuery({
    queryKey: ["favorites", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorites")
        .select("sequence_id")
        .eq("user_id", userId!);
      if (error) throw error;
      return (data ?? []).map((row) => row.sequence_id as string);
    },
  });

  const favorites = favQuery.data ?? [];

  const toggleFavorite = useCallback(
    async (sequenceId: string) => {
      if (!userId) return;
      const exists = favorites.includes(sequenceId);
      const next = exists
        ? favorites.filter((id) => id !== sequenceId)
        : [...favorites, sequenceId];
      qc.setQueryData(["favorites", userId], next);
      const isPtNow = Boolean(accessQuery.data?.admin) && adminLang === "pt";
      if (exists) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", userId)
          .eq("sequence_id", sequenceId);
        if (error) {
          qc.invalidateQueries({ queryKey: ["favorites", userId] });
          toast.error(
            isPtNow
              ? "Não foi possível remover dos favoritos."
              : "Favorit konnte nicht entfernt werden.",
          );
        }
      } else {
        const { error } = await supabase
          .from("favorites")
          .insert({ user_id: userId, sequence_id: sequenceId });
        if (error) {
          qc.invalidateQueries({ queryKey: ["favorites", userId] });
          toast.error(
            isPtNow
              ? "Não foi possível salvar nos favoritos."
              : "Favorit konnte nicht gespeichert werden.",
          );
        } else {
          toast.success(
            isPtNow
              ? "Salvo nos seus favoritos."
              : "Zu deinen Favoriten gespeichert.",
          );
        }
      }
    },
    [userId, favorites, qc, accessQuery.data?.admin, adminLang],
  );

  const value = useMemo<MassoProContextValue>(
    () => ({
      ready,
      session,
      accessLoading: Boolean(userId) && accessQuery.isLoading,
      premium: accessQuery.data?.premium ?? false,
      admin: accessQuery.data?.admin ?? false,
      addons: accessQuery.data?.addons ?? [],
      hasAddon: (slug: string) =>
        Boolean(accessQuery.data?.admin) ||
        (accessQuery.data?.addons ?? []).includes(slug),
      abo: accessQuery.data?.abo ?? null,
      signOut: async () => {
        await supabase.auth.signOut();
        setSearch("");
      },
      favorites,
      toggleFavorite,
      isFavorite: (id: string) => favorites.includes(id),
      search,
      setSearch,
      theme,
      toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
      lang: accessQuery.data?.admin ? adminLang : "de",
      isPt: Boolean(accessQuery.data?.admin) && adminLang === "pt",
      toggleLang: () =>
        setAdminLang((prev) => {
          const next = prev === "de" ? "pt" : "de";
          localStorage.setItem("massopro_admin_lang", next);
          return next;
        }),
      recoveryMode,
      clearRecoveryMode: () => setRecoveryMode(false),
    }),
    [ready, session, userId, accessQuery.isLoading, accessQuery.data, favorites, toggleFavorite, search, theme, adminLang, recoveryMode],
  );

  return (
    <MassoProContext.Provider value={value}>{children}</MassoProContext.Provider>
  );
}

export function useMassoPro() {
  const ctx = useContext(MassoProContext);
  if (!ctx) throw new Error("useMassoPro must be used inside MassoProProvider");
  return ctx;
}

export function useSequences() {
  const { session } = useMassoPro();
  return useQuery({
    queryKey: ["sequences", session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sequences")
        .select("id,bonus,categoria,cat_key,data")
        .order("position", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((row) => ({
        ...(row.data as Sequencia),
        id: row.id as string,
        bonus: Boolean(row.bonus),
        categoria: (row.categoria as string) || (row.data as Sequencia).categoria,
        catKey: (row.cat_key as string) || (row.data as Sequencia).catKey,
      }));
    },
  });
}

export function useVideos() {
  const { session } = useMassoPro();
  return useQuery({
    queryKey: ["videos", session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("videos")
        .select("id,data")
        .order("position", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((row) => ({
        ...(row.data as Video),
        id: row.id as string,
      }));
    },
  });
}
