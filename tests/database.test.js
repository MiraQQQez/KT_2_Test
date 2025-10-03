/**
 * © 2024 Igor Silin. Все права защищены.
 * 
 * Тесты для модуля database
 * Тестирование работы с базой данных SQLite с использованием фикстур
 */

const DatabaseManager = require('../src/database');
const path = require('path');

// Фикстура для базы данных
let dbManager;

/**
 * Фикстура для подключения к БД SQLite с очисткой после каждого теста
 * Использует in-memory базу данных для быстрого выполнения тестов
 */
beforeEach(async () => {
    // Создаем новый экземпляр менеджера БД для каждого теста (in-memory)
    dbManager = new DatabaseManager(':memory:');
    
    // Подключаемся к базе данных
    await dbManager.connect();
    
    // Создаем тестовую таблицу
    await dbManager.createTestTable();
});

/**
 * Фикстура для очистки после каждого теста
 * Закрывает подключение к in-memory базе данных
 */
afterEach(async () => {
    if (dbManager && dbManager.db) {
        // Закрываем подключение (in-memory БД автоматически удаляется)
        await dbManager.close();
    }
});

/**
 * Фикстура для тестов с in-memory базой данных
 * Используется для быстрых тестов без создания файлов
 */
describe('Тестирование DatabaseManager с фикстурами', () => {
    
    describe('Подключение к базе данных', () => {
        test('должно успешно подключаться к базе данных', async () => {
            expect(dbManager.db).toBeTruthy();
            expect(dbManager.dbPath).toBe(':memory:');
        });

        test('должно создавать таблицу test_strings', async () => {
            // Проверяем, что таблица создана, попытавшись вставить данные
            const id = await dbManager.insertString('Тестовая строка');
            expect(id).toBeGreaterThan(0);
        });
    });

    describe('Вставка данных', () => {
        test('должно вставлять строку и возвращать ID', async () => {
            const testString = 'Привет, мир!';
            const id = await dbManager.insertString(testString);
            
            expect(id).toBeGreaterThan(0);
            expect(typeof id).toBe('number');
        });

        test('должно корректно вставлять пустую строку', async () => {
            const emptyString = '';
            const id = await dbManager.insertString(emptyString);
            
            expect(id).toBeGreaterThan(0);
            
            // Проверяем, что данные сохранились корректно
            const record = await dbManager.getStringById(id);
            expect(record.content).toBe('');
            expect(record.length).toBe(0);
        });

        test('должно корректно вставлять многострочную строку', async () => {
            const multilineString = 'Строка 1\nСтрока 2\nСтрока 3';
            const id = await dbManager.insertString(multilineString);
            
            expect(id).toBeGreaterThan(0);
            
            const record = await dbManager.getStringById(id);
            expect(record.content).toBe(multilineString);
            expect(record.length).toBe(multilineString.length);
        });

        test('должно корректно вставлять строку из пробелов', async () => {
            const spacesString = '   ';
            const id = await dbManager.insertString(spacesString);
            
            expect(id).toBeGreaterThan(0);
            
            const record = await dbManager.getStringById(id);
            expect(record.content).toBe(spacesString);
            expect(record.length).toBe(3);
        });

        test('должно вставлять несколько строк с разными ID', async () => {
            const strings = ['Первая', 'Вторая', 'Третья'];
            const ids = [];
            
            for (const str of strings) {
                const id = await dbManager.insertString(str);
                ids.push(id);
            }
            
            // Проверяем, что все ID разные
            const uniqueIds = [...new Set(ids)];
            expect(uniqueIds.length).toBe(strings.length);
            
            // Проверяем, что все ID больше 0
            ids.forEach(id => {
                expect(id).toBeGreaterThan(0);
            });
        });
    });

    describe('Получение данных', () => {
        test('должно получать строку по ID', async () => {
            const testString = 'Тестовая строка для получения';
            const id = await dbManager.insertString(testString);
            
            const record = await dbManager.getStringById(id);
            
            expect(record).toBeTruthy();
            expect(record.id).toBe(id);
            expect(record.content).toBe(testString);
            expect(record.length).toBe(testString.length);
            expect(record.created_at).toBeTruthy();
        });

        test('должно возвращать null для несуществующего ID', async () => {
            const record = await dbManager.getStringById(99999);
            expect(record).toBeNull();
        });

        test('должно получать все строки', async () => {
            const testStrings = ['Первая строка', 'Вторая строка', 'Третья строка'];
            
            // Вставляем тестовые строки
            for (const str of testStrings) {
                await dbManager.insertString(str);
            }
            
            const allRecords = await dbManager.getAllStrings();
            
            expect(allRecords).toHaveLength(testStrings.length);
            
            // Проверяем, что все строки присутствуют (порядок может быть разным)
            const contents = allRecords.map(record => record.content);
            testStrings.forEach(str => {
                expect(contents).toContain(str);
            });
        });

        test('должно возвращать пустой массив если нет данных', async () => {
            const allRecords = await dbManager.getAllStrings();
            expect(allRecords).toEqual([]);
        });
    });

    describe('Очистка данных', () => {
        test('должно очищать все данные из таблицы', async () => {
            // Вставляем тестовые данные
            await dbManager.insertString('Строка 1');
            await dbManager.insertString('Строка 2');
            await dbManager.insertString('Строка 3');
            
            // Проверяем, что данные есть
            let allRecords = await dbManager.getAllStrings();
            expect(allRecords).toHaveLength(3);
            
            // Очищаем данные
            await dbManager.clearAllData();
            
            // Проверяем, что данные удалены
            allRecords = await dbManager.getAllStrings();
            expect(allRecords).toEqual([]);
        });

        test('должно корректно работать при повторной очистке пустой таблицы', async () => {
            // Очищаем пустую таблицу
            await dbManager.clearAllData();
            
            const allRecords = await dbManager.getAllStrings();
            expect(allRecords).toEqual([]);
            
            // Повторная очистка не должна вызывать ошибок
            await expect(dbManager.clearAllData()).resolves.not.toThrow();
        });
    });

    describe('Закрытие подключения', () => {
        test('должно корректно закрывать подключение', async () => {
            await expect(dbManager.close()).resolves.not.toThrow();
        });

        test('должно корректно работать при повторном закрытии', async () => {
            await dbManager.close();
            await expect(dbManager.close()).resolves.not.toThrow();
        });
    });
});

