export function toDateInputValue(date) {
  return new Date(date).toISOString().slice(0, 10);
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
