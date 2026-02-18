// src/screens/summaryScreen.js
import { getRecipes, getCosts, executeQuery } from '../js/database.js';
import { calculateRecipeCost, formatCurrency } from '../js/calculations.js';

export const renderSummaryScreen = (container) => {
    container.innerHTML = `
        <div class="fade-in">
            <h1 class="mb-3">Сводная таблица себестоимости</h1>
            
            <div class="card mb-3">
                <h3 class="mb-2">Общие затраты за ноябрь 2024</h3>
                <div id="costs-summary" class="grid grid-3">
                    <div class="text-center">
                        <div class="text-muted">Общепроизводственные</div>
                        <div id="overhead-total" class="text-success text-bold">-</div>
                    </div>
                    <div class="text-center">
                        <div class="text-muted">Фонд оплаты труда</div>
                        <div id="labor-total" class="text-success text-bold">-</div>
                    </div>
                    <div class="text-center">
                        <div class="text-muted">База распределения</div>
                        <div class="text-bold">1000 ед.</div>
                    </div>
                </div>
            </div>
            
            <div class="card">
                <h3 class="mb-2">Себестоимость смесей</h3>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Смесь</th>
                                <th>Материалы</th>
                                <th>Накладные</th>
                                <th>ФОТ</th>
                                <th class="text-right">Итого</th>
                            </tr>
                        </thead>
                        <tbody id="summary-table-body">
                            <tr>
                                <td colspan="5" class="text-center">
                                    <div class="loading"></div>
                                    Загрузка данных...
                                </td>
                            </tr>
                        </tbody>
                        <tfoot id="summary-table-footer" style="display: none;">
                            <tr class="text-bold" style="background: #e8f5e8;">
                                <td>ВСЕГО:</td>
                                <td id="total-materials">0.00</td>
                                <td id="total-overhead">0.00</td>
                                <td id="total-labor">0.00</td>
                                <td class="text-right" id="total-cost">0.00</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    `;
    
    loadSummaryData();
};

const loadSummaryData = () => {
    try {
        const recipes = getRecipes();
        const costs = getCosts();
        const materials = executeQuery("SELECT * FROM materials");
        
        // Общие затраты
        const overheadTotal = costs.filter(c => c.type === 'overhead').reduce((sum, c) => sum + c.amount, 0);
        const laborTotal = costs.filter(c => c.type === 'labor').reduce((sum, c) => sum + c.amount, 0);
        
        document.getElementById('overhead-total').textContent = formatCurrency(overheadTotal);
        document.getElementById('labor-total').textContent = formatCurrency(laborTotal);
        
        // Расчет на единицу продукции
        const overheadPerUnit = overheadTotal / 1000;
        const laborPerUnit = laborTotal / 1000;
        
        const tableBody = document.getElementById('summary-table-body');
        let totalMaterialCost = 0;
        let totalOverheadCost = 0;
        let totalLaborCost = 0;
        let totalCost = 0;
        
        if (recipes.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center text-muted">
                        Нет данных для отображения
                    </td>
                </tr>
            `;
            return;
        }
        
        tableBody.innerHTML = recipes.map(recipe => {
            const recipeWithItems = getRecipeWithItems(recipe.id);
            const cost = calculateRecipeCost(
                recipeWithItems.items,
                materials,
                {
                    overhead_cost: overheadPerUnit,
                    labor_cost: laborPerUnit
                }
            );
            
            totalMaterialCost += cost.materialCost;
            totalOverheadCost += cost.overheadCost;
            totalLaborCost += cost.laborCost;
            totalCost += cost.totalCost;
            
            return `
                <tr>
                    <td>${recipe.name}</td>
                    <td>${formatCurrency(cost.materialCost)}</td>
                    <td>${formatCurrency(cost.overheadCost)}</td>
                    <td>${formatCurrency(cost.laborCost)}</td>
                    <td class="text-right text-bold text-success">${formatCurrency(cost.totalCost)}</td>
                </tr>
            `;
        }).join('');
        
        // Итоги
        const footer = document.getElementById('summary-table-footer');
        footer.style.display = 'table-row-group';
        document.getElementById('total-materials').textContent = formatCurrency(totalMaterialCost);
        document.getElementById('total-overhead').textContent = formatCurrency(totalOverheadCost);
        document.getElementById('total-labor').textContent = formatCurrency(totalLaborCost);
        document.getElementById('total-cost').textContent = formatCurrency(totalCost);
        
    } catch (error) {
        console.error('Ошибка загрузки сводных данных:', error);
        document.getElementById('summary-table-body').innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-danger">
                    Ошибка загрузки данных
                </td>
            </tr>
        `;
    }
};

const getRecipeWithItems = (recipeId) => {
    const recipe = executeQuery("SELECT * FROM recipes WHERE id = ?", [recipeId])[0];
    const items = executeQuery(`
        SELECT ri.*, m.name, m.unit, m.price 
        FROM recipe_items ri 
        JOIN materials m ON ri.material_id = m.id 
        WHERE ri.recipe_id = ?
    `, [recipeId]);
    
    return { ...recipe, items };
};