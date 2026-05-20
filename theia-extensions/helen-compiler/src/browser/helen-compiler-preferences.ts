/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

import { PreferenceSchema } from '@theia/core/lib/common/preferences/preference-schema';

export const HELEN_COMPILER_BINARY_PATH = 'helen.compiler.binaryPath';
export const HELEN_COMPILER_BINARY_DEFAULT = '/Users/erick/Documents/helena/frontend/helen-frontend++';

export const HelenCompilerPreferenceSchema: PreferenceSchema = {
    properties: {
        [HELEN_COMPILER_BINARY_PATH]: {
            type: 'string',
            default: HELEN_COMPILER_BINARY_DEFAULT,
            description: 'Absolute path to the helen-frontend++ compiler binary. Change this if the compiler is installed in a different location.',
            overridable: true
        }
    }
};
