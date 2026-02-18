// src/js/app.js
import { renderHomeScreen } from '../screens/homeScreen.js';
import { renderNewRecipeScreen } from '../screens/newRecipeScreen.js';
import { renderRecipeListScreen } from '../screens/recipeListScreen.js';
import { renderSummaryScreen } from '../screens/summaryScreen.js';
import { renderCurrencyScreen } from '../screens/currencyScreen.js';

const screens = {
    'home': renderHomeScreen,
    'new-recipe': renderNewRecipeScreen,
    'recipes': renderRecipeListScreen,
    'summary': renderSummaryScreen,
    'currency': renderCurrencyScreen
};

export const initRouter = () => {
    // Обработка изменения хэша
    window.addEventListener('hashchange', handleRouteChange);
    
    // Обработка кликов по навигации
    document.addEventListener('click', (e) => {
        if (e.target.matches('.nav-link')) {
            e.preventDefault();
            const route = e.target.getAttribute('data-route');
            navigateTo(route);
        }
    });
    
    // Первоначальная загрузка
    handleRouteChange();
};

const handleRouteChange = () => {
    const hash = window.location.hash.substring(1) || 'home';
    const route = hash.split('/')[0];
    
    navigateTo(route);
};

const navigateTo = (route) => {
    // Обновляем активные ссылки
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('data-route') === route);
    });
    
    // Скрываем все экраны
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Показываем активный экран
    const activeScreen = document.getElementById(`screen-${route}`);
    if (activeScreen) {
        activeScreen.classList.add('active');
        
        // Рендерим контент экрана
        if (screens[route]) {
            screens[route](activeScreen);
        }
    }
    
    // Обновляем URL
    window.location.hash = route;
};

// Вспомогательная функция для показа уведомлений
export const showNotification = (message, type = 'success') => {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        background: ${type === 'success' ? '#2e7d32' : '#dc3545'};
        color: white;
        border-radius: 6px;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
};