// Импорт компонентов
import './currencyService.js';
import { renderCurrencyScreen } from './screens/currencyScreen.js';
import { renderSummaryScreen } from './screens/summaryScreen.js';
import { renderHomeScreen } from './screens/homeScreen.js';
import { renderNewRecipeScreen } from './screens/newRecipeScreen.js';
import { renderRecipeListScreen } from './screens/recipeListScreen.js';

// Делаем функции глобальными для использования в app.js
window.renderCurrencyScreen = renderCurrencyScreen;
window.renderSummaryScreen = renderSummaryScreen;
window.renderHomeScreen = renderHomeScreen;
window.renderNewRecipeScreen = renderNewRecipeScreen;
window.renderRecipeListScreen = renderRecipeListScreen;
window.renderRecipesScreen = renderRecipeListScreen; // Алиас для совместимости

// Импорт и инициализация основного приложения
import { initTheme, initRouter, showNotification } from './app.js';

// Делаем функции глобальными
window.initTheme = initTheme;
window.initRouter = initRouter;
window.showNotification = showNotification;

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    window.initTheme();
    window.initRouter();
});