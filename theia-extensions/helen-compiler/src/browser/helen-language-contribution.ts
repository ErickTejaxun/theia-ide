/********************************************************************************
 * Copyright (C) 2024 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 *
 * SPDX-License-Identifier: MIT
 ********************************************************************************/

import { injectable } from '@theia/core/shared/inversify';
import * as monaco from '@theia/monaco-editor-core';
import { LanguageGrammarDefinitionContribution } from '@theia/monaco/lib/browser/textmate/textmate-contribution';
import { TextmateRegistry } from '@theia/monaco/lib/browser/textmate/textmate-registry';

// ─── Helen ───────────────────────────────────────────────────────────────────

const HELEN_LANGUAGE_ID = 'helen';
const HELEN_SCOPE = 'source.helen';

const HELEN_GRAMMAR = {
    scopeName: HELEN_SCOPE,
    name: 'Helen',
    patterns: [
        { include: '#block_comment' },
        { include: '#line_comment' },
        { include: '#string' },
        { include: '#function_def' },
        { include: '#keyword_type' },
        { include: '#keyword_control' },
        { include: '#keyword_literal' },
        { include: '#keyword_other' },
        { include: '#number_decimal' },
        { include: '#number_integer' },
        { include: '#operator' },
        { include: '#punctuation' },
        { include: '#identifier' }
    ],
    repository: {
        block_comment: {
            name: 'comment.block.helen',
            begin: '/\\*',
            end: '\\*/',
            patterns: [{ name: 'comment.block.helen', match: '.' }]
        },
        line_comment: {
            name: 'comment.line.double-slash.helen',
            match: '//.*$'
        },
        string: {
            name: 'string.quoted.double.helen',
            begin: '"',
            end: '"',
            patterns: [
                { name: 'constant.character.escape.helen', match: '\\\\.' }
            ]
        },
        // Matches: type functionName(   →  highlights the function name
        function_def: {
            match: '\\b(?:int|double|string|bool)\\s+([a-zA-Z][a-zA-Z_0-9]*)\\s*(?=\\()',
            captures: {
                '1': { name: 'entity.name.function.helen' }
            }
        },
        keyword_type: {
            name: 'storage.type.helen',
            match: '\\b(int|double|string|bool)\\b'
        },
        keyword_control: {
            name: 'keyword.control.helen',
            match: '\\b(if|else|while|return|break|continue)\\b'
        },
        keyword_literal: {
            name: 'constant.language.helen',
            match: '\\b(true|false)\\b'
        },
        keyword_other: {
            name: 'keyword.other.helen',
            match: '\\b(print|new)\\b'
        },
        // decimal must come before integer so 3.14 does not split into 3 and .14
        number_decimal: {
            name: 'constant.numeric.float.helen',
            match: '\\b[0-9]+\\.[0-9]*\\b'
        },
        number_integer: {
            name: 'constant.numeric.integer.helen',
            match: '\\b[0-9]+\\b'
        },
        operator: {
            name: 'keyword.operator.helen',
            // Order matters: ** before *, == <= >= before = < >
            match: '\\*\\*|==|<=|>=|[+\\-*/=<>]'
        },
        punctuation: {
            name: 'punctuation.helen',
            match: '[;,(){}\\[\\]]'
        },
        identifier: {
            name: 'variable.other.helen',
            match: '[a-zA-Z][a-zA-Z_0-9]*'
        }
    }
};

// ─── LLVM IR ─────────────────────────────────────────────────────────────────

const LLVM_LANGUAGE_ID = 'llvm-ir';
const LLVM_SCOPE = 'source.llvm';

