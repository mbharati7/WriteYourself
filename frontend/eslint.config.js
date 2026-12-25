import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

import {
  defineConfig,
  globalIgnores
} from "eslint/config";

export default defineConfig([

  globalIgnores(["dist"]),

  {
    files: ["**/*.{js,jsx}"],

    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite
    ],

    languageOptions: {
      globals: globals.browser,

      parserOptions: {
        ecmaFeatures: {
          jsx: true
        }
      }
    }
  },

  // Allow custom hooks in their respective context files.

  {
    files: ["src/context/AuthContext.jsx"],

    rules: {
      "react-refresh/only-export-components": [
        "error",
        {
          allowConstantExport: true,
          allowExportNames: ["useAuth"]
        }
      ]
    }
  },

  {
    files: ["src/context/JournalContext.jsx"],

    rules: {
      "react-refresh/only-export-components": [
        "error",
        {
          allowConstantExport: true,
          allowExportNames: ["useJournals"]
        }
      ]
    }
  },

  {
    files: ["src/context/NotificationContext.jsx"],

    rules: {
      "react-refresh/only-export-components": [
        "error",
        {
          allowConstantExport: true,
          allowExportNames: ["useNotifications"]
        }
      ]
    }
  }

]);