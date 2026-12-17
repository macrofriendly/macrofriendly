import { getLocales } from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import it from "./locales/it.json";

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, it: { translation: it satisfies typeof en } },
  lng: getLocales()[0]?.languageCode ?? "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
