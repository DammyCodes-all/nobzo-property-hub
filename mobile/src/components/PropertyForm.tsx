import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/components/Icon';
import { Image } from 'expo-image';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  ApiError,
  createProperty,
  updateProperty,
  type CreatePropertyInput,
  type ListingType,
  type Property,
  type PropertyStatus,
  type PropertyType,
} from '@/lib/api';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { TextField } from '@/components/TextField';
import { colors, radii, space } from '@/theme';
import { fontFamilies, textStyles } from '@/theme/typography';

const MAX_IMAGES = 10;

const LISTING_OPTIONS: { label: string; value: ListingType }[] = [
  { label: 'For sale', value: 'SALE' },
  { label: 'For rent', value: 'RENT' },
];

const TYPE_OPTIONS: { label: string; value: PropertyType }[] = [
  { label: 'Apartment', value: 'APARTMENT' },
  { label: 'House', value: 'HOUSE' },
  { label: 'Duplex', value: 'DUPLEX' },
  { label: 'Land', value: 'LAND' },
  { label: 'Commercial', value: 'COMMERCIAL' },
];

const STATUS_OPTIONS: { label: string; value: PropertyStatus }[] = [
  { label: 'Available', value: 'AVAILABLE' },
  { label: 'Rented', value: 'RENTED' },
  { label: 'Sold', value: 'SOLD' },
];

type FieldErrors = Partial<
  Record<
    | 'title'
    | 'description'
    | 'price'
    | 'area'
    | 'bedrooms'
    | 'bathrooms'
    | 'address'
    | 'city'
    | 'state'
    | 'country'
    | 'images',
    string
  >
>;

function parseWholeNumber(value: string): number | null {
  const cleaned = value.replace(/[\s,]/g, '');
  if (!/^\d+$/.test(cleaned)) {
    return null;
  }
  return Number(cleaned);
}

function parsePriceMinor(value: string): number | null {
  const cleaned = value.replace(/[\s,]/g, '');
  const naira = Number(cleaned);
  if (!cleaned || Number.isNaN(naira) || naira <= 0) {
    return null;
  }
  return Math.round(naira * 100);
}

function isValidImageUrl(value: string): boolean {
  return /^https?:\/\/[^\s]+\.[^\s]+$/.test(value.trim());
}

interface ChipGroupProps {
  label: string;
  options: readonly { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
}

function ChipGroup({ label, options, value, onChange }: ChipGroupProps) {
  return (
    <View style={styles.chipGroup}>
      <Text style={styles.groupLabel}>{label}</Text>
      <View style={styles.chipRow}>
        {options.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={option.value === value}
            onPress={() => onChange(option.value)}
          />
        ))}
      </View>
    </View>
  );
}

/**
 * Create/edit form for one property. Used by /properties/new (no initial
 * value) and /properties/edit (prefilled from the loaded property). Client
 * validation mirrors the server rules in docs/api.md; the server stays the
 * authority and its error details are shown verbatim if anything slips past.
 */
