export default {
    testEnvironment: 'node',
    transform: {
        '^.+\\.tsx?$': [
            'ts-jest',
            {
                useESM: true,
                tsconfig: {
                    rootDir: '.',
                    outDir: './dist',
                    module: 'esnext',
                    target: 'ES2023',
                    moduleResolution: 'bundler',
                    esModuleInterop: true,
                    strict: true,
                    verbatimModuleSyntax: true,
                    isolatedModules: true,
                    skipLibCheck: true,
                    types: ['node', 'jest'],
                },
            },
        ],
    },
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '^@config/(.*)$': '<rootDir>/src/app/config/$1',
        '^@modules/(.*)$': '<rootDir>/src/app/modules/$1',
        '^@middleware/(.*)$': '<rootDir>/src/app/middleware/$1',
        '^@utils/(.*)$': '<rootDir>/src/app/utils/$1',
        '^@types/(.*)$': '<rootDir>/src/types/$1',
        '^@lib/(.*)$': '<rootDir>/src/lib/$1',
        '^@db$': '<rootDir>/src/lib/prisma.ts',
    },
    testMatch: ['<rootDir>/tests/**/*.test.ts'],
};
