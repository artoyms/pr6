// src/screens/recipeListScreen.js
import { getRecipes, getRecipeWithItems } from '../js/database.js';
import { calculateRecipeCost, formatCurrency } from '../js/calculations.js';
import { getCosts } from '../js/database.js';

export const renderRecipeListScreen = (container) => {
    container.innerHTML = `
        <div class="fade-in">
            <div class="flex-between mb-3">
                <h1>Мои строительные смеси</h1>
                <button class="btn btn-primary" onclick="navigateTo('new-recipe')">
                    + Новая смесь
                </button>
            </div>
            
            <div id="recipes-list">
                <div class="card">
                    <div class="text-center p-3">
                        <div class="loading"></div>
                        <p class="text-muted mt-2">Загрузка рецептур...</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    loadRecipes();
};

const loadRecipes = async () => {
    try {
        const recipes = getRecipes();
        const costs = getCosts();
        const monthlyCosts = calculateMonthlyCosts(costs);
        
        const container = document.getElementById('recipes-list');
        
        if (recipes.length === 0) {
            container.innerHTML = `
                <div class="card text-center p-4">
                    <h3 class="text-muted">Рецептуры не найдены</h3>
                    <p class="text-muted mb-3">Создайте свою первую строительную смесь</p>
                    <button class="btn btn-primary" onclick="navigateTo('new-recipe')">
                        Создать смесь
                    </button>
                </div>
            `;
            return;
        }
        
        container.innerHTML = recipes.map(recipe => {
            const cost = calculateRecipeCost(
                getRecipeItems(recipe.id),
                getMaterials(),
                monthlyCosts
            );
            
            return `
                <div class="card recipe-card" onclick="showRecipeDetails(${recipe.id})" style="cursor: pointer;">
                    <div class="flex-between mb-2">
                        <h3 class="recipe-name">${recipe.name}</h3>
                        <div class="recipe-cost text-success text-bold">
                            ${formatCurrency(cost.totalCost)}
                        </div>
                    </div>
                    
                    ${recipe.description ? `
                        <p class="text-muted mb-2">${recipe.description}</p>
                    ` : ''}
                    
                    <div class="flex-between">
                        <div class="text-muted">
                            Материалов: ${recipe.items_count || 0}
                        </div>
                        <div class="text-muted">
                            Обновлено: ${new Date(recipe.updated_date).toLocaleDateString('ru-RU')}
                        </div>
                    </div>
                    
                    <div class="cost-breakdown mt-2" style="border-top: 1px solid #eee; padding-top: 0.5rem;">
                        <div class="grid grid-3 text-muted" style="font-size: 0.9rem;">
                            <div>Материалы: ${formatCurrency(cost.materialCost)}</div>
                            <div>Накладные: ${formatCurrency(cost.overheadCost)}</div>
                            <div>ФОТ: ${formatCurrency(cost.laborCost)}</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Ошибка загрузки рецептур:', error);
        document.getElementById('recipes-list').innerHTML = `
            <div class="card text-center p-4">
                <h3 class="text-danger">Ошибка загрузки</h3>
                <p class="text-muted">Не удалось загрузить список рецептур</p>
            </div>
        `;
    }
};

const calculateMonthlyCosts = (costs) => {
    const overhead = costs.filter(c => c.type === 'overhead').reduce((sum, c) => sum + c.amount, 0);
    const labor = costs.filter(c => c.type === 'labor').reduce((sum, c) => sum + c.amount, 0);
    
    // Упрощенный расчет на единицу продукции
    return {
        overhead_cost: overhead / 1000, // На 1000 единиц продукции
        labor_cost: labor / 1000
    };
};

const getRecipeItems = (recipeId) => {
    const { executeQuery } = require('../js/database.js');
    return executeQuery(`
        SELECT ri.* 
        FROM recipe_items ri 
        WHERE ri.recipe_id = ?
    `, [recipeId]);
};

const getMaterials = () => {
    const { executeQuery } = require('../js/database.js');
    return executeQuery("SELECT * FROM materials");
};

// Глобальная функция для показа деталей рецептуры
window.showRecipeDetails = (recipeId) => {
    // В реальном приложении здесь будет переход на детальную страницу
    alert(`Детали рецептуры #${recipeId} - этот функционал будет реализован позже`);
};