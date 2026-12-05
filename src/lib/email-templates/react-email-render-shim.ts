import type { ReactElement } from "react";
import { htmlToPlainText, renderEmailHtml } from "./render-email";

// Aliased in vite.config.ts in place of @react-email/render. The
// @react-email/components barrel re-exports that package, whose html-to-text
// dependency drags htmlparser2 + entities v4 into the Nitro server bundle.

export interface Options {
  plainText?: boolean;
  pretty?: boolean;
}

export async function render(element: ReactElement, options: Options = {}): Promise<string> {
  const html = renderEmailHtml(element);
  return options.plainText ? htmlToPlainText(html) : html;
}

export async function pretty(html: string): Promise<string> {
  return html;
}

export function toPlainText(html: string): string {
  return htmlToPlainText(html);
}
