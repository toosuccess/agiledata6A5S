module.exports = {
  testMatch: ['**/__tests__/**/*.(spec|test).[jt]s?(x)', '**/?(*.)+(spec|test).[jt]s?(x)'],
  moduleFileExtensions: ['vue', 'js', 'json', 'jsx', 'ts', 'tsx', 'node'],
  transform: {
    '^.+\.vue$': '@vue/vue3-jest',
    '^.+\.js$': 'babel-jest'
  },
  collectCoverageFrom: [
    'src/**/*.{vue,js,jsx,ts,tsx}',
    '!src/main.js',
    '!**/node_modules/**'
  ],
  coverageReporters: ['text', 'html'],
  testEnvironment: 'jsdom',
  transformIgnorePatterns: [
    '<rootDir>/node_modules/(?!(element-plus|@element-plus|axios|@antv))'
  ]
}