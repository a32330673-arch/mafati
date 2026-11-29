import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@mafati_data_v1';

export const DEFAULT_DATA = {
  settings: {
    language: 'ar', // 'ar' | 'en'
    darkMode: true,
    currency: 'EGP',
    monthlyBudget: 0,
    extraIncome: 0,
    fixedExpenses: 0,
  },
  expenses: [],
  archive: [], // سجل الشهور المرحلة عشان ما يضيعش أي حاجة
};

export async function loadAppData() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DATA));
      return DEFAULT_DATA;
    }
    const parsed = JSON.parse(raw);
    return {
      settings: { ...DEFAULT_DATA.settings, ...(parsed.settings || {}) },
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      archive: Array.isArray(parsed.archive) ? parsed.archive : [],
    };
  } catch (e) {
    return DEFAULT_DATA;
  }
}

export async function saveAppData(data) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

export async function resetAppData() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DATA));
    return DEFAULT_DATA;
  } catch (e) {
    return DEFAULT_DATA;
  }
}
