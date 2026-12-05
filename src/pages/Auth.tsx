import { useState, type SubmitEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { addUser } from "../services/usersService";

type AuthPageProps = { mode: "login" | "signup" };

export default function AuthPage({ mode }: AuthPageProps) {
  // Each route starts with its own form and feedback.
  return <AuthForm key={mode} mode={mode} />;
}

function AuthForm({ mode }: AuthPageProps) {
  const isLogin = mode === "login";
  const title = isLogin ? "Log in" : "Sign up";
  useDocumentTitle(title);
  const { Session, SignInWithPassword, SignUp, Error: authError } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get("email")).trim();
    const password = String(fields.get("password"));
    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      if (isLogin) {
        if (await SignInWithPassword(email, password))
          navigate("/", { replace: true });
        return;
      }

      const displayName = String(fields.get("displayName")).trim();
      if (!displayName) {
        setError("Enter a display name.");
        return;
      }

      const data = await SignUp(email, password, displayName);
      if (!data?.user) return;
      const { error: profileError } = await addUser({
        id: data.user.id,
        display_name: displayName,
      });
      if (profileError) {
        setError(
          "Your account was created, but your display name could not be saved.",
        );
      }
      if (!data.session) {
        setNotice("Check your email to confirm your account, then log in.");
        form.reset();
      } else if (!profileError) {
        navigate("/", { replace: true });
      }
    } catch {
      setError("We couldn't complete that request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (Session && !submitting && !error) return <Navigate to="/" replace />;

  return (
    <section className="contact-page auth-page" aria-labelledby="auth-heading">
      <div className="contact-page__body">
        <div className="contact-photos" aria-hidden="true">
          <img src="/images/contact/floral-crochet.webp" alt="" />
          <img src="/images/contact/crochet-scarves.webp" alt="" />
        </div>
        <div className="contact-card auth-card">
          <h1 id="auth-heading">{title}</h1>
          <form onSubmit={handleSubmit} aria-busy={submitting}>
            {!isLogin && (
              <label>
                Display name
                <input
                  name="displayName"
                  autoComplete="nickname"
                  placeholder="Enter your display name"
                  required
                />
              </label>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email address"
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder={
                  isLogin ? "Enter your password" : "Create a password"
                }
                required
              />
            </label>
            {(error || authError) && (
              <p className="auth-card__feedback" role="alert">
                {error || authError}
              </p>
            )}
            {notice && (
              <p className="auth-card__feedback" role="status">
                {notice}
              </p>
            )}
            <button
              className="contact-card__submit"
              type="submit"
              disabled={submitting}
            >
              {submitting ? (isLogin ? "Logging in…" : "Signing up…") : title}
            </button>
          </form>
          <p className="auth-card__switch">
            {isLogin ? "New to Crochea? " : "Already have an account? "}
            <Link to={isLogin ? "/signup" : "/login"}>
              {isLogin ? "Sign up" : "Log in"}
            </Link>
          </p>
        </div>
      </div>
      <img
        className="contact-page__wave"
        src="/images/contact/wave.svg"
        alt=""
      />
    </section>
  );
}
