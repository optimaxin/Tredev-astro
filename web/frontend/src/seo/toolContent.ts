// Plain-language explainer copy baked into each tool page's prerendered HTML
// (seoPlugin.ts) so crawlers and AI fetchers get real, visible text without
// running JavaScript. Pure data, no browser/React imports. Each entry
// describes the concept and what the tool reports; the app replaces it on mount.

import { CITIES } from './cities.ts';

export interface ToolContent {
  /** Optional H1 for the prerendered shell (defaults to the route title). */
  h1?: string;
  /** Short explanatory paragraphs. */
  about: string[];
  /** "What you will see" bullet points. */
  shows: string[];
  /** Short question/answer pairs targeting common search questions. */
  faq?: { q: string; a: string }[];
  /** Related internal links shown under the copy. */
  links?: { label: string; href: string; heading: string }[];
}

export const TOOL_CONTENT: Record<string, ToolContent> = {
  'free-kundli': {
    about: [
      'A kundli, also called a janam kundli or birth chart, is a map of the sky at the exact moment and place you were born. In Vedic (Jyotish) astrology it is drawn in twelve houses, with the nine grahas — Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu — placed in the signs they occupied at birth.',
      'To generate it you enter your date, time and place of birth. The accuracy of the chart depends on the accuracy of the birth time, because the ascendant (Lagna) changes roughly every two hours.',
    ],
    shows: [
      'Ascendant, Moon sign and the position of each planet in your chart',
      'Your birth nakshatra and its pada',
      'Planetary periods (dashas) that mark phases of life in Vedic astrology',
      'Common yogas and doshas identified from the chart',
    ],
    faq: [
      { q: 'How accurate is a free online kundli and does birth time matter?', a: 'The planetary positions are calculated astronomically, so they are reliable when the date, time and place are right. Birth time matters most because the ascendant changes about every one to three hours, and it determines the houses in your chart.' },
    ],
  },
  'kundli-matching': {
    about: [
      'Kundli matching, or gun milan, compares the birth charts of two people, usually before marriage. The most widely used method is Ashtakoot, which scores eight factors (kootas) — Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot and Nadi — for a total of 36 points.',
      'Traditionally a total of about 18 points or more is considered acceptable, although astrologers also look at the wider chart, including Manglik dosha, rather than relying on the score alone.',
    ],
    shows: [
      'Points scored in each of the eight kootas and the overall out of 36',
      'A Manglik dosha check for both charts',
      'A plain-language summary of areas of strong and weak compatibility',
    ],
    faq: [
      { q: 'What is the minimum guna milan score for marriage? (Kundli milan mein kitne guna zaroori hain?)', a: 'In the Ashtakoot system the maximum score is 36. A total of about 18 or more is traditionally considered acceptable, and higher scores indicate stronger compatibility. Astrologers also weigh Nadi and Bhakoot, Manglik dosha and the full charts, so the score alone is not a verdict.' },
      { q: 'What does each of the eight kootas measure?', a: 'Varna (1 point) relates to temperament, Vashya (2) to mutual influence, Tara (3) to health and fortune, Yoni (4) to natural compatibility, Graha Maitri (5) to mental friendship, Gana (6) to disposition, Bhakoot (7) to emotional bond and Nadi (8) to health and family lineage.' },
    ],
  },
  home: {
    h1: 'TredevaAstro: Vedic Astrology, Kundli, Panchang & Horoscope',
    about: [
      'TredevaAstro is a Vedic (Jyotish) astrology platform. You can generate a kundli from your date, time and place of birth, check daily panchang and choghadiya timings for your city, read your daily horoscope by Moon sign, and match two kundlis for marriage compatibility.',
      'Vedic astrology reads the sky using the sidereal zodiac, the nine grahas and the 27 nakshatras. The tools here calculate planetary positions and timings with an astronomical ephemeris, so the results come from calculation rather than from a lookup table.',
    ],
    shows: [
      'Kundli: ascendant, Moon sign, nakshatra, planetary positions, dashas and yogas',
      'Panchang: tithi, nakshatra, yoga, karana, sunrise, sunset and Rahu Kaal for your city',
      'Choghadiya and Abhijit Muhurat: auspicious and inauspicious periods of the day',
      'Kundli matching: Ashtakoot Gun Milan for marriage compatibility',
      'Dosha checks such as Sade Sati, Kaal Sarp and Pitra dosha',
    ],
    links: [
      { heading: 'Popular tools', label: 'Free Kundli', href: '/free-kundli' },
      { heading: 'Popular tools', label: 'Kundli Matching', href: '/kundli-matching' },
      { heading: 'Popular tools', label: 'Aaj Ka Panchang', href: '/panchang' },
      { heading: 'Popular tools', label: 'Aaj Ka Choghadiya', href: '/choghadiya' },
      { heading: 'Popular tools', label: 'Daily Horoscope', href: '/horoscope' },
      { heading: 'Popular tools', label: 'Abhijit Muhurat', href: '/abhijit-muhurat' },
    ],
  },
  horoscope: {
    about: [
      'A Vedic horoscope, or rashifal, gives daily guidance for each of the twelve moon signs (rashis): Aries (Mesha) to Pisces (Meena). In Vedic astrology predictions are read from your Moon sign, which is the sign the Moon occupied when you were born.',
      'Daily readings reflect the current position of the planets relative to each sign, covering themes such as love, career, money and health.',
      'Vedic astrology uses the sidereal zodiac, which is about 24 degrees behind the tropical zodiac used in Western astrology. For this reason your Vedic Moon sign, and often your Sun sign too, can differ from the sign you know from Western horoscopes.',
    ],
    shows: [
      'Today’s reading for each of the twelve moon signs',
      'Themes for relationships, work, finances and wellbeing',
      'The planetary movements the reading is based on',
    ],
    faq: [
      { q: 'How do I find my Moon sign (rashi)?', a: 'Your Moon sign is the zodiac sign the Moon was in at your birth. It needs your date, time and place of birth, and you can get it from a free kundli. If your birth time is unknown, the date and place still give an approximate Moon sign, but it can be wrong when the Moon changed sign on the day you were born.' },
      { q: 'Why does my Vedic horoscope differ from my Western one?', a: 'Vedic astrology measures the zodiac against the fixed stars (sidereal), while Western astrology measures it from the spring equinox (tropical). The two differ by the ayanamsa, currently about 24 degrees, so many people fall in a different sign in each system.' },
      { q: 'Are daily horoscopes predictions I should act on?', a: 'Daily horoscopes are general guidance written for everyone who shares a Moon sign. They cannot account for your full birth chart, so treat them as a reflection prompt rather than a prediction, and do not make financial, medical or legal decisions from them.' },
    ],
    links: [
      { heading: 'Related tools', label: 'Free Kundli', href: '/free-kundli' },
      { heading: 'Related tools', label: 'Aaj Ka Panchang', href: '/panchang' },
      { heading: 'Related tools', label: 'Kundli Matching', href: '/kundli-matching' },
    ],
  },
  panchang: {
    about: [
      'The panchang is the Hindu almanac. Its name means “five limbs”: tithi (lunar day), vara (weekday), nakshatra (lunar mansion), yoga and karana. Together they describe the quality of a given time and are used to choose auspicious moments for ceremonies and daily activities.',
      'Timings such as sunrise, sunset and Rahu Kaal depend on location, so the panchang is calculated for your city.',
    ],
    shows: [
      'Today’s tithi, nakshatra, yoga and karana with their end times',
      'Sunrise, sunset, moonrise and moonset for your city',
      'Rahu Kaal and other periods traditionally avoided for new beginnings',
    ],
    faq: [
      { q: 'What is Rahu Kaal and should I avoid it?', a: 'Rahu Kaal is a period of about an hour and a half each day, ruled by Rahu, that traditional practice avoids for starting new ventures. Its timing changes with the weekday and with sunrise and sunset at your location.' },
      { q: 'Why do muhurat and panchang timings differ between websites?', a: 'Results depend on the ayanamsa used, the location, and the calculation method for sunrise and tithi. Small differences between sources are common, so use the timings for your own city and follow your family or priest’s tradition.' },
    ],
  },
  choghadiya: {
    about: [
      'Choghadiya is a Vedic system that divides the day and the night into eight parts each, with every part ruled by a quality. Amrit, Shubh, Labh and Char are generally considered favourable, while Udveg, Kaal and Rog are considered less favourable.',
      'Because the periods are measured from sunrise and sunset, the table changes every day and for every location.',
      'The eight day periods are counted from sunrise to sunset and the eight night periods from sunset to the next sunrise, so a day period is usually a little shorter or longer than a night period depending on the season. The first period of each day is ruled by that weekday’s planet, and the others follow in a fixed order.',
    ],
    shows: [
      'The day and night choghadiya table for your location',
      'Which periods are shubh (auspicious) and which are ashubh (inauspicious)',
      'The start and end time of each period',
    ],
    faq: [
      { q: 'What is choghadiya and which slots are auspicious?', a: 'Choghadiya divides the day and the night into eight periods each. Amrit, Shubh and Labh are considered auspicious, Char is generally considered neutral to good and fine for travel, while Udveg, Kaal and Rog are usually avoided for important beginnings.' },
      { q: 'How is choghadiya different from Rahu Kaal?', a: 'Rahu Kaal is a single period of about an hour and a half each day that is traditionally avoided for new ventures. Choghadiya splits the whole day and night into eight periods and rates each one, so the two are read together: a Shubh choghadiya that overlaps Rahu Kaal is usually still avoided.' },
      { q: 'Does choghadiya change with my city?', a: 'Yes. Each period is measured from local sunrise and sunset, so the same weekday gives different timings in Delhi, Mumbai or Kolkata. Always use the table for the city where the activity will happen.' },
      { q: 'Which choghadiya is best for starting something new?', a: 'Amrit, Shubh and Labh are the periods most often chosen for beginnings such as travel, buying or signing. For a wedding, housewarming or other major ceremony, a full muhurat that also checks tithi and nakshatra is the more complete guide.' },
    ],
    links: [
      { heading: 'Related tools', label: 'Aaj Ka Panchang', href: '/panchang' },
      { heading: 'Related tools', label: 'Abhijit Muhurat', href: '/abhijit-muhurat' },
      { heading: 'Related tools', label: 'Muhurat Finder', href: '/muhurat-finder' },
    ],
  },
  'muhurat-finder': {
    about: [
      'A muhurat is a window of time considered favourable for starting an important activity. Vedic astrology weighs the tithi, nakshatra, weekday and planetary positions to find suitable dates for weddings, griha pravesh (housewarming), buying a vehicle, launching a business and similar events.',
    ],
    shows: [
      'Suggested auspicious dates and times for the event you choose',
      'The panchang factors behind each suggestion',
    ],
  },
  'abhijit-muhurat': {
    about: [
      'Abhijit Muhurat is a period of roughly 48 minutes around the middle of the day, centred on local solar noon. It is traditionally regarded as an especially favourable time for beginning work, and is often cited as an alternative when no other muhurat is available.',
      'Its exact start and end vary by city and by date.',
    ],
    shows: [
      'Today’s Abhijit Muhurat start and end time for your city',
      'Related timings from the day’s panchang',
    ],
    faq: [
      { q: 'Abhijit muhurat kya hota hai aur kab hota hai?', a: 'It is the eighth of the fifteen daytime muhurtas, lasting about 48 minutes around local solar noon. The exact time changes with your city and the date, so check the timing for your location.' },
    ],
  },
  'nakshatra-finder': {
    about: [
      'In Vedic astrology the zodiac is divided into 27 nakshatras, or lunar mansions, each spanning 13°20′ and split into four padas. Your janma nakshatra is the one the Moon was in when you were born, and it is used for naming, matching and for calculating dasha periods.',
    ],
    shows: [
      'Your birth nakshatra and pada',
      'The ruling planet and deity of your nakshatra',
      'Traditional characteristics associated with it',
    ],
  },
  'sade-sati': {
    about: [
      'Sade Sati is the period of about seven and a half years during which Saturn (Shani) transits the sign before, the sign of, and the sign after your natal Moon. Because Saturn spends roughly two and a half years in each sign, the period has three phases.',
      'Dhaiya (or Panoti) is the shorter two-and-a-half-year period when Saturn passes through the fourth or eighth sign from your Moon. Traditional astrology links these phases to testing, discipline and slow but steady lessons.',
    ],
    shows: [
      'Whether you are currently in Sade Sati or Dhaiya, and which phase',
      'Start and end dates of each phase',
      'Traditional remedies associated with Saturn',
    ],
    faq: [
      { q: 'How many years does Sade Sati last and what are its phases?', a: 'About seven and a half years. Saturn moves through the sign before your Moon sign, then your Moon sign, then the sign after it, spending roughly two and a half years in each. These make up the rising, peak and setting phases.' },
      { q: 'What is Dhaiya (Small Panoti)?', a: 'Dhaiya is a shorter period of about two and a half years when Saturn transits the fourth or eighth sign from your natal Moon. It is regarded as a milder test than Sade Sati.' },
      { q: 'Shani sade sati mein kya upay karein?', a: 'Traditional suggestions include reciting Shani mantras, offering mustard oil on Saturdays, helping the elderly and the needy, and living with discipline and patience. Remedies are matters of faith and personal practice.' },
    ],
  },
  'kaal-sarp-dosha': {
    about: [
      'Kaal Sarp Dosha is said to occur in a birth chart when all seven planets from the Sun to Saturn lie on one side of the Rahu–Ketu axis. Vedic texts and later astrologers describe several types, named by the house Rahu occupies.',
      'Whether the dosha is significant depends on the whole chart, so the result is best read alongside a full kundli analysis.',
    ],
    shows: [
      'Whether your chart has the Rahu–Ketu pattern',
      'The type of Kaal Sarp Dosha, if present',
      'Traditional interpretations and remedies',
    ],
    faq: [
      { q: 'What is Kaal Sarp Dosh? (Kaal sarp dosh kya hai?)', a: 'It is said to be present when all seven planets from the Sun to Saturn sit between Rahu and Ketu in a birth chart. It is described by many astrologers as a source of delays and recurring obstacles, and remedies are usually suggested.' },
      { q: 'Is Kaal Sarp Dosha mentioned in the classical texts?', a: 'Astrologers disagree. Many consider it a later development rather than a core yoga of the classical Parashari texts, and some do not use it at all. For that reason it is best judged together with the rest of the chart.' },
    ],
  },
  'pitra-dosha': {
    about: [
      'Pitra Dosha is a concept in Vedic astrology connected with the ancestral line. Astrologers look at factors such as the Sun, the ninth house and the influence of Rahu and Ketu to judge whether a chart carries this indication.',
      'Traditional remedies usually involve acts of remembrance and charity, such as offerings on Amavasya and Pitru Paksha.',
    ],
    shows: [
      'Whether the chart shows traditional Pitra Dosha indications',
      'What those indications are understood to mean',
      'Commonly suggested remedies',
    ],
  },
  'rahu-ketu-transit': {
    about: [
      'Rahu and Ketu are the lunar nodes. They move backwards through the zodiac and stay in each sign for about eighteen months, always opposite each other. Their transits are closely watched in Vedic astrology because they are linked to sudden changes and karmic themes.',
    ],
    shows: [
      'The signs Rahu and Ketu are currently transiting and the dates of the change',
      'The effect of the transit on your Moon sign',
      'Traditional remedies for the period',
    ],
  },
  'moon-sign': {
    about: [
      'Your Moon sign, or Rashi, is the zodiac sign the Moon occupied at your birth. In Vedic astrology it is considered more important than the Sun sign for understanding mind, emotions and temperament, and it is the sign used for daily horoscopes and for transits such as Sade Sati.',
      'The Moon changes sign about every two and a quarter days, so birth time and place matter. Vedic astrology uses the sidereal zodiac, which usually gives a different sign from Western tropical charts.',
    ],
    shows: ['Your Vedic Moon sign (Rashi)', 'Its ruling planet and element', 'Traditional traits linked to the sign'],
  },
  ascendant: {
    about: [
      'The ascendant, or Lagna, is the zodiac sign rising on the eastern horizon at the moment of your birth. It sets the first house of your chart and therefore the position of every other house.',
      'Because the ascendant changes roughly every two hours, it needs an accurate birth time and place to calculate.',
    ],
    shows: ['Your Vedic ascendant sign', 'Its ruling planet', 'What the rising sign indicates about personality and approach to life'],
  },
  numerology: {
    about: [
      'Numerology assigns meaning to numbers derived from your name and date of birth. Core numbers commonly include the destiny (expression) number, the soul (heart’s desire) number and the personality number, each reduced to a single digit.',
    ],
    shows: ['Your core numerology numbers', 'The meaning of each number', 'Strengths and guidance associated with them'],
  },
  'life-path-number': {
    about: [
      'The life path number is calculated by adding the digits of your full date of birth and reducing the total to a single digit, with 11, 22 and 33 often kept as master numbers. Numerologists treat it as a summary of your life’s main lessons and direction.',
    ],
    shows: ['Your life path number', 'What it means for character, career and relationships'],
    faq: [
      { q: 'How is the life path number calculated?', a: 'Add all the digits of your full date of birth and keep adding until a single digit remains. For example, 12-03-1990 gives 1+2+0+3+1+9+9+0 = 25, then 2+5 = 7. Some numerologists keep 11, 22 and 33 as master numbers.' },
    ],
  },
  'name-numerology': {
    about: [
      'Name numerology converts each letter of a name into a number and reduces the total to a single digit. The result is read as a vibration that colours personality and fortune. It is often used when choosing or adjusting a name.',
    ],
    shows: ['The numerology number of your name', 'Its meaning and associated traits'],
  },
  'numerology-match': {
    about: [
      'Numerology compatibility compares the numbers of two people, drawn from their names or birth dates, to describe how well their energies tend to blend in friendship, love or partnership.',
    ],
    shows: ['The numbers for both people', 'A compatibility reading and areas to work on'],
  },
  flames: {
    about: [
      'FLAMES is a popular game, not a form of astrology. You write two names, cancel the letters they share, count what remains and use that count to eliminate letters from F-L-A-M-E-S: Friends, Love, Affection, Marriage, Enemies and Siblings. The last letter left is the result.',
      'It is meant for fun.',
    ],
    shows: ['The relationship result for the two names you enter'],
  },
  lucky: {
    about: [
      'Lucky numbers, colours, days and gemstones are traditionally chosen from your birth details, often using the ruling planet of your Moon sign or birth number. They are used as simple guides for everyday choices.',
    ],
    shows: ['Lucky numbers and colours', 'Favourable days', 'Gemstones traditionally linked to your planets'],
  },
  'baby-name': {
    about: [
      'In Hindu tradition a baby’s name often begins with a syllable linked to the birth nakshatra and pada. Each of the 27 nakshatras has four padas, and each pada is associated with a starting sound.',
      'This tool lists names by nakshatra, rashi and starting letter, together with their meanings.',
    ],
    shows: ['Starting syllables for your baby’s nakshatra and pada', 'Name suggestions with meanings'],
  },
  'lal-kitab': {
    about: [
      'Lal Kitab is a distinct tradition of Indian astrology known for its own way of reading planets in houses and for simple, practical remedies called upay. Its approach differs from classical Parashari astrology.',
    ],
    shows: ['Planetary placements read in the Lal Kitab way', 'Predictions and the traditional upay for each'],
  },
  'chinese-zodiac': {
    about: [
      'The Chinese zodiac follows a twelve-year cycle of animals — Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog and Pig — combined with five elements. The animal is set by your birth year, and the year changes at the Chinese New Year, not on 1 January.',
    ],
    shows: ['Your animal sign and element', 'Traits and typical compatibility with other signs'],
  },
  'vastu-calculator': {
    about: [
      'Vastu Shastra is the traditional Indian system of arranging homes and workplaces in harmony with the directions. It divides a space into the eight directions and a centre, each linked to an element and a purpose, such as the north-east for water and prayer or the south-east for fire and the kitchen.',
    ],
    shows: ['Which direction and zone each room falls in', 'Practical remedies for common Vastu concerns'],
  },
  'numerology-horoscope': {
    about: [
      'A numerology horoscope gives a daily outlook for each birth number from 1 to 9, drawn from the day’s numerical vibration in relation to your number.',
    ],
    shows: ['Today’s outlook for your birth number', 'Lucky pointers for the day'],
  },
  'astrology-tools': {
    about: [
      'This page collects every Vedic astrology tool on TredevaAstro in one place: kundli generation, kundli matching, dosha checks such as Sade Sati, Kaal Sarp and Pitra, panchang, choghadiya and muhurat timings, and numerology calculators.',
    ],
    shows: [
      'Birth chart and matching tools',
      'Dosha and transit calculators',
      'Daily panchang, choghadiya and muhurat',
      'Numerology, baby name and vastu tools',
    ],
  },
};

export const CONTENT_DISCLAIMER =
  'Astrology is offered for guidance, reflection and entertainment. It is not a substitute for professional medical, legal or financial advice.';

// Panchang by city: gives the programmatic city pages internal links from the
// main panchang tool page (prerendered shell and in-app explainer).
TOOL_CONTENT.panchang.links = CITIES.map(c => ({
  heading: 'Panchang by city',
  label: `Aaj ka panchang ${c.name}`,
  href: `/panchang/${c.slug}`,
}));
