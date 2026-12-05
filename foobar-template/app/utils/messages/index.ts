export const popupType = {
    success: 'success' as T_PopupTypes,
    error: 'error' as T_PopupTypes,
    warning: 'warning' as T_PopupTypes,
    info: 'info' as T_PopupTypes,
};

// a message ready to push: the text is read here (message getters translate into the current language)
export function getMessage(messageType: T_MessageType, ...args: any[]): T_Message {
    const message = typeof messageType === 'function' ? messageType(...args) : messageType;
    return { type: message.type, message: message.message };
}