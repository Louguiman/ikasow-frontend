/**
 * Property option lists for the admin forms.
 *
 * These carry the backend's enum *values* with French labels. The previous
 * option lists (src/lib/api/properties.ts) used the label as the value —
 * `"À Vendre"`, `"Appartement"` — which are not `PropertyStatus` or
 * `PropertyType` members, so every save was rejected by the enum validator.
 *
 * Mirrors:
 *   PropertyType     src/properties/entities/property.entity.ts
 *   PropertyOperation src/properties/entities/property.entity.ts
 */

export interface PropertyOption {
  label: string;
  value: string;
}

/** `PropertyType` */
export const PROPERTY_TYPE_OPTIONS: PropertyOption[] = [
  { label: 'Appartement', value: 'apartment' },
  { label: 'Maison', value: 'house' },
  { label: 'Villa', value: 'villa' },
  { label: 'Bureau', value: 'office' },
  { label: 'Local commercial', value: 'commercial' },
  { label: 'Terrain', value: 'land' },
];

/** `PropertyOperation` */
export const PROPERTY_OPERATION_OPTIONS: PropertyOption[] = [
  { label: 'Vente', value: 'sale' },
  { label: 'Location', value: 'rent' },
  { label: 'Location saisonnière', value: 'lease' },
];

/**
 * `PropertyStatus` is not offered as a form field on purpose: it is not part of
 * CreatePropertyDto/UpdatePropertyDto. It moves through
 * `PATCH /properties/:id/publish` and `/unpublish`.
 */
export const PROPERTY_STATUS_OPTIONS: PropertyOption[] = [
  { label: 'Brouillon', value: 'draft' },
  { label: 'Publié', value: 'published' },
  { label: 'Loué', value: 'rented' },
  { label: 'Vendu', value: 'sold' },
];

export const PROPERTY_STATUS_LABELS: Record<string, string> =
  Object.fromEntries(
    PROPERTY_STATUS_OPTIONS.map((option) => [option.value, option.label]),
  );
