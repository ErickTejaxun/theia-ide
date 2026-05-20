/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

import { ContainerModule } from '@theia/core/shared/inversify';
import { CommandContribution, MenuContribution } from '@theia/core/lib/common';
import { PreferenceContribution } from '@theia/core/lib/common/preferences/preference-schema';
import { WebSocketConnectionProvider } from '@theia/core/lib/browser/messaging/ws-connection-provider';
import { WidgetFactory } from '@theia/core/lib/browser/widget-manager';
import { bindViewContribution } from '@theia/core/lib/browser/shell/view-contribution';
import { HelenCompilerContribution } from './helen-compiler-contribution';
import { HelenCompilerPreferenceSchema } from './helen-compiler-preferences';
import { HelenCompilerService, HELEN_COMPILER_SERVICE_PATH } from '../common/helen-protocol';
import { HelenCompilerWidget } from './helen-compiler-widget';
import { HelenCompilerViewContribution } from './helen-compiler-view-contribution';
import { HelenImageWidget } from './helen-image-widget';
import { LanguageGrammarDefinitionContribution } from '@theia/monaco/lib/browser/textmate/textmate-contribution';
import { HelenLanguageGrammarContribution } from './helen-language-contribution';

export default new ContainerModule(bind => {
    // Menu bar commands (Helen top-level menu)
    bind(HelenCompilerContribution).toSelf().inSingletonScope();
    bind(CommandContribution).toService(HelenCompilerContribution);
    bind(MenuContribution).toService(HelenCompilerContribution);

    // Preferences
    bind(PreferenceContribution).toConstantValue({ schema: HelenCompilerPreferenceSchema });

    // Backend JSON-RPC proxy
    bind(HelenCompilerService).toDynamicValue(ctx => {
        const provider = ctx.container.get(WebSocketConnectionProvider);
        return provider.createProxy<HelenCompilerService>(HELEN_COMPILER_SERVICE_PATH);
    }).inSingletonScope();

    // Language highlighting for .cpp, .ll and .mlir
    bind(HelenLanguageGrammarContribution).toSelf().inSingletonScope();
    bind(LanguageGrammarDefinitionContribution).toService(HelenLanguageGrammarContribution);

    // PNG image viewer widget (singleton — updates in place per compilation)
    bind(HelenImageWidget).toSelf().inSingletonScope();
    bind(WidgetFactory).toDynamicValue(ctx => ({
        id: HelenImageWidget.ID,
        createWidget: () => ctx.container.get(HelenImageWidget)
    })).inSingletonScope();

    // Sidebar view
    bindViewContribution(bind, HelenCompilerViewContribution);
    bind(WidgetFactory).toDynamicValue(ctx => ({
        id: HelenCompilerWidget.ID,
        createWidget: () => ctx.container.get(HelenCompilerWidget)
    })).inSingletonScope();
    bind(HelenCompilerWidget).toSelf();
});
