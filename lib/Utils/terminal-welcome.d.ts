/**
 * Responsive startup welcome for the Clarissa Baileys distribution.
 *
 * This module intentionally has no third-party dependencies. The root package
 * entrypoint calls printClarissaBaileysWelcome() during ESM module evaluation, so
 * applications importing Baileys see this banner before their own startup
 * function runs. The provided artwork and user text are kept intact.
 */
/** Print the user-provided CLARISSA welcome before the package's normal startup output. */
export declare function printClarissaBaileysWelcome(): void;
//# sourceMappingURL=terminal-welcome.d.ts.map