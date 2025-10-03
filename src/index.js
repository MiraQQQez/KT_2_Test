/**
 * © 2024 Igor Silin. Все права защищены.
 * 
 * Главный файл проекта для демонстрации функциональности
 * Показывает работу всех созданных модулей
 */

const { getStringLength, saveStringToFile, readStringFromFile } = require('./stringUtils');
const DatabaseManager = require('./database');
const path = require('path');

/**
 * Демонстрация работы с функциями строк
 */
async function demonstrateStringFunctions() {
    console.log('=== Демонстрация функций работы со строками ===');
    
    // Тестируем разные типы строк
    const testStrings = [
        '',                                    // Пустая строка
        '   ',                                // Строка из пробелов
        'Привет, мир!',                       // Обычная строка
        'Строка 1\nСтрока 2\nСтрока 3',      // Многострочная строка
        'Текст\tс\tтабуляцией',              // Строка с табуляцией
        'Строка с эмодзи 😊👋'               // Строка с эмодзи
    ];
    
    testStrings.forEach((str, index) => {
        const length = getStringLength(str);
        console.log(`Строка ${index + 1}: "${str.replace(/\n/g, '\\n').replace(/\t/g, '\\t')}" - длина: ${length}`);
    });
}

/**
 * Демонстрация работы с файлами
 */
async function demonstrateFileFunctions() {
    console.log('\n=== Демонстрация функций работы с файлами ===');
    
    const testDir = path.join(__dirname, '..', 'demo_files');
    
    try {
        // Тестируем сохранение разных типов строк
        const testCases = [
            { content: 'Простой текст', filename: 'simple.txt' },
            { content: '', filename: 'empty.txt' },
            { content: 'Многострочный\nтекст\nс переносами', filename: 'multiline.txt' },
            { content: '   Текст с пробелами   ', filename: 'spaces.txt' }
        ];
        
        for (const testCase of testCases) {
            const filePath = path.join(testDir, testCase.filename);
            
            // Сохраняем файл
            await saveStringToFile(testCase.content, filePath);
            console.log(`✓ Сохранен файл: ${testCase.filename}`);
            
            // Читаем файл для проверки
            const readContent = await readStringFromFile(filePath);
            const isCorrect = readContent === testCase.content;
            console.log(`  Проверка чтения: ${isCorrect ? '✓ Успешно' : '✗ Ошибка'}`);
            console.log(`  Длина содержимого: ${getStringLength(readContent)}`);
        }
        
    } catch (error) {
        console.error('Ошибка при работе с файлами:', error.message);
    }
}

/**
 * Демонстрация работы с базой данных
 */
async function demonstrateDatabaseFunctions() {
    console.log('\n=== Демонстрация работы с базой данных SQLite ===');
    
    const dbPath = path.join(__dirname, '..', 'demo.db');
    const dbManager = new DatabaseManager(dbPath);
    
    try {
        // Подключаемся к БД
        await dbManager.connect();
        console.log('✓ Подключение к базе данных установлено');
        
        // Создаем таблицу
        await dbManager.createTestTable();
        console.log('✓ Таблица создана');
        
        // Вставляем тестовые данные
        const testStrings = [
            'Первая тестовая строка',
            '',
            'Многострочная\nстрока\nс переносами',
            '   Строка с пробелами   ',
            'Строка с эмодзи 🚀📝'
        ];
        
        console.log('\nВставка данных:');
        const insertedIds = [];
        for (const str of testStrings) {
            const id = await dbManager.insertString(str);
            insertedIds.push(id);
            console.log(`  ✓ ID ${id}: "${str.replace(/\n/g, '\\n')}" (длина: ${str.length})`);
        }
        
        // Получаем все записи
        console.log('\nВсе записи в базе данных:');
        const allRecords = await dbManager.getAllStrings();
        allRecords.forEach(record => {
            console.log(`  ID ${record.id}: "${record.content.replace(/\n/g, '\\n')}" (длина: ${record.length})`);
        });
        
        // Получаем конкретную запись
        console.log('\nПолучение записи по ID:');
        const firstId = insertedIds[0];
        const specificRecord = await dbManager.getStringById(firstId);
        if (specificRecord) {
            console.log(`  ✓ Найдена запись ID ${firstId}: "${specificRecord.content}"`);
        }
        
        // Демонстрируем очистку данных
        console.log('\nОчистка данных...');
        await dbManager.clearAllData();
        const recordsAfterClear = await dbManager.getAllStrings();
        console.log(`  ✓ Записей после очистки: ${recordsAfterClear.length}`);
        
    } catch (error) {
        console.error('Ошибка при работе с базой данных:', error.message);
    } finally {
        // Закрываем подключение
        await dbManager.close();
        console.log('✓ Подключение к базе данных закрыто');
    }
}

/**
 * Главная функция для запуска всех демонстраций
 */
async function main() {
    console.log('🚀 Демонстрация функциональности проекта КТ2');
    console.log('© 2024 Igor Silin. Все права защищены.\n');
    
    try {
        await demonstrateStringFunctions();
        await demonstrateFileFunctions();
        await demonstrateDatabaseFunctions();
        
        console.log('\n✅ Все демонстрации завершены успешно!');
        console.log('\n📋 Для запуска тестов используйте команду: npm test');
        console.log('📊 Для отчета о покрытии: npm run test:coverage');
        
    } catch (error) {
        console.error('\n❌ Ошибка при выполнении демонстрации:', error.message);
        process.exit(1);
    }
}

// Запускаем демонстрацию, если файл запущен напрямую
if (require.main === module) {
    main();
}

module.exports = {
    demonstrateStringFunctions,
    demonstrateFileFunctions,
    demonstrateDatabaseFunctions
};
