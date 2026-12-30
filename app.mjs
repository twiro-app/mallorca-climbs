import { averageGrade, CLIMBS } from "./climbs.mjs";
import { formatTime, plan } from "./calc.mjs";

const $ = (id) => document.getElementById(id);
const form = $("form");
const FIELDS = ["climb", "rider", "bike", "fitness", "watts", "ring", "cog"];

for (const c of CLIMBS) $("climb").add(new Option(`${c.name}, from ${c.from}`, c.id));

// The inputs live in the address, so a result can be shared. Unknown values are ignored.
const shared = new URLSearchParams(location.hash.slice(1));
for (const id of FIELDS) {
  const value = shared.get(id);
  const el = $(id);
  if (value === null) continue;
  if (el instanceof HTMLSelectElement) {
    if ([...el.options].some((o) => o.value === value)) el.value = value;
  } else if (/^\d{1,3}(\.\d)?$/.test(value)) el.value = value;
}

const VERDICTS = {
  good: () => ["These gears suit you", "You can keep turning the pedals at a comfortable speed."],
  hard: (r, ring) => [
    "Possible, but hard on the legs",
    r.betterCog
      ? `Ask the rental for a ${r.betterCog}-tooth largest cog with your ${ring}-tooth chainring.`
      : "Ask the rental for a smaller chainring as well as a larger cog.",
  ],
  tooHard: (r, ring) => [
    "These gears are too hard for this climb",
    r.betterCog
      ? `Ask the rental for a ${r.betterCog}-tooth largest cog with your ${ring}-tooth chainring, or consider an e-bike.`
      : "Ask the rental for a smaller chainring and a larger cog, or consider an e-bike.",
  ],
};

function update() {
  const own = $("fitness").value === "own";
  $("watts-field").hidden = !own;
  $("watts").disabled = !own;
  const ok = form.checkValidity();
  $("result").hidden = !ok;
  $("invalid").hidden = ok;
  if (!ok) return;

  const climb = CLIMBS.find((c) => c.id === $("climb").value);
  const riderKg = Number($("rider").value);
  const watts = own ? Number($("watts").value) : Number($("fitness").value) * riderKg;
  const ring = Number($("ring").value);
  const r = plan({ climb, riderKg, bikeKg: Number($("bike").value), watts, ring, cog: Number($("cog").value) });

  $("climb-facts").textContent =
    `${climb.km} km, ${climb.gain} m up, ${(averageGrade(climb) * 100).toFixed(1)}% on average, short ramps of about ${climb.ramp}%`;
  $("time").textContent = formatTime(r.minutes);
  $("speed").textContent = `${r.kmh.toFixed(1)} km/h`;
  $("cadence").textContent = `${Math.round(r.cadence)} rpm`;
  $("ramp").textContent = `${Math.round(r.rampCadence)} rpm`;
  $("power").textContent = `At a steady ${Math.round(watts)} watts, without wind or stops.`;
  const [title, text] = VERDICTS[r.verdict](r, ring);
  $("verdict").dataset.level = r.verdict;
  $("verdict-title").textContent = title;
  $("verdict-text").textContent = text;

  const state = new URLSearchParams(FIELDS.filter((id) => id !== "watts" || own).map((id) => [id, $(id).value]));
  history.replaceState(null, "", `#${state}`);
}

form.addEventListener("input", update);
form.addEventListener("submit", (e) => e.preventDefault());
update();
