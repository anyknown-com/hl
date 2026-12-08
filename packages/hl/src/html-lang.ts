const HTML_LANG: Record<string, string> = { "zh-TW": "zh-Hant" }

export function setHtmlLang(locale: string): void {
	if (typeof document !== "undefined") document.documentElement.lang = HTML_LANG[locale] ?? locale
}
