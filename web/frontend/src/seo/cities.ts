// Cities that get prerendered daily panchang pages. All in India (IST, UTC+5:30).
// Coordinates are city-centre, rounded to 2 decimals (~1 km) — plenty for
// sunrise/sunset and tithi timings.
export interface City {
  slug: string;
  name: string;
  state: string;
  lat: number;
  lon: number;
}

export const CITIES: City[] = [
  { slug: 'delhi', name: 'New Delhi', state: 'Delhi', lat: 28.61, lon: 77.21 },
  { slug: 'mumbai', name: 'Mumbai', state: 'Maharashtra', lat: 19.08, lon: 72.88 },
  { slug: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', lat: 12.97, lon: 77.59 },
  { slug: 'kolkata', name: 'Kolkata', state: 'West Bengal', lat: 22.57, lon: 88.36 },
  { slug: 'chennai', name: 'Chennai', state: 'Tamil Nadu', lat: 13.08, lon: 80.27 },
  { slug: 'hyderabad', name: 'Hyderabad', state: 'Telangana', lat: 17.39, lon: 78.49 },
  { slug: 'pune', name: 'Pune', state: 'Maharashtra', lat: 18.52, lon: 73.86 },
  { slug: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', lat: 23.02, lon: 72.57 },
  { slug: 'jaipur', name: 'Jaipur', state: 'Rajasthan', lat: 26.91, lon: 75.79 },
  { slug: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.85, lon: 80.95 },
  { slug: 'varanasi', name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.32, lon: 82.99 },
  { slug: 'patna', name: 'Patna', state: 'Bihar', lat: 25.59, lon: 85.14 },
  { slug: 'bhopal', name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.26, lon: 77.41 },
  { slug: 'indore', name: 'Indore', state: 'Madhya Pradesh', lat: 22.72, lon: 75.86 },
  { slug: 'chandigarh', name: 'Chandigarh', state: 'Chandigarh', lat: 30.73, lon: 76.78 },
  { slug: 'surat', name: 'Surat', state: 'Gujarat', lat: 21.17, lon: 72.83 },
  { slug: 'nagpur', name: 'Nagpur', state: 'Maharashtra', lat: 21.15, lon: 79.09 },
  { slug: 'kochi', name: 'Kochi', state: 'Kerala', lat: 9.93, lon: 76.27 },
  { slug: 'guwahati', name: 'Guwahati', state: 'Assam', lat: 26.14, lon: 91.74 },
  { slug: 'ujjain', name: 'Ujjain', state: 'Madhya Pradesh', lat: 23.18, lon: 75.78 },
];

export const CITY_BY_SLUG = new Map(CITIES.map(c => [c.slug, c]));
