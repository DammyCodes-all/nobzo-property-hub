import { StyleSheet, Text } from 'react-native';

import { AdminGate } from '@/components/AdminGate';
import { BackRow } from '@/components/BackRow';
import { PropertyForm } from '@/components/PropertyForm';
import { Screen } from '@/components/Screen';
import { colors } from '@/theme';
import { textStyles } from '@/theme/typography';

export default function NewPropertyScreen() {
  return (
    <Screen scroll>
      <BackRow />
      <Text style={styles.heading}>New property</Text>
      <AdminGate>
        <PropertyForm />
      </AdminGate>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    ...textStyles.displayL,
    color: colors.ink,
  },
});
