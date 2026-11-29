import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

export default function StatsScreen({
  expenses = [],
  archive = [],
  settings = {},
  t = {},
  theme = {},
}) {
  const [period, setPeriod] = useState('monthly'); // 'daily' | 'weekly' | 'monthly'
  const isAr = settings.language !== 'en';
  const currency = settings.currency || 'EGP';

  const periodExpenses = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const currentMonthKey = now.toISOString().slice(0, 7);

    return expenses.filter((item) => {
      if (!item.date) return false;
      const d = new Date(item.date);
      if (period === 'daily') {
        return item.date.slice(0, 10) === todayStr;
      }
      if (period === 'weekly') {
        return d >= sevenDaysAgo;
      }
      return item.date.slice(0, 7) === currentMonthKey || true;
    });
  }, [expenses, period]);

  const periodTotal = useMemo(() => {
    return periodExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [periodExpenses]);

  const topDay = useMemo(() => {
    if (expenses.length === 0) return null;
    const map = {};
    expenses.forEach((item) => {
      if (!item.date) return;
      const key = item.date.slice(0, 10);
      map[key] = (map[key] || 0) + Number(item.amount || 0);
    });
    let bestDay = null;
    let maxVal = 0;
    Object.entries(map).forEach(([day, val]) => {
      if (val > maxVal) {
        maxVal = val;
        bestDay = day;
      }
    });
    if (!bestDay) return null;
    return {
      dateLabel: new Date(bestDay).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
      amount: maxVal,
    };
  }, [expenses, isAr]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    let total = 0;
    periodExpenses.forEach((item) => {
      const key = item.category || 'other';
      const amt = Number(item.amount || 0);
      map[key] = (map[key] || 0) + amt;
      total += amt;
    });

    return Object.entries(map)
      .map(([key, amt]) => ({
        key,
        label:
          t.categories && t.categories[key]
            ? t.categories[key]
            : isAr
            ? 'أخرى'
            : 'Other',
        amount: amt,
        pct: total > 0 ? Math.round((amt / total) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [periodExpenses, t, isAr]);

  const monthComparison = useMemo(() => {
    const currentTotal = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const items = [
      {
        label: isAr ? 'الشهر الحالي' : 'Current Month',
        amount: currentTotal,
      },
      ...archive.slice(0, 4).map((arc) => ({
        label: arc.label || (isAr ? 'شهر سابق' : 'Past Month'),
        amount: Number(arc.totalSpent || 0),
      })),
    ];
    const maxVal = Math.max(1, ...items.map((i) => i.amount));
    return items.map((i) => ({
      ...i,
      pct: Math.round((i.amount / maxVal) * 100),
    }));
  }, [expenses, archive, isAr]);

  const tabs = [
    { key: 'daily', label: isAr ? 'يومي' : 'Daily' },
    { key: 'weekly', label: isAr ? 'أسبوعي' : 'Weekly' },
    { key: 'monthly', label: isAr ? 'شهري' : 'Monthly' },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
        {t.stats}
      </Text>

      {/* مبدل الفترة: يومي / أسبوعي / شهري */}
      <View style={[styles.segmentBar, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: isAr ? 'row-reverse' : 'row' }]}>
        {tabs.map((tb) => {
          const active = period === tb.key;
          return (
            <TouchableOpacity
              key={tb.key}
              onPress={() => setPeriod(tb.key)}
              style={[
                styles.segmentBtn,
                { backgroundColor: active ? COLORS.emeraldGreen : 'transparent' },
              ]}
            >
              <Text style={[styles.segmentText, { color: active ? '#FFFFFF' : theme.text }]}>
                {tb.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* إجمالي الفترة وأكثر يوم إنفاقاً */}
      <View style={[styles.summaryRow, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
        <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.statLabel, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
            {isAr ? 'إجمالي الفترة' : 'Period Total'}
          </Text>
          <Text style={[styles.statVal, { color: COLORS.emeraldGreen, textAlign: isAr ? 'right' : 'left' }]}>
            {periodTotal.toLocaleString()} {currency}
          </Text>
        </View>

        <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.statLabel, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
            {isAr ? 'أكثر يوم إنفاقاً' : 'Top Spending Day'}
          </Text>
          <Text style={[styles.statVal, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
            {topDay ? `${topDay.dateLabel}` : '-'}
          </Text>
          {topDay ? (
            <Text style={[styles.subStat, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
              {topDay.amount.toLocaleString()} {currency}
            </Text>
          ) : null}
        </View>
      </View>

      {/* توزيع المصروفات حسب النوع */}
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
          {isAr ? 'توزيع المصروفات حسب النوع' : 'Spending by Category'}
        </Text>

        {categoryBreakdown.length === 0 ? (
          <Text style={[styles.emptyNote, { color: theme.textSecondary }]}>
            {t.noTransactions}
          </Text>
        ) : (
          categoryBreakdown.map((cat) => (
            <View key={cat.key} style={styles.barItem}>
              <View style={[styles.barHeader, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
                <Text style={[styles.barLabel, { color: theme.text }]}>
                  {cat.label} ({cat.pct}%)
                </Text>
                <Text style={[styles.barAmount, { color: theme.textSecondary }]}>
                  {cat.amount.toLocaleString()} {currency}
                </Text>
              </View>
              <View style={[styles.track, { backgroundColor: theme.background }]}>
                <View
                  style={[
                    styles.fill,
                    { width: `${cat.pct}%`, backgroundColor: COLORS.emeraldGreen },
                  ]}
                />
              </View>
            </View>
          ))
        )}
      </View>

      {/* مقارنة الإنفاق بين الشهور */}
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
          {isAr ? 'مقارنة الإنفاق بين الشهور' : 'Monthly Comparison'}
        </Text>

        {monthComparison.map((m, idx) => (
          <View key={idx} style={styles.barItem}>
            <View style={[styles.barHeader, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
              <Text style={[styles.barLabel, { color: theme.text }]}>{m.label}</Text>
              <Text style={[styles.barAmount, { color: theme.textSecondary }]}>
                {m.amount.toLocaleString()} {currency}
              </Text>
            </View>
            <View style={[styles.track, { backgroundColor: theme.background }]}>
              <View
                style={[
                  styles.fill,
                  { width: `${m.pct}%`, backgroundColor: COLORS.midnightNavy === theme.background ? '#38BDF8' : COLORS.midnightNavy },
                ]}
              />
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 110 },
  pageTitle: { fontSize: 22, fontWeight: '800', marginBottom: 14 },
  segmentBar: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    marginBottom: 14,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 11,
    alignItems: 'center',
  },
  segmentText: { fontSize: 13.5, fontWeight: '700' },
  summaryRow: { gap: 10, marginBottom: 14 },
  statBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  statLabel: { fontSize: 12, fontWeight: '600' },
  statVal: { fontSize: 17, fontWeight: '800', marginTop: 6 },
  subStat: { fontSize: 12, marginTop: 2 },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', marginBottom: 12 },
  emptyNote: { fontSize: 13, textAlign: 'center', paddingVertical: 12 },
  barItem: { marginBottom: 12 },
  barHeader: { justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  barLabel: { fontSize: 13, fontWeight: '700' },
  barAmount: { fontSize: 12.5, fontWeight: '600' },
  track: { height: 8, borderRadius: 8, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 8 },
});
