import type { MessageRelayOptions } from '../Types/Message.js';
import { proto } from '../../WAProto/index.js';
type RelaySocket = {
    relayMessage: (jid: string, message: proto.IMessage, options: MessageRelayOptions) => Promise<string>;
};
export type NativeFlowPlatform = 'web' | 'ios' | 'android';
export type NativeFlowButtonInput = {
    name: string;
    params: Record<string, unknown>;
};
export type NativeFlowButton = proto.Message.InteractiveMessage.NativeFlowMessage.INativeFlowButton;
export type NativeFlowButtonValidation = {
    ok: boolean;
    platform: NativeFlowPlatform;
    maxButtons: number;
    errors: string[];
};
export type NativeFlowValidationOptions = {
    /** Explicit opt-in for protocol button names that are not in the reviewed allow-list. */
    allowExperimentalNativeFlowTypes?: boolean;
};
/**
 * Validate native-flow button combinations against the currently documented WA Web/iOS
 * constraints. This is a client-compatibility check, not a guarantee that WhatsApp will
 * render a server-side or account-gated feature.
 */
export declare const checkNativeFlowButtons: (buttons: NativeFlowButtonInput[], platform?: NativeFlowPlatform, options?: NativeFlowValidationOptions) => NativeFlowButtonValidation;
export declare const isWebSupportedNativeFlowButton: (name: string) => boolean;
export type BuildOptions = {
    platform?: NativeFlowPlatform;
    /** Enable explicitly supplied native-flow names not present in the reviewed allow-list. */
    allowExperimentalNativeFlowTypes?: boolean;
    /** Native-flow `messageVersion` written into the payload. Defaults to 1. */
    messageVersion?: number;
};
export type SendOptions = BuildOptions & {
    messageId?: string;
    /** Attach the WhatsApp Web `quality_control` node to the outgoing stanza. */
    qualityControl?: boolean;
};
/**
 * Native-flow button builder integrated into Clarissa Baileys. It intentionally builds only
 * protocol payloads that are represented by the bundled WAProto types; it does not try
 * to bypass device or server-side feature gates.
 */
export declare class Button {
    protected readonly socket: RelaySocket;
    protected titleText: string;
    protected subtitleText: string;
    protected body: string;
    protected footerText: string;
    protected headerPayload?: proto.Message.InteractiveMessage.IHeader;
    protected readonly buttons: NativeFlowButtonInput[];
    protected selection?: {
        title: string;
        sections: Array<{
            title: string;
            rows: Array<{
                header?: string;
                title: string;
                description?: string;
                id: string;
            }>;
        }>;
    };
    protected currentSection?: {
        title: string;
        rows: Array<{
            header?: string;
            title: string;
            description?: string;
            id: string;
        }>;
    };
    constructor(socket: RelaySocket);
    setTitle(value: string): this;
    title(value: string): this;
    /** Fluent alias compatible with common MessageBuilder APIs. */
    header(value: string): this;
    setSubtitle(value: string): this;
    subtitle(value: string): this;
    setBody(value: string): this;
    /** Fluent alias compatible with common MessageBuilder APIs. */
    text(value: string): this;
    setFooter(value: string): this;
    footer(value: string): this;
    /** Set an already-prepared protobuf header; media upload is intentionally not hidden here. */
    setHeader(value: proto.Message.InteractiveMessage.IHeader): this;
    addReply(displayText: string, id: string): this;
    /** Fluent alias for addReply(). */
    button(displayText: string, id: string): this;
    addUrl(displayText: string, url: string): this;
    addCopy(displayText: string, copyCode: string): this;
    addCall(displayText: string, phoneNumber: string): this;
    /** Escape hatch for documented native-flow types not covered by a convenience method. */
    addNativeButton(name: string, params: Record<string, unknown>): this;
    addSelection(title: string): this;
    makeSection(title: string): this;
    makeRow(header: string, title: string, description: string, id: string): this;
    protected getButtonInputs(): NativeFlowButtonInput[];
    build(options?: BuildOptions): proto.IMessage;
    toCard(options?: BuildOptions): proto.Message.IInteractiveMessage;
    /** Resolve the business stanza (`<biz>` node) that matches the native-flow names in the card. */
    resolveBusinessNodes(message: proto.IMessage): unknown[];
    send(jid: string, options?: SendOptions): Promise<string>;
}
/** ButtonV2 exposes a compact quick-reply API over the same validated native-flow format. */
export declare class ButtonV2 extends Button {
    addButton(displayText: string, id: string): this;
}
/**
 * Carousel builder for already-prepared protobuf cards. Each card must include image or
 * video media metadata; use the normal media preparation utilities before adding it.
 */
