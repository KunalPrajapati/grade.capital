import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Expense, getCategoryConfig } from '../types';

interface Props {
  expense: Expense;
  onDismiss: () => void;
}

export default function SuccessCard({ expense, onDismiss }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -10, duration: 250, useNativeDriver: true }),
      ]).start(() => onDismiss());
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  const cat = getCategoryConfig(expense.category);

  return (
    <Animated.View style={[styles.container, { opacity, transform: [{ translateY }] }]}>
      <View style={styles.headerRow}>
        <View style={styles.checkBadge}>
          <Ionicons name="checkmark-circle" size={20} color="#10b981" />
        </View>
        <Text style={styles.title}>Added Successfully</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.details}>
        <View style={styles.row}>
          <Ionicons name="cash-outline" size={16} color="#6b7280" />
          <Text style={styles.label}>Amount</Text>
          <Text style={styles.value}>₹{expense.amount.toLocaleString()}</Text>
        </View>
        <View style={styles.row}>
          <Ionicons name={cat.icon as any} size={16} color={cat.color} />
          <Text style={styles.label}>Category</Text>
          <Text style={[styles.value, { color: cat.color }]}>{expense.category}</Text>
        </View>
        <View style={styles.row}>
          <Ionicons name="document-text-outline" size={16} color="#6b7280" />
          <Text style={styles.label}>Description</Text>
          <Text style={styles.value} numberOfLines={1}>{expense.description}</Text>
        </View>
        {expense.merchant && (
          <View style={styles.row}>
            <Ionicons name="storefront-outline" size={16} color="#6b7280" />
            <Text style={styles.label}>Merchant</Text>
            <Text style={styles.value}>{expense.merchant}</Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: '#ecfdf5',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#065f46',
  },
  divider: {
    height: 1,
    backgroundColor: '#a7f3d0',
    marginVertical: 12,
  },
  details: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 13,
    color: '#6b7280',
    width: 82,
  },
  value: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '600',
    flex: 1,
  },
});
