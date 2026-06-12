export default {
    testEnvironment: 'node',
    transform: {
        '^.+\\.tsx?$': '<rootDir>/tests/jest-typescript-transformer.mjs',
    },
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '^@config$': '<rootDir>/src/app/config/index.ts',
        '^@config/(.*)$': '<rootDir>/src/app/config/$1',
        '^@modules/(.*)$': '<rootDir>/src/app/modules/$1',
        '^@middleware$': '<rootDir>/src/app/middleware/index.ts',
        '^@middleware/(.*)$': '<rootDir>/src/app/middleware/$1',
        '^@utils/(.*)$': '<rootDir>/src/app/utils/$1',
        '^@utils$': '<rootDir>/src/app/utils/index.ts',
        '^@services/(.*)$': '<rootDir>/src/services/$1',
        '^@types/(.*)$': '<rootDir>/src/types/$1',
        '^@lib/(.*)$': '<rootDir>/src/lib/$1',
        '^@db$': '<rootDir>/src/lib/prisma.ts',
    },
    testMatch: ['<rootDir>/tests/**/*.test.ts'],
};
