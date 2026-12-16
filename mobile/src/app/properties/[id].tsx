import { useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Icon } from '@/components/Icon';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ApiError, deleteProperty } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import {
  formatArea,
  formatPrice,
  listingTypeLabel,
  propertyTypeLabel,
  relativeListed,
} from '@/lib/format';
import { useProperty } from '@/hooks/useProperties';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { SpecRail, type SpecItem } from '@/components/SpecRail';
import { ErrorState } from '@/components/StatePanels';
import { colors, layout, radii, shadows, space } from '@/theme';
import { textStyles } from '@/theme/typography';

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const propertyId = Array.isArray(id) ? id[0] : id;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [imageIndex, setImageIndex] = useState(0);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const query = useProperty(propertyId);

  const deleteMutation = useMutation({
    mutationFn: () => deleteProperty(propertyId as string),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['properties'] });
      router.replace('/');
    },
  });

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const backButton = (
    <Pressable
      onPress={goBack}
      accessibilityRole="button"
      accessibilityLabel="Back"
      style={[styles.backButton, { top: insets.top + space[4] }]}
    >
      <Icon name="back" size={18} color={colors.ink} />
    </Pressable>
  );

  if (!propertyId) {
    return (
      <Screen scroll>
        <View style={styles.backRow}>
          <Button
            variant="ghost"
            title="Back"
            icon={<Icon name="back" size={18} color={colors.ink} />}
            onPress={goBack}
          />
        </View>
        <ErrorState
          title="Missing property link"
          message="This link does not include a property to show."
          actionLabel="Back to homes"
          onRetry={() => router.replace('/')}
        />
      </Screen>
    );
  }

  if (query.isPending) {
    return (
      <View style={styles.root}>
        <DetailSkeleton width={width} />
        {backButton}
      </View>
    );
  }

  if (query.isError) {
    const isNotFound = query.error instanceof ApiError && query.error.statusCode === 404;
    return (
      <Screen scroll>
        <View style={styles.backRow}>
          <Button
            variant="ghost"
            title="Back"
            icon={<Icon name="back" size={18} color={colors.ink} />}
            onPress={goBack}
          />
        </View>
        {isNotFound ? (
          <ErrorState
            title="This home is no longer listed"
            message="It may have been sold or removed by the agent."
            actionLabel="Back to homes"
            onRetry={() => router.replace('/')}
          />
        ) : (
          <ErrorState
            message={
              query.error instanceof ApiError
                ? query.error.message
                : 'Something went wrong. Please try again.'
            }
            onRetry={() => void query.refetch()}
          />
        )}
      </Screen>
    );
  }

  const property = query.data;
  const images = property.images;
  const specItems: SpecItem[] = [];
  if (property.bedrooms != null) {
    specItems.push({ label: 'Beds', value: String(property.bedrooms) });
  }
  if (property.bathrooms != null) {
    specItems.push({ label: 'Baths', value: String(property.bathrooms) });
  }
  specItems.push({
    label: 'Area',
    value: formatArea(property.areaSqm, property.propertyType),
  });
  specItems.push({ label: 'Type', value: propertyTypeLabel(property.propertyType) });

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.hero}>
          {images.length > 0 ? (
            <FlatListGallery
              images={images}
              width={width}
              onIndexChange={setImageIndex}
            />
          ) : (
            <View style={[styles.heroPlaceholder, { width, aspectRatio: 4 / 3 }]}>
              <Icon name="image" size={40} color={colors.inkTertiary} />
            </View>
          )}
          {images.length > 1 ? (
            <View style={styles.counter}>
              <Text style={styles.counterText}>
                {imageIndex + 1} / {images.length}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.sheet}>
          <View style={styles.sheetInner}>
            <Text style={styles.title}>{property.title}</Text>
            <View style={styles.locationRow}>
              <Icon name="location" size={12} color={colors.inkSecondary} />
              <Text style={styles.location}>
                {property.location.address}, {property.location.city},{' '}
                {property.location.state}
              </Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.price}>
                {formatPrice(property.priceMinor, property.currency)}
              </Text>
              <View style={styles.badges}>
                <Badge
                  label={listingTypeLabel(property.listingType)}
                  tone={property.listingType === 'SALE' ? 'sale' : 'rent'}
                />
                <Badge label={propertyTypeLabel(property.propertyType)} tone="neutral" />
              </View>
            </View>

            <SpecRail items={specItems} compact />

            <Text style={styles.description}>{property.description}</Text>

            {isAdmin ? (
              confirmingDelete ? (
                <View style={styles.confirmBox}>
                  <Text style={styles.confirmTitle}>Delete this property?</Text>
                  <Text style={styles.confirmBody}>
                    “{property.title}” will be removed from the app for good. This cannot be
                    undone.
                  </Text>
                  {deleteMutation.isError ? (
                    <Text style={styles.deleteError}>
                      {deleteMutation.error instanceof ApiError
                        ? deleteMutation.error.message
                        : 'Something went wrong. Please try again.'}
                    </Text>
                  ) : null}
                  <View style={styles.actionRow}>
                    <Button
                      variant="secondary"
                      title="Cancel"
                      disabled={deleteMutation.isPending}
                      onPress={() => setConfirmingDelete(false)}
                      style={styles.actionButton}
                    />
                    <Button
                      variant="destructive"
                      title="Delete property"
                      loading={deleteMutation.isPending}
                      onPress={() => deleteMutation.mutate()}
                      style={styles.actionButton}
                    />
                  </View>
                </View>
              ) : (
                <View style={styles.actionRow}>
                  <Button
                    variant="secondary"
                    title="Edit"
                    icon={<Icon name="edit" size={16} color={colors.ink} />}
                    onPress={() =>
                      router.push({
                        pathname: '/properties/edit',
                        params: { id: property.id },
                      })
                    }
                    style={styles.actionButton}
                  />
                  <Button
                    variant="destructive"
                    title="Delete"
                    icon={<Icon name="delete" size={16} color={colors.dangerLabel} />}
                    onPress={() => setConfirmingDelete(true)}
                    style={styles.actionButton}
                  />
                </View>
              )
            ) : null}

            <View style={styles.spacer} />
            <Text style={styles.listedNote}>{relativeListed(property.createdAt)}</Text>
          </View>
        </View>
      </ScrollView>
      {backButton}
    </View>
  );
}

