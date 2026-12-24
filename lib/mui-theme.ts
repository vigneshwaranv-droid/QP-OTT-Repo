"use client";

import { createTheme } from "@mui/material/styles";

const ease = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
const font =
  'var(--font-inter), Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

/** Material, set to the QP black ramp. Expressive where it helps (stepper, dialogs, sliders), quiet everywhere else. */
export const qpTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#f7f8f8", contrastText: "#000000" },
    secondary: { main: "#a3a6ab" },
    error: { main: "#f2706b" },
    success: { main: "#4cc38a" },
    background: { default: "#000000", paper: "#0a0a0a" },
    text: { primary: "#f7f8f8", secondary: "#a3a6ab", disabled: "#80848b" },
    divider: "rgba(255,255,255,0.08)",
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: font,
    fontSize: 14,
    button: { textTransform: "none", fontWeight: 500 },
    h1: { fontWeight: 500, letterSpacing: "-0.02em" },
    h2: { fontWeight: 500, letterSpacing: "-0.02em" },
  },
  transitions: {
    easing: { easeInOut: ease, easeOut: ease, easeIn: ease, sharp: ease },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none", border: "1px solid rgba(255,255,255,0.08)" },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 16, backgroundColor: "#0a0a0a", boxShadow: "0 24px 64px rgba(0,0,0,0.6)" },
        container: { backdropFilter: "none" },
      },
    },
    MuiBackdrop: {
      styleOverrides: { root: { backgroundColor: "rgba(0,0,0,0.72)" } },
    },
    MuiPopover: {
      styleOverrides: { paper: { borderRadius: 12 } },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: { borderRadius: 12, backgroundColor: "#0f0f0f", marginTop: 4 },
        listbox: { padding: 4 },
        option: {
          borderRadius: 8,
          minHeight: 36,
          fontSize: 14,
          '&[aria-selected="true"]': { backgroundColor: "rgba(255,255,255,0.08)" },
          "&.Mui-focused": { backgroundColor: "rgba(255,255,255,0.06)" },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#1a1a1a",
          border: "1px solid rgba(255,255,255,0.14)",
          fontSize: 12,
          fontWeight: 400,
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: { width: 40, height: 24, padding: 0 },
        switchBase: {
          padding: 2,
          "&.Mui-checked": { transform: "translateX(16px)", color: "#000" },
          "&.Mui-checked + .MuiSwitch-track": { backgroundColor: "#f7f8f8", opacity: 1 },
        },
        thumb: { width: 20, height: 20, boxShadow: "none" },
        track: { borderRadius: 12, backgroundColor: "#2a2a2a", opacity: 1 },
      },
    },
    MuiSlider: {
      styleOverrides: {
        root: { height: 4 },
        rail: { backgroundColor: "#2a2a2a", opacity: 1 },
        thumb: { width: 16, height: 16, boxShadow: "none", "&:hover, &.Mui-focusVisible": { boxShadow: "0 0 0 6px rgba(255,255,255,0.08)" } },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { height: 2, backgroundColor: "rgba(255,255,255,0.06)" },
        bar: { backgroundColor: "#f7f8f8" },
      },
    },
    MuiSkeleton: {
      styleOverrides: { root: { backgroundColor: "rgba(255,255,255,0.06)" } },
    },
    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          backgroundColor: "#1a1a1a",
          color: "#f7f8f8",
          border: "1px solid rgba(255,255,255,0.14)",
          borderRadius: 12,
          boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
        },
      },
    },
  },
});
