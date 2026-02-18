// src/js/currencyService.js
import { executeQuery, executeInsert, executeUpdate } from './database.js';

class CurrencyService {
    constructor() {
        this.rates = {};
        this.lastUpdate = null;
        this.updateInterval = 3600000; // 1 час
    }

    async initialize() {
        await this.loadRatesFromDB();
        if (!this.lastUpdate || Date.now() - this.lastUpdate.getTime() > 300000) {
            await this.updateRates();
        }
        this.startAutoUpdate();
    }

    async loadRatesFromDB() {
        try {
            const rates = executeQuery("SELECT * FROM exchange_rates ORDER BY last_updated DESC LIMIT 3");
            rates.forEach(rate => {
                this.rates[rate.currency_code] = rate.rate;
            });
            
            if (rates.length > 0) {
                this.lastUpdate = new Date(rates[0].last_updated);
            }
        } catch (error) {
            console.log('Ошибка загрузки курсов из БД:', error);
        }
    }

    async updateRates() {
        try {
            const newRates = await this.fetchExchangeRates();
            
            Object.entries(newRates).forEach(([currency, rate]) => {
                executeInsert(
                    `INSERT OR REPLACE INTO exchange_rates (currency_code, rate, last_updated) 
                     VALUES (?, ?, datetime('now'))`,
                    [currency, rate]
                );
                this.rates[currency] = rate;
            });
            
            this.lastUpdate = new Date();
            await this.updateImportedMaterialPrices();
            
            console.log('Курсы валют обновлены:', this.rates);
            return this.rates;
        } catch (error) {
            console.log('Ошибка обновления курсов:', error);
            return this.rates;
        }
    }

    async fetchExchangeRates() {
        try {
            // Пробуем ЦБ РФ
            const response = await fetch('https://www.cbr-xml-daily.ru/daily_json.js');
            const data = await response.json();
            
            return {
                USD: data.Valute.USD.Value,
                EUR: data.Valute.EUR.Value,
                CNY: data.Valute.CNY.Value
            };
        } catch (error) {
            console.log('ЦБ РФ не доступен, пробуем резервный API...');
            
            try {
                const response = await fetch('https://api.exchangerate.host/latest?base=RUB&symbols=USD,EUR,CNY');
                const data = await response.json();
                
                return {
                    USD: 1 / data.rates.USD,
                    EUR: 1 / data.rates.EUR,
                    CNY: 1 / data.rates.CNY
                };
            } catch (backupError) {
                console.log('Все API недоступны, используем значения по умолчанию');
                return {
                    USD: 90.0,
                    EUR: 98.0,
                    CNY: 12.5
                };
            }
        }
    }

    async updateImportedMaterialPrices() {
        const importedMaterials = executeQuery(
            "SELECT * FROM materials WHERE is_imported = 1 AND base_currency != 'RUB'"
        );
        
        importedMaterials.forEach(material => {
            const rubPrice = material.price * this.rates[material.base_currency];
            const roundedPrice = Math.round(rubPrice * 100) / 100;
            
            executeUpdate(
                `UPDATE materials SET price = ?, last_price_update = datetime('now') WHERE id = ?`,
                [roundedPrice, material.id]
            );
            
            executeInsert(
                `INSERT INTO material_price_history (material_id, price, currency, exchange_rate) 
                 VALUES (?, ?, 'RUB', ?)`,
                [material.id, roundedPrice, this.rates[material.base_currency]]
            );
        });
    }

    startAutoUpdate() {
        setInterval(() => {
            this.updateRates();
        }, this.updateInterval);
    }

    getRates() {
        return this.rates;
    }

    getUpdateHistory() {
        return {
            lastUpdate: this.lastUpdate,
            nextUpdate: new Date(this.lastUpdate.getTime() + this.updateInterval)
        };
    }

    formatPrice(price, currency = 'RUB') {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2
        }).format(price);
    }
}

export default new CurrencyService();