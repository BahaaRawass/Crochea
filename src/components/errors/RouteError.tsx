import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { isOldVersionError, reloadForNewVersion } from "./newVersion";
import "./RouteError.css";

/** "Page not found" for addresses the site does not have (e.g. an old link). */
export function NotFound() {
  useDocumentTitle("Page not found");
  return (
    <ErrorCard
      title="Page not found"
      text="This page doesn't exist anymore, or the link has a typo."
    />
  );
}

/**
 * Shown instead of React Router's developer error screen when a page fails.
 * A page that cannot download because the site was just updated is reloaded
 * once, which fetches the new version.
 */
export default function RouteError() {
  const error = useRouteError();
  const oldVersion = isOldVersionError(error);
  const reloading = oldVersion && reloadForNewVersion();
  useDocumentTitle(reloading ? "Updating…" : "Something went wrong");

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  if (reloading)
    return (
      <ErrorCard
        title="Updating…"
        text="Crochea was just updated. Loading the new version."
        busy
      />
    );

  console.error("Page error:\n", error);
  return (
    <ErrorCard
      title="Something went wrong"
      text={
        oldVersion
          ? "Crochea was updated while this page was open. Refresh to load the new version."
          : "This page couldn't load. Please try again."
      }
      retry
    />
  );
}

function ErrorCard({
  title,
  text,
  retry,
  busy,
}: {
  title: string;
  text: string;
  retry?: boolean;
  busy?: boolean;
}) {
  return (
    <section className="route-error" aria-busy={busy || undefined}>
      <div className="route-error__card" role={retry ? "alert" : undefined}>
        <h1 className="route-error__title">{title}</h1>
        <p className="route-error__text">{text}</p>
        {!busy && (
          <div className="route-error__actions">
            {retry && (
              <button
                type="button"
                className="route-error__button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            )}
            <Link
              className="route-error__button route-error__button--outline"
              to="/"
            >
              Back to home
            </Link>
            <Link
              className="route-error__button route-error__button--outline"
              to="/shop"
            >
              Go to the shop
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
