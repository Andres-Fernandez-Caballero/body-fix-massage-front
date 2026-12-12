/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/*.test.ts'],
  globalSetup: '<rootDir>/jest.global-setup.js',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
};
