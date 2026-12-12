// Multi-language support for the Panchang card + share poster. The API returns
// the fixed classical terms (weekday, rashi, nakshatra, tithi, yoga, karana…)
// in English; these tables give their standard names in each of the site's
// six languages. Hindi's tables already live in panchangHindi.ts and are
// reused here, so this file only adds Marathi, Bengali, Tamil and Telugu.
import {
  HINDI_WEEKDAY, HINDI_RASHI, HINDI_NAKSHATRA, HINDI_TITHI, HINDI_YOGA, HINDI_KARANA, HINDI_PLANET, PAKSHA_HI,
  dayDelta, istDateKey, toIstDate, hindiTime24,
} from './panchangHindi';
import { panchangText } from './panchangText';

export type PanchangLang = 'en' | 'hi' | 'mr' | 'bn' | 'ta' | 'te';

export const PANCHANG_LANGS: { code: PanchangLang; label: string; locale: string }[] = [
  { code: 'en', label: 'English', locale: 'en-IN' },
  { code: 'hi', label: 'हिंदी', locale: 'hi-IN' },
  { code: 'mr', label: 'मराठी', locale: 'mr-IN' },
  { code: 'bn', label: 'বাংলা', locale: 'bn-IN' },
  { code: 'ta', label: 'தமிழ்', locale: 'ta-IN' },
  { code: 'te', label: 'తెలుగు', locale: 'te-IN' },
];

export function panchangLocale(lang: PanchangLang): string {
  return PANCHANG_LANGS.find(l => l.code === lang)?.locale ?? 'en-IN';
}

export function toPanchangLang(code: string): PanchangLang {
  return PANCHANG_LANGS.some(l => l.code === code) ? (code as PanchangLang) : 'en';
}

export type NameKind = 'weekday' | 'rashi' | 'nakshatra' | 'tithi' | 'yoga' | 'karana' | 'planet' | 'paksha' | 'maas' | 'ritu';
type Tables = Record<NameKind, Record<string, string>>;

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const RASHIS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
  'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula',
  'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];
const TITHIS = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Amavasya',
];
const YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shoola', 'Ganda',
  'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva',
  'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];
const KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti', 'Kimstughna', 'Shakuni', 'Chatushpada', 'Naga'];
const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'rahu', 'ketu', 'asc'];
const PAKSHAS = ['Shukla', 'Krishna'];
const MAAS = [
  'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika',
  'Margashirsha', 'Pausha', 'Magha', 'Phalguna',
];
const RITUS = ['Vasanta', 'Grishma', 'Varsha', 'Sharad', 'Hemanta', 'Shishira'];

// Builds a lookup from a key list and a space-free, "|"-separated value list —
// keeps each language to one compact line per kind instead of 100+ key/value pairs.
const zip = (keys: string[], values: string): Record<string, string> => {
  const v = values.split('|');
  return Object.fromEntries(keys.map((k, i) => [k, v[i] ?? k]));
};

const MR: Tables = {
  weekday: zip(WEEKDAYS, 'रविवार|सोमवार|मंगळवार|बुधवार|गुरुवार|शुक्रवार|शनिवार'),
  rashi: zip(RASHIS, 'मेष|वृषभ|मिथुन|कर्क|सिंह|कन्या|तूळ|वृश्चिक|धनु|मकर|कुंभ|मीन'),
  nakshatra: zip(NAKSHATRAS, 'अश्विनी|भरणी|कृत्तिका|रोहिणी|मृगशीर्ष|आर्द्रा|पुनर्वसू|पुष्य|आश्लेषा|मघा|पूर्वा फाल्गुनी|उत्तरा फाल्गुनी|हस्त|चित्रा|स्वाती|विशाखा|अनुराधा|ज्येष्ठा|मूळ|पूर्वाषाढा|उत्तराषाढा|श्रवण|धनिष्ठा|शततारका|पूर्वाभाद्रपदा|उत्तराभाद्रपदा|रेवती'),
  tithi: zip(TITHIS, 'प्रतिपदा|द्वितीया|तृतीया|चतुर्थी|पंचमी|षष्ठी|सप्तमी|अष्टमी|नवमी|दशमी|एकादशी|द्वादशी|त्रयोदशी|चतुर्दशी|पौर्णिमा|अमावस्या'),
  yoga: zip(YOGAS, 'विष्कंभ|प्रीती|आयुष्मान|सौभाग्य|शोभन|अतिगंड|सुकर्मा|धृती|शूल|गंड|वृद्धी|ध्रुव|व्याघात|हर्षण|वज्र|सिद्धी|व्यतीपात|वरीयान|परिघ|शिव|सिद्ध|साध्य|शुभ|शुक्ल|ब्रह्म|इंद्र|वैधृती'),
  karana: zip(KARANAS, 'बव|बालव|कौलव|तैतिल|गर|वणिज|विष्टी (भद्रा)|किंस्तुघ्न|शकुनी|चतुष्पाद|नाग'),
  planet: zip(PLANETS, 'सूर्य|चंद्र|बुध|शुक्र|मंगळ|गुरू|शनी|युरेनस|नेपच्यून|प्लुटो|राहू|केतू|लग्न'),
  paksha: zip(PAKSHAS, 'शुक्ल|कृष्ण'),
  maas: zip(MAAS, 'चैत्र|वैशाख|ज्येष्ठ|आषाढ|श्रावण|भाद्रपद|आश्विन|कार्तिक|मार्गशीर्ष|पौष|माघ|फाल्गुन'),
  ritu: zip(RITUS, 'वसंत|ग्रीष्म|वर्षा|शरद|हेमंत|शिशिर'),
};

