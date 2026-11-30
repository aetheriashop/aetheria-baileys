# Migration Guide — Clarissa Baileys RC25

This guide covers moving an application to the Clarissa Baileys RC25 prerelease channel. The inspected package version for this guide is `7.0.0-rc25.4`.

> RC25 is a prerelease. Review the changelog and validate your application in a controlled environment before upgrading production workloads.

## 1. Install the intended release channel

The project uses npm dist-tags to separate release channels. Install RC25 explicitly:

```bash
npm install @risacakep/risabaileys@next
```

Do not assume that `npm install @risacakep/risabaileys` selects RC25. The project may maintain a different version under the `latest` tag.

## 2. Update package imports deliberately

Use the Clarissa package name in application imports:

```ts
import makeWASocket, {
  MessageBuilder,
  A2UI,
  sendImagePoll,
  sendScheduledMessage,
} from "@risacakep/risabaileys";
```

Only import symbols that your application actually uses. Check the installed `lib/index.d.ts` for the exact exported names and call signatures of the version you installed. Do not copy source-relative imports such as `../src` from repository examples into an installed application.

## 3. Preserve and protect authentication state

Before upgrading:

1. Stop the running client cleanly.
2. Make a private backup of the existing authentication directory or database.
3. Keep credentials out of source control, logs, screenshots, and public issue reports.
4. Upgrade the package without deleting the existing auth state.
5. Test reconnection with a controlled account before deploying the updated application.

Changing the package version does not itself require deleting or regenerating authentication credentials. Do not delete auth data as a generic troubleshooting step.

## 4. Review custom extensions separately

RC25 exposes additional functionality in three broad areas:

### MessageBuilder

The current source exports `Button`, `ButtonV2`, `Carousel`, `AIRich`, `Toolkit`, `MessageBuilder`, and `MB`, along with native-flow validation and rich-message reading helpers.

Review the declaration signatures for your exact builder usage. Do not assume a payload from one builder version is interchangeable with another.

### Advanced extensions

The advanced module includes album and classic interactive-message helpers, rich-link helpers, message readers, in-memory storage, authentication adapters, and media utilities.

If you use database-backed auth adapters, confirm that your application passes a compatible client, pool, or adapter. Database drivers and services may need to be installed and configured separately.

### Experimental extensions

RC25 includes WebUI/A2UI, Rich Menu, image poll, scheduled-message, modern status/question, newsletter, scheduled-call, and poll-add-option helpers. These are experimental and may be affected by protocol or client-side support changes.

Enable experimental functionality only where needed. Test it independently from your normal message flow and maintain a fallback path for unsupported clients.

## 5. VoIP adapter contract

The RC25 changelog describes an explicit VoIP adapter contract and states that the engine is not bundled. Applications that use this interface must supply and maintain a compatible adapter/engine. Do not treat the presence of `makeVoipClient` as proof that a working VoIP engine is installed.

## 6. Validate after the upgrade

Recommended application-level checks:

- Confirm that the application resolves `@risacakep/risabaileys` to the expected prerelease version.
- Confirm that the existing auth state can be loaded and credentials can be saved.
- Confirm basic connection and ordinary send/receive flows.
- Exercise each Clarissa extension used by the application independently.
- Test media helpers in the target operating environment.
- Test experimental features only with a separate or non-critical account.
- Monitor logs for protocol, authentication, or dependency errors.

Do not infer that every RC25 feature has been fully validated merely because it is exported. The RC25 changelog itself records that the source-level integration was not fully type-checked or runtime-tested at the time of that changelog entry.

## 7. Rollback

If the prerelease causes an application regression:

1. Stop the application.
2. Restore the previously recorded package version in your project manifest/lockfile.
3. Reinstall dependencies from that known-good lockfile.
4. Restore the auth-state backup only if the application has actually damaged or migrated it; do not overwrite a valid, current session without reason.
5. Re-test ordinary connection and messaging flows.

Record the exact previous package version before upgrading so rollback is deterministic.

## 8. Release notes and support references

- Project documentation: <https://clarissa.github.io/clarissa-baileys-docs/>
- npm package: <https://www.npmjs.com/package/@risacakep/risabaileys>
- Upstream project: <https://github.com/WhiskeySockets/Baileys>

For exact changes, consult the corresponding release entry in `CHANGELOG.md` in the source repository.
