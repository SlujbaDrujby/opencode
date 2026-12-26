/**
 * Etiquette des options du formulaire et objet du courriel, dans les 16 langues.
 *
 * Le fichier `modele.json` porte ces libelles : ils servent a la fois a
 * l'interface (majuscule) et a la lettre (minuscule, via `libelle_lettre`).
 * Ce script est le donneur : il complete les langues manquantes sans ecraser
 * les traductions deja faites.
 *
 * Usage : node scripts/formulaire-labels.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DOSSIER = join("data", "forms", "allocations-mensuelles");
const CHEMIN = join(DOSSIER, "modele.json");

const LANGUES = [
  "fr",
  "en",
  "es",
  "uk",
  "ar",
  "fa",
  "ps",
  "tr",
  "ka",
  "ru",
  "hy",
  "tg",
  "am",
  "ce",
  "kk",
  "pt",
];

/** Libelles d'interface (majuscule) et libelles de lettre (minuscule). */
const OPTIONS = {
  DEPOT_MODE: {
    email: {
      libelles: {
        fr: "Par courriel (recommandé)",
        en: "By email (recommended)",
        es: "Por correo electrónico (recomendado)",
        uk: "Електронною поштою (рекомендовано)",
        ar: "عن طريق البريد الإلكتروني (موصى به)",
        fa: "از طریق ایمیل (توصیه می‌شود)",
        ps: "په برېښنیک لیک (سپارل شوی)",
        tr: "E-posta ile (önerilir)",
        ka: "ელ. ფოსტით (რეკომენდებულია)",
        ru: "По электронной почте (рекомендуется)",
        hy: "Էլ. փոստով (խորհուրդվում է)",
        tg: "Бо почтаи электронӣ (тавсия медиҳад)",
        am: "በኢሜይል (የሚመከር)",
        ce: "Е-почта (гӀоцӀеку)",
        kk: "Электрондық поштамен (ұсынылады)",
        pt: "Por correio eletrónico (recomendado)",
      },
    },
    personne: {
      libelles: {
        fr: "En personne, au guichet du service",
        en: "In person, at the service desk",
        es: "En persona, en la ventanilla del servicio",
        uk: "Особисто, у службі",
        ar: "شخصيًا، عند مكتب الخدمة",
        fa: "حضوری، در باجهٔ خدمت",
        ps: "په شخصي توګه، د ټولنې د پاتې په ځای کې",
        tr: "Yerinde, servis veznesinde",
        ka: "პირადად, სამსახურის მიღებაზე",
        ru: "Лично, в приёмной службы",
        hy: "Անձական, ծառայության ստորանոցում",
        tg: "Шахсӣ, дар хизмати назардашӣ",
        am: "በድም ላይ፣ አገልግሎቱ ንጹህ በተገልጋይ በርቀት",
        ce: "ШахсӀа, къунал везана",
        kk: "Жеке, қызмет кеңесісте",
        pt: "Em mão, no balcão do serviço",
      },
    },
  },
  LIEN_PARENTE: {
    mere: {
      libelles: {
        fr: "Mère",
        en: "Mother",
        es: "Madre",
        uk: "Мати",
        ar: "الأم",
        fa: "مادر",
        ps: "مور",
        tr: "Anne",
        ka: "დედა",
        ru: "Мать",
        hy: "Մայր",
        tg: "Модар",
        am: "እናት",
        ce: "Ма",
        kk: "Ана",
        pt: "Mãe",
      },
      libelle_lettre: {
        fr: "mère",
        en: "mother",
        es: "madre",
        uk: "мати",
        ar: "الأم",
        fa: "مادر",
        ps: "مور",
        tr: "anne",
        ka: "დედა",
        ru: "мать",
        hy: "մայր",
        tg: "модар",
        am: "እናት",
        ce: "ма",
        kk: "ана",
        pt: "mãe",
      },
    },
    pere: {
      libelles: {
        fr: "Père",
        en: "Father",
        es: "Padre",
        uk: "Батько",
        ar: "الأب",
        fa: "پدر",
        ps: "پلار",
        tr: "Baba",
        ka: "მამა",
        ru: "Отец",
        hy: "Հայր",
        tg: "Подар",
        am: "አባት",
        ce: "Цуь",
        kk: "Әке",
        pt: "Pai",
      },
      libelle_lettre: {
        fr: "père",
        en: "father",
        es: "padre",
        uk: "батько",
        ar: "الأب",
        fa: "پدر",
        ps: "پلار",
        tr: "baba",
        ka: "მამა",
        ru: "отец",
        hy: "հայր",
        tg: "подар",
        am: "አባት",
        ce: "цуь",
        kk: "әке",
        pt: "pai",
      },
    },
    tutrice: {
      libelles: {
        fr: "Tutrice",
        en: "Legal guardian",
        es: "Tutora",
        uk: "Опікунка",
        ar: "الوصية",
        fa: "قیم سرپرست",
        ps: "ډوله نگهدونکه",
        tr: "Vasi",
        ka: "ქალი მოვლე",
        ru: "Опекунша",
        hy: "Օգներուհի",
        tg: "Парварандаи занин",
        am: "የአስማሽን በአስማሽኝ",
        ce: "ТӀаза йицӀе хьэ",
        kk: "Қорғаушы (әйел)",
        pt: "Tutora",
      },
      libelle_lettre: {
        fr: "tutrice",
        en: "legal guardian",
        es: "tutora",
        uk: "опікунка",
        ar: "الوصية",
        fa: "قیم سرپرست",
        ps: "ډوله نگهدونکه",
        tr: "vasi",
        ka: "ქალი მოვლე",
        ru: "опекунша",
        hy: "օգներուհի",
        tg: "парварандаи занин",
        am: "የአስማሽን በአስማሽኝ",
        ce: "тӀаза йицӀе хьэ",
        kk: "қорғаушы (әйел)",
        pt: "tutora",
      },
    },
    tuteur: {
      libelles: {
        fr: "Tuteur",
        en: "Legal guardian",
        es: "Tutor",
        uk: "Опікун",
        ar: "الوصي",
        fa: "قیم",
        ps: "نگهدونکی",
        tr: "Vasi",
        ka: "მოვლე",
        ru: "Опекун",
        hy: "Օգներ",
        tg: "Парварандаи мард",
        am: "የአስማሽን በአስማሽኝ",
        ce: "ТӀаза йицӀе",
        kk: "Қорғаушы (ер)",
        pt: "Tutor",
      },
      libelle_lettre: {
        fr: "tuteur",
        en: "legal guardian",
        es: "tutor",
        uk: "опікун",
        ar: "الوصي",
        fa: "قیم",
        ps: "نگهدونکی",
        tr: "vasi",
        ka: "მოვლე",
        ru: "опекун",
        hy: "օգներ",
        tg: "парварандаи мард",
        am: "የአስማሽን በአስማሽኝ",
        ce: "тӀаза йицӀе",
        kk: "қорғаушы (ер)",
        pt: "tutor",
      },
    },
    autre: {
      libelles: {
        fr: "Autre personne proche",
        en: "Other relative",
        es: "Otro familiar",
        uk: "Інша близька особа",
        ar: "شخص آخر قريب",
        fa: "فرد دیگری از نزدیکان",
        ps: "نور نزدیک کس",
        tr: "Diğer yakın kişi",
        ka: "სხვა ახლოს პირი",
        ru: "Иное лицо",
        hy: "Այլ մոտ անձ",
        tg: "Шахси дигар — як шахси наздик",
        am: "ሌላ ቅርበር ግንድ",
        ce: "Ӏакъ шахсӀа, шегӀа",
        kk: "Басқа жақын адам",
        pt: "Outro familiar",
      },
      libelle_lettre: {
        fr: "autre personne proche",
        en: "other relative",
        es: "otro familiar",
        uk: "інша близька особа",
        ar: "شخص آخر قريب",
        fa: "فرد دیگری از نزدیکان",
        ps: "نور نزدیک کس",
        tr: "diğer yakın kişi",
        ka: "სხვა ახლოს პირი",
        ru: "иное лицо",
        hy: "այլ մոտ անձ",
        tg: "шахси дигар — як шахси наздик",
        am: "ሌላ ቅርበር ግንድ",
        ce: "Ӏакъ шахсӀа, шегӀа",
        kk: "басқа жақын адам",
        pt: "outro familiar",
      },
    },
  },
  COMPTE: {
    oui: {
      libelles: {
        fr: "Oui, j'ai un compte bancaire ou postal",
        en: "Yes, I have a bank or postal account",
        es: "Sí, tengo una cuenta bancaria o postal",
        uk: "Так, у мене є банківський або поштовий рахунок",
        ar: "نعم، لديّ حساب بنكي أو بريدي",
        fa: "بله، حساب بانکی یا پستی دارم",
        ps: "هو، زه بانکي یا پوڅتي حساب لرم",
        tr: "Evet, banka veya posta hesabım var",
        ka: "მაქვს საბანკო ან საფოსტო ანგარიში",
        ru: "Да, у меня есть банковский или почтовый счёт",
        hy: "Այո, բանկային կամ փոստային հաշիվ ունեմ",
        tg: "Ҳа, ман ҳисоби бонкӣ ё почтаӣ дорам",
        am: "አዎ፣ የባንክ ወይም የፖስታ ሂሳብ አለኝ",
        ce: "Ой, санун банкӀа я пошта хьэсан акъе",
        kk: "Иә, банктік немесе пошталық шотым бар",
        pt: "Sim, tenho uma conta bancária ou postal",
      },
    },
    non: {
      libelles: {
        fr: "Non, je n'ai ni compte bancaire ni compte postal",
        en: "No, I have no bank or postal account",
        es: "No, no tengo cuenta bancaria ni postal",
        uk: "Ні, у мене немає ані банківського, ані поштового рахунку",
        ar: "لا، ليس لديّ حساب بنكي ولا بريدي",
        fa: "خیر، حساب بانکی یا پستی ندارم",
        ps: "نه، زه نه بانکي حساب لرم او نه پوڅتي حساب",
        tr: "Hayır, banka veya posta hesabım yok",
        ka: "არ მაქვს საბანკო ან საფოსტო ანგარიში",
        ru: "Нет, у меня нет ни банковского, ни почтового счёта",
        hy: "Ոչ, բանկային կամ փոստային հաշիվ չունեմ",
        tg: "Не, ман ҳисоби бонкӣ ва почтаӣ надорам",
        am: "አይደለም፣ የባንክ ወይም የፖስታ ሂሳብ የለልኝ",
        ce: "Ай, санун банкӀа я пошта хьэсан уьнш",
        kk: "Жоқ, банктік немесе пошталық шотым жоқ",
        pt: "Não, não tenho conta bancária nem postal",
      },
    },
  },
};