const BN: Tables = {
  weekday: zip(WEEKDAYS, 'রবিবার|সোমবার|মঙ্গলবার|বুধবার|বৃহস্পতিবার|শুক্রবার|শনিবার'),
  rashi: zip(RASHIS, 'মেষ|বৃষ|মিথুন|কর্কট|সিংহ|কন্যা|তুলা|বৃশ্চিক|ধনু|মকর|কুম্ভ|মীন'),
  nakshatra: zip(NAKSHATRAS, 'অশ্বিনী|ভরণী|কৃত্তিকা|রোহিণী|মৃগশিরা|আর্দ্রা|পুনর্বসু|পুষ্যা|অশ্লেষা|মঘা|পূর্বফাল্গুনী|উত্তরফাল্গুনী|হস্তা|চিত্রা|স্বাতী|বিশাখা|অনুরাধা|জ্যেষ্ঠা|মূলা|পূর্বাষাঢ়া|উত্তরাষাঢ়া|শ্রবণা|ধনিষ্ঠা|শতভিষা|পূর্বভাদ্রপদ|উত্তরভাদ্রপদ|রেবতী'),
  tithi: zip(TITHIS, 'প্রতিপদ|দ্বিতীয়া|তৃতীয়া|চতুর্থী|পঞ্চমী|ষষ্ঠী|সপ্তমী|অষ্টমী|নবমী|দশমী|একাদশী|দ্বাদশী|ত্রয়োদশী|চতুর্দশী|পূর্ণিমা|অমাবস্যা'),
  yoga: zip(YOGAS, 'বিষ্কম্ভ|প্রীতি|আয়ুষ্মান|সৌভাগ্য|শোভন|অতিগণ্ড|সুকর্মা|ধৃতি|শূল|গণ্ড|বৃদ্ধি|ধ্রুব|ব্যাঘাত|হর্ষণ|বজ্র|সিদ্ধি|ব্যতীপাত|বরীয়ান|পরিঘ|শিব|সিদ্ধ|সাধ্য|শুভ|শুক্ল|ব্রহ্ম|ইন্দ্র|বৈধৃতি'),
  karana: zip(KARANAS, 'বব|বালব|কৌলব|তৈতিল|গর|বণিজ|বিষ্টি (ভদ্রা)|কিংস্তুঘ্ন|শকুনি|চতুষ্পদ|নাগ'),
  planet: zip(PLANETS, 'সূর্য|চন্দ্র|বুধ|শুক্র|মঙ্গল|বৃহস্পতি|শনি|ইউরেনাস|নেপচুন|প্লুটো|রাহু|কেতু|লগ্ন'),
  paksha: zip(PAKSHAS, 'শুক্ল|কৃষ্ণ'),
  maas: zip(MAAS, 'চৈত্র|বৈশাখ|জ্যৈষ্ঠ|আষাঢ়|শ্রাবণ|ভাদ্র|আশ্বিন|কার্তিক|অগ্রহায়ণ|পৌষ|মাঘ|ফাল্গুন'),
  ritu: zip(RITUS, 'বসন্ত|গ্রীষ্ম|বর্ষা|শরৎ|হেমন্ত|শীত'),
};

