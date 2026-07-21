const moneyFmt = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const dateTimeFmt = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Format VND for catalog / admin. */
export function formatMoneyVnd(amount: number): string {
  return moneyFmt.format(amount);
}

/** Parse a whole-number VND input that may contain Vietnamese separators. */
export function parseMoneyVndInput(value: string): number | null {
  const normalized = value.trim().replace(/[.,\s]/g, "");
  if (!/^\d+$/.test(normalized)) return null;
  const amount = Number(normalized);
  return Number.isSafeInteger(amount) && amount >= 0 ? amount : null;
}

/** Format timestamp as dd/MM/yyyy HH:mm (Asia/Ho_Chi_Minh). */
export function formatDateTimeVi(iso: string): string {
  try {
    return dateTimeFmt.format(new Date(iso));
  } catch {
    return iso;
  }
}
