function formatWithSpacedSymbol(amount, currency, options = {}) {
  const parts = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    ...options,
  }).formatToParts(amount ?? 0);
  return parts
    .map((part) => (part.type === "currency" ? `${part.value} ` : part.value))
    .join("");
}

export function formatCurrency(amount, currency = "USD") {
  return formatWithSpacedSymbol(amount, currency);
}

export function formatCompactCurrency(amount, currency = "USD") {
  return formatWithSpacedSymbol(amount, currency, {
    notation: "compact",
    maximumFractionDigits: 1,
  });
}
