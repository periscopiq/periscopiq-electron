# Electron adapter

This package wraps an initialized `@periscopiq/web` client; it has no runtime dependencies or
native storage. Configure the Web SDK with a coarse platform from
`detectElectronPlatform(process.platform)` and `deviceClass: "desktop"`, then pass its API to
`createElectronAnalytics`. Supply `osMajor` from an app-controlled coarse build setting; never
read a device identifier, raw OS version, IP or user-agent string.

`funnelStep(funnel, step)` emits `funnel.<funnel>.<step>` as an ordinary event. Both values must
be static, schema-valid event-name tokens. Buffers, retries and opt-out behavior belong to the
Web SDK and remain volatile in Zero-ID mode.
