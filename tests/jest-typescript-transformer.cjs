const ts = require('typescript');

module.exports = {
    process(sourceText, sourcePath) {
        const output = ts.transpileModule(sourceText, {
            fileName: sourcePath,
            compilerOptions: {
                module: ts.ModuleKind.CommonJS,
                target: ts.ScriptTarget.ES2023,
                esModuleInterop: true,
                isolatedModules: true,
                jsx: ts.JsxEmit.ReactJSX,
            },
        });

        return {
            code: output.outputText,
            map: output.sourceMapText,
        };
    },
};
