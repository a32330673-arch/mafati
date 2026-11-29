import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, LIGHT_THEME, DARK_THEME } from './src/constants/theme';
import { TRANSLATIONS } from './src/constants/translations';
import {
  loadAppData,
  saveAppData,
  resetAppData,
  DEFAULT_DATA,
} from './src/utils/storage';
import { exportExpensesPDF } from './src/utils/pdfExport';

import HomeScreen from './src/screens/HomeScreen';
import BudgetScreen from './src/screens/BudgetScreen';
import StatsScreen from './src/screens/StatsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import AddExpenseModal from './src/components/AddExpenseModal';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'budget' | 'stats' | 'settings'
  const [appData, setAppData] = useState(DEFAULT_DATA);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  useEffect(() => {
    (async () => {
      const loaded = await loadAppData();
      setAppData(loaded);
      setLoading(false);
    })();
  }, []);

  const persist = async (nextData) => {
    setAppData(nextData);
    await saveAppData(nextData);
  };

  const settings = appData.settings || DEFAULT_DATA.settings;
  const isAr = settings.language !== 'en';
  const t = TRANSLATIONS[isAr ? 'ar' : 'en'];
  const theme = settings.darkMode ? DARK_THEME : LIGHT_THEME;

  const summary = useMemo(() => {
    const budget = Number(settings.monthlyBudget || 0);
    const income = Number(settings.extraIncome || 0);
    const fixed = Number(settings.fixedExpenses || 0);
    const totalAvailable = budget + income;
    const totalSpent = appData.expenses.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );
    const remaining = totalAvailable - totalSpent - fixed;

    return {
      totalAvailable,
      totalSpent,
      remaining,
    };
  }, [settings, appData.expenses]);

  const handleSaveExpense = async (expenseItem) => {
    const exists = appData.expenses.some((e) => e.id === expenseItem.id);
    const updatedExpenses = exists
      ? appData.expenses.map((e) => (e.id === expenseItem.id ? expenseItem : e))
      : [expenseItem, ...appData.expenses];

    await persist({
      ...appData,
      expenses: updatedExpenses,
    });
    setEditingExpense(null);
  };

  const handleDeleteExpense = async (id) => {
    const updatedExpenses = appData.expenses.filter((e) => e.id !== id);
    await persist({
      ...appData,
      expenses: updatedExpenses,
    });
    setEditingExpense(null);
  };

  const handleUpdateSettings = async (patch) => {
    await persist({
      ...appData,
      settings: {
        ...settings,
        ...patch,
      },
    });
  };

  const handleRolloverMonth = async () => {
    const rolledOverAmount = Math.max(0, Number(summary.remaining || 0));
    const label = new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      month: 'long',
      year: 'numeric',
    });

    const archiveEntry = {
      id: Date.now().toString(),
      label,
      totalSpent: summary.totalSpent,
      rolledOverAmount,
      savedAt: new Date().toISOString(),
    };

    await persist({
      ...appData,
      settings: {
        ...settings,
        monthlyBudget: rolledOverAmount,
        extraIncome: 0,
        fixedExpenses: 0,
      },
      expenses: [],
      archive: [archiveEntry, ...(appData.archive || [])],
    });
  };

  const handleResetData = async () => {
    const fresh = await resetAppData();
    setAppData(fresh);
  };

  const handleExportPdf = async () => {
    await exportExpensesPDF({
      expenses: appData.expenses,
      summary,
      settings,
      t,
    });
  };

  if (loading) {
    return (
      <SafeAreaProvider>
        <View style={[styles.loader, { backgroundColor: theme.background }]}>
          <ActivityIndicator size="large" color={COLORS.emeraldGreen} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={settings.darkMode ? 'light' : 'dark'} />
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={styles.body}>
          {activeTab === 'home' && (
            <HomeScreen
              expenses={appData.expenses}
              summary={summary}
              settings={settings}
              t={t}
              theme={theme}
              onEditExpense={(item) => {
                setEditingExpense(item);
                setModalVisible(true);
              }}
              onOpenAddModal={() => {
                setEditingExpense(null);
                setModalVisible(true);
              }}
            />
          )}

          {activeTab === 'budget' && (
            <BudgetScreen
              settings={settings}
              summary={summary}
              archive={appData.archive || []}
              onUpdateBudgetSettings={handleUpdateSettings}
              onRolloverMonth={handleRolloverMonth}
              t={t}
              theme={theme}
            />
          )}

          {activeTab === 'stats' && (
            <StatsScreen
              expenses={appData.expenses}
              archive={appData.archive || []}
              settings={settings}
              t={t}
              theme={theme}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsScreen
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onExportPdf={handleExportPdf}
              onResetData={handleResetData}
              t={t}
              theme={theme}
            />
          )}
        </View>

        {/* شريط التنقل السفلي والزرار الأخضر المركزي */}
        <View
          style={[
            styles.tabBar,
            {
              backgroundColor: theme.tabBar,
              borderTopColor: theme.border,
              flexDirection: isAr ? 'row-reverse' : 'row',
            },
          ]}
        >
          <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('home')}>
            <Ionicons
              name={activeTab === 'home' ? 'home' : 'home-outline'}
              size={22}
              color={activeTab === 'home' ? COLORS.emeraldGreen : theme.textSecondary}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: activeTab === 'home' ? COLORS.emeraldGreen : theme.textSecondary },
              ]}
            >
              {t.home}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('budget')}>
            <Ionicons
              name={activeTab === 'budget' ? 'wallet' : 'wallet-outline'}
              size={22}
              color={activeTab === 'budget' ? COLORS.emeraldGreen : theme.textSecondary}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: activeTab === 'budget' ? COLORS.emeraldGreen : theme.textSecondary },
              ]}
            >
              {t.budget}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setEditingExpense(null);
              setModalVisible(true);
            }}
            style={[styles.centerFab, { backgroundColor: COLORS.emeraldGreen }]}
          >
            <Ionicons name="add" size={30} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('stats')}>
            <Ionicons
              name={activeTab === 'stats' ? 'bar-chart' : 'bar-chart-outline'}
              size={22}
              color={activeTab === 'stats' ? COLORS.emeraldGreen : theme.textSecondary}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: activeTab === 'stats' ? COLORS.emeraldGreen : theme.textSecondary },
              ]}
            >
              {t.stats}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('settings')}>
            <Ionicons
              name={activeTab === 'settings' ? 'settings' : 'settings-outline'}
              size={22}
              color={activeTab === 'settings' ? COLORS.emeraldGreen : theme.textSecondary}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: activeTab === 'settings' ? COLORS.emeraldGreen : theme.textSecondary },
              ]}
            >
              {t.settings}
            </Text>
          </TouchableOpacity>
        </View>

        <AddExpenseModal
          visible={modalVisible}
          onClose={() => {
            setModalVisible(false);
            setEditingExpense(null);
          }}
          onSave={handleSaveExpense}
          onDelete={handleDeleteExpense}
          editingExpense={editingExpense}
          theme={theme}
          t={t}
          isAr={isAr}
          currency={settings.currency || 'EGP'}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: { flex: 1 },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabBar: {
    height: 68,
    borderTopWidth: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  centerFab: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
    elevation: 5,
  },
});
