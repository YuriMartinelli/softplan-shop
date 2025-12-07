module.exports = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  globalSetup: 'jest-preset-angular/global-setup',
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/dist/'],
  // Mapeia os caminhos do tsconfig (se usar alias @app/...)
  moduleNameMapper: {
    '^src/(.*)$': '<rootDir>/src/$1',
  },
};