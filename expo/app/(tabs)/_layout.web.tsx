import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { useCart } from "@/lib/cart";
import { accent, accentDark, tabs } from "@/lib/tabs";
import { useAppColorScheme } from "@/lib/theme";

export default function TabsLayout() {
  const dark = useAppColorScheme() === "dark";
  const { bill } = useCart();
  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarActiveTintColor: dark ? accentDark : accent }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarBadge: tab.name === "cart" && bill.itemCount > 0 ? bill.itemCount : undefined,
            tabBarIcon: ({ color, size }) => <SymbolView name={{ web: tab.web }} tintColor={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
