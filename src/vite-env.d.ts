/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FLAGSMITH_KEY: string;
  readonly VITE_FLAGSMITH_EXPERIMENT_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
