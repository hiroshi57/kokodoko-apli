import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';
import * as SMS from 'expo-sms';
import { RootStackParamList } from '../types';
import { useLocation } from '../hooks/useLocation';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Result'>;
  route: RouteProp<RootStackParamList, 'Result'>;
};

export default function ResultScreen({ navigation, route }: Props) {
  const { selected } = route.params;
  const { info, loading, error, fetchAll } = useLocation();

  useEffect(() => {
    fetchAll(selected);
  }, []);

  // 表示テキストをまとめる
  const summaryText = [
    info.address    ? `住所: ${info.address}` : null,
    info.postalCode ? `郵便番号: ${info.postalCode}` : null,
    info.station    ? `最寄り駅: ${info.station}` : null,
    info.landmarks  ? `近くの目印:\n${info.landmarks.map(l => `・${l}`).join('\n')}` : null,
  ].filter(Boolean).join('\n');

  const handleCopy = async () => {
    await Clipboard.setStringAsync(summaryText);
    Alert.alert('コピーしました', '住所をクリップボードにコピーしました');
  };

  const handleSpeak = () => {
    Speech.speak(summaryText, { language: 'ja' });
  };

  const handleSms = async () => {
    const available = await SMS.isAvailableAsync();
    if (!available) {
      Alert.alert('SMSが使えません', 'この端末ではSMSを送信できません');
      return;
    }
    await SMS.sendSMSAsync([], `【ここどこアプリ】\n${summaryText}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← 選び直す</Text>
      </TouchableOpacity>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={styles.loadingText}>取得中…</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => fetchAll(selected)}>
            <Text style={styles.retryText}>もう一度試す</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {/* 情報表示 */}
          {selected.includes('address') && info.address && (
            <View style={styles.card}>
              <Text style={styles.cardLabel}>📍 住所</Text>
              <Text style={styles.cardValue}>{info.address}</Text>
            </View>
          )}
          {selected.includes('postalCode') && info.postalCode && (
            <View style={styles.card}>
              <Text style={styles.cardLabel}>✉️ 郵便番号</Text>
              <Text style={styles.cardValue}>〒 {info.postalCode}</Text>
            </View>
          )}
          {selected.includes('station') && info.station && (
            <View style={styles.card}>
              <Text style={styles.cardLabel}>🚉 最寄り駅</Text>
              <Text style={styles.cardValue}>{info.station}</Text>
            </View>
          )}
          {selected.includes('landmark') && info.landmarks && (
            <View style={styles.card}>
              <Text style={styles.cardLabel}>🏢 近くの目印</Text>
              {info.landmarks.map((l, i) => (
                <Text key={i} style={styles.cardValue}>・{l}</Text>
              ))}
            </View>
          )}

          {/* アクションボタン */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionBtn} onPress={handleCopy}>
              <Text style={styles.actionIcon}>📋</Text>
              <Text style={styles.actionLabel}>コピー</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleSpeak}>
              <Text style={styles.actionIcon}>🔊</Text>
              <Text style={styles.actionLabel}>よむ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleSms}>
              <Text style={styles.actionIcon}>📩</Text>
              <Text style={styles.actionLabel}>送る</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const ACCENT = '#1A6BF4';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  back: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backText: {
    fontSize: 18,
    color: ACCENT,
    fontWeight: '600',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  loadingText: {
    fontSize: 20,
    color: '#888',
    marginTop: 16,
  },
  errorText: {
    fontSize: 18,
    color: '#C00',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  retryButton: {
    backgroundColor: ACCENT,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  retryText: {
    fontSize: 18,
    color: '#FFF',
    fontWeight: '700',
  },
  content: {
    padding: 24,
    gap: 16,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
    fontWeight: '600',
  },
  cardValue: {
    fontSize: 24,
    color: '#111',
    fontWeight: '700',
    lineHeight: 34,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});