interface FlatListGalleryProps {
  images: string[];
  width: number;
  onIndexChange: (index: number) => void;
}

function FlatListGallery({ images, width, onIndexChange }: FlatListGalleryProps) {
  return (
    <FlatList
      data={images}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      keyExtractor={(uri, index) => `${uri}-${index}`}
      scrollEventThrottle={16}
      onScroll={(event) => {
        const index = Math.round(event.nativeEvent.contentOffset.x / width);
        onIndexChange(Math.min(Math.max(index, 0), images.length - 1));
      }}
      renderItem={({ item }) => (
        <Image
          source={{ uri: item }}
          style={{ width, aspectRatio: 4 / 3 }}
          contentFit="cover"
          accessibilityElementsHidden
        />
      )}
    />
  );
}

function DetailSkeleton({ width }: { width: number }) {
  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View
        style={[styles.skeletonHero, { width, aspectRatio: 4 / 3 }]}
        accessibilityElementsHidden
      />
      <View style={styles.sheet}>
        <View style={styles.sheetInner}>
          <View style={[styles.skeletonLine, styles.skeletonTitle]} />
          <View style={[styles.skeletonLine, styles.skeletonSub]} />
          <View style={[styles.skeletonLine, styles.skeletonPrice]} />
          <View style={styles.skeletonRail} />
          <View style={[styles.skeletonLine, styles.skeletonText]} />
          <View style={[styles.skeletonLine, styles.skeletonTextShort]} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  backRow: {
    marginTop: space[2],
    marginBottom: space[4],
    alignItems: 'flex-start',
  },
  backButton: {
    position: 'absolute',
    left: space[4],
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.floating,
    zIndex: 10,
  },
  hero: {
    position: 'relative',
    backgroundColor: colors.surfaceSunken,
  },
  heroPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceSunken,
  },
  counter: {
    position: 'absolute',
    right: space[3],
    bottom: space[6] + space[3],
    height: 26,
    paddingHorizontal: space[3],
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.floating,
  },
  counterText: {
    ...textStyles.caption,
    color: colors.inkSecondary,
    fontVariant: ['tabular-nums'],
  },
  sheet: {
    flexGrow: 1,
    marginTop: -space[6],
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
  },
  scrollContent: {
    flexGrow: 1,
  },
  sheetInner: {
    flexGrow: 1,
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: space[5],
    paddingTop: space[6],
    paddingBottom: space[8],
  },
  title: {
    ...textStyles.displayL,
    color: colors.ink,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: space[3],
  },
  location: {
    ...textStyles.bodyS,
    color: colors.inkSecondary,
    flexShrink: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space[3],
    marginTop: space[5],
  },
  price: {
    ...textStyles.priceL,
    color: colors.ink,
    flexShrink: 1,
    fontVariant: ['tabular-nums'],
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
    justifyContent: 'flex-end',
  },
  description: {
    ...textStyles.body,
    color: colors.inkSecondary,
    marginTop: space[6],
  },
  spacer: {
    flexGrow: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: space[3],
    marginTop: space[6],
  },
  actionButton: {
    flex: 1,
  },
  confirmBox: {
    marginTop: space[6],
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radii.lg,
    backgroundColor: colors.dangerSoft,
    padding: space[5],
    gap: space[3],
  },
  confirmTitle: {
    ...textStyles.title,
    color: colors.ink,
  },
  confirmBody: {
    ...textStyles.bodyS,
    color: colors.inkSecondary,
  },
  deleteError: {
    ...textStyles.bodyS,
    color: colors.danger,
  },
  listedNote: {
    ...textStyles.caption,
    color: colors.inkTertiary,
    marginTop: space[5],
    paddingTop: space[4],
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  skeletonHero: {
    backgroundColor: colors.surfaceSunken,
  },
  skeletonLine: {
    borderRadius: radii.pill,
    backgroundColor: colors.skeleton,
  },
  skeletonTitle: {
    width: '82%',
    height: 28,
  },
  skeletonSub: {
    width: '52%',
    height: 12,
    marginTop: space[3],
  },
  skeletonPrice: {
    width: '46%',
    height: 24,
    marginTop: space[4],
  },
  skeletonRail: {
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.skeleton,
    marginTop: space[5],
  },
  skeletonText: {
    width: '100%',
    height: 12,
    marginTop: space[5],
  },
  skeletonTextShort: {
    width: '62%',
    height: 12,
    marginTop: space[2],
  },
});