/** Objet du courriel, par langue. */
const SUJETS = {
  fr: "Demande d'allocation mensuelle — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  en: "Request for a monthly allowance — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  es: "Solicitud de asignación mensual — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  uk: "Заява на щомісячну виплату — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  ar: "طلب بدل شهري — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  fa: "درخواست کمک‌زندهٔ ماهانه — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  ps: "د میاشتیزې مرستې غوښتنه — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  tr: "Aylık ödeme talebi — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  ka: "თვიური დახმარების მოთხოვნა — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  ru: "Заявление на ежемесячную выплату — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  hy: "Ամսնական վճարի դիմում — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  tg: "Дархости кумаки моҳӯрӣ — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  am: "የወርስ ክፍያ ጥያቄ — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  ce: "Бутт-бутт хьалха йолу алламан дакъа — {{MONTANT}} € — {{MOIS}} бутт {{ANNEE}} сол а — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  kk: "Айлық төлем сұрауы — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
  pt: "Pedido de subsídio mensal — {{MONTANT}} € — {{MOIS}} {{ANNEE}} — {{ENFANT_PRENOM}} {{ENFANT_NOM}}",
};

/**
 * Sujets imposes : le donneur ne remplace un sujet deja present que pour ces
 * langues, ou la redaction a ete arbitree (terme repris de la traduction
 * officielle du reglement dans cette langue).
 */
