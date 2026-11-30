/**
 * Responsive startup welcome for the Clarissa Baileys distribution.
 *
 * This module intentionally has no third-party dependencies. The root package
 * entrypoint calls printClarissaBaileysWelcome() during ESM module evaluation, so
 * applications importing Baileys see this banner before their own startup
 * function runs. The provided artwork and user text are kept intact.
 */
const FULL_ART = [
    '   /\\_/\\   ',
    '  ( o.o )  ',
    '   > ^ <   ',
    '  /|   |\\ ',
    ' (_|   |_) ',
];
const ANSI = {
    reset: '\u001b[0m',
    cyan: '\u001b[38;5;51m',
    blue: '\u001b[38;5;39m',
    purple: '\u001b[38;5;141m',
    pink: '\u001b[38;5;213m',
    white: '\u001b[97m',
    boldWhite: '\u001b[1;97m',
};
const CONTACT_LINES = [
    '🫟 Baileys By : Clarissa',
    '🪀 WhatsApp : https://wa.me/88991583829',
    '💬 Telegram : https://t.me/shaaaiu',
];
// Use normal characters and terminal SGR bold instead of custom Unicode bold glyphs.
// This keeps character-cell widths stable so right borders always meet.
const WELCOME_LINE = '💥 WELCOME TO BAILEYS BY CLARISSA 💫';
const THANKS_LINES = [
    'Terimakasi Yang Sudah Menggunakan Baileys ini Dan Juga Makasih Sudah Support Saya Sampai Ketitik Ini Jika Ada Kendala Pada Baileys Ini Silahkan Laporkan',
];
const ART_SEPARATOR = '▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬';
const FOOTER = '▒▒░░░░░░░░░░░░░░░░░░░░░▒▒';
// A fixed maximum width keeps Pterodactyl mobile consoles from wrapping borders.
// Braille art is kept verbatim instead of downsampling it, which distorted the face.
const BANNER_WIDTH = 46;
function characterWidth(character) {
    const codePoint = character.codePointAt(0) || 0;
    // The Pterodactyl/mobile terminal shown in the supplied screenshot renders 🫟
    // as one display cell. Override the generic emoji-block width estimate so
    // this row's right border aligns with the WhatsApp and Telegram rows.
    if (codePoint === 0x1fadf)
        return 1;
    if (codePoint === 0x200d ||
        codePoint === 0xfe0e ||
        codePoint === 0xfe0f ||
        (codePoint >= 0x0300 && codePoint <= 0x036f) ||
        (codePoint >= 0x1f3fb && codePoint <= 0x1f3ff)) {
        return 0;
    }
    if ((codePoint >= 0x1f000 && codePoint <= 0x1faff) ||
        (codePoint >= 0x1100 && codePoint <= 0x115f) ||
        (codePoint >= 0x2e80 && codePoint <= 0xa4cf) ||
        (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
        (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
        (codePoint >= 0xfe10 && codePoint <= 0xfe6f) ||
        (codePoint >= 0xff01 && codePoint <= 0xff60) ||
        (codePoint >= 0xffe0 && codePoint <= 0xffe6)) {
        return 2;
    }
    return 1;
}
function displayWidth(value) {
    return Array.from(value).reduce((total, character) => total + characterWidth(character), 0);
}
function wrapText(value, width) {
    const limit = Math.max(1, width);
    const words = value.trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const word of words) {
        if (displayWidth(word) > limit) {
            if (current) {
                lines.push(current);
                current = '';
            }
            let chunk = '';
            for (const character of Array.from(word)) {
                if (chunk && displayWidth(chunk + character) > limit) {
                    lines.push(chunk);
                    chunk = character;
                }
                else {
                    chunk += character;
                }
            }
            if (chunk)
                lines.push(chunk);
            continue;
        }
        const candidate = current ? `${current} ${word}` : word;
        if (displayWidth(candidate) > limit) {
            if (current)
                lines.push(current);
            current = word;
        }
        else {
            current = candidate;
        }
    }
    if (current)
        lines.push(current);
    return lines.length ? lines : [''];
}
function paint(value, color, enabled) {
    return enabled ? `${color}${value}${ANSI.reset}` : value;
}
function center(value, width) {
    const missing = Math.max(0, width - displayWidth(value));
    return `${' '.repeat(Math.floor(missing / 2))}${value}${' '.repeat(Math.ceil(missing / 2))}`;
}
function styleBodyLine(value, enabled, style) {
    if (!enabled)
        return value;
    if (style === 'title')
        return paint(value, ANSI.boldWhite, true);
    if (style === 'contacts') {
        for (const label of ['Baileys By', 'WhatsApp', 'Telegram']) {
            const index = value.indexOf(label);
            if (index >= 0) {
                return (paint(value.slice(0, index), ANSI.white, true) +
                    paint(label, ANSI.boldWhite, true) +
                    paint(value.slice(index + label.length), ANSI.white, true));
            }
        }
    }
    return paint(value, ANSI.white, true);
}
function drawBox(lines, width, accent, enabled, bodyStyle = 'normal') {
    const innerWidth = Math.max(1, width - 4);
    const border = (left, right) => paint(`${left}${'━'.repeat(Math.max(0, width - 2))}${right}`, accent, enabled);
    const output = [border('╔', '╗')];
    for (const value of lines) {
        for (const line of wrapText(value, innerWidth)) {
            // Give the 🫟 icon a visibly separated label in the rendered console.
            // wrapText intentionally normalizes repeated source spaces, so apply this
            // display-only spacing after wrapping and include it in width calculation.
            const displayLine = bodyStyle === 'contacts' && line.startsWith('🫟 ')
                ? line.replace(/^🫟 /, '🫟  ')
                : line;
            const padding = Math.max(0, innerWidth - displayWidth(displayLine));
            output.push(paint('┃', accent, enabled) +
                ' ' +
                styleBodyLine(displayLine, enabled, bodyStyle) +
                ' '.repeat(padding) +
                ' ' +
                paint('┃', accent, enabled));
        }
    }
    output.push(border('╚', '╝'));
    return output;
}
/** Print the user-provided CLARISSA welcome before the package's normal startup output. */
export function printClarissaBaileysWelcome() {
    const globalFlag = globalThis;
    if (globalFlag.__clarissaBaileysWelcomePrinted)
        return;
    globalFlag.__clarissaBaileysWelcomePrinted = true;
    const colorEnabled = process.env.NO_COLOR === undefined &&
        process.env.FORCE_COLOR !== '0' &&
        process.env.TERM !== 'dumb';
    const output = [''];
    // Use one small, stable column width instead of the PTY's sometimes inaccurate
    // reported width. The logo shape itself is printed unchanged.
    output.push(paint(center(ART_SEPARATOR, BANNER_WIDTH), ANSI.cyan, colorEnabled));
    for (const line of FULL_ART) {
        output.push(paint(center(line, BANNER_WIDTH), ANSI.cyan, colorEnabled));
    }
    output.push(paint(center(ART_SEPARATOR, BANNER_WIDTH), ANSI.cyan, colorEnabled));
    output.push('');
    output.push(...drawBox([WELCOME_LINE], BANNER_WIDTH, ANSI.cyan, colorEnabled, 'title'));
    output.push('');
    output.push(...drawBox(THANKS_LINES, BANNER_WIDTH, ANSI.purple, colorEnabled));
    output.push('');
    output.push(...drawBox(CONTACT_LINES, BANNER_WIDTH, ANSI.pink, colorEnabled, 'contacts'));
    output.push('');
    // Cool + funny ASCII buddy for the Clarissa build.
    const FUNNY_ASCII = [
        '        ✨  (\\_/)  ✨',
        '       ( • (oo) • )',
        '        (\") (\")',
        '   ~ Clarissa Baileys ~',
        '      (\\_/) (\\_/)',
        '      (^.^)(^.^)'
    ];
    for (const line of FUNNY_ASCII) {
        output.push(paint(center(line, BANNER_WIDTH), ANSI.purple, colorEnabled));
    }
    output.push('');
    // Keep the RC19 footer decoration but remove the extra cyan frame around it.
    output.push(paint(center(FOOTER, BANNER_WIDTH), ANSI.cyan, colorEnabled));
    output.push('');
    process.stdout.write(`${output.join('\n')}\n`);
}
//# sourceMappingURL=terminal-welcome.js.map