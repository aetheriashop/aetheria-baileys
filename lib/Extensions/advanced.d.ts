import { proto } from '../../WAProto/index.js';
import type { AnyMessageContent, AuthenticationState, MiscMessageGenerationOptions, WAMediaUpload, WAMessage, WAMessageContent } from '../Types/index.js';
/** A conservative media item accepted by the high-level album sender. */
export type AlbumMediaItem = ({
    image: WAMediaUpload;
    caption?: string;
    mimetype?: string;
    width?: number;
    height?: number;
    contextInfo?: proto.IContextInfo;
}) | ({
    video: WAMediaUpload;
    caption?: string;
    mimetype?: string;
    gifPlayback?: boolean;
    width?: number;
    height?: number;
    contextInfo?: proto.IContextInfo;
});
export type AlbumSendOptions = Omit<MiscMessageGenerationOptions, 'statusJidList'> & {
    /** Stop after the first failed upload. Earlier album items cannot be recalled automatically. */
    onProgress?: (completed: number, total: number) => void;
};
type RelaySocket = {
    user?: {
        id?: string | null;
    } | null;
    sendMessage: (jid: string, content: AnyMessageContent, options?: MiscMessageGenerationOptions) => Promise<WAMessage | undefined>;
    relayMessage: (jid: string, message: proto.IMessage, options?: any) => Promise<string>;
};
/**
 * Walks common WhatsApp message wrappers without mutating the original object.
 * This also supports WebMessageInfo-like objects as input.
 */
