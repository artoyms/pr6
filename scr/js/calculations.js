// src/js/calculations.js
export const calculateRecipeCost = (recipeItems, materials, distributionBase) => {
    let materialCost = 0;
    
    recipeItems.forEach(item => {
        const material = materials.find(m => m.id === item.material_id);
        if (material) {
            materialCost += material.price * item.quantity;
        }
    });

    const overheadCost = distributionBase.overhead_cost || 0;
    const laborCost = distributionBase.labor_cost || 0;

    const totalCost = materialCost + overheadCost + laborCost;

    return {
        materialCost: Math.round(materialCost * 100) / 100,
        overheadCost: Math.round(overheadCost * 100) / 100,
        laborCost: Math.round(laborCost * 100) / 100,
        totalCost: Math.round(totalCost * 100) / 100
    };
};

export const getMonthlyCosts = (costs, month, year) => {
    const monthlyCosts = costs.filter(cost => 
        cost.month === month && cost.year === year
    );

    const overheadCosts = monthlyCosts.filter(cost => cost.type === 'overhead');
    const laborCosts = monthlyCosts.filter(cost => cost.type === 'labor');

    return {
        overhead: overheadCosts.reduce((sum, cost) => sum + cost.amount, 0),
        labor: laborCosts.reduce((sum, cost) => sum + cost.amount, 0)
    };
};

export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        minimumFractionDigits: 2
    }).format(amount);
};

export const calculateTotal = (items) => {
    return items.reduce((total, item) => {
        return total + (item.price * item.quantity);
    }, 0);
};