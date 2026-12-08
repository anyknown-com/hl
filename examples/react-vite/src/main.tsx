import { createHl } from "@anyknown/hl"
import { HlProvider } from "@anyknown/hl/react"
import { createRoot } from "react-dom/client"
import { App } from "./app"

const locales = ["en", "fr"]

const hl = await createHl({
	project: "hello",
	target: "web",
	baseUrl: "https://hl.example.com",
	locales,
	sourceLocale: "en",
	fallbackLocale: "en",
	bundles: {
		en: () => import("../hl/web/bundled/en.json"),
		fr: () => import("../hl/web/bundled/fr.json"),
	},
})

createRoot(document.getElementById("root")!).render(
	<HlProvider hl={hl} locales={locales}>
		<App />
	</HlProvider>,
)
