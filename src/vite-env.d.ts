/// <reference types="vite/client" />

interface Window {
  MSStream?: unknown;
  adsbygoogle?: Record<string, unknown>[];
  gtag?: (...args: unknown[]) => void;
  opera?: string;
}

declare const process: {
  env: {
    NODE_ENV?: string;
  };
};

declare module "react-string-replace" {
  import type { ReactNode } from "react";

  export default function reactStringReplace(
    input: string,
    regex: RegExp,
    replacer: (match: string, index: number, offset: number) => ReactNode
  ): ReactNode[];
}
