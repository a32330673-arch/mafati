import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

export default function HomeScreen({
  expenses = [],
  summary = {},
  settings = {},
  t = {},
  theme = {},
  onEditExpense,
  onOpenAddModal,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const isAr = settings.language !== 'en';
  const currency = settings.currency || 'EGP';

  const usagePercent = useMemo(() => {
    const base = Number(summary.totalAvailable || 0);
    if (base <= 0) return 0;
    const pct = (Number(summary.totalSpent || 0) / base) * 100;
    return Math.min(100, Math.max(0, Math.round(pct)));
  }, [summary]);

  const todaySpent = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    return expenses
      .filter((item) => item.date && item.date.slice(0, 10) === todayKey)
      .reduce((acc, item) => acc + Number(item.amount || 0), 0);
  }, [expenses]);

  const lastBigExpense = useMemo(() => {
    const base = Number(summary.totalAvailable || 0);
    if (base <= 0 || expenses.length === 0) return null;
    const latest = expenses[0];
    if (Number(latest.amount || 0) >= base * 0.25) {
      return latest;
    }
    return null;
  }, [expenses, summary]);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return expenses;
    return expenses.filter((item) => {
      const desc = (item.description || '').toLowerCase();
      const catLabel =
        item.category && t.categories && t.categories[item.category]
          ? t.categories[item.category].toLowerCase()
          : '';
      const amt = String(item.amount || '');
      return desc.includes(q) || catLabel.includes(q) || amt.includes(q);
    });
  }, [expenses, searchQuery, t]);

  const barColor =
    usagePercent >= 85
      ? COLORS.danger
      : usagePercent >= 65
      ? COLORS.warning
      : COLORS.emeraldGreen;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* تحية المستخدم */}
      <View style={[styles.topBar, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
        <View>
          <Text style={[styles.greeting, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
            {t.greeting}
          </Text>
          <Text style={[styles.subGreeting, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
            {new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
              weekday: 'long',
              day: 'numeric',
              month: 'short',
            })}
          </Text>
        </View>
        <View style={[styles.brandBadge, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="key-outline" size={16} color={COLORS.emeraldGreen} />
          <Text style={[styles.brandText, { color: theme.text }]}>{t.appName}</Text>
        </View>
      </View>

      {/* كارت الرصيد والميزانية الرئيسي */}
      <View style={[styles.heroCard, { backgroundColor: COLORS.midnightNavy }]}>
        <View style={[styles.heroRow, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
          <Text style={styles.heroLabel}>{t.remaining}</Text>
          <Text style={styles.heroPct}>{usagePercent}% {t.budgetUsage}</Text>
        </View>

        <Text style={[styles.heroBalance, { textAlign: isAr ? 'right' : 'left' }]}>
          {Number(summary.remaining || 0).toLocaleString()} <Text style={styles.currencyUnit}>{currency}</Text>
        </Text>

        {/* شريط نسبة الاستهلاك */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${usagePercent}%`, backgroundColor: barColor }]} />
        </View>

        <View style={[styles.heroStatsRow, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
          <View style={styles.heroStatItem}>
            <Text style={styles.statSmallLabel}>{t.monthlyBudget}</Text>
            <Text style={styles.statSmallValue}>
              {Number(summary.totalAvailable || 0).toLocaleString()} {currency}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.heroStatItem}>
            <Text style={styles.statSmallLabel}>{t.totalExpenses}</Text>
            <Text style={styles.statSmallValue}>
              {Number(summary.totalSpent || 0).toLocaleString()} {currency}
            </Text>
          </View>
        </View>
      </View>

      {/* تنبيهات ذكية */}
      {usagePercent >= 80 ? (
        <View style={[styles.alertBanner, { backgroundColor: 'rgba(239,68,68,0.12)', borderColor: COLORS.danger, flexDirection: isAr ? 'row-reverse' : 'row' }]}>
          <Ionicons name="warning-outline" size={20} color={COLORS.danger} />
          <Text style={[styles.alertText, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
            {isAr
              ? `تنبيه: استهلكت ${usagePercent}% من ميزانيتك الحالية!`
              : `Alert: You have used ${usagePercent}% of your current budget!`}
          </Text>
        </View>
      ) : null}

      {lastBigExpense ? (
        <View style={[styles.alertBanner, { backgroundColor: 'rgba(245,158,11,0.12)', borderColor: COLORS.warning, flexDirection: isAr ? 'row-reverse' : 'row' }]}>
          <Ionicons name="flash-outline" size={20} color={COLORS.warning} />
          <Text style={[styles.alertText, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
            {isAr
              ? `مصروف كبير مؤخراً: ${Number(lastBigExpense.amount).toLocaleString()} ${currency}`
              : `Large recent expense: ${Number(lastBigExpense.amount).toLocaleString()} ${currency}`}
          </Text>
        </View>
      ) : null}

      {/* ملخص مصاريف اليوم */}
      <View style={[styles.todayCard, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: isAr ? 'row-reverse' : 'row' }]}>
        <View style={[styles.todayLeft, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
          <View style={styles.iconCircle}>
            <Ionicons name="today-outline" size={20} color={COLORS.emeraldGreen} />
          </View>
          <View>
            <Text style={[styles.todayLabel, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
              {t.todaySpent}
            </Text>
            <Text style={[styles.todayAmount, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
              {Number(todaySpent).toLocaleString()} {currency}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={onOpenAddModal}
          style={[styles.quickAddMiniBtn, { backgroundColor: COLORS.emeraldGreen }]}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.quickAddMiniText}>{isAr ? 'تسجيل' : 'Add'}</Text>
        </TouchableOpacity>
      </View>

      {/* البحث في المصروفات */}
      <View style={[styles.searchBox, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: isAr ? 'row-reverse' : 'row' }]}>
        <Ionicons name="search-outline" size={18} color={theme.textSecondary} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={isAr ? 'ابحث في مصروفاتك...' : 'Search expenses...'}
          placeholderTextColor={theme.textSecondary}
          style={[styles.searchInput, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* آخر العمليات المالية */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
          {t.recentTransactions}
        </Text>
      </View>

      {filteredExpenses.length === 0 ? (
        <View style={[styles.emptyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="wallet-outline" size={34} color={theme.textSecondary} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            {t.noTransactions}
          </Text>
        </View>
      ) : (
        filteredExpenses.map((item) => {
          const catText =
            item.category && t.categories && t.categories[item.category]
              ? t.categories[item.category]
              : isAr
              ? 'مصروف'
              : 'Expense';
          const titleText =
            item.description && item.description.trim()
              ? item.description.trim()
              : catText;
          const dateText = item.date
            ? new Date(item.date).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                day: 'numeric',
                month: 'short',
              })
            : '';

          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => onEditExpense(item)}
              style={[
                styles.txCard,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                  flexDirection: isAr ? 'row-reverse' : 'row',
                },
              ]}
            >
              <View style={[styles.txLeft, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
                <View style={[styles.txIcon, { backgroundColor: theme.background }]}>
                  <Ionicons name="arrow-up-outline" size={18} color={COLORS.danger} />
                </View>
                <View>
                  <Text style={[styles.txTitle, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
                    {titleText}
                  </Text>
                  <Text style={[styles.txMeta, { color: theme.textSecondary, textAlign: isAr ? 'right' : 'left' }]}>
                    {catText} • {dateText}
                  </Text>
                </View>
              </View>

              <Text style={styles.txAmount}>
                -{Number(item.amount || 0).toLocaleString()} {currency}
              </Text>
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 110 },
  topBar: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: { fontSize: 20, fontWeight: '800' },
  subGreeting: { fontSize: 12.5, marginTop: 2 },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  brandText: { fontSize: 13, fontWeight: '800' },
  heroCard: {
    borderRadius: 22,
    padding: 20,
    marginBottom: 14,
  },
  heroRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabel: { color: '#94A3B8', fontSize: 13, fontWeight: '600' },
  heroPct: { color: COLORS.emeraldGreen, fontSize: 12.5, fontWeight: '700' },
  heroBalance: {
    color: '#F8FAFC',
    fontSize: 32,
    fontWeight: '800',
    marginTop: 6,
    marginBottom: 14,
  },
  currencyUnit: { fontSize: 16, fontWeight: '600', color: '#CBD5E1' },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: { height: '100%', borderRadius: 8 },
  heroStatsRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14,
    padding: 12,
  },
  heroStatItem: { flex: 1, alignItems: 'center' },
  divider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.12)' },
  statSmallLabel: { color: '#94A3B8', fontSize: 11.5 },
  statSmallValue: { color: '#F8FAFC', fontSize: 14, fontWeight: '700', marginTop: 3 },
  alertBanner: {
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  alertText: { flex: 1, fontSize: 13, fontWeight: '600' },
  todayCard: {
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  todayLeft: { alignItems: 'center', gap: 12 },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(22,166,117,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayLabel: { fontSize: 12 },
  todayAmount: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  quickAddMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  quickAddMiniText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  searchBox: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 14 },
  sectionHeader: { marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
  },
  emptyText: { fontSize: 13.5 },
  txCard: {
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  txLeft: { alignItems: 'center', gap: 12, flex: 1 },
  txIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txTitle: { fontSize: 14.5, fontWeight: '700' },
  txMeta: { fontSize: 11.5, marginTop: 2 },
  txAmount: { color: COLORS.danger, fontSize: 14.5, fontWeight: '800' },
});
