/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

export const HELEN_COMPILER_SERVICE_PATH = '/services/helen-compiler';
export const HelenCompilerService = Symbol('HelenCompilerService');

export interface CompileResult {
    success: boolean;
    /** Single output file (llvm / mlir modes). */
    outputFile?: string;
    /** Multiple output files (graph mode: .dot + .png). */
    outputFiles?: string[];
    stdout: string;
    stderr: string;
    error?: string;
}

export interface HelenCompilerService {
    compile(filePath: string, binaryPath: string, mode: 'llvm' | 'mlir' | 'graph'): Promise<CompileResult>;
    /** Read a file from disk and return it as a base64-encoded string. */
    readFileAsBase64(filePath: string): Promise<string>;
}
