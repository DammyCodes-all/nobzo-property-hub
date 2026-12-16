import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/components/Icon';

import { ApiError, type Property, type PropertyType } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { usePropertiesList } from '@/hooks/useProperties';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { PropertyCard } from '@/components/PropertyCard';
import { Screen } from '@/components/Screen';
import { SearchField } from '@/components/SearchField';
import { SkeletonCard } from '@/components/SkeletonCard';
import { EmptyState, ErrorState } from '@/components/StatePanels';
import { colors, radii, space } from '@/theme';
import { fontFamilies, textStyles } from '@/theme/typography';

const TYPE_FILTERS: { label: string; value: PropertyType | undefined }[] = [
  { label: 'All', value: undefined },
  { label: 'Apartments', value: 'APARTMENT' },
  { label: 'Houses', value: 'HOUSE' },
  { label: 'Duplexes', value: 'DUPLEX' },
];

const SEARCH_DEBOUNCE_MS = 400;

export default function ListingScreen() {
  const { width } = useWindowDimensions();
  const columns = width >= 700 ? 2 : 1;

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [typeIndex, setTypeIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(searchInput.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const propertyType = TYPE_FILTERS[typeIndex]?.value;
  const filtered = debouncedQ.length > 0 || propertyType !== undefined;

  const query = usePropertiesList({ q: debouncedQ, propertyType });
  const items = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data],
  );
  const total = query.data?.pages[0]?.meta.total;

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedQ('');
    setTypeIndex(0);
  };

  const header = (
    <ListingHeader
      total={total}
      filtered={filtered}
      searchInput={searchInput}
      onSearchChange={setSearchInput}
      typeIndex={typeIndex}
      onTypeChange={setTypeIndex}
    />
  );

  if (query.isPending) {
    return (
      <Screen scroll>
        {header}
        <View style={styles.skeletonList}>
          {[0, 1, 2].map((index) => (
            <SkeletonCard key={index} />
          ))}
        </View>
      </Screen>
    );
  }

  if (query.isError) {
    const message =
      query.error instanceof ApiError
        ? query.error.message
        : 'Something went wrong. Please try again.';
    return (
      <Screen scroll>
        {header}
        <View style={styles.stateWrap}>
          <ErrorState message={message} onRetry={() => void query.refetch()} />
        </View>
      </Screen>
    );
  }

  if (items.length === 0) {
    return (
      <Screen scroll>
        {header}
        <View style={styles.stateWrap}>
          <EmptyState filtered={filtered} onClearFilters={clearFilters} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList<Property>
        key={columns}
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() =>
              router.push({ pathname: '/properties/[id]', params: { id: item.id } })
            }
          />
        )}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? styles.columnWrapper : undefined}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={header}
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <ActivityIndicator color={colors.inkSecondary} style={styles.footer} />
          ) : undefined
        }
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage) {
            void query.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isFetchingNextPage}
            onRefresh={() => void query.refetch()}
            tintColor={colors.inkSecondary}
            colors={[colors.inkSecondary]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}

interface ListingHeaderProps {
  total: number | undefined;
  filtered: boolean;
  searchInput: string;
  onSearchChange: (text: string) => void;
  typeIndex: number;
  onTypeChange: (index: number) => void;
}

function ListingHeader({
  total,
  filtered,
  searchInput,
  onSearchChange,
  typeIndex,
  onTypeChange,
}: ListingHeaderProps) {
  const { user, isAdmin } = useAuth();
  const countText =
    total === undefined
      ? 'Loading homes…'
      : total === 0
        ? filtered
          ? 'No homes match your filters'
          : 'No homes listed yet'
        : `${total} ${total === 1 ? 'property' : 'properties'} available`;

  return (
    <View>
      <View style={styles.topBar}>
        <Text style={styles.wordmark}>NOBZO</Text>
        <Pressable
          onPress={() => router.push('/login')}
          accessibilityRole="button"
          accessibilityLabel={
            user ? `Your account, signed in as ${user.name}` : 'Log in to your account'
          }
          // Slim ghost button (36px visual); hitSlop keeps a generous tap target.
          hitSlop={10}
          style={styles.accountButton}
        >
          <Icon
            name={user ? 'user-check' : 'user'}
            size={18}
            color={colors.inkSecondary}
          />
          {user ? <View style={styles.accountDot} /> : null}
        </Pressable>
      </View>
      <Text style={styles.heading}>Available homes</Text>
      <Text style={styles.count}>{countText}</Text>
      <View style={styles.searchWrap}>
        <SearchField value={searchInput} onChangeText={onSearchChange} />
      </View>
      <View style={styles.chipRow}>
        {TYPE_FILTERS.map((filter, index) => (
          <Chip
            key={filter.label}
            label={filter.label}
            selected={index === typeIndex}
            onPress={() => onTypeChange(index)}
          />
        ))}
      </View>
      {isAdmin ? (
        <Button
          title="New property"
          icon={<Icon name="add" size={18} color={colors.canvas} />}
          onPress={() => router.push('/properties/new')}
          style={styles.newPropertyButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  wordmark: {
    // Gloock, like the heading and prices below it — a tracked Archivo
    // label here read as a different font next to the display face.
    fontFamily: fontFamilies.display,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.4,
    color: colors.ink,
  },
  accountButton: {
    // Ghost button, same treatment as other icon actions: no fill/border.
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  newPropertyButton: {
    marginBottom: space[5],
  },
  heading: {
    ...textStyles.displayXL,
    color: colors.ink,
    marginTop: space[5],
  },
  count: {
    ...textStyles.bodyS,
    color: colors.inkSecondary,
    marginTop: space[2],
  },
  searchWrap: {
    marginTop: space[4],
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
    marginTop: space[3],
    marginBottom: space[5],
  },
  listContent: {
    paddingBottom: space[8],
  },
  columnWrapper: {
    gap: space[5],
  },
  separator: {
    height: space[5],
  },
  footer: {
    paddingVertical: space[6],
  },
  skeletonList: {
    gap: space[5],
  },
  stateWrap: {
    // Empty/error states sit in the middle of the remaining screen
    // height (Screen's scroll content grows to fill, see Screen.tsx),
    // instead of hugging the top under the header.
    flex: 1,
    justifyContent: 'center',
    paddingVertical: space[6],
  },
});
