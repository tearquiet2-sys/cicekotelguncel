const STORAGE_KEY = "cicek_reservations";

export function getReservations() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function setReservations(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function saveReservation(rec) {
  const list = getReservations();
  list.push(rec);
  setReservations(list);
}