const LLVM_GRAMMAR = {
    scopeName: LLVM_SCOPE,
    name: 'LLVM IR',
    patterns: [
        { include: '#comment' },
        { include: '#string' },
        { include: '#label' },
        { include: '#type' },
        { include: '#keyword' },
        { include: '#attribute' },
        { include: '#global' },
        { include: '#local' },
        { include: '#number' }
    ],
    repository: {
        comment: {
            name: 'comment.line.semicolon.llvm',
            match: ';.*$'
        },
        string: {
            name: 'string.quoted.double.llvm',
            begin: '"',
            end: '"',
            patterns: [{ name: 'constant.character.escape.llvm', match: '\\\\.' }]
        },
        label: {
            name: 'entity.name.label.llvm',
            match: '^[a-zA-Z_$][a-zA-Z0-9_$.]*:'
        },
        type: {
            name: 'storage.type.llvm',
            match: '\\b(i[0-9]+|void|float|double|half|bfloat|x86_fp80|fp128|ppc_fp128|ptr|label|metadata|token|opaque)\\b'
        },
        keyword: {
            name: 'keyword.control.llvm',
            match: '\\b(define|declare|global|constant|zeroinitializer|undef|null|none|true|false|' +
                'alloca|load|store|ret|br|switch|indirectbr|invoke|resume|unreachable|' +
                'add|fadd|sub|fsub|mul|fmul|udiv|sdiv|fdiv|urem|srem|frem|' +
                'shl|lshr|ashr|and|or|xor|fneg|freeze|' +
                'extractelement|insertelement|shufflevector|extractvalue|insertvalue|' +
                'getelementptr|inbounds|trunc|zext|sext|fptrunc|fpext|' +
                'fptoui|fptosi|uitofp|sitofp|ptrtoint|inttoptr|bitcast|addrspacecast|' +
                'icmp|fcmp|phi|select|call|tail|musttail|va_arg|landingpad|' +
                'eq|ne|ugt|uge|ult|ule|sgt|sge|slt|sle|' +
                'oeq|ogt|oge|olt|ole|one|ord|ueq|une|uno|' +
                'nuw|nsw|exact|volatile|atomic|align|' +
                'private|internal|external|linkonce|weak|common|appending|extern_weak|linkonce_odr|weak_odr|' +
                'dllimport|dllexport|default|hidden|protected|' +
                'unnamed_addr|local_unnamed_addr|' +
                'acquire|release|acq_rel|seq_cst|unordered|monotonic|' +
                'attributes|target|datalayout|triple|source_filename|to|type)\\b'
        },
        attribute: {
            name: 'entity.other.attribute.llvm',
            match: '!\\w+'
        },
        global: {
            name: 'variable.other.global.llvm',
            match: '@(?:[a-zA-Z_$][a-zA-Z0-9_$.]*|[0-9]+|"[^"]*")'
        },
        local: {
            name: 'variable.other.local.llvm',
            match: '%(?:[a-zA-Z_$][a-zA-Z0-9_$.]*|[0-9]+)'
        },
        number: {
            name: 'constant.numeric.llvm',
            match: '(?:0x[0-9a-fA-F]+|-?[0-9]+(?:\\.[0-9]*(?:[eE][+-]?[0-9]+)?)?)'
        }
    }
};

// ─── MLIR ────────────────────────────────────────────────────────────────────

const MLIR_LANGUAGE_ID = 'mlir';
const MLIR_SCOPE = 'source.mlir';

const MLIR_GRAMMAR = {
    scopeName: MLIR_SCOPE,
    name: 'MLIR',
    patterns: [
        { include: '#comment' },
        { include: '#string' },
        { include: '#dialect_op' },
        { include: '#keyword' },
        { include: '#type' },
        { include: '#attribute' },
        { include: '#block_arg' },
        { include: '#ssa_value' },
        { include: '#number' }
    ],
    repository: {
        comment: {
            name: 'comment.line.double-slash.mlir',
            match: '//.*$'
        },
        string: {
            name: 'string.quoted.double.mlir',
            begin: '"',
            end: '"',
            patterns: [{ name: 'constant.character.escape.mlir', match: '\\\\.' }]
        },
        dialect_op: {
            // Matches dialect.operation patterns like func.func, arith.addi, scf.for
            name: 'entity.name.function.mlir',
            match: '\\b[a-zA-Z_][a-zA-Z0-9_]*\\.[a-zA-Z_][a-zA-Z0-9_]*\\b'
        },
        keyword: {
            name: 'keyword.control.mlir',
            match: '\\b(module|func|return|yield|if|else|for|while|do|call|' +
                'attributes|loc|type|def|let|include|' +
                'affine_map|affine_set|dense|sparse|unit|true|false)\\b'
        },
        type: {
            name: 'storage.type.mlir',
            match: '\\b(i[0-9]+|f16|f32|f64|f80|f128|bf16|index|none|' +
                'complex|vector|tensor|memref|tuple|opaque|token)\\b'
        },
        attribute: {
            name: 'constant.other.attribute.mlir',
            match: '#[a-zA-Z_][a-zA-Z0-9_.<>()]*'
        },
        block_arg: {
            name: 'entity.name.label.mlir',
            match: '\\^[a-zA-Z_$][a-zA-Z0-9_$]*'
        },
        ssa_value: {
            name: 'variable.other.mlir',
            match: '%(?:[a-zA-Z_][a-zA-Z0-9_$]*|[0-9]+)(?:#[0-9]+)?'
        },
        number: {
            name: 'constant.numeric.mlir',
            match: '(?:0x[0-9a-fA-F]+|-?[0-9]+(?:\\.[0-9]*(?:[eE][+-]?[0-9]+)?)?)'
        }
    }
};

