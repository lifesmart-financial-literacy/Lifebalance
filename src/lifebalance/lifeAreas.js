/**
 * Canonical life areas for the Life Balance journey.
 *
 * Advice, scores and the snapshot all key off `id`. Display copy lives in
 * `label` and can change without breaking the advice lookup.
 */
export const LIFE_AREAS = [
  { id: 'health', label: 'Health & Well-being' },
  { id: 'family', label: 'Family & Connections' },
  { id: 'career', label: 'Career & Income' },
  { id: 'lifestyle', label: 'Lifestyle, Spending & Fun' },
  { id: 'housing', label: 'Housing, Safety & Security' },
  { id: 'giving', label: 'Giving & Contribution' },
  { id: 'growth', label: 'Personal Growth & Purpose' },
];

const AREA_BY_ID = Object.fromEntries(LIFE_AREAS.map((area) => [area.id, area]));

export function getLifeArea(id) {
  return AREA_BY_ID[id] || null;
}

/**
 * Merge page-specific prompt/icon metadata onto the shared areas, in order.
 * Throws if a page forgets an area, so a typo cannot silently drop advice later.
 */
export function areasWith(metaById) {
  return LIFE_AREAS.map((area) => {
    const meta = metaById[area.id];
    if (!meta) {
      throw new Error(`Missing page metadata for life area "${area.id}"`);
    }
    return { ...area, ...meta };
  });
}
