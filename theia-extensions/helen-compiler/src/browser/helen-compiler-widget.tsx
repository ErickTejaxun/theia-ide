/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

import * as React from '@theia/core/shared/react';
import { injectable, inject, postConstruct } from '@theia/core/shared/inversify';
import { ReactWidget } from '@theia/core/lib/browser/widgets/react-widget';
import { MessageService } from '@theia/core/lib/common';
import { HelenCompilerContribution } from './helen-compiler-contribution';

@injectable()
export class HelenCompilerWidget extends ReactWidget {

    static readonly ID = 'helen-compiler-view';
    static readonly LABEL = 'Helen Compiler';

    @inject(HelenCompilerContribution)
    protected readonly contribution: HelenCompilerContribution;

    @inject(MessageService)
    protected readonly messageService: MessageService;

    @postConstruct()
    protected init(): void {
        this.id = HelenCompilerWidget.ID;
        this.title.label = HelenCompilerWidget.LABEL;
        this.title.caption = HelenCompilerWidget.LABEL;
        this.title.iconClass = 'codicon codicon-tools';
        this.title.closable = true;
        this.update();
    }

    protected render(): React.ReactNode {
        const panelStyle: React.CSSProperties = {
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            overflow: 'auto'
        };
        const sectionStyle: React.CSSProperties = {
            padding: '6px 12px 4px 12px',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            userSelect: 'none',
            opacity: 0.9
        };
        const descStyle: React.CSSProperties = {
            padding: '8px 12px 14px 12px',
            fontSize: '12px',
            lineHeight: 1.5,
            color: 'var(--theia-descriptionForeground)'
        };
        const actionsStyle: React.CSSProperties = {
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            padding: '0 12px 16px 12px'
        };
        const btnStyle: React.CSSProperties = {
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '6px 10px'
        };
        return (
            <div style={panelStyle}>
                <div style={sectionStyle}>Compile</div>
                <div style={descStyle}>
                    Open a <code>.cpp</code> file in the editor, then choose a target.
                </div>
                <div style={actionsStyle}>
                    <button
                        className='theia-button main'
                        style={btnStyle}
                        title='Run helen-frontend++ -v llvm'
                        onClick={this.compileLLVM}
                    >
                        <span className='codicon codicon-symbol-namespace' />
                        Compile to LLVM IR (.ll)
                    </button>
                    <button
                        className='theia-button main'
                        style={btnStyle}
                        title='Run helen-frontend++ -v mlir'
                        onClick={this.compileMLIR}
                    >
                        <span className='codicon codicon-symbol-structure' />
                        Compile to MLIR (.mlir)
                    </button>
                    <button
                        className='theia-button'
                        style={btnStyle}
                        title='Run helen-frontend++ -graph'
                        onClick={this.compileGraph}
                    >
                        <span className='codicon codicon-type-hierarchy' />
                        Generate AST Graph (.dot + .png)
                    </button>
                </div>
            </div>
        );
    }

    protected compileLLVM = (): void => {
        this.contribution.compile('llvm').catch(e =>
            this.messageService.error(String(e))
        );
    };

    protected compileMLIR = (): void => {
        this.contribution.compile('mlir').catch(e =>
            this.messageService.error(String(e))
        );
    };

    protected compileGraph = (): void => {
        this.contribution.compile('graph').catch(e =>
            this.messageService.error(String(e))
        );
    };
}
