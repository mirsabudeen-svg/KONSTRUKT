export const clerkAppearance = {
  variables: {
    colorBackground: "#050505",
    colorText: "#fafafa",
    colorTextSecondary: "#737373",
    colorInput: "#121212",
    colorInputForeground: "#fafafa",
    colorPrimary: "#00e5cc",
    colorDanger: "#ff6b6b",
    colorSuccess: "#00e5cc",
    colorNeutral: "#1a1a1a",
    borderRadius: "8px",
    fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
    fontFamilyButtons: "var(--font-space-mono), monospace",
  },
  elements: {
    card: {
      backgroundColor: "#121212",
      border: "1px solid rgba(255,255,255,0.08)",
      boxShadow: "0 12px 48px rgba(0,0,0,0.55)",
    },
    headerTitle: {
      fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
      letterSpacing: "-0.02em",
    },
    formButtonPrimary: {
      backgroundColor: "#00e5cc",
      color: "#050505",
      fontWeight: 700,
      letterSpacing: "0.06em",
      textTransform: "uppercase" as const,
      "&:hover": {
        backgroundColor: "#5ffff0",
      },
    },
    footerActionLink: {
      color: "#00e5cc",
    },
  },
};
