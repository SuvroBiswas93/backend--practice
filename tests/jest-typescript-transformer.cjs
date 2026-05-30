// Jest transformer for TypeScript using tsx (esbuild under the hood)
const { transformSync } = require('esbuild');

module.exports = {
    process(sourceText, sourcePath) {
        const result = transformSync(sourceText, {
            loader: 'ts',
            format: 'esm',
            sourcemap: 'inline',
            sourcefile: sourcePath,
        });
        return { code: result.code, map: result.map };
    },
};
