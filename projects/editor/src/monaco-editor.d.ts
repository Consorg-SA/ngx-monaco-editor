// TypeScript 4.6 uses legacy typings path, which is missing in Monaco 0.58.0.
declare module 'monaco-editor' {
  export * from 'monaco-editor/esm/vs/index';
}
