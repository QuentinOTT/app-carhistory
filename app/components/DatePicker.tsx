import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'lucide-react-native';

interface DatePickerProps {
  label?: string;
  value: string; // Format: "YYYY-MM-DD" ou autre format de date
  onChange: (date: string) => void;
  placeholder?: string;
  minimumDate?: Date;
  maximumDate?: Date;
  style?: any;
}

export default function DatePicker({
  label,
  value,
  onChange,
  placeholder = 'Sélectionner une date',
  minimumDate,
  maximumDate,
  style,
}: DatePickerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [date, setDate] = useState<Date>(() => {
    if (value) {
      // Essayer de parser la date depuis différents formats
      const parsed = new Date(value);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    return new Date();
  });

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatDateForStorage = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }

    if (selectedDate) {
      setDate(selectedDate);
      onChange(formatDateForStorage(selectedDate));
    }
  };

  const displayValue = value ? formatDate(new Date(value)) : placeholder;

  return (
    <View style={style}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setShowPicker(true)}
        activeOpacity={0.7}
      >
        <Calendar size={18} color="#6b7280" />
        <Text style={[styles.dateText, !value && styles.placeholderText]}>
          {displayValue}
        </Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          locale="fr_FR"
        />
      )}

      {Platform.OS === 'ios' && showPicker && (
        <View style={styles.iosPickerContainer}>
          <TouchableOpacity
            style={styles.iosPickerButton}
            onPress={() => {
              setShowPicker(false);
            }}
          >
            <Text style={styles.iosPickerButtonText}>Terminer</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
    fontWeight: '500',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 12,
    backgroundColor: '#ffffff',
    minHeight: 44,
  },
  dateText: {
    fontSize: 14,
    color: '#020617',
    flex: 1,
  },
  placeholderText: {
    color: '#9ca3af',
  },
  iosPickerContainer: {
    marginTop: 8,
    alignItems: 'flex-end',
  },
  iosPickerButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  iosPickerButtonText: {
    fontSize: 15,
    color: '#1d4ed8',
    fontWeight: '600',
  },
});

