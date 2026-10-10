import type { AuthActionState } from "./action-state";

/* The form's result line. The live region is always in the DOM — even when
   empty — so screen readers announce the message the moment it appears.
   Errors use the one warm colour in the system, plus an icon, so the state
   never relies on colour alone. */
export default function AuthStatusMessage({
  state,
  id,
}: {
  state: AuthActionState;
  id?: string;
}) {
  const show = state.status !== "idle" && Boolean(state.message);
  const isError = state.status === "error";

  return (
    <div id={id} aria-live="polite" aria-atomic="true">
      {show ? (
        <p
          className={`flex items-start gap-2.5 rounded-[12px] border px-3.5 py-3 text-body-13 ${
            isError
              ? "border-danger/30 bg-danger/[0.08] text-ink"
              : "border-accent/25 bg-accent/[0.08] text-ink"
          }`}
        >
          <span
            className={`mt-[1px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full ${
              isError ? "bg-danger/20 text-danger" : "bg-accent/20 text-accent"
            }`}
            aria-hidden
          >
            {isError ? (
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
                <path d="M12 7v6M12 17h.01" />
              </svg>
            ) : (
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            )}
          </span>
          <span>
            <span className="sr-only">{isError ? "Error: " : ""}</span>
            {state.message}
          </span>
        </p>
      ) : null}
    </div>
  );
}
