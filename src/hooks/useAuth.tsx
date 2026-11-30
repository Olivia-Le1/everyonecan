import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

const ADMIN_EMAIL = "l01048666065@gmail.com";
const ADMIN_CHECK_FLAG = "admin_session_checked";

export const useAuth = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const checkAdminRole = async (currentUser: User | null) => {
      if (!currentUser || currentUser.email?.toLowerCase() !== ADMIN_EMAIL) {
        return false;
      }
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", currentUser.id)
        .eq("role", "admin")
        .maybeSingle();
      return !error && data?.role === "admin";
    };

    const applySession = async (currentSession: Session | null) => {
      const currentUser = currentSession?.user ?? null;
      const admin = await checkAdminRole(currentUser);
      if (!active) return;
      setSession(currentSession);
      setUser(currentUser);
      setIsAdmin(admin);
      setLoading(false);
    };

    const initAuth = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const currentUser = data.session?.user ?? null;

        const alreadyChecked = sessionStorage.getItem(ADMIN_CHECK_FLAG);
        if (!alreadyChecked) {
          sessionStorage.setItem(ADMIN_CHECK_FLAG, "1");
          if (currentUser?.email?.toLowerCase() === ADMIN_EMAIL) {
            await supabase.auth.signOut();
            if (active) {
              setSession(null);
              setUser(null);
              setIsAdmin(false);
              setLoading(false);
            }
            return;
          }
        }

        await applySession(data.session);
      } catch (error) {
        console.error("Auth init error:", error);
        if (active) setLoading(false);
      }
    };

    void initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      void applySession(newSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return {
    session,
    user,
    isAdmin,
    loading,
    signOut,
  };
};
