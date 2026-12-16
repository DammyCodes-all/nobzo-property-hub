import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { getProperty, listProperties, type PropertyType } from '@/lib/api';

export const LIST_PAGE_SIZE = 12;

export interface PropertiesListParams {
  q?: string;
  propertyType?: PropertyType;
}

/** Available homes only — the public app never lists rented/sold properties. */
export function usePropertiesList(params: PropertiesListParams) {
  return useInfiniteQuery({
    queryKey: ['properties', params.q ?? '', params.propertyType ?? 'ALL'],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      listProperties({
        page: pageParam,
        limit: LIST_PAGE_SIZE,
        status: 'AVAILABLE',
        q: params.q || undefined,
        propertyType: params.propertyType,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.meta.hasNextPage ? lastPage.meta.page + 1 : undefined,
  });
}

export function useProperty(id: string | undefined) {
  return useQuery({
    queryKey: ['property', id],
    queryFn: () => getProperty(id as string),
    enabled: !!id,
  });
}
