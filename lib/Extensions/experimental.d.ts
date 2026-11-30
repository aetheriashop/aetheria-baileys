import { proto } from '../../WAProto/index.js';
import type { AnyMessageContent, WAMessage, WAMessageKey } from '../Types/index.js';
type AnySocket = {
    user?: {
        id?: string | null;
    } | null;
    logger?: any;
    waUploadToServer?: any;
    relayMessage: (jid: string, message: proto.IMessage, options?: any) => Promise<string>;
    sendMessage: (jid: string, content: any, options?: any) => Promise<WAMessage | undefined>;
    generateMessageTag?: () => string;
    [key: string]: any;
};
export declare const WEBUI_PRIMITIVE_TYPENAME = "GenAIaeacdsnwHtmlPrimitive";
export declare const DEFAULT_WEBUI_BOT_JID = "867051314767696@bot";
export declare const WEBUI_MAX_PAYLOAD_BYTES: number;
/** Builds an internal WhatsApp WebUI payload. Rendering depends on WhatsApp client-side gates and can stop working without notice. */
export declare const buildWebuiMessage: ({ html, title, botJid, forwardOrigin, responseId }: {
    html: string;
    title?: string;
    botJid?: string;
    forwardOrigin?: number;
    responseId?: string;
}) => proto.IMessage;
export declare const sendInlineWebUI: (sock: AnySocket, jid: string, html: string, title?: string, options?: Record<string, any>) => Promise<{
    messageId: any;
    message: proto.IMessage;
}>;
/** Declarative A2UI builder. The WhatsApp Bloks widget wire format is experimental. */
export declare class A2UI {
    private version;
    private catalogId;
    private components;
    private counter;
    private rootChildren;
    private listCardPayload?;
    constructor(options?: {
        catalogId?: string;
        version?: string;
    });
    private nextId;
    private register;
    text(text: string, options?: {
        id?: string;
        variant?: string;
    }): string;
    image(url: string, options?: {
        id?: string;
        variant?: string;
        fit?: string;
    }): string;
    video(url: string, options?: {
        id?: string;
    }): string;
    checkbox(label: string, options?: {
        id?: string;
        value?: boolean;
    }): string;
    textField(label: string, options?: {
        id?: string;
        variant?: string;
    }): string;
    button(childId: string, options?: {
        id?: string;
        variant?: string;
        action?: any;
    }): string;
    card(childId: string, options?: {
        id?: string;
    }): string;
    column(children: string[], options?: {
        id?: string;
        justify?: string;
        align?: string;
    }): string;
    row(children: string[], options?: {
        id?: string;
    }): string;
    divider(options?: {
        id?: string;
    }): string;
    choicePicker(label: string, optionsList: Array<{
        label: string;
        value: string;
    }>, options?: {
        id?: string;
        variant?: string;
        value?: string;
        displayStyle?: string;
        filterable?: boolean;
    }): string;
    root(children: string[]): this;
    listCard(options: {
        title: string;
        items: Array<{
            title: string;
            assetId?: string;
            assetType?: string;
            price?: string;
            trailingLabel?: string;
            emphasis?: string;
        }>;
        fallbackText?: string;
        uuid?: string;
    }): this;
    build(options?: {
        uuid?: string;
        surfaceId?: string;
        type?: string;
        wrapped?: boolean;
    }): {
        uuid: string;
        data: string;
        type: string;
        fallback: string;
    } | {
        uuid: string;
        data: string;
        type: string;
    };
}
export type A2UISendOptions = {
    a2ui: A2UI;
    bodyText?: string;
    footer?: string;
    buttons?: Array<{
        name?: string;
        params?: unknown;
    }>;
    contextInfo?: proto.IContextInfo;
    expiration?: number;
    quoted?: WAMessage;
    type?: string;
    wrapped?: boolean;
    singleScreen?: boolean;
};
export declare const sendA2UIWidget: (sock: AnySocket, jid: string, options: A2UISendOptions) => Promise<WAMessage>;
/** Builds a GenAI rich-menu wire payload. Button CTAs may be decorative and not bot reply-buttons. */
export declare const buildRichMenuMessage: (content?: any) => proto.IMessage;
export declare const sendRichMenu: (sock: AnySocket, jid: string, content: any, options?: {
    messageId?: string;
}) => Promise<{
    messageId: string;
    message: proto.IMessage;
}>;
export declare const hashImagePollOption: (optionName: string, fileSha256?: Uint8Array | Buffer | null) => string;
export type ImagePollOption = {
    name: string;
    image: any;
};
export declare const sendImagePoll: (sock: AnySocket, jid: string, options: {
    name: string;
    options: ImagePollOption[];
    selectableCount?: number;
    quoted?: WAMessage;
    messageSecret?: Uint8Array;
}) => Promise<WAMessage>;
export declare const SCHEDULED_MSG_WINDOW: Readonly<{
    minDelaySeconds: 600;
    maxChatDelaySeconds: number;
    maxChannelDelaySeconds: number;
    maxPerChat: 30;
    revealKeyRetentionSeconds: number;
}>;
export declare const isScheduledTimeValid: (timestampSeconds: number, options?: {
    channel?: boolean;
    nowSeconds?: number;
}) => boolean;
export type ScheduledMessageEncoding = {
    revealKey: Buffer;
    revealKeyId: string;
    encIv: Buffer;
    encPayload: Buffer;
    message: proto.IMessage;
};
/** Encrypts a protobuf message for WhatsApp's conditional-reveal scheduled-message protocol. Server/account support is not guaranteed. */
export declare const encodeScheduledMessage: (content: proto.IMessage, options?: {
    revealKey?: Uint8Array;
    revealKeyId?: string;
    encIv?: Uint8Array;
}) => ScheduledMessageEncoding;
export declare const decodeScheduledMessage: (message: any, revealKeyInput: Uint8Array | Buffer) => proto.Message;
export declare const buildScheduledMsgMetaNode: ({ scheduledTimestampS, revealKeyId, revealKey }: {
    scheduledTimestampS: number;
    revealKeyId: string;
    revealKey: Uint8Array | Buffer;
}) => {
    tag: string;
    attrs: {
        type: string;
        st: string;
    };
    content: {
        tag: string;
        attrs: {
            rkid: string;
        };
        content: Buffer<ArrayBuffer>;
    }[];
};
export declare const sendScheduledMessage: (sock: AnySocket, jid: string, content: proto.IMessage, scheduledTimestampS: number, options?: {
    channel?: boolean;
    revealKey?: Uint8Array;
    revealKeyId?: string;
    encIv?: Uint8Array;
}) => Promise<{
    messageId: string;
    scheduledTimestampS: number;
    revealKey: Buffer;
    revealKeyId: string;
    encIv: Buffer;
    encPayload: Buffer;
    message: proto.IMessage;
}>;
/** Builds message payload for an experimental poll option append (requires a poll created with canAddOption on supported clients). */
export declare const makePollAddOptionMessage: (pollCreationMessageKey: WAMessageKey, option: string) => proto.IMessage;
export declare const sendPollAddOption: (sock: AnySocket, jid: string, pollCreationMessageKey: WAMessageKey, option: string) => Promise<WAMessage>;
export type NewsletterAdminInviteOptions = {
    newsletterJid: string;
    newsletterName: string;
    caption?: string;
    jpegThumbnail?: Uint8Array;
    inviteExpiration?: number;
    contextInfo?: proto.IContextInfo;
};
export type NewsletterFollowerInviteOptions = Omit<NewsletterAdminInviteOptions, 'inviteExpiration'>;
export declare const makeNewsletterAdminInviteMessage: (options: NewsletterAdminInviteOptions) => proto.IMessage;
export declare const makeNewsletterFollowerInviteMessage: (options: NewsletterFollowerInviteOptions) => proto.IMessage;
export declare const sendNewsletterAdminInvite: (sock: AnySocket, recipientJid: string, options: NewsletterAdminInviteOptions) => Promise<WAMessage>;
export declare const sendNewsletterFollowerInvite: (sock: AnySocket, recipientJid: string, options: NewsletterFollowerInviteOptions) => Promise<WAMessage>;
export declare const makeScheduledCallCreationMessage: (options: {
    scheduledTimestampMs: number;
    callType: number;
    title?: string;
}) => proto.IMessage;
export declare const makeScheduledCallEditMessage: (key: WAMessageKey, editType?: number) => proto.IMessage;
export declare const sendScheduledCallCreation: (sock: AnySocket, jid: string, options: {
    scheduledTimestampMs: number;
    callType: number;
    title?: string;
}) => Promise<WAMessage>;
export declare const sendScheduledCallEdit: (sock: AnySocket, jid: string, key: WAMessageKey, editType?: number) => Promise<WAMessage>;
export declare const makeStatusAudienceMetadata: (options?: {
    listName?: string;
    listEmoji?: string;
    audienceType?: number;
}) => proto.IContextInfo["statusAudienceMetadata"];
export declare const makeNewsletterStatusAttribution: (newsletterJid: string, channelMessageId: number, duration?: number) => proto.IStatusAttribution;
export declare const makeGroupStatusAttribution: (authorJid: string) => proto.IStatusAttribution;
export declare const LOCATION_BROADCAST_JID = "location@broadcast";
export declare const isJidLocationBroadcast: (jid: unknown) => jid is typeof LOCATION_BROADCAST_JID;
export declare const makeQuestionMessage: (question: string) => proto.IMessage;
export declare const makeQuestionResponseMessage: (questionKey: WAMessageKey, text: string) => proto.IMessage;
export declare const makeStatusLinkPreviewMetadata: (style: number) => proto.IMessage;
export declare const sendStatusLinkPreview: (sock: AnySocket, text: string, style: number, recipients: string[], options?: {
    messageId?: string;
}) => Promise<WAMessage>;
export declare const sendQuestionMessage: (sock: AnySocket, jid: string, question: string, options?: {
    messageId?: string;
    quoted?: WAMessage;
}) => Promise<WAMessage>;
export declare const makeStatusQuestionAnswerMessage: (key: WAMessageKey, text: string) => proto.IMessage;
export declare const makeStatusQuotedMessage: (originalStatusId: WAMessageKey, text: string, thumbnail?: Uint8Array) => proto.IMessage;
export declare const makeStatusStickerInteractionMessage: (key: WAMessageKey, stickerKey: string, type?: number) => proto.IMessage;
export declare const makeStatusNotificationMessage: (responseMessageKey: WAMessageKey, originalMessageKey: WAMessageKey, type?: number) => proto.IMessage;
export declare const makeStatusMentionMessage: (targetStatusKey: WAMessageKey, group?: boolean) => proto.IMessage;
export declare const makeCommentMessage: (targetMessageKey: WAMessageKey, text: string) => proto.IMessage;
export declare const sendQuestionResponse: (sock: AnySocket, jid: string, questionKey: WAMessageKey, text: string) => Promise<WAMessage>;
export declare const sendStatusQuestionAnswer: (sock: AnySocket, jid: string, statusKey: WAMessageKey, text: string) => Promise<WAMessage>;
export declare const sendStatusQuoted: (sock: AnySocket, jid: string, statusKey: WAMessageKey, text: string, thumbnail?: Uint8Array) => Promise<WAMessage>;
export declare const sendStatusStickerInteraction: (sock: AnySocket, jid: string, statusKey: WAMessageKey, stickerKey: string, type?: number) => Promise<WAMessage>;
export declare const sendStatusNotification: (sock: AnySocket, jid: string, responseKey: WAMessageKey, originalKey: WAMessageKey, type?: number) => Promise<WAMessage>;
export declare const sendCommentMessage: (sock: AnySocket, jid: string, targetMessageKey: WAMessageKey, text: string) => Promise<WAMessage>;
export declare const makeAddYoursMessage: (parentStatusKey: WAMessageKey, content: proto.IMessage) => proto.IMessage;
export declare const sendAddYours: (sock: AnySocket, parentStatusKey: WAMessageKey, content: proto.IMessage, recipients: string[], options?: {
    messageId?: string;
}) => Promise<WAMessage>;
export declare const makeGroupStatusReactionMessage: (statusKey: WAMessageKey, emoji: string) => proto.IMessage;
export declare const sendGroupStatusReaction: (sock: AnySocket, groupJid: string, statusKey: WAMessageKey, emoji: string) => Promise<WAMessage>;
export declare const sendStatusWithAudience: (sock: AnySocket, content: AnyMessageContent, recipients: string[], options?: {
    listName?: string;
    listEmoji?: string;
    audienceType?: number;
    [key: string]: any;
}) => Promise<WAMessage | undefined>;
export declare const sendGroupStatus: (sock: AnySocket, groupJid: string, content: proto.IMessage, options?: any) => Promise<WAMessage>;
export declare const sendStatusMention: (sock: AnySocket, targetStatusKey: WAMessageKey, recipients: string[], options?: any) => Promise<WAMessage>;
export declare const EXPERIMENTAL_FEATURES: Readonly<{
    inlineWebUI: true;
    a2uiBloksWidget: true;
    richMenu: true;
    imagePoll: true;
    modernStatusAndQuestion: true;
    statusLinkPreview: true;
    newsletterInvites: true;
    scheduledCalls: true;
    scheduledMessages: true;
    scheduledMessageCancellation: false;
    voipEngine: false;
}>;
/** Adapter shape for a separately supplied, version-matched VoIP engine. */
export type VoipCallOptions = {
    video?: boolean;
    screenShare?: boolean;
    muted?: boolean;
    [key: string]: unknown;
};
export type VoipClientAdapter = {
    call: (targetJid: string, options?: VoipCallOptions) => Promise<unknown> | unknown;
    callGroup?: (groupJid: string, options?: VoipCallOptions) => Promise<unknown> | unknown;
    playlist?: (items: unknown[], options?: Record<string, unknown>) => unknown;
    enqueue?: (item: unknown) => Promise<unknown> | unknown;
    idle?: () => Promise<unknown> | unknown;
    end?: () => Promise<unknown> | unknown;
    close?: () => Promise<unknown> | unknown;
};
/**
 * VoIP adapter contract for future engines. Clarissa Baileys deliberately does not bundle WhatsApp's WASM engine,
 * Web worker assets, or call/media pipeline. Pass a verified engine factory to use the adapter; without one it fails loudly.
 */
