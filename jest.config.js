/**
 * © 2024 Igor Silin. Все права защищены.
 * 
 * Конфигурация Jest для тестирования
 */

module.exports = {
  // Среда выполнения тестов
  testEnvironment: 'node',
  
  // Паттерны для поиска тестовых файлов
  testMatch: [
    '**/tests/**/*.test.js',
    '**/tests/**/*.spec.js'
  ],
  
  // Директории для сбора покрытия кода
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/**/*.test.js',
    '!src/**/*.spec.js'
  ],
  
  // Директория для отчетов о покрытии
  coverageDirectory: 'coverage',
  
  // Форматы отчетов о покрытии
  coverageReporters: [
    'text',
    'lcov',
    'html',
    'json'
  ],
  
  // Пороговые значения покрытия кода
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  
  // Настройка для очистки моков между тестами
  clearMocks: true,
  
  // Показывать подробную информацию о тестах
  verbose: true,
  
  // Таймаут для тестов (в миллисекундах)
  testTimeout: 10000,
  
  // Настройки для работы с модулями
  moduleFileExtensions: ['js', 'json'],
  
  // Игнорировать определенные директории
  testPathIgnorePatterns: [
    '/node_modules/',
    '/coverage/'
  ],
  
  // Настройки для setup файлов
  setupFilesAfterEnv: [],
  
  // Трансформация файлов (если нужно)
  transform: {},
  
  // Дополнительные настройки для SQLite
  testEnvironmentOptions: {
    // Настройки для работы с файловой системой в тестах
  }
};
