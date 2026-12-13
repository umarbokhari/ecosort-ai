/**
 * Simple English / Urdu dictionary for core UI chrome.
 * We keep all translations in one place so every page can support
 * English ("en") and Urdu ("ur") consistently.
 */
export const UI_TEXT = {
  en: {
    brand: "EcoSort AI",
    nav: {
      scan: "Scan",
      history: "History",
      dashboard: "Dashboard",
      settings: "Settings",
      login: "Log in",
      register: "Get Started",
      logout: "Log out",
    },
    disclaimer:
      "Informational notice: EcoSort AI provides AI-assisted waste sorting guidance based on general Pakistani recycling rules. Always follow your local municipal or hazardous-waste instructions.",
  },
  ur: {
    brand: "ایکو سورٹ اے آئی",
    nav: {
      scan: "اسکین کریں",
      history: "ریکارڈ",
      dashboard: "ڈیش بورڈ",
      settings: "سیٹنگز",
      login: "لاگ ان",
      register: "شروع کریں",
      logout: "لاگ آؤٹ",
    },
    disclaimer:
      "معلوماتی نوٹ: EcoSort AI پاکستانی ری سائیکلنگ اصولوں کی بنیاد پر اے آئی رہنمائی فراہم کرتا ہے۔ خطرناک یا مخصوص کچرے کے لیے ہمیشہ اپنے مقامی بلدیاتی قوانین پر عمل کریں۔",
  },
};

export function getText(lang = "en") {
  return UI_TEXT[lang] || UI_TEXT.en;
}
