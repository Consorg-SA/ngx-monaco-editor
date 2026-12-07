import { ChangeDetectionStrategy, Component, Inject, Input } from '@angular/core';
import { fromEvent } from 'rxjs';

import { BaseEditor } from './base-editor';
import { NGX_MONACO_EDITOR_CONFIG, NgxMonacoEditorConfig } from './config';
import { DiffEditorModel } from './types';

import type * as Monaco from 'monaco-editor';

@Component({
  selector: 'ngx-monaco-diff-editor',
  templateUrl: './base-editor.component.html',
  styleUrls: [ './base-editor.component.css' ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DiffEditorComponent extends BaseEditor<Monaco.editor.IStandaloneDiffEditor> {

  _originalModel: DiffEditorModel;
  _modifiedModel: DiffEditorModel;

  @Input('options')
  set options(options: any) {
    this._options = Object.assign({}, this.config.defaultOptions, options);
    if (this._editor) {
      this._editor.dispose();
      this.initMonacoEditor(options);
    }
  }

  get options(): any {
    return this._options;
  }

  @Input('originalModel')
  set originalModel(model: DiffEditorModel) {
    this._originalModel = model;
    if (this._editor) {
      this._editor.dispose();
      this.initMonacoEditor(this.options);
    }
  }

  @Input('modifiedModel')
  set modifiedModel(model: DiffEditorModel) {
    this._modifiedModel = model;
    if (this._editor) {
      this._editor.dispose();
      this.initMonacoEditor(this.options);
    }
  }

  constructor(@Inject(NGX_MONACO_EDITOR_CONFIG) editorConfig: NgxMonacoEditorConfig) {
    super(editorConfig);
  }

  protected initMonacoEditor(options: any): void {

    if (!this._originalModel || !this._modifiedModel) {
      throw new Error('originalModel or modifiedModel not found for ngx-monaco-diff-editor');
    }

    this._originalModel.language = this._originalModel.language || options.language;
    this._modifiedModel.language = this._modifiedModel.language || options.language;

    const originalModel = this.monaco.editor.createModel(this._originalModel.code, this._originalModel.language);
    const modifiedModel = this.monaco.editor.createModel(this._modifiedModel.code, this._modifiedModel.language);

    this._editorContainer.nativeElement.innerHTML = '';
    const theme = options.theme;
    this._editor = this.monaco.editor.createDiffEditor(this._editorContainer.nativeElement, options);
    options.theme = theme;
    this._editor.setModel({
      original: originalModel,
      modified: modifiedModel
    });

    this.afterMonacoInit();
  }

}
