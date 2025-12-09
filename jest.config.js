module.exports = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/dist/', '<rootDir>/src/test.ts'],
  // Mapeia os caminhos do tsconfig (se usar alias @app/...)
  moduleNameMapper: {
    '^src/(.*)$': '<rootDir>/src/$1',
  },
};