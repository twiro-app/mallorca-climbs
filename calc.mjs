import { averageGrade } from "./climbs.mjs";

// Standard steady-state cycling model (Martin et al., 1998), without wind.
const GRAVITY = 9.81;
const ROLLING = 0.005; // road tyres on normal asphalt
const DRAG_AREA = 0.35; // m², sitting up on a road bike
const AIR = 1.15; // kg/m³, a warm day at medium height
const DRIVETRAIN_LOSS = 0.03;
const WHEEL = 2.1; // metres per turn, 700C road wheel
const KIT = 2; // kg: clothes, shoes, water

/** Speed in m/s at a steady power on a slope. */
export function speedAt({ watts, mass, grade }) {
  const angle = Math.atan(grade);
  const push = mass * GRAVITY * (Math.sin(angle) + ROLLING * Math.cos(angle));
  const available = watts * (1 - DRIVETRAIN_LOSS);
  let low = 0;
  let high = 40;
  for (let i = 0; i < 60; i++) {
    const v = (low + high) / 2;
    if (push * v + 0.5 * AIR * DRAG_AREA * v ** 3 > available) high = v;
    else low = v;
  }
  return low;
}

export const cadenceAt = (speed, ring, cog) => (speed / WHEEL / (ring / cog)) * 60;

const COGS = [25, 28, 30, 32, 34, 36, 40, 42, 46, 50];
export const COMFORTABLE = 70;
const HARD = 55;

/** The smallest cog that gives a comfortable cadence with this chainring, or null. */
export function cogFor(speed, ring) {
  return COGS.find((cog) => cadenceAt(speed, ring, cog) >= COMFORTABLE) ?? null;
}

export function plan({ climb, riderKg, bikeKg, watts, ring, cog }) {
  const mass = riderKg + bikeKg + KIT;
  const speed = speedAt({ watts, mass, grade: averageGrade(climb) });
  const rampSpeed = speedAt({ watts, mass, grade: climb.ramp / 100 });
  const cadence = cadenceAt(speed, ring, cog);
  return {
    minutes: (climb.km * 1000) / speed / 60,
    kmh: speed * 3.6,
    cadence,
    rampCadence: cadenceAt(rampSpeed, ring, cog),
    verdict: cadence >= COMFORTABLE ? "good" : cadence >= HARD ? "hard" : "tooHard",
    betterCog: cadence >= COMFORTABLE ? null : cogFor(speed, ring),
  };
}

export function formatTime(minutes) {
  const total = Math.round(minutes);
  const h = Math.floor(total / 60);
  return h ? `${h} h ${String(total % 60).padStart(2, "0")} min` : `${total} min`;
}
