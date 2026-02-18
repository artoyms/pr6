// src/screens/newRecipeScreen.js
import { executeQuery, executeInsert } from '../js/database.js';
import { showNotification } from '../js/app.js';
import { calculateTotal, formatCurrency } from '../js/calculations.js';

let selectedMaterials = [];

export const renderNewRecipeScreen = (container) => {
    container.innerHTML = `
        <div class="fade-in">
            <div class="flex-between mb-3">
                <h1>Новая строительная смесь</h1>
                <button class="btn btn-outline" onclick="navigateTo('recipes')">
                    ← Назад к смесям
                </button>
            </div>
            
            <div class="card mb-3">
                <h3 class="mb-2">Основная информация</h3>
                <div class="form-group">
                    <label class="form-label">Название смеси *</label>
                    <input type="text" class="form-input" id="recipe-name" placeholder="Например: Цементно-песчаная смесь М200">
                </div>
                <div class="form-group">
                    <label class="form-label">Описание</label>
                    <textarea class="form-input" id="recipe-description" placeholder="Описание смеси и её назначение" rows="3"></textarea>
                </div>
            </div>
            
            <div class="card mb-3">
                <h3 class="mb-2">Добавить материалы</h3>
                <div class="form-group">
                    <label class="form-label">Выберите материал</label>
                    <select class="form-input" id="material-select">
                        <option value="">-- Выберите материал --</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Количество *</label>
                    <input type="number" class="form-input" id="material-quantity" placeholder="0.00" step="0.01" min="0.01">
                </div>
                <button class="btn btn-primary" id="add-material-btn">Добавить материал</button>
            </div>
            
            <div class="card mb-3">
                <h3 class="mb-2">Выбранные материалы</h3>
                <div id="selected-materials-list">
                    <p class="text-muted text-center p-2">Материалы не добавлены</p>
                </div>
                <div id="materials-total" class="text-right text-bold text-success" style="font-size: 1.2rem; display: none;">
                    Итого материалов: <span id="total-cost">0.00</span> ₽
                </div>
            </div>
            
            <div class="card">
                <button class="btn btn-primary btn-lg" id="save-recipe-btn" style="width: 100%;" disabled>
                    Сохранить рецептуру
                </button>
            </div>
        </div>
    `;
    
    loadMaterials();
    setupEventListeners();
};

const loadMaterials = () => {
    try {
        const materials = executeQuery("SELECT * FROM materials ORDER BY name");
        const select = document.getElementById('material-select');
        
        materials.forEach(material => {
            const option = document.createElement('option');
            option.value = material.id;
            option.textContent = `${material.name} - ${material.price} ₽/${material.unit} ${
                material.is_imported ? '(импорт)' : ''
            }`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Ошибка загрузки материалов:', error);
    }
};

const setupEventListeners = () => {
    document.getElementById('add-material-btn').addEventListener('click', addMaterial);
    document.getElementById('save-recipe-btn').addEventListener('click', saveRecipe);
};

const addMaterial = () => {
    const materialId = document.getElementById('material-select').value;
    const quantity = parseFloat(document.getElementById('material-quantity').value);
    
    if (!materialId || !quantity || quantity <= 0) {
        showNotification('Выберите материал и введите корректное количество', 'error');
        return;
    }
    
    const materials = executeQuery("SELECT * FROM materials WHERE id = ?", [materialId]);
    if (materials.length === 0) {
        showNotification('Материал не найден', 'error');
        return;
    }
    
    const material = materials[0];
    const existingIndex = selectedMaterials.findIndex(item => item.material_id === materialId);
    
    if (existingIndex !== -1) {
        selectedMaterials[existingIndex].quantity += quantity;
    } else {
        selectedMaterials.push({
            material_id: materialId,
            name: material.name,
            unit: material.unit,
            price: material.price,
            quantity: quantity
        });
    }
    
    updateSelectedMaterialsList();
    document.getElementById('material-quantity').value = '';
};

const updateSelectedMaterialsList = () => {
    const container = document.getElementById('selected-materials-list');
    const totalElement = document.getElementById('materials-total');
    
    if (selectedMaterials.length === 0) {
        container.innerHTML = '<p class="text-muted text-center p-2">Материалы не добавлены</p>';
        totalElement.style.display = 'none';
        document.getElementById('save-recipe-btn').disabled = true;
        return;
    }
    
    container.innerHTML = selectedMaterials.map((item, index) => `
        <div class="material-item">
            <div class="material-header">
                <div class="material-name">
                    ${item.name}
                    ${item.price > 50 ? '<span class="imported-badge">импорт</span>' : ''}
                </div>
                <button class="btn btn-danger btn-sm" onclick="removeMaterial(${index})">✕</button>
            </div>
            <div class="material-details">
                ${item.quantity} ${item.unit} × ${item.price} ₽ = ${(item.quantity * item.price).toFixed(2)} ₽
            </div>
        </div>
    `).join('');
    
    const total = calculateTotal(selectedMaterials);
    document.getElementById('total-cost').textContent = total.toFixed(2);
    totalElement.style.display = 'block';
    
    // Активируем кнопку сохранения если есть название и материалы
    const recipeName = document.getElementById('recipe-name').value.trim();
    document.getElementById('save-recipe-btn').disabled = !recipeName || selectedMaterials.length === 0;
};

const saveRecipe = () => {
    const name = document.getElementById('recipe-name').value.trim();
    const description = document.getElementById('recipe-description').value.trim();
    
    if (!name) {
        showNotification('Введите название рецептуры', 'error');
        return;
    }
    
    if (selectedMaterials.length === 0) {
        showNotification('Добавьте хотя бы один материал', 'error');
        return;
    }
    
    try {
        // Сохраняем рецептуру
        const recipeId = executeInsert(
            "INSERT INTO recipes (name, description) VALUES (?, ?)",
            [name, description]
        );
        
        // Сохраняем компоненты
        selectedMaterials.forEach(item => {
            executeInsert(
                "INSERT INTO recipe_items (recipe_id, material_id, quantity) VALUES (?, ?, ?)",
                [recipeId, item.material_id, item.quantity]
            );
        });
        
        showNotification('Рецептура успешно сохранена!');
        selectedMaterials = [];
        document.getElementById('recipe-name').value = '';
        document.getElementById('recipe-description').value = '';
        updateSelectedMaterialsList();
        
    } catch (error) {
        console.error('Ошибка сохранения рецептуры:', error);
        showNotification('Ошибка сохранения рецептуры', 'error');
    }
};

// Глобальные функции для удаления материалов
window.removeMaterial = (index) => {
    selectedMaterials.splice(index, 1);
    updateSelectedMaterialsList();
};

// Слушатель для активации кнопки сохранения
document.addEventListener('input', (e) => {
    if (e.target.id === 'recipe-name') {
        const recipeName = e.target.value.trim();
        document.getElementById('save-recipe-btn').disabled = !recipeName || selectedMaterials.length === 0;
    }
});