// ─── Contribution ─────────────────────────────────────────────────────────────

@injectable()
export class HelenLanguageGrammarContribution implements LanguageGrammarDefinitionContribution {

    registerTextmateLanguage(registry: TextmateRegistry): void {
        this.registerHelen(registry);
        this.registerLlvmIr(registry);
        this.registerMlir(registry);
    }

    private registerHelen(registry: TextmateRegistry): void {
        monaco.languages.register({
            id: HELEN_LANGUAGE_ID,
            aliases: ['Helen', 'helen'],
            // .cpp is the source file extension used by the Helen compiler
            extensions: ['.cpp', '.helen']
        });
        monaco.languages.setLanguageConfiguration(HELEN_LANGUAGE_ID, {
            comments: {
                lineComment: '//',
                blockComment: ['/*', '*/']
            },
            brackets: [['(', ')'], ['{', '}'], ['[', ']']],
            autoClosingPairs: [
                { open: '{', close: '}' },
                { open: '(', close: ')' },
                { open: '[', close: ']' },
                { open: '"', close: '"', notIn: ['string', 'comment'] }
            ],
            surroundingPairs: [
                { open: '{', close: '}' },
                { open: '(', close: ')' },
                { open: '[', close: ']' },
                { open: '"', close: '"' }
            ]
        });
        registry.registerTextmateGrammarScope(HELEN_SCOPE, {
            getGrammarDefinition: async () => ({ format: 'json', content: HELEN_GRAMMAR })
        });
        registry.mapLanguageIdToTextmateGrammar(HELEN_LANGUAGE_ID, HELEN_SCOPE);
    }

    private registerLlvmIr(registry: TextmateRegistry): void {
        monaco.languages.register({
            id: LLVM_LANGUAGE_ID,
            aliases: ['LLVM IR', 'llvm-ir', 'llvm'],
            extensions: ['.ll']
        });
        monaco.languages.setLanguageConfiguration(LLVM_LANGUAGE_ID, {
            comments: { lineComment: ';' },
            brackets: [['(', ')'], ['{', '}'], ['[', ']'], ['<', '>']],
            autoClosingPairs: [
                { open: '{', close: '}' },
                { open: '(', close: ')' },
                { open: '[', close: ']' },
                { open: '"', close: '"', notIn: ['string', 'comment'] }
            ]
        });
        registry.registerTextmateGrammarScope(LLVM_SCOPE, {
            getGrammarDefinition: async () => ({ format: 'json', content: LLVM_GRAMMAR })
        });
        registry.mapLanguageIdToTextmateGrammar(LLVM_LANGUAGE_ID, LLVM_SCOPE);
    }

    private registerMlir(registry: TextmateRegistry): void {
        monaco.languages.register({
            id: MLIR_LANGUAGE_ID,
            aliases: ['MLIR', 'mlir'],
            extensions: ['.mlir']
        });
        monaco.languages.setLanguageConfiguration(MLIR_LANGUAGE_ID, {
            comments: { lineComment: '//' },
            brackets: [['(', ')'], ['{', '}'], ['[', ']'], ['<', '>']],
            autoClosingPairs: [
                { open: '{', close: '}' },
                { open: '(', close: ')' },
                { open: '[', close: ']' },
                { open: '<', close: '>' },
                { open: '"', close: '"', notIn: ['string', 'comment'] }
            ]
        });
        registry.registerTextmateGrammarScope(MLIR_SCOPE, {
            getGrammarDefinition: async () => ({ format: 'json', content: MLIR_GRAMMAR })
        });
        registry.mapLanguageIdToTextmateGrammar(MLIR_LANGUAGE_ID, MLIR_SCOPE);
    }
}
