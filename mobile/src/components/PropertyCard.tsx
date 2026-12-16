import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import type { Property } from '@/lib/api';
import { formatArea, formatPrice, listingTypeLabel } from '@/lib/format';
import { colors, radii, space } from '@/theme';
import { fontFamilies, textStyles } from '@/theme/typography';
import { Badge } from './Badge';
import { Icon } from './Icon';

export interface PropertyCardProps {
  property: Property;
  onPress: () => void;
}

export function PropertyCard({ property, onPress }: PropertyCardProps) {
  const metaItems: { key: string; icon?: 'bed' | 'bath'; label: string }[] = [];
  if (property.bedrooms != null) {
    metaItems.push({ key: 'beds', icon: 'bed', label: `${property.bedrooms} beds` });
  }
  if (property.bathrooms != null) {
    metaItems.push({ key: 'baths', icon: 'bath', label: `${property.bathrooms} baths` });
  }
  metaItems.push({ key: 'area', label: formatArea(property.areaSqm, property.propertyType) });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${property.title}, ${formatPrice(property.priceMinor, property.currency)}, ${property.location.city}, ${property.location.state}. ${listingTypeLabel(property.listingType)}`}
      style={({ pressed }) => [styles.card, pressed ? styles.cardPressed : null]}
    >
      <View style={styles.imageWrap}>
        {property.images[0] ? (
          <Image
            source={{ uri: property.images[0] }}
            style={styles.image}
            contentFit="cover"
            transition={200}
            accessibilityElementsHidden
          />
        ) : (
          <View style={styles.imageFallback}>
            <Icon name="image" size={28} color={colors.inkTertiary} />
          </View>
        )}
        <View style={styles.badgeWrap}>
          <Badge
            label={listingTypeLabel(property.listingType)}
            tone={property.listingType === 'SALE' ? 'sale' : 'rent'}
          />
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.price}>{formatPrice(property.priceMinor, property.currency)}</Text>
        <Text numberOfLines={1} style={styles.title}>
          {property.title}
        </Text>
        <View style={styles.locationRow}>
          <Icon name="location" size={12} color={colors.inkSecondary} />
          <Text numberOfLines={1} style={styles.location}>
            {property.location.city}, {property.location.state}
          </Text>
        </View>
        <View style={styles.metaRow}>
          {metaItems.map((item, index) => (
            <View key={item.key} style={styles.metaItem}>
              {index > 0 ? <View style={styles.metaDot} /> : null}
              {item.icon ? (
                <Icon name={item.icon} size={14} color={colors.inkTertiary} />
              ) : null}
              <Text style={styles.metaText}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: space[2],
  },
  cardPressed: {
    opacity: 0.98,
  },
  imageWrap: {
    position: 'relative',
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSunken,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSunken,
  },
  imageFallback: {
    width: '100%',
    aspectRatio: 16 / 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeWrap: {
    position: 'absolute',
    top: 10,
    left: 10,
  },
  body: {
    paddingHorizontal: space[2],
    paddingTop: space[3],
    paddingBottom: space[2],
  },
  price: {
    ...textStyles.priceM,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  title: {
    ...textStyles.title,
    color: colors.ink,
    marginTop: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  location: {
    ...textStyles.bodyS,
    color: colors.inkSecondary,
    flexShrink: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: space[2],
    paddingTop: space[2],
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaDot: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.borderStrong,
  },
  metaText: {
    ...textStyles.caption,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.inkTertiary,
    fontVariant: ['tabular-nums'],
  },
});
