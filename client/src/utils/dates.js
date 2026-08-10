export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function formatMonthLabel(year, month) {
  return `${MONTH_NAMES[month - 1].slice(0, 3)} ${year}`;
}
