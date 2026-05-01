import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, InfoItem } from '../types';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Select'>;
};

const OPTIONS: { key: InfoItem; label: string; icon: string }[] = [
  { key: 'address',    label: '住所',        icon: '📍' },
  { key: 'postalCode', label: '郵便番号',    icon: '✉️' },
  { key: 'station',    label: '最寄り駅',    icon: '🚉' },
  { key: 'landmark',   label: '近くの目印',  icon: '🏢' },
];

export default function SelectScreen({ navigation }: Props) {
  const [selected, setSelected] = useState<Set<InfoItem>>(new Set());

  const toggle = (key: InfoItem) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const canProceed = selected.size > 0;

  const handleSearch = () => {
    navigation.navigate('Result', { selected: Array.from(selected) });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>今、何を知りたい？</Text>
      <Text style={styles.subtitle}>知りたいものを選んでください</Text>

      <View style={styles.options}>
        {OPTIONS.map(({ key, label, icon }) => {
          const isOn = selected.has(key);
          return (
            <TouchableOpacity
              key={key}
              style={[styles.option, isOn && styles.optionSelected]}
              onPress={() => toggle(key)}
              activeOpacity={0.7}
            >
              <Text style={styles.optionIcon}>{icon}</Text>
              <Text style={[styles.optionLabel, isOn && styles.optionLabelSelected]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[styles.button, !canProceed && styles.buttonDisabled]}
        onPress={handleSearch}
        disabled={!canProceed}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>調べる</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const ACCENT = '#1A6BF4';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 48,
  },
  options: {
    gap: 16,
    marginBottom: 48,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 24,
  },
  optionSelected: {
    borderColor: ACCENT,
    backgroundColor: '#EFF4FF',
  },
  optionIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  optionLabel: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
  },
  optionLabelSelected: {
    color: ACCENT,
  },
  button: {
    backgroundColor: ACCENT,
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#C0C0C0',
  },
  buttonText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFF',
  },
});
