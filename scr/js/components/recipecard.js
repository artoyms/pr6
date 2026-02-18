import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const RecipeCard = ({ 
  recipe, 
  onPress, 
  showCost = false,
  cost = null 
}) => {
  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
    >
      <View style={styles.header}>
        <Text style={styles.name}>{recipe.name}</Text>
        {showCost && cost && (
          <Text style={styles.cost}>{cost.totalCost.toFixed(2)} ₽</Text>
        )}
      </View>
      
      {recipe.description && (
        <Text style={styles.description}>{recipe.description}</Text>
      )}
      
      <View style={styles.footer}>
        <Text style={styles.details}>
          Материалов: {recipe.items_count || 0}
        </Text>
        <Text style={styles.date}>
          {new Date(recipe.updated_date).toLocaleDateString()}
        </Text>
      </View>

      {showCost && cost && (
        <View style={styles.costBreakdown}>
          <Text style={styles.costItem}>
            Материалы: {cost.materialCost.toFixed(2)} ₽
          </Text>
          <Text style={styles.costItem}>
            Накладные: {cost.overheadCost.toFixed(2)} ₽
          </Text>
          <Text style={styles.costItem}>
            ФОТ: {cost.laborCost.toFixed(2)} ₽
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    marginRight: 10,
  },
  cost: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  details: {
    fontSize: 12,
    color: '#999',
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  costBreakdown: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  costItem: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
});

export default RecipeCard;