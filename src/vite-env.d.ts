/// <reference types="vite/client" />

interface Window {
  MSStream?: unknown;
  gtag?: (...args: unknown[]) => void;
  opera?: string;
}

declare const process: {
  env: {
    NODE_ENV?: string;
  };
};

declare module "react-adsense" {
  import type { CSSProperties, ComponentType } from "react";

  const AdSense: {
    Google: ComponentType<{
      className?: string;
      client?: string;
      format?: string;
      layoutKey?: string;
      responsive?: string;
      slot?: string;
      style?: CSSProperties;
    }>;
  };

  export default AdSense;
}

declare module "react-string-replace" {
  import type { ReactNode } from "react";

  export default function reactStringReplace(
    input: string,
    regex: RegExp,
    replacer: (match: string, index: number, offset: number) => ReactNode
  ): ReactNode[];
}
