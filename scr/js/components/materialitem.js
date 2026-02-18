import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const MaterialItem = ({ 
  material, 
  onPress, 
  showQuantity = false, 
  quantity = 0,
  onRemove,
  showRemoveButton = false 
}) => {
  const totalCost = material.price * quantity;

  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{material.name}</Text>
        <Text style={styles.details}>
          {material.price} ₽/{material.unit}
          {showQuantity && ` × ${quantity} ${material.unit}`}
        </Text>
        {showQuantity && (
          <Text style={styles.total}>
            Итого: {totalCost.toFixed(2)} ₽
          </Text>
        )}
      </View>
      
      {showRemoveButton && onRemove && (
        <TouchableOpacity 
          style={styles.removeButton}
          onPress={onRemove}
        >
          <Text style={styles.removeIcon}>✕</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginVertical: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  details: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  total: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2e7d32',
  },
  removeButton: {
    padding: 5,
    marginLeft: 10,
  },
  removeIcon: {
    color: 'red',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default MaterialItem;