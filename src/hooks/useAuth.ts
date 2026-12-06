import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabaseClient } from "../utils/supabase";

export function useAuth() {
  const [Session, setSession] = useState<Session | null>(null);
  const [Loading, setLoading] = useState<boolean>(false);
  const [Error, setError] = useState<string>("");

  function resetStates() {
    setLoading(false);
    setError("");
  }

  function SetError(error: string) {
    setLoading(false);
    setError(error);
  }

  useEffect(() => {
    async function getSession() {
      resetStates();
      const { data, error } = await supabaseClient.auth.getSession();

      if (error) {
        console.error("Error fetching session:\n", error);
        return SetError(`An Error has occurred during Authentication`);
      }

      setSession(data.session);
      setLoading(false);
    }

    getSession();

    const { data: authListener } = supabaseClient.auth.onAuthStateChange(
      (_event, session) => {
        resetStates();
        setSession(session);
        setLoading(false);
      },
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function SignInWithPassword(email: string, password: string) {
    resetStates();
    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Error signing in:\n", error);
      SetError(`An Error has occurred during Sign In`);
      return false;
    }

    setLoading(false);
    return true;
  }

  async function SignUp(email: string, password: string, display_name: string) {
    resetStates();

    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: display_name },
      },
    });

    if (error) {
      console.error("Error signing up:\n", error);
      SetError(`An Error has occurred during Sign Up`);
      return null;
    }

    setLoading(false);
    return data;
  }

  async function SignOut() {
    resetStates();

    const { error } = await supabaseClient.auth.signOut({ scope: "local" });

    if (error) {
      console.error("Error signing out:\n", error);
      SetError(`An Error has occurred during Sign Out`);
      return false;
    }

    setLoading(false);
    return true;
  }

  return {
    Session,
    Loading,
    Error,
    SignInWithPassword,
    SignUp,
    SignOut,
  };
}
