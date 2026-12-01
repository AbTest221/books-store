import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves this project at https://<user>.github.io/<repo>/.
// The deploy workflow passes the repo name in; local dev stays at "/".
const base = process.env.PAGES_BASE ?? "/";

/**
 * @designcodeio/threeui hard-codes each landing page's iframe URL as a
 * root-absolute path ("/landing-pages/…") and does not let you override it.
 * Under a sub-path such as /books-store/ that URL would 404, so prefix it with
 * the site's base at build time. The package files on disk are not modified.
 */
function threeuiBasePath(): Plugin {
  let prefix = "/";
  return {
    name: "threeui-base-path",
    apply: "build",
    configResolved(config) {
      prefix = config.base;
    },
    transform(code, id) {
      if (prefix === "/" || !id.includes("@designcodeio/threeui")) return null;
      if (!code.includes('"/landing-pages/')) return null;
      return {
        code: code.replaceAll('"/landing-pages/', JSON.stringify(`${prefix}landing-pages/`).slice(0, -1)),
        map: null,
      };
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), threeuiBasePath()],
});
