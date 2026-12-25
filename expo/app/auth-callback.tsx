import { router } from "expo-router";
import { useEffect } from "react";

import { completeSignInPopup } from "../lib/auth-phone";

export default function AuthCallback() {
  useEffect(() => {
    if (!completeSignInPopup()) router.replace("/");
  }, []);
  return null;
}