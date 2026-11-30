# Clarissa Baileys RC25 — Developer Guide

**Package:** `@risacakep/risabaileys`  
**Inspected package version:** `7.0.0-rc25.4`  
**Documentation:** <https://clarissa.github.io/clarissa-baileys-docs/>  
**Status:** Release candidate; experimental APIs are not guaranteed to work across all WhatsApp clients or server-side capabilities.

Clarissa Baileys is an unofficial TypeScript toolkit based on the WhiskeySockets Baileys project, with additional Clarissa extensions. It is not affiliated with WhatsApp or Meta.

## 1. Installation

The project currently distributes its RC25 prereleases through the npm `next` dist-tag. Install that channel explicitly:

```bash
npm install @risacakep/risabaileys@next
```

The `latest` dist-tag is maintained separately. Do not omit `@next` when you intend to install the RC25 prerelease channel.

Use Node.js 20 or newer, matching the compatibility target documented by this project. Keep your authentication data private and never commit session credentials to a public repository.

## 2. Basic connection pattern

The package exports `makeWASocket` as both the default export and a named export. Authentication helpers are re-exported from the package entry point.

```ts
import makeWASocket, { useMultiFileAuthState } from "@risacakep/risabaileys";

async function main() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth");
  const socket = makeWASocket({ auth: state });

  socket.ev.on("creds.update", saveCreds);
  return socket;
}

void main();
```

This is a minimal connection pattern, not a complete production deployment. Review the upstream Baileys guidance and the examples shipped with the source before deploying a long-running service. Add appropriate logging, reconnect handling, shutdown handling, and secure storage for credentials in your own application.

## 3. Package entry points and exports

The package metadata identifies `lib/index.js` as the JavaScript entry point and `lib/index.d.ts` as the TypeScript declaration entry point.

The root entry point exports the default and named `makeWASocket` factory, WAProto exports, shared utilities, types, defaults, and these Clarissa-facing modules:

- `MessageBuilder`
- Advanced extensions
- Experimental extensions

The root entry point also invokes the Clarissa terminal welcome display when it is imported.

## 4. MessageBuilder toolkit

The MessageBuilder module exports the following principal classes and helpers:

| Export                           | Purpose                                           |
| :------------------------------- | :------------------------------------------------ |
| `Button`                         | Button-oriented message builder                   |
| `ButtonV2`                       | Newer button builder interface                    |
| `Carousel`                       | Carousel message builder                          |
| `AIRich`                         | Rich/AI-oriented message builder                  |
| `Toolkit`                        | Deterministic helper utilities                    |
| `MessageBuilder`                 | Object grouping the builders and helper functions |
| `MB`                             | Alias for `MessageBuilder`                        |
| `checkNativeFlowButtons`         | Native-flow button validation                     |
| `isWebSupportedNativeFlowButton` | Checks web-supported native-flow button names     |
| `readRichMessage`                | Reads rich-message content                        |
| `readSocialPreview`              | Reads social-preview content                      |

The precise constructor options and supported payload shapes are defined by the installed TypeScript declarations. Consult those declarations rather than assuming that all interactive formats are accepted by every WhatsApp client.

### Interactive-message quick recipes

All of the following are exported from the package root. Rendering is experimental and client-dependent.

- **Reply buttons** — `new Button(sock).addReply(displayText, id).send(jid)` or `sendReplyButtons(sock, jid, { text, buttons })`. Max 3 reply buttons per card.
- **URL button** — `new Button(sock).addUrl(displayText, url).send(jid)` or `sendUrlButton(sock, jid, { text, displayText, url })`.
- **List menu** — `buildListMessage({ text, buttonText, sections })` → `sock.sendMessage(jid, { listMessage: msg.listMessage })`. 1–10 sections, max 10 rows total.
- **Carousel ("page")** — `new Carousel(sock)`, `addCard({ header: { imageMessage | videoMessage }, body: { text } })` (min 2 cards), then `carousel.send(jid)`. Headers must be prepared via `prepareWAMessageMedia` with a socket `upload` function.
- **Build-only payload check** — `Example/interactive-demo.js` generates all four payloads without connecting to WhatsApp.

