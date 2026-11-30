import { randomBytes, randomUUID } from 'node:crypto';
import { proto } from '../../WAProto/index.js';
import { prepareWAMessageMedia } from '../Utils/messages.js';
import { generateMessageIDV2, unixTimestampSeconds } from '../Utils/generics.js';

/**
 * Profil interaktif yang terbukti render di iOS + WhatsApp Web (uji live 6–7 Okt 2026):
 *  - N23/N24 : tombol reply teks      -> documentWithCaptionMessage + buttonsMessage + metadata privat
 *  - N25/N26 : tombol reply + gambar  -> sama, headerType IMAGE (4)
 *  - N03     : tombol URL             -> nativeFlowMessage cta_url + messageParamsJson
 *  - N04     : list single-select     -> listMessage langsung + node biz list
 *
 * Profil native-flow "quick_reply" polos TIDAK dipakai karena pada uji tersebut
 * tidak render di WhatsApp Web (I01/I01M/I01V) dan tombolnya disabled di iOS (N15/N51).
 */

const MAX_REPLY_BUTTONS = 3;

const assertText = (value, field) => {
    if (typeof value !== 'string' || !value.trim()) {
        throw new TypeError(field + ' must be a non-empty string');
    }
    return value.trim();
};

const assertHttpUrl = (value, field) => {
    let parsed;
    try {
        parsed = new URL(value);
    }
    catch {
        throw new TypeError(field + ' must be an absolute http(s) URL');
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new TypeError(field + ' must use http or https');
    }
    if (parsed.username || parsed.password) {
        throw new TypeError(field + ' must not contain embedded credentials');
    }
    return parsed.toString();
};

const normalizeReplyButtons = (buttons) => {
    if (!Array.isArray(buttons) || buttons.length === 0) {
        throw new TypeError('reply buttons require at least one button');
    }
    if (buttons.length > MAX_REPLY_BUTTONS) {
        throw new RangeError('reply buttons support at most ' + MAX_REPLY_BUTTONS + ' buttons');
    }
    const seen = new Set();
    return buttons.map((button, index) => {
        const id = assertText(button?.id, 'buttons[' + index + '].id');
        const displayText = assertText(button?.displayText ?? button?.text, 'buttons[' + index + '].displayText');
        if (seen.has(id)) {
            throw new TypeError('duplicate reply button id: ' + id);
        }
        seen.add(id);
        return { id, displayText };
    });
};

/**
 * Metadata privat yang dipakai profil N23–N26 ("full private metadata").
 * Nilai key-hash/timestamp bersifat opaque; yang penting bentuk & konsistensinya.
 */
const buildPrivateContextInfo = () => ({
    messageSecret: randomBytes(32),
    deviceListMetadata: {
        recipientKeyHash: randomBytes(10),
        recipientTimestamp: unixTimestampSeconds()
    },
    deviceListMetadataVersion: 2
});

/** Node biz untuk tombol reply (profil N23–N26). */
export const getReplyButtonsBizNodes = () => [
    {
        tag: 'biz',
        attrs: {
            actual_actors: '2',
            host_storage: '2',
            privacy_mode_ts: unixTimestampSeconds().toString()
        },
        content: [
            {
                tag: 'interactive',
                attrs: { type: 'native_flow', v: '1' },
                content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
            },
            {
                tag: 'quality_control',
                attrs: { decision_id: randomBytes(20).toString('hex'), source_type: 'third_party' },
                content: [{ tag: 'decision_source', attrs: { value: 'df' } }]
            }
        ]
    }
];

/** Node biz untuk tombol URL (profil N03) dan native-flow umum. */
export const getNativeFlowBizNodes = () => [
    {
        tag: 'biz',
        attrs: {
            actual_actors: '2',
            host_storage: '2',
            privacy_mode_ts: unixTimestampSeconds().toString()
        },
        content: [
            {
                tag: 'interactive',
                attrs: { type: 'native_flow', v: '1' },
                content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
            }
        ]
    }
];

/**
 * Bangun pesan tombol reply yang terbukti render (profil N23/N24, N25/N26 bila ada gambar).
 * @param {{ text: string, footer?: string, buttons: Array<{id: string, displayText: string}>, image?: any, contextInfo?: object }} input
 * @param {object} [options] opsi prepareWAMessageMedia (upload, logger, mediaCache, ...)
 * @returns {Promise<proto.IMessage>}
 */
