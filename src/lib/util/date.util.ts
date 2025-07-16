export const formatDate = (
  date: Date | null,
  options?: { seperator?: string },
) => {
  if (!date) return '';

  const seperator = options?.seperator ?? '-';

  const y = date.getFullYear();
  const M = (date.getMonth() + 1 + '').padStart(2, '0');
  const d = (date.getDate() + '').padStart(2, '0');

  return `${y}${seperator}${M}${seperator}${d}`;
};
