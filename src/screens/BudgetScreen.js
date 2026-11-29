import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

export default function BudgetScreen({
  settings = {},
  summary = {},
  archive = [],
  onUpdateBudgetSettings,
  onRolloverMonth,
  t = {},
  theme = {},
}) {
  const isAr = settings.language !== 'en';
  const currency = settings.currency || 'EGP';

  const [monthlyBudget, setMonthlyBudget] = useState(String(settings.monthlyBudget || ''));
  const [extraIncome, setExtraIncome] = useState(String(settings.extraIncome || ''));
  const [fixedExpenses, setFixedExpenses] = useState(String(settings.fixedExpenses || ''));

  useEffect(() => {
    setMonthlyBudget(String(settings.monthlyBudget || ''));
    setExtraIncome(String(settings.extraIncome || ''));
    setFixedExpenses(String(settings.fixedExpenses || ''));
  }, [settings]);

  const handleSaveSettings = () => {
    const b = Math.max(0, parseFloat(monthlyBudget) || 0);
    const inc = Math.max(0, parseFloat(extraIncome) || 0);
    const fix = Math.max(0, parseFloat(fixedExpenses) || 0);

    onUpdateBudgetSettings({
      monthlyBudget: b,
      extraIncome: inc,
      fixedExpenses: fix,
    });

    Alert.alert(
      isAr ? 'تم الحفظ' : 'Saved',
      isAr ? 'تم تحديث بيانات الميزانية بنجاح' : 'Budget settings updated successfully'
    );
  };

  const confirmRollover = () => {
    Alert.alert(
      t.rolloverMonth,
      isAr
        ? 'سيتم حفظ سجل الشهر الحالي في الأرشيف وترحيل المبلغ المتبقي كميزانية للشهر الجديد. هل أنت متأكد؟'
        : 'Current month history will be archived and remaining balance rolled over as new budget. Continue?',
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: isAr ? 'ترحيل الآن' : 'Rollover',
          onPress: onRolloverMonth,
        },
      ]
    );
  };

  const totalIncome = Number(settings.monthlyBudget || 0) + Number(settings.extraIncome || 0);
  const totalOutflow = Number(summary.totalSpent || 0) + Number(settings.fixedExpenses || 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
        {t.budget}
      </Text>

      {/* مقارنة المصروفات والدخل */}
      <View style={[styles.compareCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.cardHeading, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
          {isAr ? 'مقارنة الدخل والمصروفات' : 'Income vs Outflow'}
        </Text>

        <View style={[styles.compareRow, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
          <View style={[styles.compareBox, { backgroundColor: 'rgba(22,166,117,0.1)' }]}>
            <Text style={[styles.compareLabel, { color: COLORS.emeraldGreen }]}>
              {isAr ? 'إجمالي الدخل' : 'Total Income'}
            </Text>
            <Text style={[styles.compareValue, { color: theme.text }]}>
              {totalIncome.toLocaleString()} {currency}
            </Text>
          </View>

          <View style={[styles.compareBox, { backgroundColor: 'rgba(239,68,68,0.1)' }]}>
            <Text style={[styles.compareLabel, { color: COLORS.danger }]}>
              {isAr ? 'إجمالي الصرف + الثابت' : 'Spent + Fixed'}
            </Text>
            <Text style={[styles.compareValue, { color: theme.text }]}>
              {totalOutflow.toLocaleString()} {currency}
            </Text>
          </View>
        </View>
      </View>

      {/* تعديل الميزانية والدخل والمصروفات الثابتة */}
      <View style={[styles.formCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.label, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
          {t.setBudget} ({currency})
        </Text>
        <TextInput
          value={monthlyBudget}
          onChangeText={setMonthlyBudget}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.input,
            {
              color: theme.text,
              backgroundColor: theme.background,
              borderColor: theme.border,
              textAlign: isAr ? 'right' : 'left',
            },
          ]}
        />

        <Text style={[styles.label, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
          {t.addIncome} ({currency})
        </Text>
        <TextInput
          value={extraIncome}
          onChangeText={setExtraIncome}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.input,
            {
              color: theme.text,
              backgroundColor: theme.background,
              borderColor: theme.border,
              textAlign: isAr ? 'right' : 'left',
            },
          ]}
        />

        <Text style={[styles.label, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
          {t.fixedExpenses} ({currency})
        </Text>
        <TextInput
          value={fixedExpenses}
          onChangeText={setFixedExpenses}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.input,
            {
              color: theme.text,
              backgroundColor: theme.background,
              borderColor: theme.border,
              textAlign: isAr ? 'right' : 'left',
            },
          ]}
        />

        <TouchableOpacity
          onPress={handleSaveSettings}
          style={[styles.primaryBtn, { backgroundColor: COLORS.emeraldGreen }]}
        >
          <Ionicons name="save-outline" size={19} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>{t.save}</Text>
        </TouchableOpacity>
      </View>

      {/* ترحيل المتبقي لشهر جديد */}
      <View style={[styles.rolloverCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.cardHeading, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
          {t.rolloverMonth}
        </Text>
        <Text style={[styles.rolloverDesc, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
          {isAr
            ? `الرصيد المتبقي الحالي: ${Number(summary.remaining || 0).toLocaleString()} ${currency}`
            : `Current remaining balance: ${Number(summary.remaining || 0).toLocaleString()} ${currency}`}
        </Text>
        <TouchableOpacity
          onPress={confirmRollover}
          style={[styles.secondaryBtn, { backgroundColor: COLORS.midnightNavy }]}
        >
          <Ionicons name="repeat-outline" size={19} color={COLORS.emeraldGreen} />
          <Text style={styles.secondaryBtnText}>{t.rolloverMonth}</Text>
        </TouchableOpacity>
      </View>

      {/* سجل الشهور المرحلة */}
      {archive.length > 0 ? (
        <View style={[styles.archiveCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardHeading, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
            {isAr ? 'الأرشيف الشهري' : 'Monthly Archive'}
          </Text>
          {archive.map((item, idx) => (
            <View
              key={item.id || idx}
              style={[
                styles.archiveRow,
                { borderBottomColor: theme.border, flexDirection: isAr ? 'row-reverse' : 'row' },
              ]}
            >
              <Text style={[styles.archiveDate, { color: theme.text }]}>{item.label}</Text>
              <Text style={{ color: COLORS.emeraldGreen, fontWeight: '700' }}>
                {Number(item.rolledOverAmount || 0).toLocaleString()} {currency}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 110 },
  pageTitle: { fontSize: 22, fontWeight: '800', marginBottom: 14 },
  compareCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  cardHeading: { fontSize: 15, fontWeight: '800', marginBottom: 12 },
  compareRow: { gap: 10 },
  compareBox: { flex: 1, borderRadius: 14, padding: 12 },
  compareLabel: { fontSize: 12, fontWeight: '700' },
  compareValue: { fontSize: 16, fontWeight: '800', marginTop: 4 },
  formCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    fontWeight: '700',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 16,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  rolloverCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  rolloverDesc: { fontSize: 13, marginBottom: 12 },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  secondaryBtnText: { color: '#F8FAFC', fontSize: 14.5, fontWeight: '700' },
  archiveCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  archiveRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  archiveDate: { fontSize: 13.5, fontWeight: '600' },
});
