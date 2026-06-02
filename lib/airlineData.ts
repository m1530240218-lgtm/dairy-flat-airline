export type AirportCode = "NZNE" | "YSSY" | "NZRO" | "NZGB" | "NZCI" | "NZTL";

export type Airport = {
  code: AirportCode;
  name: string;
  city: string;
  country: string;
  timezoneLabel: string;
  offsetMinutes: number;
};

export type AircraftCode = "SJ30I" | "SF50-A" | "SF50-B" | "HJET-A" | "HJET-B";

export type Aircraft = {
  code: AircraftCode;
  model: string;
  registration: string;
  capacity: number;
};

export type GeneratedSchedule = {
  flightNumber: string;
  routeKey: string;
  aircraftCode: AircraftCode;
  aircraftModel: string;
  aircraftRegistration: string;
  origin: AirportCode;
  originName: string;
  originCity: string;
  originTimezone: string;
  destination: AirportCode;
  destinationName: string;
  destinationCity: string;
  destinationTimezone: string;
  capacity: number;
  priceNZD: number;
  departureUTC: Date;
  arrivalUTC: Date;
  departureDateLocal: string;
  departureTimeLocal: string;
  departureDisplay: string;
  arrivalDateLocal: string;
  arrivalTimeLocal: string;
  arrivalDisplay: string;
  durationMinutes: number;
  bookings: unknown[];
  createdAt: Date;
};

export const AIRPORTS: Record<AirportCode, Airport> = {
  NZNE: {
    code: "NZNE",
    name: "Dairy Flat Airport",
    city: "Dairy Flat / Auckland",
    country: "New Zealand",
    timezoneLabel: "GMT+12",
    offsetMinutes: 12 * 60,
  },
  YSSY: {
    code: "YSSY",
    name: "Sydney Airport",
    city: "Sydney",
    country: "Australia",
    timezoneLabel: "GMT+10",
    offsetMinutes: 10 * 60,
  },
  NZRO: {
    code: "NZRO",
    name: "Rotorua Airport",
    city: "Rotorua",
    country: "New Zealand",
    timezoneLabel: "GMT+12",
    offsetMinutes: 12 * 60,
  },
  NZGB: {
    code: "NZGB",
    name: "Claris Airport",
    city: "Great Barrier Island",
    country: "New Zealand",
    timezoneLabel: "GMT+12",
    offsetMinutes: 12 * 60,
  },
  NZCI: {
    code: "NZCI",
    name: "Tuuta Airport",
    city: "Chatham Islands",
    country: "New Zealand",
    timezoneLabel: "GMT+12:45",
    offsetMinutes: 12 * 60 + 45,
  },
  NZTL: {
    code: "NZTL",
    name: "Lake Tekapo Airport",
    city: "Lake Tekapo",
    country: "New Zealand",
    timezoneLabel: "GMT+12",
    offsetMinutes: 12 * 60,
  },
};

export const AIRPORT_LIST = Object.values(AIRPORTS);

export const AIRCRAFT: Record<AircraftCode, Aircraft> = {
  SJ30I: {
    code: "SJ30I",
    model: "SyberJet SJ30i",
    registration: "ZK-SJX",
    capacity: 6,
  },
  "SF50-A": {
    code: "SF50-A",
    model: "Cirrus SF50 Vision Jet",
    registration: "ZK-CFA",
    capacity: 4,
  },
  "SF50-B": {
    code: "SF50-B",
    model: "Cirrus SF50 Vision Jet",
    registration: "ZK-CFB",
    capacity: 4,
  },
  "HJET-A": {
    code: "HJET-A",
    model: "HondaJet Elite",
    registration: "ZK-HJA",
    capacity: 5,
  },
  "HJET-B": {
    code: "HJET-B",
    model: "HondaJet Elite",
    registration: "ZK-HJB",
    capacity: 5,
  },
};

