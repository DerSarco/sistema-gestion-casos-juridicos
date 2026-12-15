export const CHILE_TIME_ZONE = "America/Santiago";

type DateTimeParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function partsInTimeZone(date: Date, timeZone: string): DateTimeParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
    hour: value("hour"),
    minute: value("minute"),
    second: value("second"),
  };
}

function offsetAt(date: Date, timeZone: string): number {
  const parts = partsInTimeZone(date, timeZone);
  return (
    Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
    ) - date.getTime()
  );
}

export function parseChileDateTime(value: string): Date {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(
      value,
    );
  if (!match) throw new Error("Ingresa una fecha y hora válidas.");
  const requested: DateTimeParts = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
    second: Number(match[6] ?? 0),
  };
  const utcWallTime = Date.UTC(
    requested.year,
    requested.month - 1,
    requested.day,
    requested.hour,
    requested.minute,
    requested.second,
  );
  let result = new Date(utcWallTime);
  result = new Date(utcWallTime - offsetAt(result, CHILE_TIME_ZONE));
  result = new Date(utcWallTime - offsetAt(result, CHILE_TIME_ZONE));

  const actual = partsInTimeZone(result, CHILE_TIME_ZONE);
  if (Object.keys(requested).some((key) => actual[key as keyof DateTimeParts] !== requested[key as keyof DateTimeParts])) {
    throw new Error("La fecha y hora no existe en la zona horaria de Chile.");
  }
  return result;
}

export function chileDateTimeFromDisplay(
  displayDate: string,
  displayTime: string,
): string {
  const dateMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(
    displayDate.trim(),
  );
  if (!dateMatch)
    throw new Error("Ingresa la fecha en formato DD/MM/AAAA.");

  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(
    displayTime.trim(),
  );
  if (!timeMatch)
    throw new Error("Ingresa la hora en formato HH:mm.");

  const [, day, month, year] = dateMatch;
  const [, hour, minute] = timeMatch;
  const localDateTime = `${year}-${month}-${day}T${hour}:${minute}`;

  try {
    parseChileDateTime(localDateTime);
  } catch {
    throw new Error("La fecha y hora ingresadas no existen en Chile.");
  }

  return localDateTime;
}

export function formatChileDateTime(value: string | Date): string {
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: CHILE_TIME_ZONE,
  }).format(typeof value === "string" ? new Date(value) : value);
}
