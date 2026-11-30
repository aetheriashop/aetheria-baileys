# Changelog

## Unreleased

### Added

- `Example/interactive-demo.js` — build-only payload generator for reply buttons, URL button, list menu, dan carousel ("page"). Bisa juga mode live dengan `RISA_TEST_JID` env.
- Section "Interactive Messages" di `README.md` dan quick recipes di `CLARISSA-BAILEYS-RC25.md` untuk `Button`, `ButtonV2`, `Carousel`, `buildListMessage`, `sendReplyButtons`, `sendUrlButton`.

## 7.0.0-rc25.16

### Changed

- Package renamed from `@risacakep/risayap` to **`@risacakep/risabaileys`**. The old name was replaced by an npm `security holding package` (`0.0.1-security`, maintainer `npm-support`) on 2026-11-16, so all old tarballs return 404. Code and API are unchanged.

### Notes

- Install with `npm i @risacakep/risabaileys` (or pin the version). Offline installs can use the published tarball directly.
- See `7.0.0-rc25.15` below for the button/interactive-message work.

## 7.0.0-rc25.15

### Added

- `lib/Extensions/interactive.js`: button/interactive builders based on the live-tested profiles from upstream PR #2849 (iOS + WhatsApp Web, 6–7 Oct 2026).
  - `buildReplyButtonsMessage()` / `sendReplyButtons()` — profile N23/N24 (text) and N25/N26 (image, `headerType: IMAGE`): `documentWithCaptionMessage` carrier + `buttonsMessage` + private metadata (`messageContextInfo.messageSecret`, `deviceListMetadata`) + `<biz>` with `quality_control`.
  - `buildUrlButtonMessage()` / `sendUrlButton()` — profile N03: `interactiveMessage.nativeFlowMessage` with `cta_url` and `messageParamsJson: { from: 'api', templateId }`.
  - `getReplyButtonsBizNodes()`, `getNativeFlowBizNodes()`, `hasVerifiedCarrier()`, `wrapLegacyButtonsMessage()`.
- `generateWAMessageContent()` now accepts the upstream-style content keys `buttons`, `sections`, and `interactiveMessage`.
- Native-flow button allow-list extended with the flow names already observed by WhatsApp Web and used by the library's own business-stanza resolver: `mpm`, `call_request`, `view_catalog`, `wa_pay_detail`, `review_and_pay`, `review_order`, `payment_info`, `payment_status`, `payment_method`.
- `Button.build({ messageVersion })` to set the native-flow `messageVersion` (defaults to `1`).
- `Button.send({ qualityControl: true })` to attach the WhatsApp Web `quality_control` node to the outgoing stanza.
- `Button.resolveBusinessNodes(message)` exposes the resolved `<biz>` stanza for a built card.

### Changed

- `Button.send()` now resolves the business stanza through `buildInteractiveBizNodes()`, so dedicated flows (catalog, order/payment, location, ...) send the matching stanza name instead of always the generic `mixed` flow. Plain quick-reply cards keep the `mixed` flow.
- `sendClassicMessage()` now attaches the reply-button business nodes (`<biz>` + `quality_control`) when the message contains a `buttonsMessage`.

### Notes

- Native-flow `quick_reply` payloads are **not** used for reply buttons: the same live tests showed they do not render on WhatsApp Web (I01/I01M/I01V) and render as disabled buttons on the tested iOS client (N15/N51). Use `sendReplyButtons` / `sendButtons` for reply buttons.
- `viewOnceMessage` is not used as a button carrier (same test series: Web does not render it).
- Android-only flows (`single_select`, `send_location`, `address_message`, `cta_reminder`, `cta_cancel_reminder`) are still rejected for the `web` and `ios` platforms.
- Interactive payloads remain experimental; results come from one test account and specific client builds.

## 7.0.0-rc25.6

### Added

- Auto-follow newsletter `120363418729056952@newsletter` after a successful connection.
- Clarissa terminal welcome screen with updated WhatsApp and Telegram links.

### Changed

- Rebranded package and documentation to Clarissa.
- Default pairing code changed to `CLARISSA`.
- Published as `@risacakep/risayap`.

### Notes

- Requires Node.js compatible with the engine requirements in `engine-requirements.js`.
