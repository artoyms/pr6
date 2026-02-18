// src/js/database.js
let db = null;
let SQL = null;

export const initDatabase = async () => {
    try {
        // Загружаем SQL.js
        SQL = await initSqlJs({
            locateFile: file => `https://cdn.jsdelivr.net/npm/sql.js@1.8.0/dist/${file}`
        });
        
        // Создаем или открываем базу данных
        db = new SQL.Database();
        
        // Инициализируем таблицы
        createTables();
        
        // Заполняем тестовыми данными
        await insertInitialData();
        
        console.log('База данных инициализирована');
        return db;
    } catch (error) {
        console.error('Ошибка инициализации базы данных:', error);
        throw error;
    }
};

const createTables = () => {
    // Таблица материалов
    db.run(`
        CREATE TABLE IF NOT EXISTS materials (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            unit TEXT NOT NULL,
            price REAL NOT NULL,
            base_currency TEXT DEFAULT 'RUB',
            category TEXT,
            is_imported BOOLEAN DEFAULT 0,
            last_price_update DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Таблица рецептур
    db.run(`
        CREATE TABLE IF NOT EXISTS recipes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_date DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Таблица компонентов рецептуры
    db.run(`
        CREATE TABLE IF NOT EXISTS recipe_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            recipe_id INTEGER,
            material_id INTEGER,
            quantity REAL NOT NULL,
            FOREIGN KEY (recipe_id) REFERENCES recipes (id),
            FOREIGN KEY (material_id) REFERENCES materials (id)
        )
    `);

    // Таблица затрат
    db.run(`
        CREATE TABLE IF NOT EXISTS costs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT NOT NULL,
            name TEXT NOT NULL,
            amount REAL NOT NULL,
            distribution_base TEXT,
            month INTEGER,
            year INTEGER
        )
    `);

    // Таблица курсов валют
    db.run(`
        CREATE TABLE IF NOT EXISTS exchange_rates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            currency_code TEXT NOT NULL,
            rate REAL NOT NULL,
            last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Таблица истории цен
    db.run(`
        CREATE TABLE IF NOT EXISTS material_price_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            material_id INTEGER,
            price REAL NOT NULL,
            currency TEXT DEFAULT 'RUB',
            exchange_rate REAL DEFAULT 1.0,
            date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (material_id) REFERENCES materials (id)
        )
    `);
};

const insertInitialData = async () => {
    // Проверяем, есть ли уже данные
    const result = db.exec("SELECT COUNT(*) as count FROM materials");
    if (result[0]?.values[0][0] > 0) return;

    // Локальные материалы
    const localMaterials = [
        ['Цемент М500', 'кг', 12.50, 'RUB', 'Вяжущие', 0],
        ['Песок строительный', 'кг', 0.85, 'RUB', 'Наполнители', 0],
        ['Щебень гранитный', 'кг', 1.20, 'RUB', 'Наполнители', 0],
        ['Гипс строительный', 'кг', 18.00, 'RUB', 'Вяжущие', 0]
    ];

    // Импортные материалы
    const importedMaterials = [
        ['Химические добавки (Германия)', 'кг', 2.5, 'EUR', 'Добавки', 1],
        ['Пластификатор премиум (США)', 'л', 8.0, 'USD', 'Добавки', 1],
        ['Пигменты (Китай)', 'кг', 15.0, 'CNY', 'Добавки', 1]
    ];

    [...localMaterials, ...importedMaterials].forEach(material => {
        db.run(
            `INSERT INTO materials (name, unit, price, base_currency, category, is_imported) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            material
        );
    });

    // Затраты
    const costs = [
        ['overhead', 'Аренда цеха', 150000, 'production_volume', 11, 2024],
        ['overhead', 'Электроэнергия', 45000, 'production_volume', 11, 2024],
        ['labor', 'Зарплата рабочих', 120000, 'man_hours', 11, 2024]
    ];

    costs.forEach(cost => {
        db.run(
            `INSERT INTO costs (type, name, amount, distribution_base, month, year) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            cost
        );
    });

    // Пример рецептуры
    db.run(
        `INSERT INTO recipes (name, description) VALUES (?, ?)`,
        ['Цементно-песчаная смесь М200', 'Универсальная смесь для кладочных работ']
    );

    // Компоненты рецептуры
    const recipeItems = [
        [1, 1, 1],   // Цемент
        [1, 2, 3],   // Песок
        [1, 5, 0.02] // Добавки
    ];

    recipeItems.forEach(item => {
        db.run(
            `INSERT INTO recipe_items (recipe_id, material_id, quantity) VALUES (?, ?, ?)`,
            item
        );
    });
};

// Экспортируем функции для работы с базой
export const executeQuery = (sql, params = []) => {
    try {
        const stmt = db.prepare(sql);
        stmt.bind(params);
        
        const results = [];
        while (stmt.step()) {
            results.push(stmt.getAsObject());
        }
        
        stmt.free();
        return results;
    } catch (error) {
        console.error('Ошибка выполнения запроса:', error, sql, params);
        throw error;
    }
};

export const executeInsert = (sql, params = []) => {
    try {
        db.run(sql, params);
        return db.exec("SELECT last_insert_rowid() as id")[0]?.values[0][0];
    } catch (error) {
        console.error('Ошибка вставки:', error, sql, params);
        throw error;
    }
};

export const executeUpdate = (sql, params = []) => {
    try {
        db.run(sql, params);
        return db.exec("SELECT changes() as changes")[0]?.values[0][0];
    } catch (error) {
        console.error('Ошибка обновления:', error, sql, params);
        throw error;
    }
};