const TA: Tables = {
  weekday: zip(WEEKDAYS, 'ஞாயிறு|திங்கள்|செவ்வாய்|புதன்|வியாழன்|வெள்ளி|சனி'),
  rashi: zip(RASHIS, 'மேஷம்|ரிஷபம்|மிதுனம்|கடகம்|சிம்மம்|கன்னி|துலாம்|விருச்சிகம்|தனுசு|மகரம்|கும்பம்|மீனம்'),
  nakshatra: zip(NAKSHATRAS, 'அசுவினி|பரணி|கார்த்திகை|ரோகிணி|மிருகசீரிடம்|திருவாதிரை|புனர்பூசம்|பூசம்|ஆயில்யம்|மகம்|பூரம்|உத்திரம்|அஸ்தம்|சித்திரை|சுவாதி|விசாகம்|அனுஷம்|கேட்டை|மூலம்|பூராடம்|உத்திராடம்|திருவோணம்|அவிட்டம்|சதயம்|பூரட்டாதி|உத்திரட்டாதி|ரேவதி'),
  tithi: zip(TITHIS, 'பிரதமை|துவிதியை|திருதியை|சதுர்த்தி|பஞ்சமி|சஷ்டி|சப்தமி|அஷ்டமி|நவமி|தசமி|ஏகாதசி|துவாதசி|திரயோதசி|சதுர்த்தசி|பௌர்ணமி|அமாவாசை'),
  yoga: zip(YOGAS, 'விஷ்கம்பம்|பிரீதி|ஆயுஷ்மான்|சௌபாக்கியம்|சோபனம்|அதிகண்டம்|சுகர்மம்|திருதி|சூலம்|கண்டம்|விருத்தி|துருவம்|வியாகாதம்|ஹர்ஷணம்|வஜ்ரம்|சித்தி|வியதீபாதம்|வரீயான்|பரிகம்|சிவம்|சித்தம்|சாத்தியம்|சுபம்|சுக்லம்|பிரம்மம்|இந்திரம்|வைதிருதி'),
  karana: zip(KARANAS, 'பவம்|பாலவம்|கௌலவம்|தைதுலம்|கரசை|வணிசை|விஷ்டி (பத்ரா)|கிம்ஸ்துக்னம்|சகுனி|சதுஷ்பாதம்|நாகவம்'),
  planet: zip(PLANETS, 'சூரியன்|சந்திரன்|புதன்|சுக்கிரன்|செவ்வாய்|குரு|சனி|யுரேனஸ்|நெப்டியூன்|புளூட்டோ|ராகு|கேது|லக்னம்'),
  paksha: zip(PAKSHAS, 'வளர்பிறை|தேய்பிறை'),
  maas: zip(MAAS, 'சைத்ரம்|வைகாசி|ஆனி|ஆடி|ஆவணி|புரட்டாசி|ஐப்பசி|கார்த்திகை|மார்கழி|தை|மாசி|பங்குனி'),
  ritu: zip(RITUS, 'வசந்தம்|கிரீஷ்மம்|வர்ஷம்|சரத்|ஹேமந்தம்|சிசிரம்'),
};

