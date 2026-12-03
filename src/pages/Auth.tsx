import { useState, type SubmitEvent } from "react";
import { useAuth } from "../hooks/useAuth";
import type { AuthInput } from "../types/auth";
import { useUsers } from "../hooks/useUsers";
import { Navigate, useNavigate } from "react-router-dom";

type AuthPageProps = {
  mode: "login" | "signup";
};

export default function AuthPage({ mode }: AuthPageProps) {
  const isLogin = mode === "login";

  const InitialInput: AuthInput = {
    email: "",
    password: "",
    displayName: "",
  };

  const {
    Session,
    SignInWithPassword,
    SignUp,
    Error: AuthError,
    Loading: AuthLoading,
  } = useAuth();
  const { AddUser, Loading: UsersLoading, Error: UsersError } = useUsers();
  const navigate = useNavigate();

  const [AuthInput, setAuthInput] = useState<AuthInput>(InitialInput);
  const [IsSubmitting, setIsSubmitting] = useState<boolean>(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (IsSubmitting || loading) return;

    setIsSubmitting(true);

    if (isLogin) {
      const ok = await SignInWithPassword(AuthInput.email, AuthInput.password);
      if (ok) navigate("/");
    } else if (AuthInput.displayName) {
      const data = await SignUp(
        AuthInput.email,
        AuthInput.password,
        AuthInput.displayName,
      );

      if (!data?.user) return alert("Sign up failed. Please try again.");

      const ok = await AddUser({
        id: data.user.id,
        display_name: AuthInput.displayName,
      });

      if (!ok) return alert("Failed to add user. Please try again.");
      else navigate("/");
    } else {
      alert("Please enter a display name for sign up.");
    }
    setIsSubmitting(false);
    setAuthInput(InitialInput);
  }

  const loading = AuthLoading || UsersLoading;
  const error = AuthError || UsersError;

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  if (Session) return <Navigate to="/" replace />;

  function updateFields(fields: Partial<AuthInput>) {
    setAuthInput((prev) => ({ ...prev, ...fields }));
  }
  return isLogin ? (
    <div>
      Login
      <form onSubmit={handleSubmit}>
        <section>
          <label htmlFor="email">Email: </label>
          <input
            type="email"
            id="email"
            value={AuthInput.email}
            onChange={(event) => updateFields({ email: event.target.value })}
          />
        </section>
        <section>
          <label htmlFor="password">Password: </label>
          <input
            type="password"
            id="password"
            value={AuthInput.password}
            onChange={(event) => updateFields({ password: event.target.value })}
          />
        </section>
        <button type="submit">
          {IsSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  ) : (
    <div>
      Login
      <form onSubmit={handleSubmit}>
        <section>
          <label htmlFor="email">Email: </label>
          <input
            type="email"
            id="email"
            value={AuthInput.email}
            onChange={(event) => updateFields({ email: event.target.value })}
          />
        </section>
        <section>
          <label htmlFor="password">Password: </label>
          <input
            type="password"
            id="password"
            value={AuthInput.password}
            onChange={(event) => updateFields({ password: event.target.value })}
          />
        </section>
        <section>
          <label htmlFor="displayname">Display Name: </label>
          <input
            type="text"
            id="displayname"
            value={AuthInput.displayName}
            onChange={(event) =>
              updateFields({ displayName: event.target.value })
            }
          />
        </section>
        <button type="submit">
          {IsSubmitting ? "Signing up..." : "Sign Up"}
        </button>
      </form>
    </div>
  );
}
