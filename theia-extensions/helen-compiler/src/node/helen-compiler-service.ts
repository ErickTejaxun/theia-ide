/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

import { injectable } from '@theia/core/shared/inversify';
import * as path from 'path';
import * as fs from 'fs';
import * as child_process from 'child_process';
import { CompileResult, HelenCompilerService } from '../common/helen-protocol';

@injectable()
export class HelenCompilerServiceImpl implements HelenCompilerService {

    async compile(filePath: string, binaryPath: string, mode: 'llvm' | 'mlir' | 'graph'): Promise<CompileResult> {
        const dir = path.dirname(filePath);
        const baseName = path.basename(filePath, path.extname(filePath));

        if (mode === 'graph') {
            const dotFile = path.join(dir, baseName + '.dot');
            const pngFile = path.join(dir, baseName + '.png');
            return this.spawn(binaryPath, ['-graph', filePath], dir, {
                success: { outputFiles: [dotFile, pngFile] }
            });
        }

        const ext = mode === 'llvm' ? '.ll' : '.mlir';
        const outputFile = path.join(dir, baseName + ext);
        return this.spawn(binaryPath, ['-v', mode, filePath], dir, {
            success: { outputFile }
        });
    }

    async readFileAsBase64(filePath: string): Promise<string> {
        return fs.readFileSync(filePath).toString('base64');
    }

    private spawn(
        binaryPath: string,
        args: string[],
        cwd: string,
        resultShape: { success: Partial<CompileResult> }
    ): Promise<CompileResult> {
        return new Promise(resolve => {
            const proc = child_process.spawn(binaryPath, args, { cwd });
            let stdout = '';
            let stderr = '';

            proc.stdout.on('data', (data: Buffer) => { stdout += data.toString(); });
            proc.stderr.on('data', (data: Buffer) => { stderr += data.toString(); });

            proc.on('close', (code: number | null) => {
                if (code === 0) {
                    resolve({ success: true, stdout, stderr, ...resultShape.success });
                } else {
                    resolve({ success: false, stdout, stderr, error: `Compiler exited with code ${code}` });
                }
            });

            proc.on('error', (err: Error) => {
                resolve({ success: false, stdout, stderr, error: err.message });
            });
        });
    }
}
