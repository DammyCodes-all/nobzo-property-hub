import { StyleSheet, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { ApiError } from '@/lib/api';
import { useProperty } from '@/hooks/useProperties';
import { AdminGate } from '@/components/AdminGate';
import { BackRow } from '@/components/BackRow';
import { PropertyForm } from '@/components/PropertyForm';
import { Screen } from '@/components/Screen';
import { ErrorState } from '@/components/StatePanels';
import { colors, space } from '@/theme';
import { textStyles } from '@/theme/typography';

export default function EditPropertyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const propertyId = Array.isArray(id) ? id[0] : id;
  const query = useProperty(propertyId);

  return (
    <Screen scroll>
      <BackRow />
      <Text style={styles.heading}>Edit property</Text>
      <AdminGate>
        {!propertyId ? (
          <ErrorState
            title="Missing property link"
            message="This link does not include a property to edit."
          />
        ) : query.isPending ? (
          <Text style={styles.body}>Loading property…</Text>
        ) : query.isError ? (
          <ErrorState
            message={
              query.error instanceof ApiError
                ? query.error.message
                : 'Something went wrong. Please try again.'
            }
            onRetry={() => void query.refetch()}
          />
        ) : (
          <PropertyForm initial={query.data} />
        )}
      </AdminGate>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    ...textStyles.displayL,
    color: colors.ink,
  },
  body: {
    ...textStyles.body,
    color: colors.inkSecondary,
    marginTop: space[6],
  },
});
