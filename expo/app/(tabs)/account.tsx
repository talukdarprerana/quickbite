import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";

import { Display } from "@/components/app/Display";
import { Button } from "@/components/ui/Button";
import { signInMessage } from "@/lib/auth-messages";
import { readable } from "@/lib/layout";
import { signIn, signOut, useLovableSession } from "@/lib/lovable-auth-phone";
import { useTabInsets } from "@/lib/screen";
import { space, useThemeColors } from "@/lib/theme";

const ISSUER = (process.env.EXPO_PUBLIC_LOVABLE_AUTH_ISSUER ?? "").replace(/\/+$/, "");

export default function AccountScreen() {
  const c = useThemeColors();
  const pad = useTabInsets();
  const session = useLovableSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [accountURL, setAccountURL] = useState<string | null>(null);

  useEffect(() => {
    if (!ISSUER) return;
    fetch(`${ISSUER}/.well-known/openid-configuration`)
      .then((response) => response.json())
      .then((discovery: { account_endpoint?: unknown }) =>
        setAccountURL(typeof discovery.account_endpoint === "string" ? discovery.account_endpoint : null),
      )
      .catch(() => setAccountURL(null));
  }, []);

  const run = (action: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    action()
      .catch((caught: unknown) => setError(caught))
      .finally(() => setBusy(false));
  };
  const shownError = error ?? session.error;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingTop: pad.top + space.inset, paddingBottom: pad.bottom + space.group, paddingHorizontal: space.margin }]}
    >
      <Display size={34}>Account</Display>

      {session.status === "signedIn" ? (
        <View style={{ marginTop: space.group, gap: space.item }}>
          <View>
            <Display size={22}>{session.user.name ?? "Signed in"}</Display>
            {session.user.email ? <Text style={{ fontSize: 15, color: c.mutedForeground }}>{session.user.email}</Text> : null}
          </View>
          {accountURL ? (
            <Button variant="tinted" onPress={() => void WebBrowser.openBrowserAsync(accountURL)}>
              Manage or delete account
            </Button>
          ) : null}
          <Button variant="ghost" disabled={busy} onPress={() => run(signOut)}>
            Sign out
          </Button>
        </View>
      ) : session.status === "signedOut" ? (
        <View style={{ marginTop: space.group, gap: space.item }}>
          <Text style={{ fontSize: 17, lineHeight: 22, color: c.foreground }}>
            Sign in to place orders and review the dishes you have tried. You can browse and fill your cart without an account.
          </Text>
          <Button disabled={busy} onPress={() => run(signIn)}>
            Sign in
          </Button>
        </View>
      ) : null}
      {shownError ? <Text className="mt-item text-destructive">{signInMessage(shownError)}</Text> : null}

      <View style={{ marginTop: space.group }}>
        <Button variant="ghost" onPress={() => router.push("/privacy")}>
          Privacy
        </Button>
      </View>
    </ScrollView>
  );
}
