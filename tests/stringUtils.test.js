/**
 * © 2024 Igor Silin. Все права защищены.
 * 
 * Тесты для модуля stringUtils
 * Тестирование функций работы со строками с использованием фикстур
 */

const { getStringLength, saveStringToFile, readStringFromFile } = require('../src/stringUtils');
const fs = require('fs').promises;
const path = require('path');

// Фикстура для создания временной директории для тестов
const TEST_DIR = path.join(__dirname, 'temp');

/**
 * Фикстура для подготовки тестовой среды
 * Создает временную директорию перед каждым тестом
 */
beforeEach(async () => {
    try {
        await fs.mkdir(TEST_DIR, { recursive: true });
    } catch (error) {
        // Директория уже существует, это нормально
    }
});

/**
 * Фикстура для очистки после тестов
 * Удаляет временную директорию и все файлы в ней
 */
afterEach(async () => {
    try {
        await fs.rm(TEST_DIR, { recursive: true, force: true });
    } catch (error) {
        // Директория может не существовать, это нормально
    }
});

describe('Тестирование функции getStringLength', () => {
    
    describe('Позитивные тесты', () => {
        test('должна возвращать длину обычной строки', () => {
            const testString = 'Привет, мир!';
            const result = getStringLength(testString);
            expect(result).toBe(12);
        });

        test('должна возвращать 0 для пустой строки', () => {
            const emptyString = '';
            const result = getStringLength(emptyString);
            expect(result).toBe(0);
        });

        test('должна корректно обрабатывать строку из пробелов', () => {
            const spacesString = '   ';
            const result = getStringLength(spacesString);
            expect(result).toBe(3);
        });

        test('должна корректно обрабатывать многострочную строку', () => {
            const multilineString = 'Первая строка\nВторая строка\nТретья строка';
            const result = getStringLength(multilineString);
            // 13 + 1 + 13 + 1 + 13 = 41 символ
            expect(result).toBe(41);
        });

        test('должна корректно обрабатывать строку с табуляцией', () => {
            const tabString = 'Текст\tс\tтабуляцией';
            const result = getStringLength(tabString);
            expect(result).toBe(18); // 5 + 1 + 1 + 1 + 10 = 18 символов
        });

        test('должна корректно обрабатывать строку с эмодзи', () => {
            const emojiString = 'Привет! 😊👋';
            const result = getStringLength(emojiString);
            expect(result).toBe(12); // 8 символов текста + 4 символа эмодзи = 12
        });

        test('должна корректно обрабатывать очень длинную строку', () => {
            const longString = 'А'.repeat(10000);
            const result = getStringLength(longString);
            expect(result).toBe(10000);
        });
    });

    describe('Негативные тесты', () => {
        test('должна выбрасывать ошибку для числа', () => {
            expect(() => {
                getStringLength(123);
            }).toThrow('Входной параметр должен быть строкой');
        });

        test('должна выбрасывать ошибку для null', () => {
            expect(() => {
                getStringLength(null);
            }).toThrow('Входной параметр должен быть строкой');
        });

        test('должна выбрасывать ошибку для undefined', () => {
            expect(() => {
                getStringLength(undefined);
            }).toThrow('Входной параметр должен быть строкой');
        });

        test('должна выбрасывать ошибку для объекта', () => {
            expect(() => {
                getStringLength({});
            }).toThrow('Входной параметр должен быть строкой');
        });

        test('должна выбрасывать ошибку для массива', () => {
            expect(() => {
                getStringLength([]);
            }).toThrow('Входной параметр должен быть строкой');
        });
    });
});

