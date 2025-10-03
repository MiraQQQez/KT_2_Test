/**
 * © 2024 Igor Silin. Все права защищены.
 * 
 * Модуль для работы с базой данных SQLite
 * Содержит функции для подключения, создания таблиц и работы с данными
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs').promises;

/**
 * Класс для работы с базой данных SQLite
 */
class DatabaseManager {
    constructor(dbPath = ':memory:') {
        this.dbPath = dbPath;
        this.db = null;
    }

    /**
     * Подключение к базе данных
     * @returns {Promise<sqlite3.Database>} Объект подключения к БД
     */
    async connect() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    reject(new Error(`Ошибка подключения к БД: ${err.message}`));
                } else {
                    resolve(this.db);
                }
            });
        });
    }

    /**
     * Создание тестовой таблицы для демонстрации работы с БД
     * @returns {Promise<void>}
     */
    async createTestTable() {
        return new Promise((resolve, reject) => {
            const sql = `
                CREATE TABLE IF NOT EXISTS test_strings (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    content TEXT NOT NULL,
                    length INTEGER NOT NULL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `;
            
            this.db.run(sql, (err) => {
                if (err) {
                    reject(new Error(`Ошибка создания таблицы: ${err.message}`));
                } else {
                    resolve();
                }
            });
        });
    }

    /**
     * Вставка строки в таблицу
     * @param {string} content - Содержимое строки
     * @returns {Promise<number>} ID вставленной записи
     */
    async insertString(content) {
        return new Promise((resolve, reject) => {
            const sql = 'INSERT INTO test_strings (content, length) VALUES (?, ?)';
            const length = content.length;
            
            this.db.run(sql, [content, length], function(err) {
                if (err) {
                    reject(new Error(`Ошибка вставки данных: ${err.message}`));
                } else {
                    resolve(this.lastID);
                }
            });
        });
    }

    /**
     * Получение всех строк из таблицы
     * @returns {Promise<Array>} Массив записей
     */
    async getAllStrings() {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM test_strings ORDER BY created_at DESC';
            
            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(new Error(`Ошибка получения данных: ${err.message}`));
                } else {
                    resolve(rows);
                }
            });
        });
    }

    /**
     * Получение строки по ID
     * @param {number} id - ID записи
     * @returns {Promise<Object|null>} Запись или null если не найдена
     */
    async getStringById(id) {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM test_strings WHERE id = ?';
            
            this.db.get(sql, [id], (err, row) => {
                if (err) {
                    reject(new Error(`Ошибка получения данных: ${err.message}`));
                } else {
                    resolve(row || null);
                }
            });
        });
    }

    /**
     * Очистка всех данных из таблицы
     * @returns {Promise<void>}
     */
    async clearAllData() {
        return new Promise((resolve, reject) => {
            const sql = 'DELETE FROM test_strings';
            
            this.db.run(sql, (err) => {
                if (err) {
                    reject(new Error(`Ошибка очистки данных: ${err.message}`));
                } else {
                    resolve();
                }
            });
        });
    }

    /**
     * Закрытие подключения к базе данных
     * @returns {Promise<void>}
     */
    async close() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err) {
                        reject(new Error(`Ошибка закрытия БД: ${err.message}`));
                    } else {
                        this.db = null; // Обнуляем ссылку после закрытия
                        resolve();
                    }
                });
            } else {
                resolve();
            }
        });
    }

    /**
     * Удаление файла базы данных (для тестов)
     * @returns {Promise<void>}
     */
    async deleteDatabase() {
        if (this.dbPath !== ':memory:') {
            try {
                await fs.unlink(this.dbPath);
            } catch (error) {
                // Файл может не существовать, это нормально
                if (error.code !== 'ENOENT') {
                    throw error;
                }
            }
        }
    }
}

module.exports = DatabaseManager;
