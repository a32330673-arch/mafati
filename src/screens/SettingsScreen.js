import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

const CURRENCIES = ['EGP', 'SAR', 'USD', 'EUR'];

export default function SettingsScreen({
  settings = {},
  onUpdateSettings,
  onExportPdf,
  onResetData,
  t = {},
  theme = {},
}) {
  const [exporting, setExporting] = useState(false);
  const isAr = settings.language !== 'en';
  const currency = settings.currency || 'EGP';

  const handlePdfPress = async () => {
    try {
      setExporting(true);
      await onExportPdf();
    } catch (e) {
      Alert.alert(
        isAr ? 'تنبيه' : 'Notice',
        isAr ? 'تعذر إنشاء ملف الـ PDF حالياً' : 'Could not generate PDF right now'
      );
    } finally {
      setExporting(false);
    }
  };

  const handleResetPress = () => {
    Alert.alert(
      t.resetData,
      isAr
        ? 'هل أنت متأكد من مسح جميع المصروفات والإعدادات؟ لا يمكن التراجع عن هذا.'
        : 'Are you sure you want to delete all expenses and settings? This cannot be undone.',
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.delete,
          style: 'destructive',
          onPress: onResetData,
        },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
        {t.settings}
      </Text>

      {/* تصدير كشف حساب PDF */}
      <TouchableOpacity
        onPress={handlePdfPress}
        disabled={exporting}
        style={[styles.pdfCard, { backgroundColor: COLORS.midnightNavy }]}
      >
        <View style={[styles.pdfRow, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
          <View style={styles.pdfIconBox}>
            {exporting ? (
              <ActivityIndicator color={COLORS.emeraldGreen} />
            ) : (
              <Ionicons name="document-text-outline" size={24} color={COLORS.emeraldGreen} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.pdfTitle, { textAlign: isAr ? 'right' : 'left' }]}>
              {t.exportPdf}
            </Text>
            <Text style={[styles.pdfSub, { textAlign: isAr ? 'right' : 'left' }]}>
              {isAr
                ? 'تصدير كافة المصروفات المسجلة بملف PDF منظم في أي وقت'
                : 'Export all recorded expenses as a clean PDF statement anytime'}
            </Text>
          </View>
          <Ionicons
            name={isAr ? 'chevron-back' : 'chevron-forward'}
            size={20}
            color="#94A3B8"
          />
        </View>
      </TouchableOpacity>

      {/* المظهر واللغة */}
      <View style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {/* الوضع الليلي */}
        <View style={[styles.rowItem, { borderBottomColor: theme.border, flexDirection: isAr ? 'row-reverse' : 'row' }]}>
          <View style={[styles.rowLeft, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
            <Ionicons name="moon-outline" size={20} color={COLORS.emeraldGreen} />
            <Text style={[styles.rowLabel, { color: theme.text }]}>{t.darkMode}</Text>
          </View>
          <Switch
            value={!!settings.darkMode}
            onValueChange={(val) => onUpdateSettings({ darkMode: val })}
            trackColor={{ false: '#CBD5E1', true: COLORS.emeraldGreen }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* اللغة */}
        <View style={[styles.rowItem, { borderBottomWidth: 0, flexDirection: isAr ? 'row-reverse' : 'row' }]}>
          <View style={[styles.rowLeft, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
            <Ionicons name="language-outline" size={20} color={COLORS.emeraldGreen} />
            <Text style={[styles.rowLabel, { color: theme.text }]}>{t.language}</Text>
          </View>
          <TouchableOpacity
            onPress={() =>
              onUpdateSettings({ language: settings.language === 'en' ? 'ar' : 'en' })
            }
            style={[styles.langPill, { backgroundColor: theme.background, borderColor: theme.border }]}
          >
            <Text style={[styles.langPillText, { color: COLORS.emeraldGreen }]}>
              {settings.language === 'en' ? 'العربية' : 'English'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* العملة */}
      <View style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.groupTitle, { color: theme.text, textAlign: isAr ? 'right' : 'left' }]}>
          {t.currency}
        </Text>
        <View style={[styles.currGrid, { flexDirection: isAr ? 'row-reverse' : 'row' }]}>
          {CURRENCIES.map((c) => {
            const active = currency === c;
            return (
              <TouchableOpacity
                key={c}
                onPress={() => onUpdateSettings({ currency: c })}
                style={[
                  styles.currBtn,
                  {
                    backgroundColor: active ? COLORS.emeraldGreen : theme.background,
                    borderColor: active ? COLORS.emeraldGreen : theme.border,
                  },
                ]}
              >
                <Text style={[styles.currText, { color: active ? '#FFFFFF' : theme.text }]}>
                  {c}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* إدارة البيانات */}
      <View style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <TouchableOpacity
          onPress={handleResetPress}
          style={[styles.resetRow, { flexDirection: isAr ? 'row-reverse' : 'row' }]}
        >
          <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
          <Text style={[styles.resetText, { color: COLORS.danger }]}>{t.resetData}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 110 },
  pageTitle: { fontSize: 22, fontWeight: '800', marginBottom: 14 },
  pdfCard: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.emeraldGreen,
  },
  pdfRow: { alignItems: 'center', gap: 12 },
  pdfIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(22,166,117,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfTitle: { color: '#F8FAFC', fontSize: 15.5, fontWeight: '800' },
  pdfSub: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
  groupCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  rowItem: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  rowLeft: { alignItems: 'center', gap: 10 },
  rowLabel: { fontSize: 14.5, fontWeight: '700' },
  langPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  langPillText: { fontSize: 12.5, fontWeight: '800' },
  groupTitle: { fontSize: 14.5, fontWeight: '800', marginBottom: 10 },
  currGrid: { gap: 8 },
  currBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  currText: { fontSize: 13.5, fontWeight: '800' },
  resetRow: { alignItems: 'center', gap: 10, paddingVertical: 4 },
  resetText: { fontSize: 14.5, fontWeight: '800' },
});
