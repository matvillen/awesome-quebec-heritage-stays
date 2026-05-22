const cadFormatter = new Intl.NumberFormat("fr-CA", {
  style: "currency",
  currency: "CAD",
  minimumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("fr-CA");

const dateFormatter = new Intl.DateTimeFormat("fr-CA", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const dateLongFormatter = new Intl.DateTimeFormat("fr-CA", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});

export function formatCAD(value: number): string {
  return cadFormatter.format(value);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatDate(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return dateFormatter.format(date);
}

export function formatDateLong(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return dateLongFormatter.format(date);
}

export function nightsBetween(checkIn: Date | string, checkOut: Date | string): number {
  const a = typeof checkIn === "string" ? new Date(checkIn) : checkIn;
  const b = typeof checkOut === "string" ? new Date(checkOut) : checkOut;
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24)));
}

export const TPS_RATE = 0.05;
export const TVQ_RATE = 0.09975;
export const TAX_RATE = TPS_RATE + TVQ_RATE;
