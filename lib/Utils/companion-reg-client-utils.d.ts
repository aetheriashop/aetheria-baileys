import type { AuthenticationCreds, WABrowserDescription } from '../Types/index.js';
import type { BinaryNode } from '../WABinary/index.js';
import type { ILogger } from './logger.js';
export declare enum CompanionWebClientType {
    UNKNOWN = 0,
    CHROME = 1,
    EDGE = 2,
    FIREFOX = 3,
    IE = 4,
    OPERA = 5,
    SAFARI = 6,
    ELECTRON = 7,
    UWP = 8,
    OTHER_WEB_CLIENT = 9
}
export declare const getCompanionWebClientType: ([os, browserName]: WABrowserDescription) => CompanionWebClientType;
export declare const getCompanionPlatformId: (browser: WABrowserDescription) => string;
export declare const buildPairingQRData: (ref: string, noiseKeyB64: string, identityKeyB64: string, advB64: string, browser: WABrowserDescription) => string;
export type PairingQRRenderer = {
    /** Render the next ref's QR. Returns false once the server's allotment is spent. */
    next(): boolean;
    /** Re-render the QR currently on screen without consuming a ref. */
    refresh(): boolean;
};
/**
 * Retains the current QR reference so a registration-refresh notification can
 * re-render it without consuming the server's limited reference pool.
 * The callback receives a ref, not a prebuilt URL, so callers can read the
 * newest adv secret each time the QR is rendered.
 */
export declare const makePairingQRRenderer: (refs: string[], render: (ref: string) => void) => PairingQRRenderer;
export type CompanionRegRefreshContext = {
    creds: AuthenticationCreds;
    emitCredsUpdate: (update: Partial<AuthenticationCreds>) => void;
    refreshQR: () => void;
    logger: ILogger;
};
export type CompanionRegRefreshOutcome = 'rotated' | 'ignored_malformed' | 'ignored_registered';
/**
 * Process a WhatsApp companion registration refresh. The server can retire the
 * adv secret currently encoded in an unregistered device's QR. Rotate it using
 * cryptographically secure bytes, persist the update, and re-render the same
 * QR ref. Do not rotate a credential when `creds.me` exists: phone-code pairing
 * also places `me` in creds before the server accepts the registration.
 *
 * This is protocol-specific behavior and does not guarantee that WhatsApp's
 * server will accept every pairing flow or client version.
 */
export declare const handleCompanionRegRefresh: (node: BinaryNode, { creds, emitCredsUpdate, refreshQR, logger }: CompanionRegRefreshContext) => CompanionRegRefreshOutcome;
//# sourceMappingURL=companion-reg-client-utils.d.ts.map