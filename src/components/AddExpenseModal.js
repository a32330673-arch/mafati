import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

const CATEGORY_LIST = [
  { key: 'food', icon: 'fast-food-outline' },
  { key: 'transport', icon: 'car-outline' },
  { key: 'bills', icon: 'receipt-outline' },
  { key: 'study', icon: 'book-outline' },
  { key: 'shopping', icon: 'bag-handle-outline' },
  { key: 'other', icon: 'ellipsis-horizontal-circle-outline' },
];

export default function AddExpenseModal({
  visible,
  onClose,
  onSave,
  onDelete,
  editingExpense,
  theme,
  t,
  isAr,
  currency,
}) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingExpense) {
      setAmount(String(editingExpense.amount || ''));
      setDescription(editingExpense.description || '');
      setCategory(editingExpense.category || '');
    } else {
      setAmount('');
      setDescription('');
      setCategory('');
    }
    setError('');
  }, [editingExpense, visible]);

  const handleSave = () => {
    const num = parseFloat(amount.replace(/,/g, '.'));
    if (isNaN(num) || num <= 0) {
      setError(isAr ? 'من فضلك أدخل مبلغ صحيح أكبر من صفر' : 'Please enter a valid amount');
      return;
    }

    onSave({
      id: editingExpense ? editingExpense.id : Date.now().toString(),
      amount: num,
      description: description.trim(),
      category: category || '',
      date: editingExpense ? editingExpense.date : new Date().toISOString(),
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={[styles.sheet, { backgroundColor: theme.card }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>
              {editingExpense ? t.editExpense : t.addExpense}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.label, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
              {t.amount} ({currency})
            </Text>
            <TextInput
              value={amount}
              onChangeText={(val) => {
                setAmount(val);
                if (error) setError('');
              }}
              placeholder="0.00"
              placeholderTextColor={theme.textSecondary}
              keyboardType="decimal-pad"
              autoFocus={!editingExpense}
              style={[
                styles.amountInput,
                {
                  color: COLORS.emeraldGreen,
                  backgroundColor: theme.background,
                  borderColor: error ? COLORS.danger : theme.border,
                },
              ]}
            />
            {error ? (
              <Text style={[styles.errorText, { textAlign: isAr ? 'right' : 'left' }]}>{error}</Text>
            ) : null}

            <Text style={[styles.label, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
              {t.description}
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder={isAr ? 'مثال: غداء، مواصلات، قهوة...' : 'e.g., Lunch, Taxi, Coffee...'}
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.textInput,
                {
                  color: theme.text,
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                  textAlign: isAr ? 'right' : 'left',
                },
              ]}
            />

            <Text style={[styles.label, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
              {t.category}
            </Text>
            <View style={[styles.catGrid, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
              {CATEGORY_LIST.map((item) => {
                const selected = category === item.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    onPress={() => setCategory(selected ? '' : item.key)}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: selected ? COLORS.emeraldGreen : theme.background,
                        borderColor: selected ? COLORS.emeraldGreen : theme.border,
                        flexDirection: isAr ? 'row-reverse' : 'row',
                      },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={16}
                      color={selected ? '#FFFFFF' : theme.textSecondary}
                    />
                    <Text
                      style={[
                        styles.catText,
                        { color: selected ? '#FFFFFF' : theme.text },
                      ]}
                    >
                      {t.categories[item.key]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={[styles.actions, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
              <TouchableOpacity
                onPress={handleSave}
                style={[styles.saveBtn, { backgroundColor: COLORS.emeraldGreen }]}
              >
                <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
                <Text style={styles.saveText}>{t.save}</Text>
              </TouchableOpacity>

              {editingExpense ? (
                <TouchableOpacity
                  onPress={() => {
                    onDelete(editingExpense.id);
                    onClose();
                  }}
                  style={[styles.deleteBtn, { backgroundColor: COLORS.danger }]}
                >
                  <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 10,
  },
  amountInput: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 4,
  },
  textInput: {
    fontSize: 15,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  catGrid: {
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  catChip: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  catText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  actions: {
    gap: 10,
    marginTop: 22,
    marginBottom: 10,
  },
  saveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  deleteBtn: {
    width: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
});
