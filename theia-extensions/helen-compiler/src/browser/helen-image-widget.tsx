/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

import * as React from '@theia/core/shared/react';
import { injectable, postConstruct } from '@theia/core/shared/inversify';
import { ReactWidget } from '@theia/core/lib/browser/widgets/react-widget';

@injectable()
export class HelenImageWidget extends ReactWidget {

    static readonly ID = 'helen-image-viewer';
    static readonly LABEL = 'Helen PNG Viewer';

    protected imageSrc: string = '';
    protected imageLabel: string = '';

    @postConstruct()
    protected init(): void {
        this.id = HelenImageWidget.ID;
        this.title.label = HelenImageWidget.LABEL;
        this.title.caption = HelenImageWidget.LABEL;
        this.title.iconClass = 'codicon codicon-file-media';
        this.title.closable = true;
        this.update();
    }

    displayImage(fileName: string, base64Data: string): void {
        this.imageLabel = fileName;
        this.imageSrc = `data:image/png;base64,${base64Data}`;
        this.title.label = fileName;
        this.title.caption = fileName;
        this.update();
    }

    protected render(): React.ReactNode {
        if (!this.imageSrc) {
            return (
                <div style={{ padding: '24px', color: 'var(--theia-descriptionForeground)' }}>
                    No image loaded.
                </div>
            );
        }
        return (
            <div style={{
                padding: '16px',
                overflow: 'auto',
                height: '100%',
                boxSizing: 'border-box',
                background: 'var(--theia-editor-background)'
            }}>
                <img
                    src={this.imageSrc}
                    alt={this.imageLabel}
                    style={{ maxWidth: '100%', display: 'block' }}
                />
            </div>
        );
    }
}
