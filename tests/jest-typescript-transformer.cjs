const ts = require('typescript');

module.exports = {
    process(sourceText, sourcePath) {
        const result = ts.transpileModule(sourceText, {
            compilerOptions: {
                module: ts.ModuleKind.CommonJS,
                esModuleInterop: true,
                isolatedModules: true,
                jsx: ts.JsxEmit.ReactJSX,
                target: ts.ScriptTarget.ES2022,
            },
            fileName: sourcePath,
        });

        return {
            code: result.outputText,
            map: result.sourceMapText,
        };
    },
};
