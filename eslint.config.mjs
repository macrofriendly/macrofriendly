import eslint from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  // Local AI tool plugins live here and are not part of the repo.
  globalIgnores([".claude/"]),
  eslint.configs.recommended,
  tseslint.configs.recommended,
);