## 5. Advanced extensions

The advanced module includes the following exported capabilities:

### Message and content helpers

- `unwrapMessage`
- `readRichMessage`
- `readSocialPreview`
- `normalizeUserJid`
- `buildButtonsMessage`
- `buildListMessage`
- `sendClassicMessage`
- `sendAlbum`
- `richLink`
- `inspectMessageContent`

### Socket and in-memory helpers

- `attachAdvancedSocketMethods`
- `makeInMemoryStore`

### Authentication adapters

- `useSingleFileAuthState`
- `useSqliteAuthState`
- `usePostgresAuthState`
- `useMySQLAuthState`
- `useMongoAuthState`
- `useRedisAuthState`
- `useCacheManagerAuthState`
- `useNekoDBAuth`
- `useAdapterAuthState`
- `makeCacheManagerAuthState`

Database-specific helpers expect compatible database clients, pools, or adapter objects supplied by the application. Install and configure the corresponding database driver separately when required; these adapters do not mean that every database server or driver is bundled with Clarissa.

### Media helpers

- `probeMedia`
- `convertToWhatsAppVideo`
- `convertToOpusAudio`
- `getVideoThumbnail`
- `resizeImage`
- `getMp4Duration`

Review the TypeScript declarations and your environment requirements before using media conversion helpers. Availability can depend on external media tooling and platform support.

## 6. Experimental extensions

The experimental module contains APIs for newer or less-established message structures and integrations. The RC25 changelog lists additions including:

- WebUI and A2UI message builders and socket helpers
- Rich Menu builders and helpers
- Image-poll message helpers
- Scheduled-message primitives and helpers
- Question, status, Add Yours, comment, and status-link-preview helpers
- Newsletter invitation helpers
- Scheduled-call message helpers
- Poll-add-option helpers
- An explicit VoIP client adapter contract

Some named exports visible in the source include `A2UI`, `buildWebuiMessage`, `sendInlineWebUI`, `sendA2UIWidget`, `buildRichMenuMessage`, `sendRichMenu`, `sendImagePoll`, `sendScheduledMessage`, `sendPollAddOption`, `sendNewsletterAdminInvite`, `sendNewsletterFollowerInvite`, and `makeVoipClient`.

**Experimental means experimental.** Server support, WhatsApp client versions, account eligibility, payload restrictions, and protocol changes may affect behavior. Test with a separate account and non-critical data. Do not promise delivery or universal compatibility for these message types.

The VoIP feature is exposed through an adapter contract; the VoIP engine is not bundled by this package. Applications must provide a compatible adapter/engine where required.

## 7. Source examples

The source repository contains:

- `Example/example.ts` — standard socket example
- `Example/experimental-features.ts` — examples of selected experimental APIs

Treat these files and the installed `.d.ts` declarations as the reference for exact call signatures. Example files in the source repository are not necessarily included in the published npm tarball.

## 8. Release and compatibility notes

- `7.0.0-rc25.4` is a prerelease, not a stable release.
- Install the RC25 channel with `@next` explicitly.
- Interactive and experimental protocol features may change between prereleases.
- Review `CHANGELOG.md` for release-by-release notes in the source repository.
- Keep authentication state secure and maintain backups before changing persistence adapters.
- Do not generate or modify WAProto files unless you intentionally maintain the protocol schema and understand the consequences.

## 9. Credits and disclaimer

Clarissa Baileys is derived from [WhiskeySockets/Baileys](https://github.com/WhiskeySockets/Baileys). The project retains the upstream MIT license notice in its `LICENSE` file. Preserve upstream copyright and license notices when redistributing applicable source portions.

This is an unofficial community project and is not affiliated with WhatsApp or Meta. WhatsApp is a trademark of its respective owner.

For project documentation, see <https://clarissa.github.io/clarissa-baileys-docs/>.
