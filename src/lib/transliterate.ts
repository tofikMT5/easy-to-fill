/* ------------------------------------------------------------------
 * Offline rule-based Hinglish -> Devanagari transliteration.
 * Used for offline typing in Hindi fields. Not perfect, deterministic,
 * and never sends anything to a third party.
 * ------------------------------------------------------------------ */

const DICTIONARY: Record<string, string> = {
  rajesh: "राजेश",
  ramesh: "रमेश",
  suresh: "सुरेश",
  surendra: "सुरेंद्र",
  mahesh: "महेश",
  mahendra: "महेंद्र",
  vijay: "विजय",
  vinod: "विनोद",
  kiran: "किरण",
  sunil: "सुनील",
  amit: "अमित",
  anil: "अनिल",
  aravind: "अरविंद",
  arvind: "अरविंद",
  avinash: "अविनाश",
  chandan: "चंदन",
  chander: "चन्द्र",
  deepak: "दीपक",
  dinesh: "दिनेश",
  ganesh: "गणेश",
  geeta: "गीता",
  gokul: "गोकुल",
  hareram: "हरेराम",
  harish: "हरिश",
  ishwar: "ईश्वर",
  jaya: "जय",
  jayant: "जयंत",
  kajal: "काजल",
  kalyan: "कल्याण",
  kanhaiya: "कन्हाईया",
  krishan: "कृष्ण",
  lakhman: "लक्ष्मण",
  lalit: "ललिता",
  mohan: "मोहन",
  narendra: "नरेंद्र",
  nikhil: "निकेल",
  nani: "नानी",
  nandan: "नंदन",
  pratap: "प्रताप",
  priti: "प्रीति",
  priya: "प्रिया",
  pooja: "पूजा",
  rakesh: "रकेश",
  ram: "राम",
  raman: "रामन",
  ramsingh: "रामसिंह",
  ramkrishna: "रामकृष्ण",
  ramkishan: "रामकिशन",
  ramnath: "रामनाथ",
  ranbir: "रणवीर",
  rajasthan: "राजस्थान",
  rekha: "रेखा",
  reshma: "रेशमा",
  rishabh: "ऋषभ",
  rohit: "रोहित",
  rohan: "रोहन",
  sachin: "सचिन",
  sadhana: "साधना",
  sanjay: "संजय",
  sharma: "शर्मा",
  shri: "श्री",
  sidhu: "सिधु",
  singh: "सिंह",
  shiv: "शिव",
  shiva: "शिव",
  sundaram: "सुंदरम",
  teja: "तेज",
  vaibhav: "वैभव",
  vidya: "विद्या",
  vivek: "विवेक",
  vishal: "विशाल",
  vinay: "विनय",
  virendra: "वीरेंद्र",
  lakshmi: "लक्ष्मी",
  kamla: "कमला",
  lata: "लाता",
  sudha: "सुधा",
  sushma: "सुशीला",
  meena: "मीना",
  suman: "सुमन",
  kamal: "कमल",
  father: "पिता",
  mother: "माता",
  son: "पुत्र",
  daughter: "पुत्री",
  address: "पता",
  village: "गांव",
  town: "शहर",
  city: "शहर",
  district: "जिला",
  state: "राज्य",
  pincode: "पिनकोड",
  block: "ब्लॉक",
  gram: "ग्राम",
  panchayat: "पंचायत",
  name: "नाम",
  fullname: "पूरा नाम",
  fathername: "पिता का नाम",
  mothername: "माता का नाम",
  gender: "लिंग",
  male: "पुरुष",
  female: "महिला",
  other: "अन्य",
  third: "अन्य",
  date: "दिनांक",
  dob: "जन्म तिथि",
  birth: "जन्म",
  age: "आयु",
  amount: "राशि",
  quantity: "मात्रा",
  remark: "टिप्पणी",
  remarks: "टिप्पणी",
  ajmer: "अजमेर",
  alwar: "अलवर",
  sikar: "सीकर",
  jaipur: "जयपुर",
  udaipur: "उदयपुर",
  jodhpur: "जोधपुर",
  bhilwara: "भीलवाड़ा",
  jhunjhunu: "झुंझुनू",
  bharatpur: "भरतपुर",
  nagaur: "नागौर",
  bassi: "बस्सी",
  gramin: "ग्रामीण",
  nagariya: "नगरीय",
  rampura: "रामपुरा",
  kisan: "किसान",
  kheti: "खेती",
  majdoori: "मजदूरी",
  grihini: "गृहिणी",
  chhatra: "छात्र",
  patwari: "पटवारी",
  tehsildar: "तहसीलदार",
  sarpanch: "सरपंच",
  shrimati: "श्रीमती",
  srimati: "श्रीमती",
  devi: "देवी",
  lal: "लाल",
  kumar: "कुमार",
  prarthi: "प्रार्थी",
  aay: "आय",
  praman: "प्रमाण",
  patra: "पत्र",
  shasan: "शासन",
  pension: "पेंशन",
  sewa: "सेवा",
  sevayojan: "सेवायोजन",
  vyavasay: "व्यवसाय",
  vyapar: "व्यापार",
  dokan: "दुकान",
  makan: "मकान",
  number: "नंबर",
  no: "नं.",
  mohalla: "मोहल्ला",
  post: "पोस्ट",
  janpad: "जनपद",
  tehsil: "तहसील",
  zilla: "जिला",
  jila: "जिला",
  rajsthan: "राजस्थान",
  sthai: "स्थाई",
  pata: "पता",
  karan: "कारण",
  chhatravritti: "छात्रवृत्ति",
  shiksha: "शिक्षा",
  yojna: "योजना",
  yojana: "योजना",
  hetu: "हेतु",
  sarkari: "सरकारी",
  aawedan: "आवेदन",
  aavedan: "आवेदन",
  varshik: "वार्षिक",
  kul: "कुल",
  parivar: "परिवार",
  sadasya: "सदस्य",
  krishi: "कृषि",
  bhumi: "भूमि",
  kshetraphal: "क्षेत्रफल",
  kushal: "कुशल",
  akushal: "अकुशल",
  bhumihin: "भूमिहीन",
  khetihar: "खेतिहर",
  ru: "रु.",
  rs: "रु.",
  tofik: "तौफ़ीक",
  tofique: "तौफ़ीक",
  taufeeq: "तौफ़ीक",
  toufik: "तौफ़ीक",
  toufeeq: "तौफ़ीक",
  husan: "हुसैन",
  husain: "हुसैन",
  hussain: "हुसैन",
  hasan: "हसन",
  ahsan: "अहसान",
  ehsan: "एहसान",
  khan: "खान",
  ali: "अली",
  mohammad: "मोहम्मद",
  ahmed: "अहमद",
  ansari: "अंसारी",
  verma: "वर्मा",
  jat: "जाट",
  jatav: "जाटव",
  mina: "मीणा",
  gurjar: "गुर्जर",
  gujjar: "गुर्जर",
  rajput: "राजपूत",
  yadav: "यादव",
  gupta: "गुप्ता",
  agarwal: "अग्रवाल",
  jain: "जैन",
  brahmin: "ब्राह्मण",
  sc: "अनुसूचित जाति",
  st: "अनुसूचित जनजाति",
  obc: "अन्य पिछड़ा वर्ग",
  gen: "सामान्य",
  general: "सामान्य",
  hindu: "हिन्दू",
  muslim: "मुस्लिम",
  sikh: "सिख",
  isai: "ईसाई",
  bhamashah: "भामाशाह",
  aadhaar: "आधार",
  adhar: "आधार",
  rashan: "राशन",
  ration: "राशन",
  gawah: "गवाह",
  shapath: "शपथ",
  jaati: "जाति",
  jati: "जाति",
  upjati: "उपजाति",
  subcaste: "उपजाति",
  caste: "जाति",
  vivahit: "विवाहित",
  avivahit: "अविवाहित",
  married: "विवाहित",
  unmarried: "अविवाहित",
  yes: "हाँ",
  haan: "हाँ",
  nahin: "नहीं",
};

