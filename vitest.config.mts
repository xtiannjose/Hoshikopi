import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

import { NO_OUTSIDE_SERVICES } from "./tests/no-outside-services.mts";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "tests/**/*.test.ts"],
    // .env.test points tests at the hoshikopi_test database. Emails go to
    // their own outbox, emptied by global-setup, not the developer's
    // data/mail.
    env: {
      ...loadEnv("test", process.cwd(), ""),
      // loadEnv reads .env and .env.local too (audit DC-04).
      ...NO_OUTSIDE_SERVICES,
      // The tests read the emails they send (audit DATA-10).
      MAIL_OUTBOX: "1",
      MAIL_DIR: path.join(process.cwd(), "data", "mail-test"),
    },
    globalSetup: ["tests/db/global-setup.ts"],
    // Database tests share one database, so run files one at a time.
    fileParallelism: false,
    // On the slower of the owner's two PCs, a database test that places
    // several Orders ran past Vitest's default 5 s in a full run (T-7).
    testTimeout: 15_000,
  },
});