export declare class Carousel {
    private readonly socket;
    private body;
    private footerText;
    private readonly cards;
    constructor(socket: RelaySocket);
    setBody(value: string): this;
    text(value: string): this;
    setFooter(value: string): this;
    footer(value: string): this;
    addCard(card: proto.Message.IInteractiveMessage | proto.Message.IInteractiveMessage[]): this;
    build(): proto.IMessage;
    send(jid: string, options?: {
        messageId?: string;
    }): Promise<string>;
}
export type AIRichSourceInput = {
    title: string;
    url: string;
    provider?: proto.BotSourcesMetadata.BotSourceItem.SourceProvider;
    query?: string;
    thumbnailUrl?: string;
    faviconUrl?: string;
};
/**
 * Experimental builder for the AIRichResponse protobuf types already bundled in WAProto.
 * This creates a validly-shaped payload only; WhatsApp may gate or change how these
 * internal/experimental message types are rendered on different clients.
 */
export declare class AIRich {
    private readonly socket?;
    private readonly submessages;
    private readonly sources;
    constructor(socket?: RelaySocket);
    text(value: string): this;
    addText(value: string): this;
    addCode(language: string, code: string): this;
    addTable(rows: string[][], title?: string): this;
    addLatex(expression: string, options?: {
        renderedImageUrl?: string;
        width?: number;
        height?: number;
    }): this;
    addInlineImage(url: string, altText?: string, alignment?: proto.AIRichResponseInlineImageMetadata.AIRichResponseImageAlignment, tapLinkUrl?: string): this;
    addMap(centerLatitude: number, centerLongitude: number, annotations: Array<{
        latitude: number;
        longitude: number;
        title?: string;
        body?: string;
    }>): this;
    addSource(source: AIRichSourceInput): this;
    /** Add a WAProto submessage directly for advanced, version-aware use cases. */
    addSubmessage(submessage: proto.IAIRichResponseSubMessage): this;
    build(): proto.IMessage;
    send(jid: string, options?: {
        messageId?: string;
    }): Promise<string>;
}
/** Small, deterministic utilities; unlike remote auto-update helpers, these never fetch or execute code. */
export declare const Toolkit: Readonly<{
    checkNativeFlowButtons: (buttons: NativeFlowButtonInput[], platform?: NativeFlowPlatform, options?: NativeFlowValidationOptions) => NativeFlowButtonValidation;
    isWebSupportedNativeFlowButton: (name: string) => boolean;
    validateHttpUrl: (url: string) => string;
    textMessage: (text: string) => proto.IMessage;
    cloneMessage: <T>(message: T) => T;
}>;
export declare const MessageBuilder: {
    Button: typeof Button;
    ButtonV2: typeof ButtonV2;
    Carousel: typeof Carousel;
    AIRich: typeof AIRich;
    Toolkit: Readonly<{
        checkNativeFlowButtons: (buttons: NativeFlowButtonInput[], platform?: NativeFlowPlatform, options?: NativeFlowValidationOptions) => NativeFlowButtonValidation;
        isWebSupportedNativeFlowButton: (name: string) => boolean;
        validateHttpUrl: (url: string) => string;
        textMessage: (text: string) => proto.IMessage;
        cloneMessage: <T>(message: T) => T;
    }>;
    checkNativeFlowButtons: (buttons: NativeFlowButtonInput[], platform?: NativeFlowPlatform, options?: NativeFlowValidationOptions) => NativeFlowButtonValidation;
    isWebSupportedNativeFlowButton: (name: string) => boolean;
    readRichMessage: (input: unknown) => import("../index.js").ReadRichMessageResult | null;
    readSocialPreview: (input: unknown) => import("../index.js").SocialPreviewResult | null;
};
export declare const MB: {
    Button: typeof Button;
    ButtonV2: typeof ButtonV2;
    Carousel: typeof Carousel;
    AIRich: typeof AIRich;
    Toolkit: Readonly<{
        checkNativeFlowButtons: (buttons: NativeFlowButtonInput[], platform?: NativeFlowPlatform, options?: NativeFlowValidationOptions) => NativeFlowButtonValidation;
        isWebSupportedNativeFlowButton: (name: string) => boolean;
        validateHttpUrl: (url: string) => string;
        textMessage: (text: string) => proto.IMessage;
        cloneMessage: <T>(message: T) => T;
    }>;
    checkNativeFlowButtons: (buttons: NativeFlowButtonInput[], platform?: NativeFlowPlatform, options?: NativeFlowValidationOptions) => NativeFlowButtonValidation;
    isWebSupportedNativeFlowButton: (name: string) => boolean;
    readRichMessage: (input: unknown) => import("../index.js").ReadRichMessageResult | null;
    readSocialPreview: (input: unknown) => import("../index.js").SocialPreviewResult | null;
};
export {};
//# sourceMappingURL=index.d.ts.map