const { TRANSLATED_LOCALES } = require("../../packages/i18n/src/locale.ts");
const { NATIVE_NAMES } = require("./src/shared/native-names.ts");

const MESSAGES = "../../packages/i18n/src/messages";
const IOS_LANGUAGE_TAGS = { zh: "zh-Hans" };

/** @param {string} text */
const withNativePlaceholders = (text) => text.replaceAll("{", "$" + "{");

/** @param {string} locale @returns {Record<string, string>} */
function translations(locale) {
  if (locale === "en") return {};
  return {
    ...require(`${MESSAGES}/${locale}/mobile/widget.ts`).messages,
    ...require(`${MESSAGES}/${locale}/mobile/settings.ts`).messages,
  };
}

/** @param {string} locale */
function nativeNames(locale) {
  const translated = translations(locale);
  return Object.fromEntries(
    Object.entries(NATIVE_NAMES).map(([english, key]) => [
      withNativePlaceholders(english),
      withNativePlaceholders(translated[key] ?? english),
    ]),
  );
}

module.exports = Object.fromEntries(
  TRANSLATED_LOCALES.map((locale) => [
    IOS_LANGUAGE_TAGS[locale] ?? locale,
    { ios: { "Localizable.strings": nativeNames(locale) } },
  ]),
);
