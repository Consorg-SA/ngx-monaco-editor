import { AfterViewInit, Directive, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import { fromEvent, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { NgxMonacoEditorConfig } from './config';

import type * as Monaco from 'monaco-editor';

const monacoDefaultI18nLang = 'en';

@Directive()
export abstract class BaseEditor<T extends Monaco.editor.IEditor> implements AfterViewInit, OnDestroy {

  protected static loadPromise: Promise<void> | undefined;
  private static _monaco: typeof Monaco;

  @ViewChild('editorContainer', { static: true }) _editorContainer: ElementRef;

  /** overrides module i18nLang */
  @Input() i18nLang: string;
  @Input() resizeDebounceTimeMs = 250;

  @Output() onInit = new EventEmitter<any>();

  protected _editor: T;
  protected _options: any;
  protected _windowResizeSubscription: Subscription;
  protected destroyed = false;
  protected monaco: typeof Monaco;

  constructor(protected config: NgxMonacoEditorConfig) {}

  ngAfterViewInit(): void {
    if (!BaseEditor.loadPromise) {
      BaseEditor.loadPromise = this.loadMonaco().catch(error => {
        BaseEditor.loadPromise = undefined;
        throw error;
      });
    }

    BaseEditor.loadPromise.then(() => {
      if (this.destroyed)
        return;
      this.monaco = BaseEditor._monaco;
      this.initMonacoEditor(this._options);
    });
  }

  private async loadMonaco(): Promise<void> {
    const i18nLang = this.i18nLang || this.config.i18nLang;
    if (i18nLang && i18nLang !== monacoDefaultI18nLang)
      await this.loadLocale(i18nLang);

    const monaco = await import('monaco-editor') as typeof Monaco;
    this.config.onMonacoLoad?.(monaco);
    BaseEditor._monaco = monaco;
  }

  /**
   * From https://github.com/microsoft/monaco-editor#localization :
   * 
   * *To load the editor in a specific language, make sure that the corresponding nls script file is loaded before the main
   * monaco editor script. For example, to load the editor in German, include the following script tag:*
   * ```html
   * <script src="path/to/monaco-editor/esm/nls.messages.de.js"></script>
   * ```
   * *Check the sources for available languages.*
   * 
   * Monaco does not support changing the locale after initialization. \
   * https://github.com/microsoft/monaco-editor/issues/4669 \
   * https://github.com/microsoft/monaco-editor/issues/2673
   */
  private loadLocale(language: string): Promise<void> {
    const baseUrl = this.config.baseUrl || './assets';
    const localesPath = this.config.localesPath || 'monaco-editor/esm/nls';
    // ^ Different path than in docs, because they do not have great docs :> 
    // The files (as of 0.58.0) are in `esm/vs/nls/lang` named `<lang>.js`
    // With webpack you should copy localization files yourself anyway, this structure and naming makes it easier
    const script = document.createElement('script');
    script.src = `${baseUrl}/${localesPath}/${encodeURIComponent(language)}.js`;
    return new Promise<void>(resolve => {
      script.onload = () => resolve();
      script.onerror = () => {
        console.error(`Could not load Monaco translations for '${language}'.`);
        resolve();
      };
      document.head.appendChild(script);
    });
  }

  protected abstract initMonacoEditor(options: any): void;

  ngOnDestroy() {
    this.destroyed = true;
    if (this._windowResizeSubscription) {
      this._windowResizeSubscription.unsubscribe();
    }
    if (this._editor) {
      this._editor.dispose();
      this._editor = undefined;
    }
  }

  protected afterMonacoInit() {
    // refresh layout on resize event.
    if (this._windowResizeSubscription) {
      this._windowResizeSubscription.unsubscribe();
    }
    this._windowResizeSubscription = fromEvent(window, 'resize')
      .pipe(debounceTime(this.resizeDebounceTimeMs))
      .subscribe(() => this._editor.layout())
    ;
    this.onInit.emit(this._editor);
  }
}
