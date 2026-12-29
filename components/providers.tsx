"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { MotionConfig } from "motion/react";
import { qpTheme } from "../lib/mui-theme";

/** MUI emotion styles go into the `mui` CSS layer so Tailwind utilities still win. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <ThemeProvider theme={qpTheme}>
        <CssBaseline enableColorScheme />
        {/* follow the system's "reduce motion" setting, as globals.css does for CSS motion */}
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
