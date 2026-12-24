// A suggested place to meet in a city (GET /countries/{code}/cities/{id}/meeting-places)
export type MeetingPlace = {
  id: number;
  // gold_souk, bank_branch or mall
  type: string;
  // Translated (Accept-Language)
  type_label: string;
  name: string;
  // null when the admin set no location
  lat: number | null;
  lng: number | null;
};
