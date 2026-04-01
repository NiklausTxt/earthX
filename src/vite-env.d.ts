/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_XENO_CANTO_API_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
