// Length and gain: published guides, checked against OpenStreetMap and open elevation data.
// `ramp` is the steepest short section, from one guide, so treat it as approximate.
export const CLIMBS = [
  { id: "sa-calobra", name: "Sa Calobra", from: "the port of Sa Calobra", km: 10, gain: 670, ramp: 10 },
  { id: "puig-major", name: "Puig Major", from: "Sóller", km: 14.5, gain: 850, ramp: 10 },
  { id: "coll-de-soller", name: "Coll de Sóller", from: "Sóller", km: 7.7, gain: 440, ramp: 8 },
  { id: "sa-batalla", name: "Coll de sa Batalla", from: "Caimari", km: 7.8, gain: 387, ramp: 10 },
  { id: "femenia", name: "Coll de Femenia", from: "the Pollença side", km: 7.7, gain: 425, ramp: 11 },
  { id: "coll-d-honor", name: "Coll d'Honor", from: "Bunyola", km: 6.1, gain: 340, ramp: 9 },
  { id: "sant-salvador", name: "Sant Salvador", from: "Felanitx", km: 5, gain: 340, ramp: 11 },
  { id: "randa", name: "Puig de Randa", from: "Randa", km: 4.8, gain: 254, ramp: 9 },
];

export const averageGrade = (climb) => climb.gain / (climb.km * 1000);
