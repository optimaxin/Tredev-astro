// UI copy for the Panchang card and its share poster, in each of the site's
// six languages. (The classical term names — tithi, nakshatra, rashi… — live
// in panchangI18n.ts; this is only the labels and sentences around them.)
import type { PanchangLang } from './panchangI18n';

const EN = {
  brand: 'Tredeva Astro',
  tithi: 'Tithi', nakshatra: 'Nakshatra', moonRashi: 'Moon Rashi', vara: 'Weekday', yoga: 'Yoga', karana: 'Karana',
  sunrise: 'Sunrise', sunset: 'Sunset', moonrise: 'Moonrise', moonset: 'Moonset', sunRashi: 'Sun Rashi',
  abhijit: 'Abhijit Muhurat', vijaya: 'Vijaya Muhurat', amritKaal: 'Amrit Kaal',
  sarvarthaSiddhi: 'Sarvartha Siddhi Yoga', rahuKaal: 'Rahu Kaal', yamagandaKaal: 'Yamaganda Kaal',
  karanaNow: 'Karana (current)', karanaSunrise: 'Karana (at sunrise)',
  praharDay: 'Day Prahar {n}', praharNight: 'Night Prahar {n}',
  today: 'Today', tomorrow: 'Tomorrow', nextDay: 'next day', rangeTo: '–', sarvarthaToday: 'Today',
  loading: 'Loading...', selectDate: 'Select Date', backToToday: 'Back to today',
  enterCity: 'Enter city name...', apply: 'Apply',
  cityHint: 'Any city works now — e.g. Mumbai, Bangalore, Chennai, Kolkata, Varanasi',
  changeLocation: 'Change Location', sacredPanchang: 'Sacred Panchang', tagline: 'Your Sky. Your Story.',
  sunriseSunset: 'Sunrise & Sunset', moonriseMoonset: 'Moonrise & Moonset', none: 'None',
  istNote: 'Indian Standard Time (IST)', preparing: 'Preparing...', share: 'Share Panchang',
  switchLang: 'Switch Panchang language', defaultShlok: 'Om Sarve Bhavantu Sukhinah',
  // share poster only
  todaysTithi: "Today's Tithi", paksha: 'Paksha', ritu: 'Ritu', maas: 'Maas',
  pakshaSfx: 'Paksha', rituSfx: 'Ritu', maasSfx: 'Maas',
  vikramSamvat: 'Vikram Samvat', shakaSamvat: 'Shaka Samvat', starts: 'Starts', ends: 'Ends',
  grahaPositions: 'Graha Positions', rashiPositions: 'Rashi Positions', bySign: 'by Moon sign',
  highlights1: "Today's", highlights2: 'Highlights', posterTo: 'to',
  sarvarthaPresent: 'Sarvartha Siddhi Yoga is present today.',
};

export type PanchangText = Record<keyof typeof EN, string>;

const HI: PanchangText = {
  brand: 'त्रिदेव एस्ट्रो',
  tithi: 'तिथि', nakshatra: 'नक्षत्र', moonRashi: 'चंद्र राशि', vara: 'वार', yoga: 'योग', karana: 'करण',
  sunrise: 'सूर्योदय', sunset: 'सूर्यास्त', moonrise: 'चंद्रोदय', moonset: 'चंद्रास्त', sunRashi: 'सूर्य राशि',
  abhijit: 'अभिजीत मुहूर्त', vijaya: 'विजय मुहूर्त', amritKaal: 'अमृत काल',
  sarvarthaSiddhi: 'सर्वार्थ सिद्धि योग', rahuKaal: 'राहु काल', yamagandaKaal: 'यमगंड काल',
  karanaNow: 'करण (वर्तमान)', karanaSunrise: 'करण (सूर्योदय पर)',
  praharDay: 'दिन का {n} प्रहर', praharNight: 'रात्रि का {n} प्रहर',
  today: 'आज', tomorrow: 'कल', nextDay: 'अगले दिन', rangeTo: 'से', sarvarthaToday: 'आज है',
  loading: 'लोड हो रहा है...', selectDate: 'तिथि चुनें', backToToday: 'आज पर वापस जाएँ',
  enterCity: 'शहर का नाम दर्ज करें...', apply: 'लागू करें',
  cityHint: 'कोई भी शहर अब काम करता है — जैसे मुंबई, बैंगलोर, चेन्नई, कोलकाता, वाराणसी',
  changeLocation: 'स्थान बदलें', sacredPanchang: 'पावन पंचांग', tagline: 'आपका आकाश। आपकी कहानी।',
  sunriseSunset: 'सूर्योदय एवं सूर्यास्त', moonriseMoonset: 'चंद्रोदय एवं चंद्रास्त', none: 'नहीं',
  istNote: 'भारतीय समयानुसार (IST)', preparing: 'तैयार हो रहा है...', share: 'पंचांग शेयर करें',
  switchLang: 'पंचांग की भाषा बदलें', defaultShlok: 'ॐ सर्वे भवन्तु सुखिनः',
  todaysTithi: 'आज की तिथि', paksha: 'पक्ष', ritu: 'ऋतु', maas: 'मास',
  pakshaSfx: 'पक्ष', rituSfx: 'ऋतु', maasSfx: 'मास',
  vikramSamvat: 'विक्रम संवत', shakaSamvat: 'शक संवत', starts: 'आरंभ', ends: 'समाप्त',
  grahaPositions: 'ग्रह स्थिति', rashiPositions: 'राशि स्थिति', bySign: 'चंद्र राशि अनुसार',
  highlights1: 'आज का', highlights2: 'विशेष', posterTo: 'से',
  sarvarthaPresent: 'सर्वार्थ सिद्धि योग आज विद्यमान है।',
};