export declare const makeVoipClient: (sock: AnySocket, engineFactory?: (socket: AnySocket) => VoipClientAdapter) => VoipClientAdapter;
export type ExperimentalSocketMethods = {
    sendInlineWebUI: (jid: string, html: string, title?: string, options?: Record<string, any>) => ReturnType<typeof sendInlineWebUI>;
    sendA2UI: (jid: string, options: A2UISendOptions) => ReturnType<typeof sendA2UIWidget>;
    sendRichMenu: (jid: string, content: any, options?: {
        messageId?: string;
    }) => ReturnType<typeof sendRichMenu>;
    sendImagePoll: (jid: string, options: {
        name: string;
        options: ImagePollOption[];
        selectableCount?: number;
        quoted?: WAMessage;
        messageSecret?: Uint8Array;
    }) => ReturnType<typeof sendImagePoll>;
    sendScheduledMessage: (jid: string, content: proto.IMessage, scheduledTimestampS: number, options?: {
        channel?: boolean;
        revealKey?: Uint8Array;
        revealKeyId?: string;
        encIv?: Uint8Array;
    }) => ReturnType<typeof sendScheduledMessage>;
    sendStatusWithAudience: (content: AnyMessageContent, recipients: string[], options?: {
        listName?: string;
        listEmoji?: string;
        audienceType?: number;
        [key: string]: any;
    }) => ReturnType<typeof sendStatusWithAudience>;
    sendGroupStatus: (jid: string, content: proto.IMessage, options?: any) => ReturnType<typeof sendGroupStatus>;
    sendStatusMention: (key: WAMessageKey, recipients: string[], options?: any) => ReturnType<typeof sendStatusMention>;
    sendQuestionResponse: (jid: string, key: WAMessageKey, text: string) => ReturnType<typeof sendQuestionResponse>;
    sendQuestion: (jid: string, question: string, options?: {
        messageId?: string;
        quoted?: WAMessage;
    }) => ReturnType<typeof sendQuestionMessage>;
    sendPollAddOption: (jid: string, key: WAMessageKey, option: string) => ReturnType<typeof sendPollAddOption>;
    sendStatusQuestionAnswer: (jid: string, key: WAMessageKey, text: string) => ReturnType<typeof sendStatusQuestionAnswer>;
    sendStatusQuoted: (jid: string, key: WAMessageKey, text: string, thumbnail?: Uint8Array) => ReturnType<typeof sendStatusQuoted>;
    sendStatusStickerInteraction: (jid: string, key: WAMessageKey, stickerKey: string, type?: number) => ReturnType<typeof sendStatusStickerInteraction>;
    sendStatusNotification: (jid: string, responseKey: WAMessageKey, originalKey: WAMessageKey, type?: number) => ReturnType<typeof sendStatusNotification>;
    sendCommentMessage: (jid: string, key: WAMessageKey, text: string) => ReturnType<typeof sendCommentMessage>;
    sendAddYours: (key: WAMessageKey, content: proto.IMessage, recipients: string[], options?: {
        messageId?: string;
    }) => ReturnType<typeof sendAddYours>;
    sendGroupStatusReaction: (jid: string, key: WAMessageKey, emoji: string) => ReturnType<typeof sendGroupStatusReaction>;
    sendStatusLinkPreview: (text: string, style: number, recipients: string[], options?: {
        messageId?: string;
    }) => ReturnType<typeof sendStatusLinkPreview>;
    sendNewsletterAdminInvite: (recipientJid: string, options: NewsletterAdminInviteOptions) => ReturnType<typeof sendNewsletterAdminInvite>;
    sendNewsletterFollowerInvite: (recipientJid: string, options: NewsletterFollowerInviteOptions) => ReturnType<typeof sendNewsletterFollowerInvite>;
    sendScheduledCallCreation: (jid: string, options: {
        scheduledTimestampMs: number;
        callType: number;
        title?: string;
    }) => ReturnType<typeof sendScheduledCallCreation>;
    sendScheduledCallEdit: (jid: string, key: WAMessageKey, editType?: number) => ReturnType<typeof sendScheduledCallEdit>;
};
export declare const attachExperimentalSocketMethods: <T extends object>(socket: T) => T & ExperimentalSocketMethods;
export {};
//# sourceMappingURL=experimental.d.ts.map