const SUJETS_FORCES = ["ce"];

const modele = JSON.parse(readFileSync(CHEMIN, "utf8"));
let ajoutes = 0;

for (const champ of modele.champs) {
  const source = OPTIONS[champ.id];
  if (!source) continue;
  for (const option of champ.options) {
    const def = source[option.valeur];
    if (!def) continue;
    option.libelles = option.libelles ?? {};
    for (const langue of LANGUES) {
      if (!option.libelles[langue] && def.libelles[langue]) {
        option.libelles[langue] = def.libelles[langue];
        ajoutes += 1;
      }
    }
    if (def.libelle_lettre) {
      option.libelle_lettre = option.libelle_lettre ?? {};
      for (const langue of LANGUES) {
        if (!option.libelle_lettre[langue] && def.libelle_lettre[langue]) {
          option.libelle_lettre[langue] = def.libelle_lettre[langue];
          ajoutes += 1;
        }
      }
    }
  }
}

modele.sujet = modele.sujet ?? {};
for (const langue of LANGUES) {
  if (!SUJETS[langue]) continue;
  if (!modele.sujet[langue] || SUJETS_FORCES.includes(langue)) {
    modele.sujet[langue] = SUJETS[langue];
    ajoutes += 1;
  }
}

writeFileSync(CHEMIN, JSON.stringify(modele, null, 2) + "\n", "utf8");
console.log(`Libelles completes : ${ajoutes} ajouts.`);