const MR: PanchangText = {
  brand: 'त्रिदेव ॲस्ट्रो',
  tithi: 'तिथी', nakshatra: 'नक्षत्र', moonRashi: 'चंद्र रास', vara: 'वार', yoga: 'योग', karana: 'करण',
  sunrise: 'सूर्योदय', sunset: 'सूर्यास्त', moonrise: 'चंद्रोदय', moonset: 'चंद्रास्त', sunRashi: 'सूर्य रास',
  abhijit: 'अभिजित मुहूर्त', vijaya: 'विजय मुहूर्त', amritKaal: 'अमृत काल',
  sarvarthaSiddhi: 'सर्वार्थ सिद्धी योग', rahuKaal: 'राहु काल', yamagandaKaal: 'यमगंड काल',
  karanaNow: 'करण (सध्याचे)', karanaSunrise: 'करण (सूर्योदयाला)',
  praharDay: 'दिवसाचा {n} प्रहर', praharNight: 'रात्रीचा {n} प्रहर',
  today: 'आज', tomorrow: 'उद्या', nextDay: 'पुढच्या दिवशी', rangeTo: 'ते', sarvarthaToday: 'आज आहे',
  loading: 'लोड होत आहे...', selectDate: 'तारीख निवडा', backToToday: 'आजवर परत जा',
  enterCity: 'शहराचे नाव लिहा...', apply: 'लागू करा',
  cityHint: 'कोणतेही शहर चालेल — उदा. मुंबई, बंगळूर, चेन्नई, कोलकाता, वाराणसी',
  changeLocation: 'स्थान बदला', sacredPanchang: 'पावन पंचांग', tagline: 'तुमचे आकाश. तुमची कहाणी.',
  sunriseSunset: 'सूर्योदय आणि सूर्यास्त', moonriseMoonset: 'चंद्रोदय आणि चंद्रास्त', none: 'नाही',
  istNote: 'भारतीय प्रमाणवेळ (IST)', preparing: 'तयार होत आहे...', share: 'पंचांग शेअर करा',
  switchLang: 'पंचांगाची भाषा बदला', defaultShlok: 'ॐ सर्वे भवन्तु सुखिनः',
  todaysTithi: 'आजची तिथी', paksha: 'पक्ष', ritu: 'ऋतू', maas: 'मास',
  pakshaSfx: 'पक्ष', rituSfx: 'ऋतू', maasSfx: 'मास',
  vikramSamvat: 'विक्रम संवत', shakaSamvat: 'शक संवत', starts: 'आरंभ', ends: 'समाप्ती',
  grahaPositions: 'ग्रह स्थिती', rashiPositions: 'रास स्थिती', bySign: 'चंद्र रासेनुसार',
  highlights1: 'आजचे', highlights2: 'विशेष', posterTo: 'ते',
  sarvarthaPresent: 'सर्वार्थ सिद्धी योग आज आहे.',
};

