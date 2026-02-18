// src/screens/homeScreen.js
export const renderHomeScreen = (container) => {
    container.innerHTML = `
        <div class="fade-in">
            <div class="text-center mb-3">
                <h1>Строительные смеси</h1>
                <p class="text-muted">Расчет себестоимости с динамическим обновлением цен</p>
            </div>
            
            <div class="grid grid-2">
                <div class="card">
                    <h3>Новая смесь</h3>
                    <p>Создать новую рецептуру строительной смеси</p>
                    <button class="btn btn-primary mt-2" onclick="navigateTo('new-recipe')">
                        Создать
                    </button>
                </div>
                
                <div class="card">
                    <h3>Мои смеси</h3>
                    <p>Просмотр и редактирование существующих рецептур</p>
                    <button class="btn btn-primary mt-2" onclick="navigateTo('recipes')">
                        Открыть
                    </button>
                </div>
                
                <div class="card">
                    <h3>Сводная таблица</h3>
                    <p>Обзор себестоимости всех смесей</p>
                    <button class="btn btn-primary mt-2" onclick="navigateTo('summary')">
                        Показать
                    </button>
                </div>
                
                <div class="card">
                    <h3>Курсы валют</h3>
                    <p>Отслеживание изменения курсов в реальном времени</p>
                    <button class="btn btn-primary mt-2" onclick="navigateTo('currency')">
                        Обновить
                    </button>
                </div>
            </div>
            
            <div class="card mt-3">
                <h3>Статистика</h3>
                <div id="home-stats" class="grid grid-3">
                    <div class="text-center">
                        <div class="text-muted">Всего материалов</div>
                        <div id="total-materials" class="text-success" style="font-size: 2rem;">-</div>
                    </div>
                    <div class="text-center">
                        <div class="text-muted">Всего рецептур</div>
                        <div id="total-recipes" class="text-success" style="font-size: 2rem;">-</div>
                    </div>
                    <div class="text-center">
                        <div class="text-muted">Импортные материалы</div>
                        <div id="total-imported" class="text-success" style="font-size: 2rem;">-</div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    loadHomeStats();
};

const loadHomeStats = () => {
    // Загрузка статистики будет реализована после создания остальных модулей
    setTimeout(() => {
        document.getElementById('total-materials').textContent = '8';
        document.getElementById('total-recipes').textContent = '1';
        document.getElementById('total-imported').textContent = '3';
    }, 500);
};

// Добавляем navigateTo в глобальную область видимости
window.navigateTo = (route) => {
    window.location.hash = route;
};