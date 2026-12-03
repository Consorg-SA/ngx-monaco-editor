import { InjectionToken } from '@angular/core';

import type * as Monaco from 'monaco-editor';

export const NGX_MONACO_EDITOR_CONFIG = new InjectionToken('NGX_MONACO_EDITOR_CONFIG');

export interface NgxMonacoEditorConfig {
  baseUrl?: string;
  defaultOptions?: { [key: string]: any; };
  onMonacoLoad?: (monaco: typeof Monaco) => void;
  i18nLang?: string;
  /** path of localization files, relative to baseUrl, without leading or trailing slash */
  localesPath?: string;
}
