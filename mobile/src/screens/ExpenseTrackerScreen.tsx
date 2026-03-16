import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  Alert,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';
import { Expense } from '../types';
import {
  addExpense,
  getExpenses,
  deleteExpense,
  updateExpense,
  syncOfflineQueue,
  ExpenseUpdatePayload,
} from '../services/api';
import ExpenseInput from '../components/ExpenseInput';
import SuccessCard from '../components/SuccessCard';
import ExpenseItem from '../components/ExpenseItem';
import EditExpenseModal from '../components/EditExpenseModal';

export default function ExpenseTrackerScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [successExpense, setSuccessExpense] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const offline = !(state.isConnected && state.isInternetReachable !== false);
      setIsOffline(offline);

      if (!offline) {
        syncOfflineQueue().then(synced => {
          if (synced > 0) fetchExpenses();
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchExpenses = useCallback(async () => {
    try {
      const data = await getExpenses();
      setExpenses(data);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to load expenses.');
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleRefresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getExpenses();
      setExpenses(data);
    } catch { /* silent */ } finally {
      setLoading(false);
    }
  }, []);

  const handleAddExpense = useCallback(async (text: string) => {
    setLoading(true);
    try {
      const expense = await addExpense(text);
      setSuccessExpense(expense);
      setExpenses(prev => [expense, ...prev]);
    } catch (err: any) {
      Alert.alert('Could not add expense', err.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDelete = useCallback(async (id: number) => {
    setDeletingId(id);
    try {
      await deleteExpense(id);
      setExpenses(prev => prev.filter(e => e.id !== id));
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to delete expense.');
    } finally {
      setDeletingId(null);
    }
  }, []);

  const handleEdit = useCallback((expense: Expense) => {
    setEditingExpense(expense);
  }, []);

  const handleSaveEdit = useCallback(async (id: number, updates: ExpenseUpdatePayload) => {
    try {
      const updated = await updateExpense(id, updates);
      setExpenses(prev => prev.map(e => e.id === id ? updated : e));
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update expense.');
      throw err;
    }
  }, []);

  const dismissSuccess = useCallback(() => setSuccessExpense(null), []);

  const renderItem = useCallback(({ item }: { item: Expense }) => (
    <ExpenseItem
      expense={item}
      onDelete={handleDelete}
      onEdit={handleEdit}
      deleting={deletingId === item.id}
    />
  ), [handleDelete, handleEdit, deletingId]);

  const ListHeader = useMemo(() => (
    <View>
      <ExpenseInput onSubmit={handleAddExpense} loading={loading} />
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={16} color="#92400e" />
          <Text style={styles.offlineText}>You're offline — showing cached data</Text>
        </View>
      )}
      {successExpense && (
        <SuccessCard expense={successExpense} onDismiss={dismissSuccess} />
      )}
      {expenses.length > 0 && (
        <View style={styles.sectionRow}>
          <Ionicons name="time-outline" size={16} color="#6b7280" />
          <Text style={styles.sectionTitle}>Recent Expenses</Text>
        </View>
      )}
    </View>
  ), [handleAddExpense, loading, isOffline, successExpense, expenses.length, dismissSuccess]);

  const ListEmpty = useMemo(() => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <Ionicons name="wallet-outline" size={40} color="#c7d2fe" />
      </View>
      <Text style={styles.emptyTitle}>No expenses yet</Text>
      <Text style={styles.emptySubtitle}>
        Type something like "Uber to office 350"{'\n'}and let AI do the rest
      </Text>
    </View>
  ), []);

  return (
    <View style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.headerBg}>
        <View style={styles.headerInner}>
          <View style={styles.logoBadge}>
            <Ionicons name="sparkles" size={20} color="#4F46E5" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Expense Tracker</Text>
            <Text style={styles.headerSubtitle}>AI-powered, plain English</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={expenses}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={handleRefresh}
            tintColor="#4F46E5"
            colors={['#4F46E5']}
          />
        }
        contentContainerStyle={expenses.length === 0 ? styles.emptyList : styles.list}
        showsVerticalScrollIndicator={false}
      />

      {editingExpense && (
        <EditExpenseModal
          expense={editingExpense}
          visible={!!editingExpense}
          onClose={() => setEditingExpense(null)}
          onSave={handleSaveEdit}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#eef2ff',
  },
  headerBg: {
    backgroundColor: '#312e81',
    paddingTop: Platform.OS === 'android' ? 48 : 54,
    paddingBottom: 18,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#312e81',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBadge: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 1,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#fef3c7',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  offlineText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400e',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  list: {
    paddingBottom: 40,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    shadowColor: '#4338ca',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#312e81',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#6366f1',
    opacity: 0.6,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 20,
  },
});