const FALLBACK_CONS: Array<[string, string]> = [
  ["chh", "छ"],
  ["bh", "भ"],
  ["ph", "फ"],
  ["kh", "ख"],
  ["gh", "घ"],
  ["dh", "ध"],
  ["th", "थ"],
  ["sh", "श"],
  ["jh", "झ"],
  ["ch", "च"],
  ["rr", "र"],
  ["ll", "ल"],
  ["gn", "घ"],
  ["hr", "ह"],
  ["k", "क"],
  ["g", "ग"],
  ["b", "ब"],
  ["p", "प"],
  ["f", "फ़"],
  ["m", "म"],
  ["t", "त"],
  ["d", "द"],
  ["r", "र"],
  ["l", "ल"],
  ["n", "न"],
  ["s", "स"],
  ["z", "ज़"],
  ["j", "ज"],
  ["q", "क़"],
  ["c", "क"],
  ["x", "क्स"],
  ["y", "य"],
  ["v", "व"],
  ["w", "व"],
  ["h", "ह"],
];

function matraFor(rest: string): string {
  if (rest.startsWith("aa") || rest.startsWith("a")) return "ा";
  if (rest.startsWith("ii") || rest.startsWith("ee")) return "ी";
  if (rest.startsWith("i")) return "ि";
  if (rest.startsWith("oo") || rest.startsWith("uu")) return "ू";
  if (rest.startsWith("u")) return "ु";
  if (rest.startsWith("ae") || rest.startsWith("ai")) return "ै";
  if (rest.startsWith("e")) return "े";
  if (rest.startsWith("au")) return "ौ";
  if (rest.startsWith("o")) return "ो";
  return "";
}

