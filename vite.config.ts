// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const root = path.dirname(fileURLToPath(import.meta.url));

// Server-only env (no VITE_ prefix) for server routes/functions. Never add these to client defines.
const serverEnv = loadEnv(
  process.env.NODE_ENV === "production" ? "production" : "development",
  root,
  "",
);
for (const [key, value] of Object.entries(serverEnv)) {
  if (process.env[key] === undefined) process.env[key] = value;
}

function isHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

const publicSupabaseUrl = [
  serverEnv["NEXT_PUBLIC_SUPABASE_URL"],
  serverEnv["SUPABASE_URL"],
].find(isHttpUrl);

if (!isHttpUrl(process.env["VITE_SUPABASE_URL"]) && publicSupabaseUrl) {
  process.env["VITE_SUPABASE_URL"] = publicSupabaseUrl;
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    resolve: {
      alias: {
        // Keep htmlparser2/entities out of the Nitro bundle (see the shim for details).
        "@react-email/render": path.resolve(
          root,
          "src/lib/email-templates/react-email-render-shim.ts",
        ),
      },
    },
    // Dev SSR otherwise externalizes this package, so Node loads it directly and skips the alias above.
    ssr: { noExternal: ["@react-email/components"] },
  },
});
