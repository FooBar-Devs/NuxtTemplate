// messages are getters: translated into the current language when the popup is pushed
export const THEME_MSGS = {
	THEME__ERROR: {
		type: popupType.error,
		get message() { return translate('messages.theme.error'); },
	},
	THEME_NAME_ALREADY_EXISTS__WARNING: {
		type: popupType.warning,
		get message() { return translate('messages.theme.nameExists'); },
	},
	INVALID_THEME_FORMAT__WARNING: {
		type: popupType.warning,
		get message() { return translate('messages.theme.invalidFormat'); },
	},
} satisfies Record<string, T_MessageType>;