export function PropertyForm({ initial }: { initial?: Property }) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [listingType, setListingType] = useState<ListingType>(initial?.listingType ?? 'SALE');
  const [propertyType, setPropertyType] = useState<PropertyType>(
    initial?.propertyType ?? 'APARTMENT',
  );
  const [status, setStatus] = useState<PropertyStatus>(initial?.status ?? 'AVAILABLE');
  const [priceInput, setPriceInput] = useState(
    initial ? String(initial.priceMinor / 100) : '',
  );
  const [areaInput, setAreaInput] = useState(initial ? String(initial.areaSqm) : '');
  const [bedroomsInput, setBedroomsInput] = useState(
    initial?.bedrooms != null ? String(initial.bedrooms) : '',
  );
  const [bathroomsInput, setBathroomsInput] = useState(
    initial?.bathrooms != null ? String(initial.bathrooms) : '',
  );
  const [address, setAddress] = useState(initial?.location.address ?? '');
  const [city, setCity] = useState(initial?.location.city ?? '');
  const [state, setState] = useState(initial?.location.state ?? '');
  const [country, setCountry] = useState(initial?.location.country ?? 'Nigeria');
  const [images, setImages] = useState<string[]>(initial?.images ?? ['']);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const invalidateLists = () => {
    void queryClient.invalidateQueries({ queryKey: ['properties'] });
    if (initial) {
      void queryClient.invalidateQueries({ queryKey: ['property', initial.id] });
    }
  };

  const createMutation = useMutation({
    mutationFn: createProperty,
    onSuccess: (created) => {
      invalidateLists();
      router.replace({ pathname: '/properties/[id]', params: { id: created.id } });
    },
  });

  const editMutation = useMutation({
    mutationFn: (input: CreatePropertyInput) => updateProperty(initial?.id as string, input),
    onSuccess: () => {
      invalidateLists();
      router.back();
    },
  });

  const isSubmitting = createMutation.isPending || editMutation.isPending;

  const submit = async () => {
    const errors: FieldErrors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const priceMinor = parsePriceMinor(priceInput);
    const areaSqm = parseWholeNumber(areaInput);
    const bedrooms =
      bedroomsInput.trim() === '' ? null : parseWholeNumber(bedroomsInput);
    const bathrooms =
      bathroomsInput.trim() === '' ? null : parseWholeNumber(bathroomsInput);
    const imageUrls = [...new Set(images.map((url) => url.trim()).filter(Boolean))];

    if (trimmedTitle.length < 3 || trimmedTitle.length > 160) {
      errors.title = 'Title must be between 3 and 160 characters.';
    }
    if (trimmedDescription.length < 20 || trimmedDescription.length > 5000) {
      errors.description = 'Description must be between 20 and 5000 characters.';
    }
    if (priceMinor === null) {
      errors.price = 'Enter a price in ₦, for example 250000000.';
    }
    if (areaSqm === null || areaSqm < 1) {
      errors.area = 'Enter the area in square metres (whole number).';
    }
    if (bedroomsInput.trim() !== '' && bedrooms === null) {
      errors.bedrooms = 'Bedrooms must be a whole number, or leave blank.';
    }
    if (bathroomsInput.trim() !== '' && bathrooms === null) {
      errors.bathrooms = 'Bathrooms must be a whole number, or leave blank.';
    }
    if (!address.trim()) {
      errors.address = 'Enter the street address.';
    }
    if (!city.trim()) {
      errors.city = 'Enter the city.';
    }
    if (!state.trim()) {
      errors.state = 'Enter the state.';
    }
    if (!country.trim()) {
      errors.country = 'Enter the country.';
    }
    if (imageUrls.length === 0) {
      errors.images = 'Add at least one photo link.';
    } else if (imageUrls.length > MAX_IMAGES) {
      errors.images = `Add at most ${MAX_IMAGES} photo links.`;
    } else if (!imageUrls.every(isValidImageUrl)) {
      errors.images = 'Every photo link must be a full web address starting with https://';
    }

    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0 || priceMinor === null || areaSqm === null) {
      return;
    }

    const input: CreatePropertyInput = {
      title: trimmedTitle,
      description: trimmedDescription,
      priceMinor,
      currency: 'NGN',
      listingType,
      propertyType,
      status,
      bedrooms,
      bathrooms,
      areaSqm,
      location: {
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        country: country.trim(),
      },
      images: imageUrls,
    };

    try {
      if (initial) {
        await editMutation.mutateAsync(input);
      } else {
        await createMutation.mutateAsync(input);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        const detail = error.details?.join(' ');
        const expiredHint =
          error.statusCode === 401
            ? ' Your session may have expired. Sign out and log in again.'
            : '';
        setFormError(`${detail ? `${error.message} ${detail}` : error.message}${expiredHint}`);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    }
  };

  const updateImage = (index: number, value: string) => {
    setImages((current) => current.map((url, i) => (i === index ? value : url)));
  };

  const removeImage = (index: number) => {
    setImages((current) => {
      const next = current.filter((_, i) => i !== index);
      return next.length > 0 ? next : [''];
    });
  };

  return (
    <View style={styles.form}>
      <TextField
        label="Title"
        value={title}
        onChangeText={setTitle}
        error={fieldErrors.title}
        placeholder="4-Bedroom Duplex in Lekki Phase 1"
        returnKeyType="next"
      />
      <TextField
        label="Description"
        value={description}
        onChangeText={setDescription}
        error={fieldErrors.description}
        hint={`${description.trim().length} characters (minimum 20)`}
        placeholder="Describe the property: rooms, condition, documents, nearby roads…"
        multiline
        returnKeyType="default"
      />

      <ChipGroup
        label="Listing type"
        options={LISTING_OPTIONS}
        value={listingType}
        onChange={(value) => setListingType(value as ListingType)}
      />
      <ChipGroup
        label="Property type"
        options={TYPE_OPTIONS}
        value={propertyType}
        onChange={(value) => setPropertyType(value as PropertyType)}
      />
      <ChipGroup
        label="Status"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(value) => setStatus(value as PropertyStatus)}
      />

      <View style={styles.row}>
        <TextField
          label="Price (₦)"
          value={priceInput}
          onChangeText={setPriceInput}
          error={fieldErrors.price}
          placeholder="250000000"
          keyboardType="numeric"
          style={styles.rowField}
        />
        <TextField
          label="Area (m²)"
          value={areaInput}
          onChangeText={setAreaInput}
          error={fieldErrors.area}
          placeholder="420"
          keyboardType="numeric"
          style={styles.rowField}
        />
      </View>

      <View style={styles.row}>
        <TextField
          label="Bedrooms"
          value={bedroomsInput}
          onChangeText={setBedroomsInput}
          error={fieldErrors.bedrooms}
          hint="Leave blank for land."
          placeholder="4"
          keyboardType="numeric"
          style={styles.rowField}
        />
        <TextField
          label="Bathrooms"
          value={bathroomsInput}
          onChangeText={setBathroomsInput}
          error={fieldErrors.bathrooms}
          hint="Leave blank for land."
          placeholder="5"
          keyboardType="numeric"
          style={styles.rowField}
        />
      </View>

      <TextField
        label="Street address"
        value={address}
        onChangeText={setAddress}
        error={fieldErrors.address}
        placeholder="12 Admiralty Way, Lekki Phase 1"
        returnKeyType="next"
      />
      <View style={styles.row}>
        <TextField
          label="City"
          value={city}
          onChangeText={setCity}
          error={fieldErrors.city}
          placeholder="Lagos"
          style={styles.rowField}
        />
        <TextField
          label="State"
          value={state}
          onChangeText={setState}
          error={fieldErrors.state}
          placeholder="Lagos"
          style={styles.rowField}
        />
      </View>
      <TextField
        label="Country"
        value={country}
        onChangeText={setCountry}
        error={fieldErrors.country}
        placeholder="Nigeria"
      />

      <View style={styles.imagesSection}>
        <Text style={styles.groupLabel}>Photo links</Text>
        <Text style={styles.hint}>
          Paste 1 to 10 image web links. The first photo becomes the cover image.
        </Text>
        {images.map((url, index) => (
          <View key={index} style={styles.imageRow}>
            {isValidImageUrl(url) ? (
              <Image source={{ uri: url.trim() }} style={styles.thumb} contentFit="cover" />
            ) : (
              <View style={[styles.thumb, styles.thumbPlaceholder]}>
                <Icon name="image" size={18} color={colors.inkTertiary} />
              </View>
            )}
            <TextInput
              value={url}
              onChangeText={(value) => updateImage(index, value)}
              placeholder="https://images.unsplash.com/…"
              placeholderTextColor={colors.inkTertiary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              accessibilityLabel={`Photo link ${index + 1}`}
              style={styles.imageInput}
            />
            <Pressable
              onPress={() => removeImage(index)}
              accessibilityRole="button"
              accessibilityLabel={`Remove photo link ${index + 1}`}
              hitSlop={8}
              style={styles.removeButton}
            >
              <Icon name="delete" size={16} color={colors.danger} />
            </Pressable>
          </View>
        ))}
        {fieldErrors.images ? <Text style={styles.error}>{fieldErrors.images}</Text> : null}
        <Button
          variant="ghost"
          title="Add photo link"
          icon={<Icon name="add" size={16} color={colors.ink} />}
          disabled={images.length >= MAX_IMAGES}
          onPress={() => setImages((current) => [...current, ''])}
          style={styles.addImageButton}
        />
      </View>

      {formError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{formError}</Text>
        </View>
      ) : null}

      <Button
        title={initial ? 'Save changes' : 'Create property'}
        loading={isSubmitting}
        onPress={() => void submit()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: space[5],
    marginTop: space[6],
  },
  groupLabel: {
    ...textStyles.label,
    color: colors.inkSecondary,
    marginBottom: space[2],
  },
  chipGroup: {
    gap: space[2],
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
  },
  row: {
    flexDirection: 'row',
    gap: space[3],
  },
  rowField: {
    flex: 1,
  },
  hint: {
    ...textStyles.caption,
    color: colors.inkTertiary,
  },
  imagesSection: {
    gap: space[3],
  },
  imageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceSunken,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageInput: {
    flex: 1,
    minHeight: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    paddingHorizontal: space[3],
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  removeButton: {
    // Ghost icon button, same treatment as the search clear button.
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addImageButton: {
    alignSelf: 'flex-start',
  },
  error: {
    ...textStyles.caption,
    color: colors.danger,
  },
  errorBox: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.md,
    padding: space[3],
  },
  errorText: {
    ...textStyles.bodyS,
    color: colors.danger,
  },
});
