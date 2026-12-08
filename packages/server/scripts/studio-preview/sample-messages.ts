type Sample = { description?: string; stale?: string[]; text: Record<string, string> }

export const LOCALES = ["en", "zh-Hant", "ja", "fr", "de", "es"]

export const HUMAN = ["en", "zh-Hant"]

export const SAMPLES: Record<string, Sample> = {
	"common.cancel": {
		description: "Button that closes a dialog without changes.",
		text: {
			en: "Cancel",
			"zh-Hant": "取消",
			ja: "キャンセル",
			fr: "Annuler",
			de: "Abbrechen",
			es: "Cancelar",
		},
	},
	"common.save": {
		description: "Button that saves the form.",
		text: { en: "Save", "zh-Hant": "儲存", ja: "保存", fr: "Enregistrer", de: "Speichern", es: "Guardar" },
	},
	"common.retry": {
		description: "Button shown after a request fails.",
		stale: ["ja", "fr", "de", "es"],
		text: {
			en: "Try again",
			"zh-Hant": "再試一次",
			ja: "再試行",
			fr: "Réessayer",
			de: "Wiederholen",
			es: "Reintentar",
		},
	},
	"common.loading": {
		text: { en: "Loading…", "zh-Hant": "載入中…", ja: "読み込み中…", fr: "Chargement…", de: "Wird geladen…" },
	},
	"chat.composer.placeholder": {
		description: "Placeholder in the empty message box.",
		text: {
			en: "Message {name}",
			"zh-Hant": "傳訊息給 {name}",
			ja: "{name} にメッセージ",
			fr: "Message à {name}",
			de: "Nachricht an {name}",
			es: "Mensaje para {name}",
		},
	},
	"chat.composer.send": {
		description: "Send button next to the message box.",
		text: { en: "Send", "zh-Hant": "傳送", ja: "送信", fr: "Envoyer", de: "Senden", es: "Enviar" },
	},
	"chat.composer.stop": {
		description: "Stops the reply that is being written.",
		text: { en: "Stop", "zh-Hant": "停止", ja: "停止", fr: "Arrêter", de: "Stoppen" },
	},
	"chat.thread.unread": {
		description: "Badge on a thread with unread replies.",
		stale: ["fr"],
		text: {
			en: "{count, plural, one {# unread reply} other {# unread replies}}",
			"zh-Hant": "{count} 則未讀回覆",
			ja: "未読の返信 {count} 件",
			fr: "{count, plural, one {# réponse non lue} other {# réponses non lues}",
			de: "{count, plural, one {# ungelesene Antwort} other {# ungelesene Antworten}}",
			es: "{count, plural, one {# respuesta sin leer} other {# respuestas sin leer}}",
		},
	},
	"chat.thread.typing": {
		description: "Shown while someone is writing.",
		text: {
			en: "{name} is typing…",
			"zh-Hant": "{name} 正在輸入…",
			ja: "{name} が入力中…",
			fr: "{name} écrit…",
			de: "{person} schreibt…",
			es: "{name} está escribiendo…",
		},
	},
	"chat.thread.empty": {
		description: "Empty state of a new thread.",
		text: { en: "No messages yet. Say hello.", "zh-Hant": "還沒有訊息，打個招呼吧。" },
	},
	"chat.reply.copy": {
		text: {
			en: "Copy reply",
			"zh-Hant": "複製回覆",
			ja: "返信をコピー",
			fr: "Copier la réponse",
			de: "Antwort kopieren",
			es: "Copiar respuesta",
		},
	},
	"chat.reply.edited": {
		description: "Small note under an edited reply.",
		stale: ["ja", "de"],
		text: {
			en: "Edited {time}",
			"zh-Hant": "已編輯 {time}",
			ja: "{time} に編集済み",
			fr: "Modifié {time}",
			de: "Bearbeitet {time}",
			es: "Editado {time}",
		},
	},
	"files.count": {
		description: "Number of files in a folder.",
		text: {
			en: "{count, plural, =0 {No files} one {# file} other {# files}}",
			"zh-Hant": "{count, plural, =0 {沒有檔案} other {# 個檔案}}",
			ja: "{count, plural, =0 {ファイルなし} other {# 個のファイル}}",
			fr: "{count, plural, =0 {Aucun fichier} one {# fichier} other {# fichiers}}",
			de: "{count, plural, =0 {Keine Dateien} one {# Datei} other {# Dateien}}",
			es: "{count, plural, =0 {Sin archivos} one {# archivo} other {# archivos}}",
		},
	},
	"files.upload": {
		description: "Button that opens the file picker.",
		text: {
			en: "Upload files",
			"zh-Hant": "上傳檔案",
			ja: "ファイルをアップロード",
			fr: "Importer des fichiers",
			de: "Dateien hochladen",
			es: "Subir archivos",
		},
	},
	"files.upload.failed": {
		description: "Error after an upload fails.",
		text: {
			en: "{file} could not be uploaded.",
			"zh-Hant": "無法上傳檔案。",
			ja: "{file} をアップロードできませんでした。",
			fr: "Impossible d’importer {file}.",
			de: "{file} konnte nicht hochgeladen werden.",
			es: "No se pudo subir {file}.",
		},
	},
	"files.delete.confirm": {
		description: "Question in the delete dialog.",
		text: {
			en: "Delete {name}? This cannot be undone.",
			"zh-Hant": "要刪除 {name} 嗎？此操作無法復原。",
			ja: "{name} を削除しますか？元に戻せません。",
			fr: "Supprimer {name} ? Cette action est irréversible.",
			de: "{name} löschen? Das lässt sich nicht rückgängig machen.",
			es: "¿Eliminar {name}? No se puede deshacer.",
		},
	},
	"files.shared.by": {
		description: "Who shared a file with you.",
		text: {
			en: "Shared by {owner}",
			"zh-Hant": "由 {owner} 分享",
			ja: "{owner} が共有",
			fr: "",
			de: "Geteilt von {owner}",
			es: "Compartido por {owner}",
		},
	},
	"files.sort.recent": {
		text: {
			en: "Most recent",
			"zh-Hant": "最近",
			ja: "最近",
			fr: "Les plus récents",
			de: "Neueste",
			es: "Más recientes",
		},
	},
	"settings.title": {
		description: "Title of the settings page.",
		text: {
			en: "Settings",
			"zh-Hant": "設定",
			ja: "設定",
			fr: "Réglages",
			de: "Einstellungen",
			es: "Ajustes",
		},
	},
	"settings.account.email": {
		description: "Label of the email field.",
		text: { en: "Email", "zh-Hant": "電子郵件", ja: "メール", fr: "E-mail", de: "E-Mail", es: "Correo" },
	},
	"settings.account.signOut": {
		text: {
			en: "Sign out",
			"zh-Hant": "登出",
			ja: "サインアウト",
			fr: "Se déconnecter",
			de: "Abmelden",
			es: "Cerrar sesión",
		},
	},
	"settings.language.label": {
		description: "Label above the language picker.",
		stale: ["es"],
		text: {
			en: "App language",
			"zh-Hant": "App 語言",
			ja: "アプリの言語",
			fr: "Langue de l’app",
			de: "App-Sprache",
			es: "Idioma",
		},
	},
	"settings.notifications.digest": {
		description: "Choice for the email digest.",
		text: {
			en: "{period, select, daily {Every day} weekly {Every week} other {Never}}",
			"zh-Hant": "{period, select, daily {每天} weekly {每週} other {永不}}",
			ja: "{period, select, daily {毎日} weekly {毎週} other {送らない}}",
			fr: "{period, select, daily {Chaque jour} weekly {Chaque semaine} other {Jamais}}",
			de: "{period, select, daily {Täglich} weekly {Wöchentlich} other {Nie}}",
		},
	},
	"settings.storage.used": {
		description: "How much storage is used.",
		text: {
			en: "{used} of {total} used",
			"zh-Hant": "已使用 {used}，共 {total}",
			ja: "{total} 中 {used} を使用",
			fr: "{used} utilisés sur {total}",
			de: "{used} von {total} belegt",
			es: "{used} de {total} usados",
		},
	},
	"settings.storage.upgrade": {
		description: "Link to the plans page.",
		text: { en: "Get more storage", "zh-Hant": "取得更多空間" },
	},
}