const BN: PanchangText = {
  brand: 'ট্রেডেভা এস্ট্রো',
  tithi: 'তিথি', nakshatra: 'নক্ষত্র', moonRashi: 'চন্দ্র রাশি', vara: 'বার', yoga: 'যোগ', karana: 'করণ',
  sunrise: 'সূর্যোদয়', sunset: 'সূর্যাস্ত', moonrise: 'চন্দ্রোদয়', moonset: 'চন্দ্রাস্ত', sunRashi: 'সূর্য রাশি',
  abhijit: 'অভিজিৎ মুহূর্ত', vijaya: 'বিজয় মুহূর্ত', amritKaal: 'অমৃত কাল',
  sarvarthaSiddhi: 'সর্বার্থ সিদ্ধি যোগ', rahuKaal: 'রাহু কাল', yamagandaKaal: 'যমঘণ্ট কাল',
  karanaNow: 'করণ (বর্তমান)', karanaSunrise: 'করণ (সূর্যোদয়ে)',
  praharDay: 'দিনের {n} প্রহর', praharNight: 'রাতের {n} প্রহর',
  today: 'আজ', tomorrow: 'আগামীকাল', nextDay: 'পরের দিন', rangeTo: 'থেকে', sarvarthaToday: 'আজ আছে',
  loading: 'লোড হচ্ছে...', selectDate: 'তারিখ বেছে নিন', backToToday: 'আজকে ফিরে যান',
  enterCity: 'শহরের নাম লিখুন...', apply: 'প্রয়োগ করুন',
  cityHint: 'যেকোনো শহর চলবে — যেমন মুম্বাই, বেঙ্গালুরু, চেন্নাই, কলকাতা, বারাণসী',
  changeLocation: 'স্থান পরিবর্তন', sacredPanchang: 'পবিত্র পঞ্চাঙ্গ', tagline: 'আপনার আকাশ। আপনার গল্প।',
  sunriseSunset: 'সূর্যোদয় ও সূর্যাস্ত', moonriseMoonset: 'চন্দ্রোদয় ও চন্দ্রাস্ত', none: 'নেই',
  istNote: 'ভারতীয় প্রমাণ সময় (IST)', preparing: 'প্রস্তুত হচ্ছে...', share: 'পঞ্চাঙ্গ শেয়ার করুন',
  switchLang: 'পঞ্চাঙ্গের ভাষা বদলান', defaultShlok: 'ওঁ সর্বে ভবন্তু সুখিনঃ',
  todaysTithi: 'আজকের তিথি', paksha: 'পক্ষ', ritu: 'ঋতু', maas: 'মাস',
  pakshaSfx: 'পক্ষ', rituSfx: 'ঋতু', maasSfx: 'মাস',
  vikramSamvat: 'বিক্রম সংবৎ', shakaSamvat: 'শক সংবৎ', starts: 'শুরু', ends: 'শেষ',
  grahaPositions: 'গ্রহ অবস্থান', rashiPositions: 'রাশি অবস্থান', bySign: 'চন্দ্র রাশি অনুসারে',
  highlights1: 'আজকের', highlights2: 'বিশেষ', posterTo: 'থেকে',
  sarvarthaPresent: 'সর্বার্থ সিদ্ধি যোগ আজ বিদ্যমান।',
};

const TA: PanchangText = {
  brand: 'த்ரேதேவா அஸ்ட்ரோ',
  tithi: 'திதி', nakshatra: 'நட்சத்திரம்', moonRashi: 'சந்திர ராசி', vara: 'கிழமை', yoga: 'யோகம்', karana: 'கரணம்',
  sunrise: 'சூரிய உதயம்', sunset: 'சூரிய அஸ்தமனம்', moonrise: 'சந்திர உதயம்', moonset: 'சந்திர அஸ்தமனம்', sunRashi: 'சூரிய ராசி',
  abhijit: 'அபிஜித் முகூர்த்தம்', vijaya: 'விஜய முகூர்த்தம்', amritKaal: 'அமிர்த காலம்',
  sarvarthaSiddhi: 'சர்வார்த்த சித்தி யோகம்', rahuKaal: 'ராகு காலம்', yamagandaKaal: 'எமகண்டம்',
  karanaNow: 'கரணம் (தற்போதைய)', karanaSunrise: 'கரணம் (சூரிய உதயத்தில்)',
  praharDay: 'பகல் {n}ஆம் ஜாமம்', praharNight: 'இரவு {n}ஆம் ஜாமம்',
  today: 'இன்று', tomorrow: 'நாளை', nextDay: 'மறுநாள்', rangeTo: 'முதல்', sarvarthaToday: 'இன்று உள்ளது',
  loading: 'ஏற்றப்படுகிறது...', selectDate: 'தேதியைத் தேர்ந்தெடுக்கவும்', backToToday: 'இன்றைக்குத் திரும்பு',
  enterCity: 'நகரத்தின் பெயரை உள்ளிடவும்...', apply: 'பயன்படுத்து',
  cityHint: 'எந்த நகரமும் செல்லும் — எ.கா. மும்பை, பெங்களூரு, சென்னை, கொல்கத்தா, வாரணாசி',
  changeLocation: 'இடத்தை மாற்று', sacredPanchang: 'புனித பஞ்சாங்கம்', tagline: 'உங்கள் வானம். உங்கள் கதை.',
  sunriseSunset: 'சூரிய உதயம் & அஸ்தமனம்', moonriseMoonset: 'சந்திர உதயம் & அஸ்தமனம்', none: 'இல்லை',
  istNote: 'இந்திய நிலையான நேரம் (IST)', preparing: 'தயாராகிறது...', share: 'பஞ்சாங்கத்தைப் பகிர்',
  switchLang: 'பஞ்சாங்க மொழியை மாற்று', defaultShlok: 'ஓம் சர்வே பவந்து சுகினஃ',
  todaysTithi: 'இன்றைய திதி', paksha: 'பக்ஷம்', ritu: 'ருது', maas: 'மாதம்',
  pakshaSfx: '', rituSfx: 'ருது', maasSfx: 'மாதம்',
  vikramSamvat: 'விக்ரம சம்வத்', shakaSamvat: 'சக சம்வத்', starts: 'தொடக்கம்', ends: 'முடிவு',
  grahaPositions: 'கிரக நிலை', rashiPositions: 'ராசி நிலை', bySign: 'சந்திர ராசிப்படி',
  highlights1: 'இன்றைய', highlights2: 'சிறப்புகள்', posterTo: 'முதல்',
  sarvarthaPresent: 'சர்வார்த்த சித்தி யோகம் இன்று உள்ளது.',
};