/**
 * Отдельный набор тестов с in-memory базой данных
 * Демонстрирует использование разных типов фикстур
 */
describe('Тестирование с in-memory базой данных', () => {
    let memoryDbManager;

    beforeEach(async () => {
        // Создаем in-memory базу данных для быстрых тестов
        memoryDbManager = new DatabaseManager(':memory:');
        await memoryDbManager.connect();
        await memoryDbManager.createTestTable();
    });

    afterEach(async () => {
        if (memoryDbManager) {
            await memoryDbManager.close();
        }
    });

    test('должно работать с in-memory базой данных', async () => {
        const testString = 'Тест in-memory БД';
        const id = await memoryDbManager.insertString(testString);
        
        expect(id).toBeGreaterThan(0);
        
        const record = await memoryDbManager.getStringById(id);
        expect(record.content).toBe(testString);
    });

    test('должно автоматически очищаться между тестами', async () => {
        // В предыдущем тесте была вставлена запись, но здесь таблица должна быть пустой
        const allRecords = await memoryDbManager.getAllStrings();
        expect(allRecords).toEqual([]);
    });
});

/**
 * Тесты производительности с большим объемом данных
 */
describe('Тесты производительности', () => {
    let perfDbManager;

    beforeEach(async () => {
        perfDbManager = new DatabaseManager(':memory:');
        await perfDbManager.connect();
        await perfDbManager.createTestTable();
    });

    afterEach(async () => {
        if (perfDbManager) {
            await perfDbManager.close();
        }
    });

    test('должно обрабатывать большое количество записей', async () => {
        const recordCount = 100; // Уменьшаем количество для быстрого выполнения
        const startTime = Date.now();
        
        // Вставляем записи
        for (let i = 0; i < recordCount; i++) {
            await perfDbManager.insertString(`Запись номер ${i}`);
        }
        
        const insertTime = Date.now() - startTime;
        
        // Получаем все записи
        const selectStartTime = Date.now();
        const allRecords = await perfDbManager.getAllStrings();
        const selectTime = Date.now() - selectStartTime;
        
        expect(allRecords).toHaveLength(recordCount);
        
        // Логируем время выполнения для анализа производительности
        console.log(`Вставка ${recordCount} записей: ${insertTime}мс`);
        console.log(`Выборка ${recordCount} записей: ${selectTime}мс`);
        
        // Проверяем, что операции выполняются в разумное время
        expect(insertTime).toBeLessThan(2000);
        expect(selectTime).toBeLessThan(500);
    }, 5000); // Уменьшаем timeout
});
