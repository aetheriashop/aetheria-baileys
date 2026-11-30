import type { proto } from '../../WAProto/index.js';
type RelaySocket = {
    relayMessage: (jid: string, message: proto.IMessage, options: Record<string, unknown>) => Promise<string>;
    waUploadToServer?: unknown;
    user?: {
        id?: string;
    };
};
export type ReplyButtonInput = {
    id: string;
    displayText: string;
};
export type ReplyButtonsInput = {
    text: string;
    footer?: string;
    image?: unknown;
    buttons: ReplyButtonInput[];
    contextInfo?: proto.IContextInfo;
};
export type UrlButtonInput = {
    text: string;
    footer?: string;
    displayText: string;
    url: string;
    merchantUrl?: string;
};
export type InteractiveSendOptions = {
    messageId?: string;
    useCachedGroupMetadata?: boolean;
    statusJidList?: string[];
    isSecret?: boolean;
    protected?: boolean;
    me?: { id: string; lid?: string };
    additionalNodes?: unknown[];
    upload?: unknown;
    logger?: unknown;
    mediaCache?: unknown;
};
/** Node biz untuk tombol reply (profil N23–N26). */
export declare const getReplyButtonsBizNodes: () => unknown[];
/** Node biz untuk tombol URL (profil N03) dan native-flow umum. */
export declare const getNativeFlowBizNodes: () => unknown[];
/**
 * Bangun pesan tombol reply yang terbukti render (profil N23/N24, N25/N26 bila ada gambar).
 * `documentWithCaptionMessage` + `buttonsMessage` + metadata privat (`messageContextInfo`).
 */
export declare const buildReplyButtonsMessage: (input: ReplyButtonsInput, options?: Record<string, unknown>) => Promise<proto.IMessage>;
/** Bangun pesan tombol URL (profil N03). */
export declare const buildUrlButtonMessage: (input: UrlButtonInput) => proto.IMessage;
/** Kirim tombol reply (profil N23–N26). */
export declare const sendReplyButtons: (socket: RelaySocket, jid: string, input: ReplyButtonsInput, options?: InteractiveSendOptions) => Promise<string>;
/** Kirim tombol URL (profil N03). */
export declare const sendUrlButton: (socket: RelaySocket, jid: string, input: UrlButtonInput, options?: InteractiveSendOptions) => Promise<string>;
/** Apakah pesan sudah memakai carrier yang terbukti (documentWithCaptionMessage)? */
export declare const hasVerifiedCarrier: (message: proto.IMessage | null | undefined) => boolean;
/** Bungkus ulang pesan tombol legacy (`buttonsMessage`) ke carrier + metadata yang terbukti. */
export declare const wrapLegacyButtonsMessage: (message: proto.IMessage | null | undefined) => proto.IMessage | null | undefined;
export {};
