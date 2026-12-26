/**
 * Formats de date et noms de mois, par langue du modele.
 *
 * Le mois d'une allocation separe une valeur d'un libelle : la lettre
 * francaise doit contenir « novembre », la lettre russe « ноябрь ». La valeur
 * transportee par le formulaire reste le numero du mois (« 11 »), et c'est le
 * moteur de rendu qui la convertit en libelle dans la langue du modele.
 *
 * Les noms de mois sont donnes dans la forme que la lettre emploie reellement.
 * Ukainien et georgien exigent le genitif (« за листопада 2026 року »,
 * « 2026 წლის ნოემბრის თვისთვის »), l'arménien aussi (« 2026 թվականի նոյեմբերի »),
 * les autres langues se contentent du nominatif.
 */

export const MOIS_NOMS: Record<string, readonly string[]> = {
  fr: [
    "janvier",
    "février",
    "mars",
    "avril",
    "mai",
    "juin",
    "juillet",
    "août",
    "septembre",
    "octobre",
    "novembre",
    "décembre",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  es: [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ],
  uk: [
    "січня",
    "лютого",
    "березня",
    "квітня",
    "травня",
    "червня",
    "липня",
    "серпня",
    "вересня",
    "жовтня",
    "листопада",
    "грудня",
  ],
  ar: [
    "يناير",
    "فبراير",
    "مارس",
    "أبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
  ],
  fa: [
    "ژانویه",
    "فوریه",
    "مارس",
    "آوریل",
    "مه",
    "ژوئن",
    "ژوئیه",
    "اوت",
    "سپتامبر",
    "اکتبر",
    "نوامبر",
    "دسامبر",
  ],
  ps: [
    "جنوری",
    "فبروری",
    "مارچ",
    "اپریل",
    "می",
    "جون",
    "جولای",
    "اگست",
    "سپتمبر",
    "اکتوبر",
    "نومبر",
    "دسمبر",
  ],
  tr: [
    "ocak",
    "şubat",
    "mart",
    "nisan",
    "mayıs",
    "haziran",
    "temmuz",
    "ağustos",
    "eylül",
    "ekim",
    "kasım",
    "aralık",
  ],
  ka: [
    "იანვრის",
    "თებერვლის",
    "მარტის",
    "აპრილის",
    "მაისის",
    "ივნისის",
    "ივლისის",
    "აგვისტოს",
    "სექტემბრის",
    "ოქტომბრის",
    "ნოემბრის",
    "დეკემბრის",
  ],
  ru: [
    "январь",
    "февраль",
    "март",
    "апрель",
    "май",
    "июнь",
    "июль",
    "август",
    "сентябрь",
    "октябрь",
    "ноябрь",
    "декабрь",
  ],
  hy: [
    "հունվարի",
    "փետրվարի",
    "մարտի",
    "ապրիլի",
    "մայիսի",
    "հունիսի",
    "հուլիսի",
    "օգոստոսի",
    "սեպտեմբերի",
    "հոկտեմბერի",
    "նոյեմბერի",
    "դեկտեմბერի",
  ],
  tg: [
    "январь",
    "февраль",
    "март",
    "апрель",
    "май",
    "июн",
    "июл",
    "август",
    "сентябр",
    "октябр",
    "ноябр",
    "декабр",
  ],
  am: [
    "ጃንዩወሪ",
    "ፌብሩወሪ",
    "ማርች",
    "ኤፕሪል",
    "ሜይ",
    "ጁን",
    "ጁላይ",
    "ኦገስት",
    "ሴፕቴምበር",
    "ኦክቶበር",
    "ኖቬምበር",
    "ዲሴምበር",
  ],
  ce: [
    "январяхь",
    "февраляхь",
    "мартахь",
    "апреляхь",
    "маяхь",
    "июнехь",
    "июлехь",
    "августехь",
    "сентябрехь",
    "октябрехь",
    "ноябрехь",
    "декабрехь",
  ],
  kk: [
    "қаңтар",
    "ақпан",
    "наурыз",
    "сәуір",
    "мамыр",
    "маусым",
    "шілде",
    "тамыз",
    "қыркүйек",
    "қазан",
    "қараша",
    "желтоқсан",
  ],
  pt: [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
  ],
};

/**
 * Separateur de date par langue. Les pays d'Europe et d'Asie centrale
 * utilisent le point, les autres la barre oblique.
 */
export const SEPARATEUR_DATE: Record<string, string> = {
  fr: "/",
  en: "/",
  es: "/",
  uk: ".",
  ar: "/",
  fa: "/",
  ps: "/",
  tr: ".",
  ka: ".",
  ru: ".",
  hy: ".",
  tg: ".",
  am: "/",
  ce: ".",
  kk: ".",
  pt: "/",
};

/** Langue de repli : le francais est la seule langue a faire autorite. */
export function nomMois(valeur: string, langue: string): string {
  const n = Number.parseInt(valeur, 10);
  if (!Number.isFinite(n) || n < 1 || n > 12) return "";
  const noms = MOIS_NOMS[langue] ?? MOIS_NOMS.fr;
  return noms[n - 1];
}

/** Libelles des mois pour l'interface : langue de l'ecran, repli francais. */
export function libellesMois(langue: string): readonly string[] {
  return MOIS_NOMS[langue] ?? MOIS_NOMS.fr;
}

/**
 * Une date se lit differemment selon la langue : « 10/11/2026 » en francais,
 * « 10.11.2026 » en russe, en ukrainien et en turc. Le champ conserve la forme ISO.
 */
export function formaterDate(valeur: string, langue: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valeur.trim());
  if (!m) return valeur;
  const [, annee, mois, jour] = m;
  const sep = SEPARATEUR_DATE[langue] ?? "/";
  return `${jour}${sep}${mois}${sep}${annee}`;
}
