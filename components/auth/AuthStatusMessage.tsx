import type { AuthActionState } from "./action-state";

export default function AuthStatusMessage({
  state,
}: {
  state: AuthActionState;
}) {
  if (state.status === "idle" || !state.message) {
    return null;
  }

  return (
    <p
      className={`text-body-13 ${
        state.status === "error" ? "text-danger" : "text-accent"
      }`}
    >
      {state.message}
    </p>
  );
}
