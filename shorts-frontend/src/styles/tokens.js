const THEME_MODE = "learning"; // set to "dark" to restore the older look

const learningTokens = {
  radiusMd: 10,
  radiusLg: 16,
  radiusPill: 999,
  glassBorder: "1px solid rgba(88, 204, 2, 0.25)",
  glassBg: "rgba(255, 255, 255, 0.88)",
  shadowCard: "0 12px 28px rgba(28, 176, 246, 0.18)",
  shadowSoft: "0 8px 20px rgba(88, 204, 2, 0.15)",
};

const darkTokens = {
  radiusMd: 8,
  radiusLg: 12,
  radiusPill: 20,
  glassBorder: "1px solid rgba(255,255,255,0.15)",
  glassBg: "rgba(255,255,255,0.12)",
  shadowCard: "0 10px 40px rgba(0, 0, 0, 0.45)",
  shadowSoft: "0 8px 20px rgba(0, 0, 0, 0.25)",
};

export const uiTokens = THEME_MODE === "learning" ? learningTokens : darkTokens;

