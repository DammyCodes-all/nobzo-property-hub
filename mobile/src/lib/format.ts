// Display formatting. Money is stored as integer minor units (kobo) —
// the API never returns a display string, so formatting lives here.

import type { ListingType, PropertyType } from './api';

export function formatPrice(priceMinor: number, currency = 'NGN'): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(priceMinor / 100);
}

const SQM_PER_PLOT = 600; // standard Nigerian plot
const SQM_PER_ACRE = 4046.86;

function trimNumber(value: number, digits: number): string {
  return Number(value.toFixed(digits)).toString();
}

/**
 * Land displays in local units (plots, then acres at an acre+); buildings
 * stay in square metres, as they are marketed. (Server stores m² in areaSqm.)
 */
export function formatArea(areaSqm: number, propertyType?: PropertyType): string {
  if (propertyType === 'LAND') {
    if (areaSqm >= SQM_PER_ACRE) {
      const acres = areaSqm / SQM_PER_ACRE;
      return `${trimNumber(acres, 2)} ${acres === 1 ? 'acre' : 'acres'}`;
    }
    const plots = areaSqm / SQM_PER_PLOT;
    return `${trimNumber(plots, 1)} ${plots === 1 ? 'plot' : 'plots'}`;
  }
  return `${areaSqm} m²`;
}

export function propertyTypeLabel(type: PropertyType): string {
  switch (type) {
    case 'APARTMENT':
      return 'Apartment';
    case 'HOUSE':
      return 'House';
    case 'DUPLEX':
      return 'Duplex';
    case 'LAND':
      return 'Land';
    case 'COMMERCIAL':
      return 'Commercial';
  }
}

export function listingTypeLabel(type: ListingType): string {
  return type === 'SALE' ? 'For sale' : 'For rent';
}

/** Short human label for the detail sheet footer ("Listed 2 days ago"). */
export function relativeListed(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const days = Math.floor(diffMs / 86_400_000);
  if (Number.isNaN(days) || days < 1) {
    return 'Listed today';
  }
  if (days === 1) {
    return 'Listed yesterday';
  }
  if (days < 30) {
    return `Listed ${days} days ago`;
  }
  return 'Listed over a month ago';
}
