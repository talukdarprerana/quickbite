import { LovableAuthError } from "./lovable-auth-phone";

/** What to tell the person when sign-in does not finish. */
export function signInMessage(error: unknown): string {
  if (!(error instanceof LovableAuthError)) return "Something went wrong. Try again.";
  switch (error.code) {
    case "web_preview":
      return "Your browser blocked the sign-in window. Allow pop-ups, then try again.";
    case "native_module_missing":
      return "This version of the app is older than sign-in. Install the latest version, then try again.";
    case "not_configured":
      return "Sign-in is not set up in this version of the app.";
    case "network":
      return "Could not reach the sign-in service. Check your connection, then try again.";
    default:
      return "Sign-in did not complete. Try again.";
  }
}