export const ROUTE_GUIDANCE = [
  "Sydney prestige service: NZNE → YSSY every Friday morning, return YSSY → NZNE every Sunday afternoon.",
  "Rotorua shuttle: two return services every weekday, Monday to Friday.",
  "Great Barrier / Claris: outbound Monday, Wednesday and Friday; return Tuesday, Thursday and Saturday.",
  "Chatham Islands / Tuuta: outbound Tuesday and Friday; return Wednesday and Saturday.",
  "Lake Tekapo: outbound Monday; return Tuesday.",
];

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function formatYmd(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

function startOfMondayWeek(today = new Date()): Date {
  const plain = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const day = plain.getUTCDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  return addDays(plain, diffToMonday);
}

function localToUtc(dateYmd: string, time: string, offsetMinutes: number): Date {
  const [year, month, day] = dateYmd.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(Date.UTC(year, month - 1, day, hour, minute) - offsetMinutes * 60_000);
}

function utcToLocal(utcDate: Date, offsetMinutes: number): { date: string; time: string } {
  const shifted = new Date(utcDate.getTime() + offsetMinutes * 60_000);
  return {
    date: `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`,
    time: `${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`,
  };
}

function buildLeg(input: {
  flightNumber: string;
  routeKey: string;
  aircraftCode: AircraftCode;
  origin: AirportCode;
  destination: AirportCode;
  date: string;
  departTime: string;
  durationMinutes: number;
  priceNZD: number;
}): GeneratedSchedule {
  const originAirport = AIRPORTS[input.origin];
  const destinationAirport = AIRPORTS[input.destination];
  const aircraft = AIRCRAFT[input.aircraftCode];
  const departureUTC = localToUtc(input.date, input.departTime, originAirport.offsetMinutes);
  const arrivalUTC = addMinutes(departureUTC, input.durationMinutes);
  const arrival = utcToLocal(arrivalUTC, destinationAirport.offsetMinutes);

  return {
    flightNumber: input.flightNumber,
    routeKey: input.routeKey,
    aircraftCode: input.aircraftCode,
    aircraftModel: aircraft.model,
    aircraftRegistration: aircraft.registration,
    origin: input.origin,
    originName: originAirport.name,
    originCity: originAirport.city,
    originTimezone: originAirport.timezoneLabel,
    destination: input.destination,
    destinationName: destinationAirport.name,
    destinationCity: destinationAirport.city,
    destinationTimezone: destinationAirport.timezoneLabel,
    capacity: aircraft.capacity,
    priceNZD: input.priceNZD,
    departureUTC,
    arrivalUTC,
    departureDateLocal: input.date,
    departureTimeLocal: input.departTime,
    departureDisplay: `${input.date} ${input.departTime} ${originAirport.timezoneLabel}`,
    arrivalDateLocal: arrival.date,
    arrivalTimeLocal: arrival.time,
    arrivalDisplay: `${arrival.date} ${arrival.time} ${destinationAirport.timezoneLabel}`,
    durationMinutes: input.durationMinutes,
    bookings: [],
    createdAt: new Date(),
  };
}

export function generateSchedules(weeks = 12, today = new Date()): GeneratedSchedule[] {
  const schedules: GeneratedSchedule[] = [];
  const monday = startOfMondayWeek(today);

  for (let week = 0; week < weeks; week += 1) {
    const base = addDays(monday, week * 7);
    const ymd = (offset: number) => formatYmd(addDays(base, offset));

    // Prestige Sydney service: westbound NZ -> Sydney is set longer than eastbound return.
    schedules.push(
      buildLeg({
        flightNumber: "DF101",
        routeKey: "SYDNEY-PRESTIGE-OUT",
        aircraftCode: "SJ30I",
        origin: "NZNE",
        destination: "YSSY",
        date: ymd(4),
        departTime: "10:00",
        durationMinutes: 225,
        priceNZD: 1450,
      }),
      buildLeg({
        flightNumber: "DF102",
        routeKey: "SYDNEY-PRESTIGE-IN",
        aircraftCode: "SJ30I",
        origin: "YSSY",
        destination: "NZNE",
        date: ymd(6),
        departTime: "15:00",
        durationMinutes: 190,
        priceNZD: 1450,
      }),
    );

    // Rotorua shuttle: two return rotations every weekday.
    for (let day = 0; day <= 4; day += 1) {
      schedules.push(
        buildLeg({
          flightNumber: "DF201",
          routeKey: "ROTORUA-AM-OUT",
          aircraftCode: "SF50-A",
          origin: "NZNE",
          destination: "NZRO",
          date: ymd(day),
          departTime: "07:00",
          durationMinutes: 60,
          priceNZD: 260,
        }),
        buildLeg({
          flightNumber: "DF202",
          routeKey: "ROTORUA-AM-IN",
          aircraftCode: "SF50-A",
          origin: "NZRO",
          destination: "NZNE",
          date: ymd(day),
          departTime: "08:45",
          durationMinutes: 60,
          priceNZD: 260,
        }),
        buildLeg({
          flightNumber: "DF203",
          routeKey: "ROTORUA-PM-OUT",
          aircraftCode: "SF50-A",
          origin: "NZNE",
          destination: "NZRO",
          date: ymd(day),
          departTime: "17:00",
          durationMinutes: 60,
          priceNZD: 260,
        }),
        buildLeg({
          flightNumber: "DF204",
          routeKey: "ROTORUA-PM-IN",
          aircraftCode: "SF50-A",
          origin: "NZRO",
          destination: "NZNE",
          date: ymd(day),
          departTime: "18:45",
          durationMinutes: 60,
          priceNZD: 260,
        }),
      );
    }

    // Great Barrier / Claris service.
    for (const day of [0, 2, 4]) {
      schedules.push(
        buildLeg({
          flightNumber: "DF301",
          routeKey: "GREAT-BARRIER-OUT",
          aircraftCode: "SF50-B",
          origin: "NZNE",
          destination: "NZGB",
          date: ymd(day),
          departTime: "09:30",
          durationMinutes: 40,
          priceNZD: 220,
        }),
      );
    }
    for (const day of [1, 3, 5]) {
      schedules.push(
        buildLeg({
          flightNumber: "DF302",
          routeKey: "GREAT-BARRIER-IN",
          aircraftCode: "SF50-B",
          origin: "NZGB",
          destination: "NZNE",
          date: ymd(day),
          departTime: "10:30",
          durationMinutes: 40,
          priceNZD: 220,
        }),
      );
    }

    // Chatham Islands / Tuuta service. Timezone is GMT+12:45.
    for (const day of [1, 4]) {
      schedules.push(
        buildLeg({
          flightNumber: "DF401",
          routeKey: "CHATHAM-OUT",
          aircraftCode: "HJET-A",
          origin: "NZNE",
          destination: "NZCI",
          date: ymd(day),
          departTime: "09:00",
          durationMinutes: 135,
          priceNZD: 790,
        }),
      );
    }
    for (const day of [2, 5]) {
      schedules.push(
        buildLeg({
          flightNumber: "DF402",
          routeKey: "CHATHAM-IN",
          aircraftCode: "HJET-A",
          origin: "NZCI",
          destination: "NZNE",
          date: ymd(day),
          departTime: "09:30",
          durationMinutes: 165,
          priceNZD: 790,
        }),
      );
    }

    // Lake Tekapo service.
    schedules.push(
      buildLeg({
        flightNumber: "DF501",
        routeKey: "TEKAPO-OUT",
        aircraftCode: "HJET-B",
        origin: "NZNE",
        destination: "NZTL",
        date: ymd(0),
        departTime: "10:00",
        durationMinutes: 100,
        priceNZD: 520,
      }),
      buildLeg({
        flightNumber: "DF502",
        routeKey: "TEKAPO-IN",
        aircraftCode: "HJET-B",
        origin: "NZTL",
        destination: "NZNE",
        date: ymd(1),
        departTime: "14:00",
        durationMinutes: 100,
        priceNZD: 520,
      }),
    );
  }

  return schedules.sort((a, b) => a.departureUTC.getTime() - b.departureUTC.getTime());
}

export function minutesToText(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}