export const buildReplyButtonsMessage = async (input, options = {}) => {
    if (!input || typeof input !== 'object') {
        throw new TypeError('reply buttons input is required');
    }
    const text = assertText(input.text, 'text');
    const buttons = normalizeReplyButtons(input.buttons);
    if (input.footer !== undefined && typeof input.footer !== 'string') {
        throw new TypeError('footer must be a string');
    }
    let imageMessage;
    if (input.image !== undefined && input.image !== null) {
        if (typeof options.upload !== 'function') {
            throw new TypeError('sending reply buttons with an image requires a socket upload function (upload)');
        }
        const prepared = await prepareWAMessageMedia({ image: input.image }, options);
        imageMessage = prepared.imageMessage;
        if (!imageMessage) {
            throw new Error('image preparation returned no imageMessage');
        }
    }
    const buttonsMessage = {
        contentText: text,
        footerText: input.footer || undefined,
        headerType: imageMessage ? proto.Message.ButtonsMessage.HeaderType.IMAGE : proto.Message.ButtonsMessage.HeaderType.EMPTY,
        buttons: buttons.map((button) => ({
            buttonId: button.id,
            buttonText: { displayText: button.displayText },
            type: proto.Message.ButtonsMessage.Button.Type.RESPONSE
        })),
        ...(imageMessage ? { imageMessage } : {}),
        ...(input.contextInfo ? { contextInfo: input.contextInfo } : {})
    };
    return {
        messageContextInfo: buildPrivateContextInfo(),
        documentWithCaptionMessage: { message: { buttonsMessage } }
    };
};

/**
 * Bangun pesan tombol URL (profil N03).
 * @param {{ text: string, footer?: string, displayText: string, url: string, merchantUrl?: string }} input
 */
export const buildUrlButtonMessage = (input) => {
    if (!input || typeof input !== 'object') {
        throw new TypeError('url button input is required');
    }
    const text = assertText(input.text, 'text');
    const displayText = assertText(input.displayText, 'displayText');
    const url = assertHttpUrl(input.url, 'url');
    const merchantUrl = input.merchantUrl === undefined ? url : assertHttpUrl(input.merchantUrl, 'merchantUrl');
    return {
        interactiveMessage: {
            body: { text },
            ...(input.footer ? { footer: { text: input.footer } } : {}),
            nativeFlowMessage: {
                buttons: [
                    {
                        name: 'cta_url',
                        buttonParamsJson: JSON.stringify({ display_text: displayText, url, merchant_url: merchantUrl })
                    }
                ],
                messageParamsJson: JSON.stringify({ from: 'api', templateId: randomUUID() })
            }
        }
    };
};

const relayInteractive = async (socket, jid, message, nodes, options) => {
    if (!socket || typeof socket.relayMessage !== 'function') {
        throw new TypeError('a connected socket with relayMessage is required');
    }
    if (!jid) {
        throw new TypeError('jid is required');
    }
    const additionalNodes = options.additionalNodes
        ? [...nodes, ...options.additionalNodes]
        : nodes;
    return socket.relayMessage(jid, message, {
        messageId: options.messageId || generateMessageIDV2(socket.user?.id || undefined),
        useCachedGroupMetadata: options.useCachedGroupMetadata,
        statusJidList: options.statusJidList,
        isSecret: options.isSecret,
        protected: options.protected,
        me: options.me,
        additionalNodes
    });
};

/** Kirim tombol reply (profil N23–N26). */
export const sendReplyButtons = async (socket, jid, input, options = {}) => {
    const message = await buildReplyButtonsMessage(input, {
        ...options,
        upload: options.upload || socket?.waUploadToServer
    });
    return relayInteractive(socket, jid, message, getReplyButtonsBizNodes(), options);
};

/** Kirim tombol URL (profil N03). */
export const sendUrlButton = async (socket, jid, input, options = {}) => {
    const message = buildUrlButtonMessage(input);
    return relayInteractive(socket, jid, message, getNativeFlowBizNodes(), options);
};

/** Apakah pesan sudah memakai carrier yang terbukti (documentWithCaptionMessage)? */
export const hasVerifiedCarrier = (message) => !!message?.documentWithCaptionMessage?.message;

/**
 * Bungkus ulang pesan tombol legacy (`buttonsMessage`) ke carrier + metadata yang terbukti.
 * Dipakai oleh patchMessageBeforeSending agar pemakaian lama tetap jalan.
 */
export const wrapLegacyButtonsMessage = (message) => {
    if (!message || !message.buttonsMessage || hasVerifiedCarrier(message)) {
        return message;
    }
    return {
        messageContextInfo: buildPrivateContextInfo(),
        documentWithCaptionMessage: { message }
    };
};