const TE: Tables = {
  weekday: zip(WEEKDAYS, 'ఆదివారం|సోమవారం|మంగళవారం|బుధవారం|గురువారం|శుక్రవారం|శనివారం'),
  rashi: zip(RASHIS, 'మేషం|వృషభం|మిథునం|కర్కాటకం|సింహం|కన్య|తుల|వృశ్చికం|ధనుస్సు|మకరం|కుంభం|మీనం'),
  nakshatra: zip(NAKSHATRAS, 'అశ్విని|భరణి|కృత్తిక|రోహిణి|మృగశిర|ఆర్ద్ర|పునర్వసు|పుష్యమి|ఆశ్లేష|మఖ|పూర్వ ఫల్గుణి|ఉత్తర ఫల్గుణి|హస్త|చిత్త|స్వాతి|విశాఖ|అనూరాధ|జ్యేష్ఠ|మూల|పూర్వాషాఢ|ఉత్తరాషాఢ|శ్రవణం|ధనిష్ఠ|శతభిషం|పూర్వాభాద్ర|ఉత్తరాభాద్ర|రేవతి'),
  tithi: zip(TITHIS, 'పాడ్యమి|విదియ|తదియ|చవితి|పంచమి|షష్ఠి|సప్తమి|అష్టమి|నవమి|దశమి|ఏకాదశి|ద్వాదశి|త్రయోదశి|చతుర్దశి|పౌర్ణమి|అమావాస్య'),
  yoga: zip(YOGAS, 'విష్కంభం|ప్రీతి|ఆయుష్మాన్|సౌభాగ్యం|శోభనం|అతిగండం|సుకర్మ|ధృతి|శూలం|గండం|వృద్ధి|ధ్రువం|వ్యాఘాతం|హర్షణం|వజ్రం|సిద్ధి|వ్యతీపాతం|వరీయాన్|పరిఘం|శివం|సిద్ధం|సాధ్యం|శుభం|శుక్లం|బ్రహ్మం|ఐంద్రం|వైధృతి'),
  karana: zip(KARANAS, 'బవ|బాలవ|కౌలవ|తైతుల|గరజ|వణిజ|విష్టి (భద్ర)|కింస్తుఘ్న|శకుని|చతుష్పాద|నాగవ'),
  planet: zip(PLANETS, 'సూర్యుడు|చంద్రుడు|బుధుడు|శుక్రుడు|కుజుడు|గురుడు|శని|యురేనస్|నెప్ట్యూన్|ప్లూటో|రాహువు|కేతువు|లగ్నం'),
  paksha: zip(PAKSHAS, 'శుక్ల|కృష్ణ'),
  maas: zip(MAAS, 'చైత్రం|వైశాఖం|జ్యేష్ఠం|ఆషాఢం|శ్రావణం|భాద్రపదం|ఆశ్వయుజం|కార్తీకం|మార్గశిరం|పుష్యం|మాఘం|ఫాల్గుణం'),
  ritu: zip(RITUS, 'వసంతం|గ్రీష్మం|వర్షం|శరత్|హేమంతం|శిశిరం'),
};

const HI: Tables = {
  weekday: HINDI_WEEKDAY, rashi: HINDI_RASHI, nakshatra: HINDI_NAKSHATRA, tithi: HINDI_TITHI, yoga: HINDI_YOGA,
  karana: HINDI_KARANA, planet: HINDI_PLANET, paksha: PAKSHA_HI,
  maas: zip(MAAS, 'चैत्र|वैशाख|ज्येष्ठ|आषाढ़|श्रावण|भाद्रपद|आश्विन|कार्तिक|मार्गशीर्ष|पौष|माघ|फाल्गुन'),
  ritu: zip(RITUS, 'वसंत|ग्रीष्म|वर्षा|शरद|हेमंत|शिशिर'),
};

const NAME_TABLES: Partial<Record<PanchangLang, Tables>> = { hi: HI, mr: MR, bn: BN, ta: TA, te: TE };

/** Name of a classical term in `lang`; falls back to the English API value. */
export function pn(lang: PanchangLang, kind: NameKind, english: string): string {
  return NAME_TABLES[lang]?.[kind][english] ?? english;
}

/** Planet ids are lowercase ("mars"); English shows them capitalised. */
export function planetName(lang: PanchangLang, id: string): string {
  const local = pn(lang, 'planet', id);
  return local === id ? id.charAt(0).toUpperCase() + id.slice(1) : local;
}

// "Today" / "Tomorrow" (in `lang`), or the real date further out — relative to
// `selectedDate` (the card's currently-browsed date, not the device's today),
// so a window that starts or ends outside that day is labelled unambiguously.
export function panchangDayLabel(iso: string | null, selectedDate: string, lang: PanchangLang): string {
  if (!iso) return '—';
  const delta = dayDelta(selectedDate, istDateKey(iso));
  const T = panchangText(lang);
  if (delta === 0) return T.today;
  if (delta === 1) return T.tomorrow;
  return toIstDate(iso).toLocaleDateString(panchangLocale(lang), { day: 'numeric', month: 'long', timeZone: 'UTC' });
}

// The one place Panchang transition instants become display text. Tithi,
// Nakshatra, Yoga and Karana routinely END on the following calendar day, so
// the instant carries its own date and this marks the rollover. `selectedDate`
// is the YYYY-MM-DD the card is showing, NOT "today".
export function formatPanchangTransition(iso: string | null, selectedDate: string, lang: PanchangLang): string {
  if (!iso) return '—';
  const time = hindiTime24(iso);
  const delta = dayDelta(selectedDate, istDateKey(iso));
  if (delta === 0) return time;
  if (delta === 1) return `${panchangText(lang).nextDay} ${time}`;
  // Anything further out (or before the selected date) is rare enough that a
  // relative word would be vaguer than the date itself.
  const dayMonth = toIstDate(iso).toLocaleDateString(panchangLocale(lang), { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return `${time}, ${dayMonth}`;
}
