import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  onSubmit: (text: string) => Promise<void>;
  loading: boolean;
}

export default function ExpenseInput({ onSubmit, loading }: Props) {
  const [text, setText] = useState('');
  const canSubmit = text.trim().length > 0 && !loading;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    await onSubmit(text.trim());
    setText('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputWrapper}>
        <Ionicons name="chatbubble-ellipses-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Spent 500 on groceries at BigBazaar."
          placeholderTextColor="#b0b0b0"
          value={text}
          onChangeText={setText}
          editable={!loading}
          onSubmitEditing={handleSubmit}
          returnKeyType="send"
          multiline={false}
        />
      </View>
      <TouchableOpacity
        style={[styles.button, !canSubmit && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={!canSubmit}
        activeOpacity={0.7}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size={20} />
        ) : (
          <Ionicons name="arrow-up" size={22} color="#fff" />
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 6,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 8,
    gap: 8,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1f2937',
    paddingVertical: 12,
  },
  button: {
    backgroundColor: '#4F46E5',
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#c7d2fe',
  },
});
