import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Expense, getCategoryConfig } from '../types';

interface Props {
  expense: Expense;
  onDelete: (id: number) => void;
  onEdit: (expense: Expense) => void;
  deleting: boolean;
}

function getRelativeTime(dateStr: string): string {
  const date = new Date(dateStr.endsWith('Z') ? dateStr : dateStr + 'Z');
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

export default function ExpenseItem({ expense, onDelete, onEdit, deleting }: Props) {
  const cat = getCategoryConfig(expense.category);

  const handleDelete = () => {
    Alert.alert(
      'Delete Expense',
      `Delete "${expense.description}" (₹${expense.amount})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(expense.id) },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={[styles.container, deleting && styles.deleting]}
      onPress={() => onEdit(expense)}
      activeOpacity={0.7}
    >
      <View style={[styles.iconBadge, { backgroundColor: cat.bg }]}>
        <Ionicons name={cat.icon as any} size={22} color={cat.color} />
      </View>

      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={styles.description} numberOfLines={1}>
            {expense.description}
          </Text>
          <Text style={styles.amount}>₹{expense.amount.toLocaleString()}</Text>
        </View>
        <View style={styles.bottomRow}>
          <Text style={[styles.categoryPill, { color: cat.color }]}>{expense.category}</Text>
          {expense.merchant && (
            <>
              <Text style={styles.dot}>·</Text>
              <Text style={styles.merchant} numberOfLines={1}>{expense.merchant}</Text>
            </>
          )}
          <Text style={styles.dot}>·</Text>
          <Text style={styles.time}>{getRelativeTime(expense.created_at)}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() => onEdit(expense)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.5}
        >
          <Ionicons name="create-outline" size={17} color="#a5b4fc" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleDelete}
          disabled={deleting}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.5}
        >
          <Ionicons name="trash-outline" size={17} color="#d1d5db" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 16,
    padding: 14,
    shadowColor: '#4338ca',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  deleting: {
    opacity: 0.4,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  description: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
    marginRight: 8,
  },
  amount: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryPill: {
    fontSize: 12,
    fontWeight: '600',
  },
  dot: {
    fontSize: 12,
    color: '#d1d5db',
    marginHorizontal: 5,
  },
  merchant: {
    fontSize: 12,
    color: '#6b7280',
    maxWidth: 100,
  },
  time: {
    fontSize: 12,
    color: '#9ca3af',
  },
  actions: {
    gap: 14,
    paddingLeft: 8,
    alignItems: 'center',
  },
});
