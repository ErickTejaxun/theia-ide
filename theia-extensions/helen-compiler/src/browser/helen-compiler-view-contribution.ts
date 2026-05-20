/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

import { injectable } from '@theia/core/shared/inversify';
import { AbstractViewContribution } from '@theia/core/lib/browser/shell/view-contribution';
import { HelenCompilerWidget } from './helen-compiler-widget';

export const HELEN_COMPILER_TOGGLE_COMMAND_ID = 'helen.view.toggle';

@injectable()
export class HelenCompilerViewContribution extends AbstractViewContribution<HelenCompilerWidget> {

    constructor() {
        super({
            widgetId: HelenCompilerWidget.ID,
            widgetName: HelenCompilerWidget.LABEL,
            defaultWidgetOptions: { area: 'left' },
            toggleCommandId: HELEN_COMPILER_TOGGLE_COMMAND_ID
        });
    }
}
