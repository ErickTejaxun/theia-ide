/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

import { injectable, inject } from '@theia/core/shared/inversify';
import {
    CommandContribution,
    CommandRegistry,
    MenuContribution,
    MenuModelRegistry,
    MessageService
} from '@theia/core/lib/common';
import { OpenerService, open } from '@theia/core/lib/browser/opener-service';
import { FileUri } from '@theia/core/lib/common/file-uri';
import { ApplicationShell } from '@theia/core/lib/browser/shell/application-shell';
import { WidgetManager } from '@theia/core/lib/browser/widget-manager';
import { EditorManager } from '@theia/editor/lib/browser';
import { PreferenceService } from '@theia/core/lib/common/preferences/preference-service';
import { HelenCompilerService } from '../common/helen-protocol';
import { HelenImageWidget } from './helen-image-widget';
import {
    HelenCompileLLVMCommand,
    HelenCompileMLIRCommand,
    HelenCompileGraphCommand,
    HelenMenus
} from './helen-compiler-commands';
import { HELEN_COMPILER_BINARY_PATH, HELEN_COMPILER_BINARY_DEFAULT } from './helen-compiler-preferences';

@injectable()
export class HelenCompilerContribution implements CommandContribution, MenuContribution {

    @inject(EditorManager)
    protected readonly editorManager: EditorManager;

    @inject(OpenerService)
    protected readonly openerService: OpenerService;

    @inject(PreferenceService)
    protected readonly preferenceService: PreferenceService;

    @inject(MessageService)
    protected readonly messageService: MessageService;

    @inject(HelenCompilerService)
    protected readonly helenService: HelenCompilerService;

    @inject(WidgetManager)
    protected readonly widgetManager: WidgetManager;

    @inject(ApplicationShell)
    protected readonly shell: ApplicationShell;

    registerCommands(registry: CommandRegistry): void {
        registry.registerCommand(HelenCompileLLVMCommand, {
            execute: () => this.compile('llvm'),
            isEnabled: () => this.isHelenFileActive()
        });
        registry.registerCommand(HelenCompileMLIRCommand, {
            execute: () => this.compile('mlir'),
            isEnabled: () => this.isHelenFileActive()
        });
        registry.registerCommand(HelenCompileGraphCommand, {
            execute: () => this.compile('graph'),
            isEnabled: () => this.isHelenFileActive()
        });
    }

    registerMenus(menus: MenuModelRegistry): void {
        menus.registerSubmenu(HelenMenus.HELEN, 'Helen');

        menus.registerMenuAction(HelenMenus.HELEN, {
            commandId: HelenCompileLLVMCommand.id,
            label: 'Compile to LLVM IR (.ll)',
            order: '1'
        });
        menus.registerMenuAction(HelenMenus.HELEN, {
            commandId: HelenCompileMLIRCommand.id,
            label: 'Compile to MLIR (.mlir)',
            order: '2'
        });
        menus.registerMenuAction(HelenMenus.HELEN, {
            commandId: HelenCompileGraphCommand.id,
            label: 'Generate AST Graph (.dot + .png)',
            order: '3'
        });
    }

    protected isHelenFileActive(): boolean {
        const editor = this.editorManager.currentEditor;
        if (!editor) { return false; }
        const uri = editor.getResourceUri();
        return !!uri && (uri.path.ext === '.cpp' || uri.path.ext === '.helen');
    }

    async compile(mode: 'llvm' | 'mlir' | 'graph'): Promise<void> {
        const editor = this.editorManager.currentEditor;
        if (!editor) {
            this.messageService.warn('No active editor. Open a Helen (.cpp) file first.');
            return;
        }

        const uri = editor.getResourceUri();
        if (!uri || (uri.path.ext !== '.cpp' && uri.path.ext !== '.helen')) {
            this.messageService.warn('Helen Compiler only supports .cpp / .helen files.');
            return;
        }

        const binaryPath = this.preferenceService.get<string>(
            HELEN_COMPILER_BINARY_PATH,
            HELEN_COMPILER_BINARY_DEFAULT
        );
        const filePath = uri.path.fsPath();
        const progressLabel = mode === 'llvm' ? 'LLVM IR (.ll)'
            : mode === 'mlir' ? 'MLIR (.mlir)'
            : 'AST Graph (.dot + .png)';

        const progress = await this.messageService.showProgress({
            text: `Helen: compiling ${uri.path.base} → ${progressLabel}…`
        });

        try {
            const result = await this.helenService.compile(filePath, binaryPath, mode);
            progress.cancel();

            if (!result.success) {
                const details = result.stderr || result.error || 'Unknown error';
                this.messageService.error(`Helen compilation failed:\n${details}`);
                return;
            }

            // Graph mode: .dot in the text editor, .png in the built-in image viewer
            if (result.outputFiles && result.outputFiles.length > 0) {
                const names: string[] = [];
                for (const file of result.outputFiles) {
                    const base = file.split('/').pop() ?? file;
                    names.push(base);
                    if (file.endsWith('.png')) {
                        const base64 = await this.helenService.readFileAsBase64(file);
                        const imageWidget = await this.widgetManager
                            .getOrCreateWidget<HelenImageWidget>(HelenImageWidget.ID);
                        imageWidget.displayImage(base, base64);
                        if (!imageWidget.isAttached) {
                            this.shell.addWidget(imageWidget, { area: 'main' });
                        }
                        this.shell.activateWidget(imageWidget.id);
                    } else {
                        await open(this.openerService, FileUri.create(file));
                    }
                }
                this.messageService.info(`Helen: generated ${names.join(' and ')}.`);
                return;
            }

            // LLVM / MLIR mode: open single output file
            if (result.outputFile) {
                const outputUri = FileUri.create(result.outputFile);
                await open(this.openerService, outputUri);
                this.messageService.info(`Helen: ${outputUri.path.base} generated and opened.`);
            }
        } catch (e) {
            progress.cancel();
            this.messageService.error(`Helen compiler error: ${e instanceof Error ? e.message : String(e)}`);
        }
    }
}
