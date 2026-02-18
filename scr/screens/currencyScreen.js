// src/screens/currencyScreen.js
import CurrencyService from '../js/currencyService.js';
import { showNotification } from '../js/app.js';

export const renderCurrencyScreen = (container) => {
    container.innerHTML = `
        <div class="fade-in">
            <div class="flex-between mb-3">
                <h1>Курсы валют</h1>
                <button class="btn btn-primary" id="refresh-rates-btn">
                    Обновить курсы
                </button>
            </div>
            
            <div class="card mb-3">
                <h3 class="mb-2">Текущие курсы</h3>
                <div id="rates-container" class="rates-grid">
                    <div class="text-center p-3">
                        <div class="loading"></div>
                        <p class="text-muted mt-2">Загрузка курсов...</p>
                    </div>
                </div>
                
                <div id="update-info" class="text-center text-muted mt-2" style="display: none;">
                    Последнее обновление: <span id="last-update">-</span><br>
                    Следующее обновление: <span id="next-update">-</span>
                </div>
            </div>
            
            <div class="card">
                <h3 class="mb-2">Импортные материалы</h3>
                <p class="text-muted mb-2">
                    Цены импортных материалов автоматически обновляются при изменении курсов валют.
                    Обновление происходит каждый час.
                </p>
                <div id="imported-materials" class="mt-2">
                    <!-- Список импортных материалов -->
                </div>
            </div>
        </div>
    `;
    
    loadCurrencyData();
    setupEventListeners();
};

const loadCurrencyData = () => {
    const rates = CurrencyService.getRates();
    const history = CurrencyService.getUpdateHistory();
    
    updateRatesDisplay(rates, history);
    loadImportedMaterials();
};

const setupEventListeners = () => {
    document.getElementById('refresh-rates-btn').addEventListener('click', async () => {
        const btn = document.getElementById('refresh-rates-btn');
        const originalText = btn.textContent;
        
        btn.innerHTML = '<div class="loading"></div> Обновление...';
        btn.disabled = true;
        
        try {
            await CurrencyService.updateRates();
            loadCurrencyData();
            showNotification('Курсы валют успешно обновлены');
        } catch (error) {
            showNotification('Ошибка обновления курсов', 'error');
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
        }
    });
};

const updateRatesDisplay = (rates, history) => {
    const container = document.getElementById('rates-container');
    const updateInfo = document.getElementById('update-info');
    
    if (Object.keys(rates).length === 0) {
        container.innerHTML = `
            <div class="text-center p-3">
                <p class="text-muted">Курсы валют не загружены</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="rate-card">
            <div class="rate-currency">USD/RUB</div>
            <div class="rate-value">${rates.USD ? rates.USD.toFixed(2) : '---'}</div>
            <div class="rate-description">Доллар США</div>
        </div>
        <div class="rate-card">
            <div class="rate-currency">EUR/RUB</div>
            <div class="rate-value">${rates.EUR ? rates.EUR.toFixed(2) : '---'}</div>
            <div class="rate-description">Евро</div>
        </div>
        <div class="rate-card">
            <div class="rate-currency">CNY/RUB</div>
            <div class="rate-value">${rates.CNY ? rates.CNY.toFixed(2) : '---'}</div>
            <div class="rate-description">Китайский юань</div>
        </div>
    `;
    
    if (history.lastUpdate) {
        updateInfo.style.display = 'block';
        document.getElementById('last-update').textContent = history.lastUpdate.toLocaleString('ru-RU');
        document.getElementById('next-update').textContent = history.nextUpdate.toLocaleString('ru-RU');
    }
};

const loadImportedMaterials = () => {
    const { executeQuery } = require('../js/database.js');
    
    try {
        const importedMaterials = executeQuery(`
            SELECT * FROM materials 
            WHERE is_imported = 1 
            ORDER BY base_currency, name
        `);
        
        const container = document.getElementById('imported-materials');
        
        if (importedMaterials.length === 0) {
            container.innerHTML = '<p class="text-muted text-center">Импортные материалы не найдены</p>';
            return;
        }
        
        container.innerHTML = importedMaterials.map(material => `
            <div class="material-item">
                <div class="material-header">
                    <div class="material-name">
                        ${material.name}
                        <span class="imported-badge">${material.base_currency}</span>
                    </div>
                    <div class="material-price">
                        ${material.price.toFixed(2)} ₽
                    </div>
                </div>
                <div class="material-details">
                    Базовая цена: ${material.price / (CurrencyService.getRates()[material.base_currency] || 1)} ${material.base_currency} |
                    Обновлено: ${new Date(material.last_price_update).toLocaleString('ru-RU')}
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Ошибка загрузки импортных материалов:', error);
        document.getElementById('imported-materials').innerHTML = `
            <p class="text-danger text-center">Ошибка загрузки материалов</p>
        `;
    }
};