const TE: PanchangText = {
  brand: 'త్రేదేవా ఆస్ట్రో',
  tithi: 'తిథి', nakshatra: 'నక్షత్రం', moonRashi: 'చంద్ర రాశి', vara: 'వారం', yoga: 'యోగం', karana: 'కరణం',
  sunrise: 'సూర్యోదయం', sunset: 'సూర్యాస్తమయం', moonrise: 'చంద్రోదయం', moonset: 'చంద్రాస్తమయం', sunRashi: 'సూర్య రాశి',
  abhijit: 'అభిజిత్ ముహూర్తం', vijaya: 'విజయ ముహూర్తం', amritKaal: 'అమృత కాలం',
  sarvarthaSiddhi: 'సర్వార్థ సిద్ధి యోగం', rahuKaal: 'రాహు కాలం', yamagandaKaal: 'యమగండ కాలం',
  karanaNow: 'కరణం (ప్రస్తుతం)', karanaSunrise: 'కరణం (సూర్యోదయ సమయంలో)',
  praharDay: 'పగటి {n}వ ప్రహరం', praharNight: 'రాత్రి {n}వ ప్రహరం',
  today: 'ఈ రోజు', tomorrow: 'రేపు', nextDay: 'మరుసటి రోజు', rangeTo: 'నుండి', sarvarthaToday: 'ఈ రోజు ఉంది',
  loading: 'లోడ్ అవుతోంది...', selectDate: 'తేదీని ఎంచుకోండి', backToToday: 'ఈ రోజుకు తిరిగి వెళ్ళండి',
  enterCity: 'నగరం పేరు నమోదు చేయండి...', apply: 'వర్తింపజేయి',
  cityHint: 'ఏ నగరమైనా పని చేస్తుంది — ఉదా. ముంబై, బెంగళూరు, చెన్నై, కోల్‌కతా, వారణాసి',
  changeLocation: 'స్థానం మార్చండి', sacredPanchang: 'పవిత్ర పంచాంగం', tagline: 'మీ ఆకాశం. మీ కథ.',
  sunriseSunset: 'సూర్యోదయం & సూర్యాస్తమయం', moonriseMoonset: 'చంద్రోదయం & చంద్రాస్తమయం', none: 'లేదు',
  istNote: 'భారత ప్రామాణిక సమయం (IST)', preparing: 'సిద్ధమవుతోంది...', share: 'పంచాంగాన్ని షేర్ చేయండి',
  switchLang: 'పంచాంగ భాషను మార్చండి', defaultShlok: 'ఓం సర్వే భవంతు సుఖినః',
  todaysTithi: 'నేటి తిథి', paksha: 'పక్షం', ritu: 'ఋతువు', maas: 'మాసం',
  pakshaSfx: 'పక్షం', rituSfx: 'ఋతువు', maasSfx: 'మాసం',
  vikramSamvat: 'విక్రమ సంవత్', shakaSamvat: 'శక సంవత్', starts: 'ప్రారంభం', ends: 'ముగింపు',
  grahaPositions: 'గ్రహ స్థితి', rashiPositions: 'రాశి స్థితి', bySign: 'చంద్ర రాశి ప్రకారం',
  highlights1: 'నేటి', highlights2: 'విశేషాలు', posterTo: 'నుండి',
  sarvarthaPresent: 'సర్వార్థ సిద్ధి యోగం ఈ రోజు ఉంది.',
};

const TEXT: Record<PanchangLang, PanchangText> = { en: EN, hi: HI, mr: MR, bn: BN, ta: TA, te: TE };

export function panchangText(lang: PanchangLang): PanchangText {
  return TEXT[lang];
}
