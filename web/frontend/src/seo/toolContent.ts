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
      'TredevaAstro (also written Tredeva Astro) is a Vedic (Jyotish) astrology platform. You can generate a kundli from your date, time and place of birth, check daily panchang and choghadiya timings for your city, read your daily horoscope by Moon sign, and match two kundlis for marriage compatibility.',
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
  astrologers: {
    about: [
      'This page lists astrologers you can consult about your kundli, marriage, career, money, family or spiritual questions. A consultation is a conversation in which the astrologer reads your birth chart and discusses the questions you bring.',
      'Before you book, have your date, time and place of birth ready, because an accurate chart depends on them. Write your questions down beforehand so the session stays focused.',
    ],
    shows: [
      'Each astrologer’s profile, speciality and languages',
      'Consultation options such as chat, call or video',
      'How to book a session with your chosen astrologer',
    ],
    faq: [
      { q: 'What should I prepare for an astrology consultation?', a: 'Your exact date, time and place of birth, and two or three specific questions. If you do not know your birth time, tell the astrologer, as it limits what can be read reliably.' },
      { q: 'Can an astrologer predict my future with certainty?', a: 'No. Astrology offers a framework for reflection and timing, not guaranteed outcomes. Be cautious of anyone who promises certain results or asks you to make large payments for a remedy.' },
    ],
  },
  reports: {
    about: [
      'An astrology report is a written analysis prepared from your own birth chart, in contrast to a general horoscope written for everyone who shares a sign. Reports focus on one area of life, such as love and marriage, career, wealth or purpose, and explain the planetary placements behind each point.',
      'Because a report is built from your chart, it needs your date, time and place of birth. The more accurate the birth time, the more reliable the house and dasha details will be.',
    ],
    shows: [
      'Reports by theme, with the number of pages and sections each contains',
      'A description of what each report covers',
      'How to order a report for your birth details',
    ],
    faq: [
      { q: 'How is a report different from a free kundli?', a: 'A free kundli shows the chart itself: positions, dashas and yogas. A report interprets that chart for a particular theme in written form, so it suits you if you would rather read an explanation than study the chart.' },
    ],
  },
  'premium-report': {
    about: [
      'The premium report is an in-depth written analysis of your whole birth chart. It goes beyond a single theme and covers the main areas of life together, with the planetary periods that shape each phase.',
      'It is prepared from your date, time and place of birth, so please enter them carefully before you order.',
    ],
    shows: [
      'An overview of your chart, ascendant and Moon sign',
      'Life areas such as relationships, career, wealth and health',
      'Planetary periods (dashas) and how they are read',
    ],
  },
  store: {
    about: [
      'The store lists items used in Vedic astrology and worship, such as gemstones, rudraksha and yantras. In astrology a gemstone is traditionally chosen by chart, not by Sun sign alone, so it is best to consult an astrologer before wearing one.',
      'Read each product’s description for its material, size and how it is meant to be used.',
    ],
    shows: [
      'Products by category with descriptions',
      'Details such as material and size where provided',
      'How to add items to your cart and order',
    ],
    faq: [
      { q: 'Should I wear a gemstone without consulting an astrologer?', a: 'Traditional practice advises against choosing a gemstone from your Sun sign alone. The stone is normally selected from your birth chart, and many astrologers suggest a trial period first. Gemstones do not replace medical, legal or financial advice.' },
    ],
  },
  academy: {
    about: [
      'The academy is for people who want to learn Vedic astrology themselves, from the basics of the signs, houses and planets to reading a chart. Learning the vocabulary first makes every kundli, panchang and report easier to follow.',
    ],
    shows: [
      'Courses and lessons on Vedic astrology',
      'Topics from beginner to more advanced chart reading',
      'How to enrol',
    ],
  },
  blog: {
    about: [
      'The blog publishes articles on Vedic astrology and related traditions: the nakshatras, dashas, doshas such as Sade Sati, kundli matching, muhurat and daily practice. Articles explain a concept and how it is traditionally read, and they are written as general learning, not personal advice.',
    ],
    shows: [
      'Articles by category with the date and reading time',
      'Plain-language explanations of Vedic astrology terms',
      'Links to the related free tools, such as the kundli and the panchang',
    ],
    links: [
      { heading: 'Free tools', label: 'Free Kundli', href: '/free-kundli' },
      { heading: 'Free tools', label: 'Aaj Ka Panchang', href: '/panchang' },
      { heading: 'Free tools', label: 'Kundli Matching', href: '/kundli-matching' },
    ],
  },
  pooja: {
    about: [
      'A pooja is a ritual of worship, and many are traditionally timed by the panchang, with a particular tithi, nakshatra or weekday considered suitable for a given deity or purpose. This page lists the rituals offered.',
      'If you are choosing a date, check the muhurat first so that the pooja falls at a favourable time.',
    ],
    shows: [
      'The poojas and rituals offered',
      'What each ritual is traditionally done for',
      'How to book one',
    ],
    links: [
      { heading: 'Check timing first', label: 'Muhurat Finder', href: '/muhurat-finder' },
      { heading: 'Check timing first', label: 'Aaj Ka Panchang', href: '/panchang' },
    ],
  },
  'guidance-info:marriage': {
    about: [
      'In Vedic astrology marriage is read mainly from the seventh house, its lord, Venus (for men and women alike, as the karaka of relationships) and Jupiter, with the Navamsa chart used to confirm the promise of the birth chart. Timing is judged from the dasha running at the time and from transits.',
      'Compatibility between two people is traditionally checked by kundli matching (Ashtakoot Gun Milan), which compares the Moon nakshatras and signs, and by checking for Manglik dosha in both charts.',
    ],
    shows: [
      'The seventh house, its lord and Venus in your chart',
      'Kundli matching and Manglik dosha',
      'Dasha and transit periods traditionally linked with marriage',
    ],
    faq: [
      { q: 'Can astrology tell me exactly when I will marry?', a: 'No. Astrology can point to periods that are traditionally supportive of marriage, but it cannot give a certain date. Treat timing as a guide for reflection and plan around your own circumstances.' },
      { q: 'Is a low Gun Milan score a reason not to marry?', a: 'Not by itself. The score is one input, and astrologers also look at Manglik status, dashas and the strength of both charts. The decision belongs to the two people and their families.' },
    ],
    links: [
      { heading: 'Related tools', label: 'Kundli Matching', href: '/kundli-matching' },
      { heading: 'Related tools', label: 'Free Kundli', href: '/free-kundli' },
      { heading: 'Related tools', label: 'Muhurat Finder', href: '/muhurat-finder' },
    ],
  },
  'guidance-info:career': {
    about: [
      'The tenth house governs profession and public standing in Vedic astrology, and it is read with its lord, the planets placed in it, and the second and sixth houses for income and service. The planet Saturn is associated with discipline and work, and the Sun with authority.',
      'Timing comes from the dasha and transit cycle. A strong tenth house does not guarantee events on demand, which is why a full chart is read rather than a single placement.',
    ],
    shows: [
      'The tenth house and its lord in your chart',
      'Fields and work styles traditionally linked to the chart’s planets',
      'Dasha periods and their traditional themes for work',
    ],
    faq: [
      { q: 'Can astrology tell me which career to choose?', a: 'It can suggest strengths and work styles from your chart, but it cannot replace your skills, education and opportunities. Use it as one input when you weigh a decision.' },
      { q: 'When is a good time to start a business?', a: 'Traditional practice picks a muhurat using the tithi, nakshatra and weekday, and looks at your dasha. Check the muhurat for your city, and base the decision on your plan and finances first.' },
    ],
    links: [
      { heading: 'Related tools', label: 'Free Kundli', href: '/free-kundli' },
      { heading: 'Related tools', label: 'Muhurat Finder', href: '/muhurat-finder' },
      { heading: 'Related tools', label: 'Aaj Ka Panchang', href: '/panchang' },
    ],
  },
  'guidance-info:money': {
    about: [
      'Vedic astrology reads wealth from the second house (savings), the eleventh house (gains) and their lords, with the fifth and ninth houses supporting fortune. Combinations of these houses are called dhana yogas.',
      'The dasha running at a given time shows which of these houses is active, which is how timing for income and expenses is discussed.',
    ],
    shows: [
      'Wealth houses and dhana yogas in your chart',
      'Dasha periods linked to income and expenses',
      'Traditional remedies, shown as practices rather than guarantees',
    ],
    faq: [
      { q: 'Can astrology tell me which investments to make?', a: 'No. It is not financial advice. Make investment decisions with a qualified financial adviser, and be wary of anyone who promises returns based on your chart.' },
      { q: 'What is a dhana yoga?', a: 'A dhana yoga is a combination of planets linked with the wealth houses, such as the lords of the second and eleventh houses relating to each other. Its presence is read as potential, not as a guarantee.' },
    ],
    links: [
      { heading: 'Related tools', label: 'Free Kundli', href: '/free-kundli' },
      { heading: 'Related tools', label: 'Daily Horoscope', href: '/horoscope' },
    ],
  },
  'guidance-info:family': {
    about: [
      'Family life is read in the fourth house (home and mother), the fifth house (children) and the seventh and ninth houses for spouse and father. The Moon and Jupiter are also considered, because they relate to care and children.',
      'Astrologers also compare charts within a family to discuss how relationships may feel, which is meant as a way to understand each other, not to assign blame.',
    ],
    shows: [
      'The houses linked with home, children and parents',
      'How the Moon and Jupiter are read for family',
      'Traditional remedies and practices for household harmony',
    ],
    faq: [
      { q: 'Can astrology predict whether I will have children?', a: 'Astrology discusses the fifth house and Jupiter for children and timing, but it cannot predict outcomes. Please consult a doctor for any health or fertility concern.' },
      { q: 'Should I choose a baby’s name from the nakshatra?', a: 'Many families do, using the starting syllable of the birth nakshatra pada. It is a custom, not a rule, and you can choose any name you like.' },
    ],
    links: [
      { heading: 'Related tools', label: 'Baby Name Finder', href: '/baby-name' },
      { heading: 'Related tools', label: 'Nakshatra Finder', href: '/nakshatra-finder' },
      { heading: 'Related tools', label: 'Free Kundli', href: '/free-kundli' },
    ],
  },
  'guidance-info:growth': {
    about: [
      'A birth chart can be read as a description of temperament, strengths and recurring themes. The ascendant shows how you approach life, the Moon shows your emotional nature, and the Sun shows your sense of purpose.',
      'Used well, astrology is a prompt for self-reflection, not a script. It cannot decide for you, but it can give you a vocabulary for patterns you already notice.',
    ],
    shows: [
      'Your ascendant, Moon sign and Sun sign and what they describe',
      'Strengths and growth areas suggested by the chart',
      'Dasha periods as phases for reflection',
    ],
    faq: [
      { q: 'Can astrology tell me my life purpose?', a: 'It offers a framework, such as the Sun’s house and sign and the ninth house, but purpose is something you decide through experience. Treat the reading as a starting point for reflection.' },
      { q: 'Which sign matters most, Sun or Moon?', a: 'In Vedic astrology the Moon sign is usually given more weight for personality and daily life, and the ascendant for how you present yourself. The Sun sign adds the sense of purpose.' },
    ],
    links: [
      { heading: 'Related tools', label: 'Moon Sign', href: '/moon-sign' },
      { heading: 'Related tools', label: 'Ascendant', href: '/ascendant' },
      { heading: 'Related tools', label: 'Free Kundli', href: '/free-kundli' },
    ],
  },
  'guidance-info:spirituality': {
    about: [
      'Vedic astrology links the chart with dharma (duty), karma (action and its results) and moksha (liberation). The ninth house points to dharma, the twelfth to letting go, and the Moon’s nakshatra to the inner nature.',
      'Practices such as mantra, charity, fasting and puja are traditionally suggested by astrologers, and the right one depends on your faith and family tradition.',
    ],
    shows: [
      'The houses and planets linked with dharma and moksha',
      'Rahu and Ketu and their role in the chart',
      'Traditional practices suggested for spiritual growth',
    ],
    faq: [
      { q: 'Do I need to follow astrological remedies?', a: 'No. Remedies are traditional practices and are optional. Follow the ones that fit your faith, keep them affordable and safe, and avoid anyone who pressures you to pay for them.' },
      { q: 'What do Rahu and Ketu represent?', a: 'In Vedic astrology Rahu and Ketu are the lunar nodes, read as karmic themes of desire and detachment. Their meaning depends on the signs and houses they occupy in your chart.' },
    ],
    links: [
      { heading: 'Related tools', label: 'Rahu Ketu Transit', href: '/rahu-ketu-transit' },
      { heading: 'Related tools', label: 'Aaj Ka Panchang', href: '/panchang' },
      { heading: 'Related tools', label: 'Free Kundli', href: '/free-kundli' },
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
      'The tithi, nakshatra, weekday (vara) and yoga are checked together, and periods such as Rahu Kaal are avoided. Traditions differ between regions and families, so results are best treated as a shortlist of dates to confirm with your family priest.',
    ],
    shows: [
      'Suggested auspicious dates and times for the event you choose',
      'The panchang factors behind each suggestion',
    ],
    faq: [
      { q: 'Which events can I find a muhurat for?', a: 'Common choices are marriage, griha pravesh (housewarming), vehicle purchase, business launch, naming ceremony and travel. Each event favours different nakshatras and weekdays, which is why one date rarely suits everything.' },
      { q: 'Why is a good date not always a good time?', a: 'A date can be favourable while parts of the day, such as Rahu Kaal, are not. A muhurat therefore names a window within the day, and the window is calculated for your city.' },
    ],
  },
  'abhijit-muhurat': {
    about: [
      'Abhijit Muhurat is a period of roughly 48 minutes around the middle of the day, centred on local solar noon. It is traditionally regarded as an especially favourable time for beginning work, and is often cited as an alternative when no other muhurat is available.',
      'Its exact start and end vary by city and by date.',
      'Abhijit is the eighth of fifteen muhurats of the day and falls around local noon, when the Sun is at its highest. It lasts about 48 minutes and is centred on the midpoint between sunrise and sunset, so its time shifts with the season and your city.',
    ],
    shows: [
      'Today’s Abhijit Muhurat start and end time for your city',
      'Related timings from the day’s panchang',
    ],
    faq: [
      { q: 'Abhijit muhurat kya hota hai aur kab hota hai?', a: 'It is the eighth of the fifteen daytime muhurtas, lasting about 48 minutes around local solar noon. The exact time changes with your city and the date, so check the timing for your location.' },
      { q: 'Is Abhijit Muhurat auspicious every day?', a: 'It is widely considered auspicious for starting things when no better time is available, but many traditions say it is not observed on Wednesdays. Check the date as well as the time.' },
      { q: 'Can Abhijit Muhurat override Rahu Kaal?', a: 'Opinions differ. Some sources treat Abhijit as strong enough to counter minor defects, while others avoid starting anything if it overlaps Rahu Kaal. Follow your family or priest’s tradition when they conflict.' },
    ],
  },
  'nakshatra-finder': {
    about: [
      'In Vedic astrology the zodiac is divided into 27 nakshatras, or lunar mansions, each spanning 13°20′ and split into four padas. Your janma nakshatra is the one the Moon was in when you were born, and it is used for naming, matching and for calculating dasha periods.',
      'There are 27 nakshatras, each spanning 13 degrees 20 minutes of the zodiac and divided into four padas. Your birth nakshatra is the one the Moon occupied at birth, and it is used for naming, compatibility and the starting point of the Vimshottari dasha.',
    ],
    shows: [
      'Your birth nakshatra and pada',
      'The ruling planet and deity of your nakshatra',
      'Traditional characteristics associated with it',
    ],
    faq: [
      { q: 'How do I find my birth nakshatra?', a: 'Enter your date, time and place of birth. The Moon’s sidereal position at that moment gives your nakshatra and pada. An exact birth time matters, because the Moon crosses a nakshatra in about a day.' },
      { q: 'What is a nakshatra pada?', a: 'Each nakshatra is split into four quarters called padas. The pada gives a more specific sign position and, in many traditions, the starting syllable used when choosing a baby’s name.' },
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
      'Pitra dosha is described in Vedic astrology as an affliction in the birth chart that traditionally points to unresolved duties toward ancestors. It is usually judged from the Sun, the ninth house and its lord, and the influence of Rahu, Ketu or Saturn on them.',
    ],
    shows: [
      'Whether the chart shows traditional Pitra Dosha indications',
      'What those indications are understood to mean',
      'Commonly suggested remedies',
    ],
    faq: [
      { q: 'Is Pitra dosha a certain fact about my life?', a: 'No. It is a traditional interpretation of chart placements, and astrologers disagree about which combinations count. Treat the result as one reading, not a verdict.' },
      { q: 'What are the usual remedies?', a: 'Traditional practices include shraddha and tarpan rites for ancestors, charity and feeding the needy. Which are appropriate depends on your family custom, so consult your priest rather than relying on a general list.' },
    ],
  },
  'rahu-ketu-transit': {
    about: [
      'Rahu and Ketu are the lunar nodes. They move backwards through the zodiac and stay in each sign for about eighteen months, always opposite each other. Their transits are closely watched in Vedic astrology because they are linked to sudden changes and karmic themes.',
      'Rahu and Ketu are the lunar nodes and always sit exactly opposite each other. They move backwards through the zodiac, taking about 18 months to cross one sign, so a node change is among the slower transits that astrologers track.',
    ],
    shows: [
      'The signs Rahu and Ketu are currently transiting and the dates of the change',
      'The effect of the transit on your Moon sign',
      'Traditional remedies for the period',
    ],
    faq: [
      { q: 'How often do Rahu and Ketu change sign?', a: 'About every 18 months, and always together, with Rahu and Ketu moving into opposite signs. A full cycle through the zodiac takes roughly 18 years.' },
      { q: 'How is the effect on my Moon sign read?', a: 'In Vedic practice, transits are read from the Moon sign. The house a node occupies counted from your Moon sign shapes the reading, and the results are general rather than specific events.' },
    ],
  },
  'moon-sign': {
    about: [
      'Your Moon sign, or Rashi, is the zodiac sign the Moon occupied at your birth. In Vedic astrology it is considered more important than the Sun sign for understanding mind, emotions and temperament, and it is the sign used for daily horoscopes and for transits such as Sade Sati.',
      'The Moon changes sign about every two and a quarter days, so birth time and place matter. Vedic astrology uses the sidereal zodiac, which usually gives a different sign from Western tropical charts.',
      'In Vedic astrology the Moon sign is treated as the main sign for personality, emotions and daily horoscopes. Because it uses the sidereal zodiac, it often differs from the Sun sign in Western astrology, sometimes by a whole sign.',
    ],
    shows: ['Your Vedic Moon sign (Rashi)', 'Its ruling planet and element', 'Traditional traits linked to the sign'],
    faq: [
      { q: 'Why is my Moon sign different from my Sun sign?', a: 'The Sun changes sign about every month and the Moon about every two and a half days, so they are rarely the same. On top of that, Vedic astrology measures the zodiac about 24 degrees from the Western system.' },
      { q: 'Do I need my exact birth time?', a: 'It helps. The Moon changes sign every two to three days, so a date and place alone are usually enough, but on a day when it changes sign the birth time decides which sign you are.' },
    ],
  },
  ascendant: {
    about: [
      'The ascendant, or Lagna, is the zodiac sign rising on the eastern horizon at the moment of your birth. It sets the first house of your chart and therefore the position of every other house.',
      'Because the ascendant changes roughly every two hours, it needs an accurate birth time and place to calculate.',
      'The ascendant, or Lagna, is the zodiac sign rising on the eastern horizon at your birth. It sets the first house of the chart and therefore the position of all twelve houses, which is why Vedic astrology considers it the anchor of the kundli.',
    ],
    shows: ['Your Vedic ascendant sign', 'Its ruling planet', 'What the rising sign indicates about personality and approach to life'],
    faq: [
      { q: 'Why does my birth time matter so much for the ascendant?', a: 'The ascendant changes roughly every two hours as the Earth rotates. A difference of 15 to 20 minutes can sometimes move it to the next sign, so an accurate birth time is important.' },
      { q: 'Is the ascendant the same as the Sun sign?', a: 'No. The Sun sign depends on the date, while the ascendant depends on the time and place of birth. People born on the same day can have very different ascendants.' },
    ],
  },
  numerology: {
    about: [
      'Numerology assigns meaning to numbers derived from your name and date of birth. Core numbers commonly include the destiny (expression) number, the soul (heart’s desire) number and the personality number, each reduced to a single digit.',
      'Numerology reduces numbers to a single digit from 1 to 9 by adding digits. Your destiny number comes from your full date of birth, your soul number from the vowels in your name, and your personality number from the consonants, with master numbers 11, 22 and 33 often kept unreduced.',
    ],
    shows: ['Your core numerology numbers', 'The meaning of each number', 'Strengths and guidance associated with them'],
    faq: [
      { q: 'Which numerology system does this follow?', a: 'Several systems exist. The Chaldean and Pythagorean methods assign different values to letters, so the same name can give different numbers. Use the system your tradition follows and read the results as interpretation, not fact.' },
      { q: 'Is numerology part of Vedic astrology?', a: 'They are separate traditions. Numerology works from numbers in your name and birth date, while Vedic astrology works from planetary positions at birth. Some practitioners use both.' },
    ],
  },
  'life-path-number': {
    about: [
      'The life path number is calculated by adding the digits of your full date of birth and reducing the total to a single digit, with 11, 22 and 33 often kept as master numbers. Numerologists treat it as a summary of your life’s main lessons and direction.',
      'The life path number is found by adding every digit of your full date of birth until a single digit remains, keeping 11, 22 and 33 as master numbers. Traditionally it describes the broad themes and lessons of a life.',
    ],
    shows: ['Your life path number', 'What it means for character, career and relationships'],
    faq: [
      { q: 'How is the life path number calculated?', a: 'Add all the digits of your full date of birth and keep adding until a single digit remains. For example, 12-03-1990 gives 1+2+0+3+1+9+9+0 = 25, then 2+5 = 7. Some numerologists keep 11, 22 and 33 as master numbers.' },
      { q: 'How is the life path number calculated?', a: 'Add the day, month and year digits together and reduce the total. For example, 14 March 1990 gives 1+4+0+3+1+9+9+0 = 27, then 2+7 = 9, so the life path number is 9.' },
      { q: 'Do master numbers replace the single digit?', a: 'Many numerologists keep 11, 22 and 33 as they are because they are considered to carry stronger themes, and also quote the reduced digit alongside. Practice differs, so both are usually shown.' },
    ],
  },
  'name-numerology': {
    about: [
      'Name numerology converts each letter of a name into a number and reduces the total to a single digit. The result is read as a vibration that colours personality and fortune. It is often used when choosing or adjusting a name.',
      'Name numerology assigns a number to each letter and adds them, reducing the total to a single digit that is read as a trait of the name. Some people also use it when choosing a name or a business name.',
    ],
    shows: ['The numerology number of your name', 'Its meaning and associated traits'],
    faq: [
      { q: 'Which letter values are used?', a: 'The two common systems are Chaldean, which uses 1 to 8, and Pythagorean, which uses 1 to 9 in alphabet order. Results differ, so check which system the reading follows.' },
      { q: 'Does the spelling of my name change the result?', a: 'Yes. Adding or dropping a letter changes the total and therefore the number. Use the spelling that appears on your documents or the one you are known by, and apply it consistently.' },
    ],
  },
  'numerology-match': {
    about: [
      'Numerology compatibility compares the numbers of two people, drawn from their names or birth dates, to describe how well their energies tend to blend in friendship, love or partnership.',
      'Numerology compatibility compares the numbers of two names or two birth dates. Traditional readings group numbers by their relationship, so some pairs are described as harmonious and others as needing effort.',
    ],
    shows: ['The numbers for both people', 'A compatibility reading and areas to work on'],
    faq: [
      { q: 'Is numerology compatibility a good basis for marriage decisions?', a: 'It is a light-hearted guide. For marriage, Vedic practice relies on kundli matching (Gun Milan), which compares the Moon positions of both charts, and even that should not replace a conversation between the families.' },
      { q: 'Can two people with a low match still do well?', a: 'Yes. A compatibility score reflects a tradition’s interpretation of numbers, not the quality of a relationship, so a low score is not a reason to end one.' },
    ],
  },
  flames: {
    about: [
      'FLAMES is a popular game, not a form of astrology. You write two names, cancel the letters they share, count what remains and use that count to eliminate letters from F-L-A-M-E-S: Friends, Love, Affection, Marriage, Enemies and Siblings. The last letter left is the result.',
      'It is meant for fun.',
      'FLAMES is a popular game in India, not a form of astrology. You cancel the letters two names share, count the remaining letters, and use that count to eliminate letters of the word FLAMES until one remains.',
    ],
    shows: ['The relationship result for the two names you enter'],
    faq: [
      { q: 'What do the letters in FLAMES stand for?', a: 'Friends, Love, Affection, Marriage, Enemies and Siblings. The letter that survives the elimination is the result for the pair of names.' },
      { q: 'Should I take the FLAMES result seriously?', a: 'No. It is a playful game with no astrological basis, and the result depends only on the spelling of the two names. For genuine compatibility, a kundli match is the traditional method.' },
    ],
  },
  lucky: {
    about: [
      'Lucky numbers, colours, days and gemstones are traditionally chosen from your birth details, often using the ruling planet of your Moon sign or birth number. They are used as simple guides for everyday choices.',
      'Lucky numbers, colours and days in numerology are usually derived from your birth date and name, and in Vedic practice from the ruling planet of your Moon sign or birth weekday. They are traditions meant as gentle guidance.',
    ],
    shows: ['Lucky numbers and colours', 'Favourable days', 'Gemstones traditionally linked to your planets'],
    faq: [
      { q: 'How are lucky numbers chosen?', a: 'Numerology reduces your date of birth or name to a number from 1 to 9, and each number is linked to a planet, colour and day. Different traditions link them differently, so lists vary between sources.' },
      { q: 'Will wearing my lucky colour change my luck?', a: 'There is no evidence that it does. Many people simply find the colour and number meaningful, and that is the sensible way to use them.' },
    ],
  },
  'baby-name': {
    about: [
      'In Hindu tradition a baby’s name often begins with a syllable linked to the birth nakshatra and pada. Each of the 27 nakshatras has four padas, and each pada is associated with a starting sound.',
      'This tool lists names by nakshatra, rashi and starting letter, together with their meanings.',
      'In many Indian families a baby’s name starts with a syllable linked to the birth nakshatra and pada. Each of the four padas of a nakshatra has its own starting letters, which is why the same Moon sign can offer different first letters.',
    ],
    shows: ['Starting syllables for your baby’s nakshatra and pada', 'Name suggestions with meanings'],
    faq: [
      { q: 'How does the nakshatra give the first letter?', a: 'The baby’s Moon falls in one pada of one nakshatra, and that pada has traditional syllables, for example “Chu, Che, Cho, La” for Ashwini. The finder lists names beginning with the matching letters.' },
      { q: 'Do I have to follow the nakshatra letter?', a: 'No. It is a custom, not a requirement. Many families choose a name they like and use the nakshatra name only in rituals, so use it as a starting list rather than a rule.' },
    ],
  },
  'lal-kitab': {
    about: [
      'Lal Kitab is a distinct tradition of Indian astrology known for its own way of reading planets in houses and for simple, practical remedies called upay. Its approach differs from classical Parashari astrology.',
      'Lal Kitab is a school of astrology from North India, associated with five Urdu-language books from the mid-twentieth century. It reads the same planets but uses its own house rules and is best known for simple, practical remedies rather than rituals.',
    ],
    shows: ['Planetary placements read in the Lal Kitab way', 'Predictions and the traditional upay for each'],
    faq: [
      { q: 'How is Lal Kitab different from Vedic astrology?', a: 'Lal Kitab treats the chart houses and planetary aspects in its own way, and it places more emphasis on everyday remedies. Its results can differ from a standard Vedic reading of the same chart.' },
      { q: 'Are Lal Kitab remedies guaranteed to work?', a: 'No remedy is guaranteed. Treat them as traditional practices, avoid costly or risky ones, and never use them in place of medical, legal or financial advice.' },
    ],
  },
  'chinese-zodiac': {
    about: [
      'The Chinese zodiac follows a twelve-year cycle of animals — Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog and Pig — combined with five elements. The animal is set by your birth year, and the year changes at the Chinese New Year, not on 1 January.',
      'The Chinese zodiac assigns one of twelve animals to each year in a repeating cycle, and each animal is paired with one of five elements. The animal changes at the Chinese New Year, which falls between late January and mid-February, not on 1 January.',
    ],
    shows: ['Your animal sign and element', 'Traits and typical compatibility with other signs'],
    faq: [
      { q: 'Why does my animal depend on the Chinese New Year?', a: 'The Chinese calendar follows the Moon, so the year starts on a different date each year. If you were born in January or early February, your animal may be the one from the previous year.' },
      { q: 'Is the Chinese zodiac related to the Vedic zodiac?', a: 'No. The Chinese zodiac is based on the year of birth and a twelve-year animal cycle, while the Vedic zodiac is based on the sidereal position of the Sun, Moon and planets.' },
    ],
  },
  'vastu-calculator': {
    about: [
      'Vastu Shastra is the traditional Indian system of arranging homes and workplaces in harmony with the directions. It divides a space into the eight directions and a centre, each linked to an element and a purpose, such as the north-east for water and prayer or the south-east for fire and the kitchen.',
      'Vastu Shastra is the traditional Indian system of architecture that assigns qualities to the eight directions and the centre of a space. It is used to guide where rooms, doors and objects are placed in a home or workplace.',
    ],
    shows: ['Which direction and zone each room falls in', 'Practical remedies for common Vastu concerns'],
    faq: [
      { q: 'What are the main Vastu directions?', a: 'North-east is linked to water and prayer, south-east to fire and the kitchen, south-west to earth and the master bedroom, and north-west to air. Traditions vary, so follow your own consultant’s guidance.' },
      { q: 'Do I need to rebuild my house to follow Vastu?', a: 'No. Most guidance is about small changes, such as where you place a desk or a bed. Avoid expensive structural changes based on a general tool, and consult a qualified Vastu practitioner for anything major.' },
    ],
  },
  'numerology-horoscope': {
    about: [
      'A numerology horoscope gives a daily outlook for each birth number from 1 to 9, drawn from the day’s numerical vibration in relation to your number.',
      'A numerology horoscope links each day to a number and reads what the day suggests for each birth number from 1 to 9. It is a lighter, more general guide than a Vedic horoscope based on the Moon sign.',
    ],
    shows: ['Today’s outlook for your birth number', 'Lucky pointers for the day'],
    faq: [
      { q: 'How do I find my birth number?', a: 'Add the digits of your day of birth until one digit remains. Someone born on the 29th gives 2+9 = 11, then 1+1 = 2, so their birth number is 2.' },
      { q: 'Is this the same as my daily rashifal?', a: 'No. The rashifal is read from your Moon sign in the Vedic system, while this reading is based on your birth number. They are different methods and can point in different directions.' },
    ],
  },
  'astrology-tools': {
    about: [
      'This page collects every Vedic astrology tool on TredevaAstro in one place: kundli generation, kundli matching, dosha checks such as Sade Sati, Kaal Sarp and Pitra, panchang, choghadiya and muhurat timings, and numerology calculators.',
      'Each tool uses the sidereal zodiac that Vedic astrology follows, and where a result depends on place, such as sunrise or the ascendant, it is calculated for the city or birth location you enter.',
    ],
    shows: [
      'Birth chart and matching tools',
      'Dosha and transit calculators',
      'Daily panchang, choghadiya and muhurat',
      'Numerology, baby name and vastu tools',
    ],
    faq: [
      { q: 'Which tool should I start with?', a: 'Start with the free kundli. Your Moon sign, ascendant and nakshatra from it are the inputs for most other tools, including the daily horoscope, dosha checks and kundli matching.' },
      { q: 'Are the results the same as a personal consultation?', a: 'No. The tools give calculated charts and general interpretations. A consultation with an astrologer can weigh your whole chart and circumstances, which a calculator cannot.' },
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
