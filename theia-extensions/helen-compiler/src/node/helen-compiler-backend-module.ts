/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

import { ContainerModule } from '@theia/core/shared/inversify';
import { ConnectionHandler } from '@theia/core/lib/common/messaging/handler';
import { JsonRpcConnectionHandler } from '@theia/core/lib/common/messaging/proxy-factory';
import { HelenCompilerService, HELEN_COMPILER_SERVICE_PATH } from '../common/helen-protocol';
import { HelenCompilerServiceImpl } from './helen-compiler-service';

export default new ContainerModule(bind => {
    bind(HelenCompilerServiceImpl).toSelf().inSingletonScope();
    bind(HelenCompilerService).toService(HelenCompilerServiceImpl);
    bind(ConnectionHandler).toDynamicValue(ctx =>
        new JsonRpcConnectionHandler(HELEN_COMPILER_SERVICE_PATH, () =>
            ctx.container.get<HelenCompilerService>(HelenCompilerService)
        )
    ).inSingletonScope();
});