export declare const unwrapMessage: (input: unknown) => Record<string, any> | undefined;
export type ReadRichMessageResult = {
    kind: 'ai-rich' | 'a2ui' | 'interactive' | 'bloks';
    messageType?: number;
    title?: string;
    sections: Array<Record<string, any>>;
    contextInfo?: proto.IContextInfo;
    raw: Record<string, any>;
};
/** Decodes the AIRich protobuf payload used by Clarissa's AIRich builder and compatible senders. */
export declare const readRichMessage: (input: unknown) => ReadRichMessageResult | null;
export type SocialPreviewResult = {
    url?: string;
    matchedText?: string;
    title?: string;
    description?: string;
    thumbnailUrl?: string;
    thumbnail?: Uint8Array;
    mediaType?: number;
    sourceType?: string;
    hasVideo?: boolean;
    durationSeconds?: number;
    raw: Record<string, any>;
};
/** Reads social/link-card metadata from common text, video, and forwarded message shapes. */
export declare const readSocialPreview: (input: unknown) => SocialPreviewResult | null;
/** Normalizes a phone number or PN JID, while leaving non-PN destinations untouched. */
export declare const normalizeUserJid: (input: string) => string;
export type ClassicButtonInput = {
    id: string;
    text: string;
};
export type ClassicButtonsInput = {
    text: string;
    title?: string;
    footer?: string;
    buttons: ClassicButtonInput[];
    contextInfo?: proto.IContextInfo;
};
/** Builds a classic reply-button protobuf message. Legacy buttons can be hidden by some WhatsApp clients. */
export declare const buildButtonsMessage: (input: ClassicButtonsInput) => proto.IMessage;
export type ClassicListRow = {
    id: string;
    title: string;
    description?: string;
};
export type ClassicListSection = {
    title?: string;
    rows: ClassicListRow[];
};
export type ClassicListInput = {
    title?: string;
    text: string;
    buttonText: string;
    footer?: string;
    sections: ClassicListSection[];
    contextInfo?: proto.IContextInfo;
};
/** Builds a classic single-select list protobuf message and validates row limits before relay. */
export declare const buildListMessage: (input: ClassicListInput) => proto.IMessage;
/** Relays a prebuilt protobuf message through the current Baileys socket. */
export declare const sendClassicMessage: (socket: RelaySocket, jid: string, message: proto.IMessage, options?: {
    messageId?: string;
    useCachedGroupMetadata?: boolean;
    statusJidList?: string[];
    autoBizNode?: boolean;
    isSecret?: boolean;
    protected?: boolean;
    me?: boolean;
}) => Promise<string>;
/** Sends media as a WhatsApp album using the album parent key already supported by Clarissa Baileys. */
export declare const sendAlbum: (socket: RelaySocket, jid: string, items: AlbumMediaItem[], options?: AlbumSendOptions) => Promise<{
    parent: WAMessage;
    messages: WAMessage[];
}>;
export type RichLinkOptions = {
    url: string;
    title: string;
    description?: string;
    text?: string;
    thumbnail?: Uint8Array | Buffer;
    thumbnailUrl?: string;
    large?: boolean;
    mediaType?: number;
    quoted?: WAMessage;
};
/** Sends a link-card using WhatsApp's externalAdReply context. The client decides whether to render it. */
export declare const richLink: (socket: RelaySocket, jid: string, options: RichLinkOptions) => Promise<WAMessage | undefined>;
export type AdvancedSocketMethods = {
    sendAlbum: (jid: string, items: AlbumMediaItem[], options?: AlbumSendOptions) => ReturnType<typeof sendAlbum>;
    sendClassicMessage: (jid: string, message: proto.IMessage, options?: {
        messageId?: string;
        useCachedGroupMetadata?: boolean;
        statusJidList?: string[];
        autoBizNode?: boolean;
        isSecret?: boolean;
        protected?: boolean;
        me?: boolean;
    }) => Promise<string>;
    richLink: (jid: string, options: RichLinkOptions) => Promise<WAMessage | undefined>;
    sendStatus: (content: AnyMessageContent, recipients: string[], options?: MiscMessageGenerationOptions) => Promise<WAMessage | undefined>;
};
/** Adds convenience methods without replacing or wrapping core socket methods. */
export declare const attachAdvancedSocketMethods: <T extends RelaySocket>(socket: T, autoBizNode?: boolean) => T & AdvancedSocketMethods;
export type InMemoryStore = {
    chats: Map<string, Record<string, any>>;
    contacts: Map<string, Record<string, any>>;
    groupMetadata: Map<string, Record<string, any>>;
    messages: Map<string, WAMessage[]>;
    bind: (ev: any) => InMemoryStore;
    unbind: () => void;
    loadMessage: (jid: string, id: string) => WAMessage | undefined;
    readFromFile: (path: string) => Promise<InMemoryStore>;
    writeToFile: (path: string) => Promise<void>;
};
export declare const makeInMemoryStore: (options?: {
    maxMessagesPerChat?: number;
    logger?: {
        warn?: (...args: any[]) => void;
    };
}) => InMemoryStore;
/** Database adapter contract used by all pluggable auth-state backends. */
export type AuthStateAdapter = {
    get: (category: string, id: string) => Promise<any>;
    set: (category: string, id: string, value: any) => Promise<void>;
    delete: (category: string, id: string) => Promise<void>;
    close?: () => Promise<void> | void;
    transaction?: (work: () => Promise<void>) => Promise<void>;
};
export type AuthStateResult = {
    state: AuthenticationState;
    saveCreds: () => Promise<void>;
};
export type ClosableAuthStateResult = AuthStateResult & {
    close: () => void;
};
/** Stores the complete auth state in one JSON file, with atomic replacement on each write. */
export declare const useSingleFileAuthState: (filePath: string) => Promise<AuthStateResult>;
/** Built-in Node SQLite auth adapter; requires Node.js 22.5+ and does not use better-sqlite3. */
export declare const useSqliteAuthState: (filePath: string, sessionId?: string) => Promise<ClosableAuthStateResult>;
/** PostgreSQL adapter. Pass an already-connected pg Pool or Client. */
export declare const usePostgresAuthState: (pool: any, options?: {
    sessionId?: string;
    tableName?: string;
}) => Promise<AuthStateResult>;
/** MySQL/MariaDB adapter. Pass an already-connected mysql2-compatible pool/connection. */
export declare const useMySQLAuthState: (pool: any, options?: {
    sessionId?: string;
    tableName?: string;
}) => Promise<AuthStateResult>;
/** MongoDB adapter. Pass a connected Db instance from the official mongodb driver. */
export declare const useMongoAuthState: (db: any, options?: {
    sessionId?: string;
    collectionName?: string;
}) => Promise<AuthStateResult>;
/** Redis adapter. Supports node-redis and ioredis-style hash methods. */
export declare const useRedisAuthState: (client: any, options?: {
    sessionId?: string;
    prefix?: string;
}) => Promise<AuthStateResult>;
export declare const useCacheManagerAuthState: (cache: any, options?: {
    sessionId?: string;
    prefix?: string;
}) => Promise<AuthStateResult>;
export declare const makeCacheManagerAuthState: (cache: any, options?: {
    sessionId?: string;
    prefix?: string;
}) => Promise<AuthStateResult>;
/** Generic adapter bridge for NekoDB or another async key-value backend. */
export declare const useNekoDBAuth: (adapterLike: any, namespace?: string) => Promise<AuthStateResult>;
/** Common database-backed store contract for integrations without a built-in adapter. */
export declare const useAdapterAuthState: (adapter: AuthStateAdapter) => Promise<AuthStateResult>;
export type MediaInput = string | Buffer | Uint8Array;
/** Inspect codecs, container, streams, and duration via ffprobe. */
export declare const probeMedia: (input: string) => Promise<Record<string, any>>;
/** Converts a file to an MP4/H.264 WhatsApp-oriented profile. */
export declare const convertToWhatsAppVideo: (input: string, outputPath: string, options?: {
    width?: number;
    height?: number;
    crf?: number;
    preset?: string;
    audioBitrate?: string;
}) => Promise<string>;
/** Converts an audio file to OGG/Opus, suitable for voice-note/audio delivery. */
export declare const convertToOpusAudio: (input: string, outputPath: string, options?: {
    bitrate?: string;
    sampleRate?: number;
    channels?: number;
}) => Promise<string>;
/** Extracts one video thumbnail with FFmpeg and returns the output file path. */
export declare const getVideoThumbnail: (input: string, outputPath: string, options?: {
    timestamp?: string;
    width?: number;
}) => Promise<string>;
/** Resizes an image buffer or path; lazily loads sharp, then falls back to Jimp. Returns a Buffer. */
export declare const resizeImage: (input: MediaInput, options: {
    width: number;
    height?: number;
    fit?: "cover" | "contain" | "fill" | "inside" | "outside";
    format?: "jpeg" | "png" | "webp";
    quality?: number;
}) => Promise<Buffer>;
/** Reads an MP4/MOV movie-header duration directly from its atoms without FFmpeg. */
export declare const getMp4Duration: (input: string | Buffer | Uint8Array) => Promise<number>;
/** View-once V2 flags are deliberately applied in the generation pipeline, not faked at the API surface. */
export declare const inspectMessageContent: (message: WAMessageContent | null | undefined) => {
    contentType: string;
    normalized: proto.IMessage | undefined;
    socialPreview: SocialPreviewResult | null;
    richMessage: ReadRichMessageResult | null;
};
export {};
//# sourceMappingURL=advanced.d.ts.map