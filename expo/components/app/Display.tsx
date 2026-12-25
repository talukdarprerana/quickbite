import { Text, type TextProps } from "react-native";

import { fonts } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Names, titles and prices: the app's engraved-invitation face. Size it with `size`; the line height follows. */
export function Display({ size = 22, className, style, ...props }: TextProps & { size?: number }) {
  return (
    <Text
      className={cn("text-foreground", className)}
      style={[{ fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 1.2) }, style]}
      {...props}
    />
  );
}