function consumeVowel(s: string, i: number): number {
  const rest = s.slice(i);
  if (rest.startsWith("aa") || rest.startsWith("ii") || rest.startsWith("oo") || rest.startsWith("uu") || rest.startsWith("ee")) return 2;
  if (rest.startsWith("ae") || rest.startsWith("ai") || rest.startsWith("au")) return 2;
  return 1;
}

function independentVowelFor(rest: string): [string, number] {
  if (rest.startsWith("aa")) return ["आ", 2];
  if (rest.startsWith("a")) return ["अ", 1];
  if (rest.startsWith("ii") || rest.startsWith("ee")) return ["ई", 2];
  if (rest.startsWith("i")) return ["इ", 1];
  if (rest.startsWith("oo") || rest.startsWith("uu")) return ["ऊ", 2];
  if (rest.startsWith("u")) return ["उ", 1];
  if (rest.startsWith("ae") || rest.startsWith("ai")) return ["ऐ", 2];
  if (rest.startsWith("e")) return ["ए", 1];
  if (rest.startsWith("au")) return ["औ", 2];
  if (rest.startsWith("o")) return ["ओ", 1];
  return ["", 0];
}

function fallbackTransliterate(word: string): string {
  const s = word.toLowerCase();
  let i = 0;
  let out = "";
  while (i < s.length) {
    // If at the start or after another vowel, use independent vowel (never combining matra)
    const [iv, ivLen] = independentVowelFor(s.slice(i));
    if (iv) {
      out += iv;
      i += ivLen;
      continue;
    }

    const remaining = s.slice(i);
    let matched = false;
    for (const [pat, val] of FALLBACK_CONS) {
      if (remaining.startsWith(pat)) {
        out += val;
        i += pat.length;
        const m = matraFor(s.slice(i));
        if (m) {
          out += m;
          i += consumeVowel(s, i);
        }
        matched = true;
        break;
      }
    }
    if (matched) continue;

    out += s[i];
    i += 1;
  }
  return out;
}

/** Transliterate a string (names/words/Hinglish) to Devanagari. Preserves existing Devanagari, punctuation, numbers, and spacing. */
export function transliterate(input: string): string {
  if (!input) return "";

  return input.replace(/([a-zA-Z]+)/g, (match) => {
    const key = match.toLowerCase();
    if (DICTIONARY[key]) return DICTIONARY[key];
    const stripped = key.replace(/[aieuo]+$/g, "");
    if (stripped && DICTIONARY[stripped]) return DICTIONARY[stripped];
    return fallbackTransliterate(key);
  });
}

/** Transliterate input with smart spacing (used by the form UI). */
export function transliterateFields(value: string): string {
  return transliterate(value);
}
