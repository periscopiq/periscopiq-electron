# @periscopiq/electron

Electron adapter for the PeriscopIQ Web SDK. PeriscopIQ is privacy-first app analytics:
Zero-ID is the default mode (no identifier is read, stored or derived), with an optional
server-approved Anonymous Cohort mode in SDKs that support it. **This adapter supports Zero-ID
only.**

It wraps an initialized `@periscopiq/web` client and reports only coarse platform context. It has
no runtime dependencies and no persistent storage; batching, retries and opt-out belong to the Web
SDK, and the app persists any opt-out preference.

## Install

Not yet published to npm, and neither is its peer dependency `@periscopiq/web` (>=0.1.0). Until
then, install from source:

```sh
git clone https://github.com/periscopiq/periscopiq-electron.git
cd periscopiq-electron
npm ci && npm run build
npm pack   # then install the resulting tarball in your app
```

## Usage

```ts
import { init, view, feature, event, value, flush, optOut, optIn } from "@periscopiq/web";
import { createElectronAnalytics, detectElectronPlatform } from "@periscopiq/electron";

init({
  appId: "app_YOUR_APP_ID",
  ingestKey: "YOUR_PUBLIC_INGEST_KEY",
  appVersion: "1.0.0",
  platform: detectElectronPlatform(process.platform),
  osMajor: 0, // coarse, app-configured; never a raw OS version
  deviceClass: "desktop",
  locale: "en-US",
});
const analytics = createElectronAnalytics({ view, feature, event, value, flush, optOut, optIn });

analytics.view("home");
analytics.funnelStep("onboarding", "complete"); // emits funnel.onboarding.complete
```

Event names must be static and match `^[a-z][a-z0-9_.]{0,63}$`. Never send personal data,
identifiers, free text or raw URLs as names or parameters.

## App store privacy-label contribution

**Draft — pending legal review; this describes this SDK's contribution only.** Confirm the full
app's behavior and the Web SDK's behavior before using these disclosures:

- **Apple App Privacy:** Product Interaction; Diagnostics only when the app has diagnostics enabled
  and instruments diagnostic events. Data is **Not Linked to You** and **Not used for tracking**.
- **Google Play Data safety:** App interactions; diagnostics only when enabled and instrumented.
  Data is **not shared**, and this SDK reads or sends **no identifiers**.

The adapter does not read a device locale or derive a region. The app supplies the Web SDK's
`locale` context; use the app's device locale when available, preserving its language, script, and
ISO 3166 alpha-2 region. Do not derive region from an IP address. If no such region is available,
omit it so the service can use its edge-derived country. See the
[privacy-label guidance](https://docs.periscopiq.com/privacy/privacy-labels/).

## Development

```sh
npm ci
npm run typecheck
npm test   # builds, then runs node:test
```

Documentation: https://docs.periscopiq.com

## Licence

MIT, Copyright (c) 2026 PeriscopIQ. See [LICENSE](LICENSE).
