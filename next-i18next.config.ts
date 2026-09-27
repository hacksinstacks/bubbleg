import path from "path";

const config = {
  i18n: {
    defaultLocale: "en",
    locales: ["en", "hi"],
  },
  localePath: path.resolve("./public/locales"),
  ns: ["common", "home", "products", "orders", "admin"],
  defaultNS: "common",
  interpolation: {
    escapeValue: false,
  },
};

export default config;
