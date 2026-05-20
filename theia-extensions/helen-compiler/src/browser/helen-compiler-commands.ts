/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

export const HelenCompileLLVMCommand = {
    id: 'helen.compile.llvm',
    label: 'Helen: Compile to LLVM IR (.ll)',
    category: 'Helen'
};

export const HelenCompileMLIRCommand = {
    id: 'helen.compile.mlir',
    label: 'Helen: Compile to MLIR (.mlir)',
    category: 'Helen'
};

export const HelenCompileGraphCommand = {
    id: 'helen.compile.graph',
    label: 'Helen: Generate AST Graph (.dot + .png)',
    category: 'Helen'
};

export namespace HelenMenus {
    export const HELEN = ['menubar', '9_helen'];
}