describe('Тестирование функции saveStringToFile', () => {
    
    describe('Позитивные тесты', () => {
        test('должна сохранять обычную строку в файл', async () => {
            const content = 'Тестовое содержимое файла';
            const filePath = path.join(TEST_DIR, 'test1.txt');
            
            const result = await saveStringToFile(content, filePath);
            expect(result).toBe(filePath);
            
            // Проверяем, что файл действительно создан и содержит правильные данные
            const savedContent = await readStringFromFile(filePath);
            expect(savedContent).toBe(content);
        });

        test('должна сохранять пустую строку в файл', async () => {
            const content = '';
            const filePath = path.join(TEST_DIR, 'empty.txt');
            
            const result = await saveStringToFile(content, filePath);
            expect(result).toBe(filePath);
            
            const savedContent = await readStringFromFile(filePath);
            expect(savedContent).toBe('');
        });

        test('должна сохранять многострочную строку в файл', async () => {
            const content = 'Строка 1\nСтрока 2\nСтрока 3';
            const filePath = path.join(TEST_DIR, 'multiline.txt');
            
            const result = await saveStringToFile(content, filePath);
            expect(result).toBe(filePath);
            
            const savedContent = await readStringFromFile(filePath);
            expect(savedContent).toBe(content);
        });

        test('должна сохранять строку с специальными символами', async () => {
            const content = 'Текст с символами: !@#$%^&*()_+-={}[]|\\:";\'<>?,./';
            const filePath = path.join(TEST_DIR, 'special.txt');
            
            const result = await saveStringToFile(content, filePath);
            expect(result).toBe(filePath);
            
            const savedContent = await readStringFromFile(filePath);
            expect(savedContent).toBe(content);
        });

        test('должна перезаписывать существующий файл', async () => {
            const filePath = path.join(TEST_DIR, 'overwrite.txt');
            
            // Сохраняем первый раз
            await saveStringToFile('Первое содержимое', filePath);
            let savedContent = await readStringFromFile(filePath);
            expect(savedContent).toBe('Первое содержимое');
            
            // Перезаписываем
            await saveStringToFile('Новое содержимое', filePath);
            savedContent = await readStringFromFile(filePath);
            expect(savedContent).toBe('Новое содержимое');
        });

        test('должна создавать вложенные директории', async () => {
            const content = 'Тест создания директорий';
            const filePath = path.join(TEST_DIR, 'nested', 'deep', 'file.txt');
            
            const result = await saveStringToFile(content, filePath);
            expect(result).toBe(filePath);
            
            const savedContent = await readStringFromFile(filePath);
            expect(savedContent).toBe(content);
        });
    });

    describe('Негативные тесты', () => {
        test('должна выбрасывать ошибку для не-строкового содержимого', async () => {
            const filePath = path.join(TEST_DIR, 'error.txt');
            
            await expect(saveStringToFile(123, filePath))
                .rejects.toThrow('Содержимое должно быть строкой');
        });

        test('должна выбрасывать ошибку для не-строкового пути', async () => {
            await expect(saveStringToFile('content', 123))
                .rejects.toThrow('Путь к файлу должен быть строкой');
        });

        test('должна выбрасывать ошибку для null содержимого', async () => {
            const filePath = path.join(TEST_DIR, 'error.txt');
            
            await expect(saveStringToFile(null, filePath))
                .rejects.toThrow('Содержимое должно быть строкой');
        });
    });
});

describe('Тестирование функции readStringFromFile', () => {
    
    describe('Позитивные тесты', () => {
        test('должна читать содержимое существующего файла', async () => {
            const content = 'Тестовое содержимое для чтения';
            const filePath = path.join(TEST_DIR, 'read_test.txt');
            
            // Сначала создаем файл
            await saveStringToFile(content, filePath);
            
            // Затем читаем его
            const readContent = await readStringFromFile(filePath);
            expect(readContent).toBe(content);
        });
    });

    describe('Негативные тесты', () => {
        test('должна выбрасывать ошибку для несуществующего файла', async () => {
            const filePath = path.join(TEST_DIR, 'nonexistent.txt');
            
            await expect(readStringFromFile(filePath))
                .rejects.toThrow('Ошибка при чтении файла');
        });
    });
});
