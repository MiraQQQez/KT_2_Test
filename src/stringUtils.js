/**
 * © 2024 Igor Silin. Все права защищены.
 * 
 * Утилиты для работы со строками
 * Модуль содержит функции для обработки строк и работы с файлами
 */

const fs = require('fs').promises;
const path = require('path');

/**
 * Функция для получения длины строки
 * Принимает строку и возвращает её длину
 * 
 * @param {string} inputString - Входная строка
 * @returns {number} Длина строки
 * @throws {Error} Если входной параметр не является строкой
 */
function getStringLength(inputString) {
    // Проверяем, что входной параметр является строкой
    if (typeof inputString !== 'string') {
        throw new Error('Входной параметр должен быть строкой');
    }
    
    // Возвращаем длину строки
    return inputString.length;
}

/**
 * Асинхронная функция для сохранения строки в файл
 * Создает файл если он не существует, перезаписывает если существует
 * 
 * @param {string} content - Содержимое для сохранения
 * @param {string} filePath - Путь к файлу
 * @returns {Promise<string>} Путь к созданному файлу
 * @throws {Error} Если произошла ошибка при записи файла
 */
async function saveStringToFile(content, filePath) {
    try {
        // Проверяем входные параметры
        if (typeof content !== 'string') {
            throw new Error('Содержимое должно быть строкой');
        }
        
        if (typeof filePath !== 'string') {
            throw new Error('Путь к файлу должен быть строкой');
        }
        
        // Создаем директорию если она не существует
        const directory = path.dirname(filePath);
        await fs.mkdir(directory, { recursive: true });
        
        // Записываем содержимое в файл
        await fs.writeFile(filePath, content, 'utf8');
        
        // Возвращаем путь к файлу
        return filePath;
    } catch (error) {
        throw new Error(`Ошибка при сохранении файла: ${error.message}`);
    }
}

/**
 * Асинхронная функция для чтения содержимого файла
 * Используется в тестах для проверки корректности сохранения
 * 
 * @param {string} filePath - Путь к файлу
 * @returns {Promise<string>} Содержимое файла
 * @throws {Error} Если файл не найден или произошла ошибка чтения
 */
async function readStringFromFile(filePath) {
    try {
        const content = await fs.readFile(filePath, 'utf8');
        return content;
    } catch (error) {
        throw new Error(`Ошибка при чтении файла: ${error.message}`);
    }
}

module.exports = {
    getStringLength,
    saveStringToFile,
    readStringFromFile
};
