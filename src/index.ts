export type DesktopPlatform = "macos" | "windows" | "linux";
export type EventOptions = { ts?: number; params?: Record<string, string | number | boolean> };

export type WebAnalytics = {
  view(name: string, options?: EventOptions): void;
  feature(name: string, options?: EventOptions): void;
  event(name: string, options?: EventOptions): void;
  value(name: string, value: number, options?: EventOptions & { unit?: string }): void;
  flush(): Promise<void>;
  optOut(): void;
  optIn(): void;
};

const EVENT_NAME = /^[a-z][a-z0-9_.]{0,63}$/;
const PLATFORM_ALIASES: Record<string, DesktopPlatform> = {
  darwin: "macos",
  macos: "macos",
  win32: "windows",
  windows: "windows",
  linux: "linux",
};

export function detectElectronPlatform(platform: string): DesktopPlatform {
  const detected = PLATFORM_ALIASES[platform.toLowerCase()];
  if (detected === undefined) throw new TypeError("unsupported desktop platform");
  return detected;
}

export function createElectronAnalytics(client: WebAnalytics) {
  return {
    platform: "electron" as const,
    view: client.view.bind(client),
    feature: client.feature.bind(client),
    event: client.event.bind(client),
    value: client.value.bind(client),
    flush: client.flush.bind(client),
    optOut: client.optOut.bind(client),
    optIn: client.optIn.bind(client),
    funnelStep(funnel: string, step: string): void {
      const name = `funnel.${funnel}.${step}`;
      if (!EVENT_NAME.test(name)) throw new TypeError("invalid funnel step");
      client.event(name);
    },
  };
}
