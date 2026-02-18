import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

const CostTable = ({ 
  data, 
  columns, 
  showFooter = false,
  footerData = null 
}) => {
  const renderHeader = () => (
    <View style={styles.headerRow}>
      {columns.map((column, index) => (
        <Text 
          key={column.key} 
          style={[
            styles.headerCell,
            column.flex && { flex: column.flex },
            column.align && { textAlign: column.align }
          ]}
        >
          {column.title}
        </Text>
      ))}
    </View>
  );

  const renderRow = (item, rowIndex) => (
    <View 
      key={rowIndex} 
      style={[
        styles.row,
        rowIndex % 2 === 0 && styles.evenRow
      ]}
    >
      {columns.map((column, colIndex) => (
        <Text 
          key={column.key}
          style={[
            styles.cell,
            column.flex && { flex: column.flex },
            column.align && { textAlign: column.align },
            column.style && column.style
          ]}
        >
          {item[column.key]}
        </Text>
      ))}
    </View>
  );

  const renderFooter = () => {
    if (!showFooter || !footerData) return null;

    return (
      <View style={styles.footerRow}>
        {columns.map((column, index) => (
          <Text 
            key={column.key}
            style={[
              styles.footerCell,
              column.flex && { flex: column.flex },
              column.align && { textAlign: column.align }
            ]}
          >
            {footerData[column.key] || ''}
          </Text>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderHeader()}
      <ScrollView style={styles.body}>
        {data.map((item, index) => renderRow(item, index))}
      </ScrollView>
      {renderFooter()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginVertical: 10,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  headerCell: {
    flex: 1,
    padding: 12,
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.3)',
  },
  body: {
    maxHeight: 400,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  evenRow: {
    backgroundColor: '#f8f9fa',
  },
  cell: {
    flex: 1,
    padding: 12,
    textAlign: 'center',
    borderRightWidth: 1,
    borderRightColor: '#eee',
    fontSize: 14,
  },
  footerRow: {
    flexDirection: 'row',
    backgroundColor: '#e8f5e8',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  footerCell: {
    flex: 1,
    padding: 12,
    textAlign: 'center',
    fontWeight: 'bold',
    borderRightWidth: 1,
    borderRightColor: '#ddd',
    fontSize: 14,
  },
});

export default CostTable;