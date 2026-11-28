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
  ["m", "म"],
  ["t", "त"],
  ["d", "द"],
  ["r", "र"],
  ["l", "ल"],
  ["n", "न"],
  ["s", "स"],
  ["z", "ज़"],
  ["j", "ज"],
  ["y", "य"],
  ["v", "व"],
  ["w", "व"],
  ["h", "ह"],
];

function matraFor(rest: string): string {
  if (rest.startsWith("aa") || rest.startsWith("a")) return "ा";
  if (rest.startsWith("ii")) return "ी";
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
  if (rest.startsWith("aa") || rest.startsWith("ii") || rest.startsWith("oo") || rest.startsWith("uu")) return 2;
  if (rest.startsWith("ae") || rest.startsWith("ai") || rest.startsWith("au")) return 2;
  return 1;
}

function fallbackTransliterate(word: string): string {
  const s = word.toLowerCase();
  let i = 0;
  let out = "";
  while (i < s.length) {
    if (i === 0) {
      if (s.startsWith("aa", 0)) { out += "आ"; i += 2; continue; }
      if (s.startsWith("a", 0)) { out += "अ"; i += 1; continue; }
      if (s.startsWith("ii", 0)) { out += "ई"; i += 2; continue; }
      if (s.startsWith("i", 0)) { out += "इ"; i += 1; continue; }
      if (s.startsWith("oo", 0)) { out += "ऊ"; i += 2; continue; }
      if (s.startsWith("u", 0)) { out += "उ"; i += 1; continue; }
      if (s.startsWith("ae", 0) || s.startsWith("ai", 0)) { out += "ऐ"; i += 2; continue; }
      if (s.startsWith("e", 0)) { out += "ए"; i += 1; continue; }
      if (s.startsWith("au", 0)) { out += "औ"; i += 2; continue; }
      if (s.startsWith("o", 0)) { out += "ओ"; i += 1; continue; }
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
    if ("aeiou".includes(s[i])) {
      const m = matraFor(s.slice(i));
      out += m === "" ? "अ" : m;
      i += 1;
      continue;
    }
    out += s[i];
    i += 1;
  }
  return out;
}

/** Transliterate a string (names/words/Hinglish) to Devanagari. */
export function transliterate(input: string): string {
  if (!input) return "";
  const trimmed = input.trim();
  if (!trimmed) return "";
  const hasDevanagari = /[\u0900-\u097F]/.test(trimmed);
  if (hasDevanagari) return trimmed;

  const parts = trimmed.split(/(\s+)/).map((part) => {
    if (/^\s+$/.test(part)) return part;
    const key = part.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!key) return part;
    const hit = DICTIONARY[key];
    if (hit) return hit;
    const stripped = key.replace(/[aieuo]+$/g, "");
    if (stripped && DICTIONARY[stripped]) return DICTIONARY[stripped];
    return fallbackTransliterate(key);
  });
  return parts.join("").replace(/\s+/g, " ").trim();
}

/** Transliterate input with smart spacing (used by the form UI). */
export function transliterateFields(value: string): string {
  return transliterate(value);
}
