/**
 * Migration des cles i18n du formulaire.
 *
 * Le formulaire « mds-urgence » est remplace par « allocations-mensuelles » :
 * le destinataire n'est plus une Maison du Departement mais la Cellule
 * migrants, et le demande porte sur une allocation mensuelle (RDEF, p. 33).
 *
 * Ce script met a jour les 16 locales :
 *   - `forms.titres` : nouvelle cle, nouvelle traduction ;
 *   - `forms.subtitle` et `forms.legalNote` : decrivent le nouveau formulaire ;
 *   - six chaines d'interface nouvelles (envoi par courriel, copie, bascule FR) ;
 *   - `forms.champs`, `forms.groupes`, `forms.remarques` : uniquement en fr et
 *     en ru, les autres langues retombent sur les libelles francais du modele.
 *
 * Usage : node scripts/i18n-formulaire-allocations.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LOCALES = [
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

/**
 * Panneau de telechargement, avertissement et bascule de version : donnes a
 * part, dans un fichier JSON, parce que ce sont des chaines longues et que le
 * reste du script est deja charge.
 */
const PANNEAU = JSON.parse(
  readFileSync(join("scripts", "i18n-panneau-formulaire.json"), "utf8")
);

const TITRES = {
  fr: "Demande d'allocation mensuelle (aide financière à domicile, ASE)",
  en: "Request for a monthly allowance (home financial assistance, ASE)",
  es: "Solicitud de asignación mensual (ayuda financiera a domicilio, ASE)",
  uk: "Заява на щомісячну виплату (фінансова допомога на дому, ASE)",
  ar: "طلب بدل شهري (المساعدة المالية في المنزل، ASE)",
  fa: "درخواست کمک‌زندهٔ ماهانه (کمک مالی در منزل، ASE)",
  ps: "غښتنه د میاشتیزې مرسته (د کور د مالی مرسته، ASE)",
  tr: "Aylık ödenecek yardım talebi (yerinde mali yardım, ASE)",
  ka: "თვიური დახმარების მოთხოვნა (სახლში ფინანსური დახმარება, ASE)",
  ru: "Заявление на ежемесячную выплату (финансовая помощь на дому, ASE)",
  hy: "Ամսնական վճարի դիմում (տնային ֆինանսական օգնություն, ASE)",
  tg: "Дархости кумаки моҳӯрӣ (кӯмаки молиявии дар хона, ASE)",
  am: "የወርስ ክፍያ ጥያቄ (በቤት ውስጥ የገንዘብ እርዳታ፣ ASE)",
  ce: "ГӀоцӀарчу АгӀса мазалӀ (къардо мазалӀ, ASE)",
  kk: "Айлық төлем сұрау (үйдегі қаржы көмек, ASE)",
  pt: "Pedido de subsídio mensal (ajuda financeira a domicílio, ASE)",
};

const SUBTITLES = {
  fr: "Composez votre demande d'allocation mensuelle à la Cellule migrants du Département. La lettre se remplit dans votre navigateur, part par courriel en un clic, et s'imprime si vous préférez la déposer en personne : aucune donnée n'est envoyée ni enregistrée.",
  en: "Compose your request for a monthly allowance to the Department's Migrants Unit. The letter is filled in in your browser, sent by email in one click, and printed if you prefer to file it in person: no data is sent or stored.",
  es: "Redacta tu solicitud de asignación mensual a la Unidad de Migrantes del Departamento. La carta se rellena en tu navegador, se envía por correo con un clic y se imprime si prefieres presentarla en persona: no se envía ni se guarda ningún dato.",
  uk: "Складіть запит на щомісячну виплату до Підрозділу мігрантів Департаменту. Лист заповнюється у браузері, надсилається поштою в один клік і друкується, якщо ви подаєте його особисто: дані нікуди не надсилаються і не зберігаються.",
  ar: "اكتب طلب البدل الشهري إلى وحدة المهاجرين لدى القسم. تُعدّ الرسالة في متصفحك وتُرسل بالبريد بضغطة واحدة وتُطبع إن اخترت تقديمها شخصيًا: لا يُرسَل أي بيان ولا يُحفظ.",
  fa: "درخواست کمک‌زندهٔ ماهانه را به واحد مهاجران بخش بنویسید. نامه در مرورگر شما پر می‌شود، با یک کلیک ایمیل می‌شود و اگر بخواهید حضوری تحویل دهید چاپ می‌شود: هیچ داده‌ای ارسال یا ذخیره نمی‌شود.",
  ps: "غښتنه د میاشتیزې مرستې د بخش د مهاجرانو واحد ته جوړه کړئ. لیک په ستاسو په براوزر کې جوړیږي، په یو کلیک له پیښلې لیکلی کېږي، او که غواړئ په حضور کې یې وړاندوئ چاپیږي: هیڅ ډیتا نه لېږل کېږي نه ساتل کېږي.",
  tr: "Talepinizi Departmanın Göçmen Birimine yazın. Mektup tarayıcınızda hazırlanır, tek tıkla e-posta ile gönderilir, isterseniz şahsen teslim için yazdırılır: hiçbir veri gönderilmez veya saklanmaz.",
  ka: "შედგენით თვიური დახმარების მოთხოვნა დეპარტამენტის მიგრაციების განყოფილობაში. წერილი იწერება თქვენს ბრაუზერში, ერთი დაწკაპუნებით იგზავნება ელფოსტით, თუ გსურთ პირადად გააგრათოთ — ბეჭდურად, მონაცემები არსგაზავდება და არ ინახება.",
  ru: "Составьте заявление на ежемесячную выплату в Cellule migrants Департамента. Письмо заполняется в браузере, отправляется по почте в один клик или печатается, если вы подаёте его лично: данные никуда не отправляются и не сохраняются.",
  hy: "Կազմեք ամսնական վճարի դիմումը բաժանման Գաղթաշխտների բաժնին: նամակը լցվում է ձեր դիտարկիչում, ուղարկվում է էլ. փոստով մեկ սեղմադ մի և տպվում է, եթե ցանկանում եք այն անձական կերպ ներկայացնել. տվյալներ ոչ մի կտրվում են, ոչ էլ պահվում.",
  tg: "Дархости кумаки моҳӯрӣ ба вониши муҳоҷирони Департамент тайёр кунед. Мактуб дар браузери шумо пур мешавад, бо як зерр ба почта фиристода мешавад ва агар хоҳед шахсан супоред, чоп мешавад: ҳеҷ як маълумот фиристода намешавад ва нигоҳ дошта намешавад.",
  am: "የወርስ ክፍያ ጥያቄዎን በክፍሉ የስልጣን ክፍል ያዘጋጁ። ደብዳቤው በአሳሽዎ ውስጥ ይሞላል፣ በአንድ ንክኪ በኢሜይል ይላካል፣ እና በራስዎ ማስገብቀቅ ከፈለጉ ይታተማል፦ ምንም መረጃ አይላክም እና አይቀመጥምም።",
  ce: "ГӀоцӀарчу АгӀса мазалӀ макӀийт Департаментан ГӀоцӀарчу къунал куне. Хулас дар браузер шъо кху унакӀо, зиан икъә аз е-почта кху рехьа, енни пайда кхьан ху ла кху де, йикъә хьӀаза кху рахь: маълумот ни тьӀа тьохьу, ни Ӏахъуей.",
  kk: "Айлық төлем сұрауын департаменттің мигранттар бөліміне жазыңыз. Хат браузеріңізде толтырылады, бір басумен электрондық пошта арқылы жіберіледі, ал егер өзіңіз тапсырғыңыз келсе — басылып шығады: деректер ешқайда жіберілмейді және сақталмайды.",
  pt: "Redija o seu pedido de subsídio mensal junto da Unidade de Migrantes do Departamento. A carta é preenchida no seu navegador, enviada por email com um clique e impressa se preferir apresentá-la presencialmente: nenhum dado é enviado ou guardado.",
};

const LEGAL = {
  fr: "Fondements : Règlement départemental Enfance-Famille 2025 (p. 33, « b/ Les allocations mensuelles »), art. L. 221-1, L. 222-2 et L. 222-3 CASF, L. 211-2 et L. 211-5 CRPA, L. 112-3 et L. 112-8 CRPA, R. 223-2 CASF.",
  en: "Legal basis: Règlement départemental Enfance-Famille 2025 (p. 33, “b/ Les allocations mensuelles”), art. L. 221-1, L. 222-2 and L. 222-3 CASF, L. 211-2 and L. 211-5 CRPA, L. 112-3 and L. 112-8 CRPA, R. 223-2 CASF.",
  es: "Fundamentos: Règlement départemental Enfance-Famille 2025 (p. 33, « b/ Les allocations mensuelles »), arts. L. 221-1, L. 222-2 y L. 222-3 CASF, L. 211-2 y L. 211-5 CRPA, L. 112-3 y L. 112-8 CRPA, R. 223-2 CASF.",
  uk: "Підстави: Règlement départemental Enfance-Famille 2025 (с. 33, « b/ Les allocations mensuelles»), ст. L. 221-1, L. 222-2 і L. 222-3 CASF, L. 211-2 і L. 211-5 CRPA, L. 112-3 і L. 112-8 CRPA, R. 223-2 CASF.",
  ar: "الأسانيد: اللائحة الجهوية للطفولة والأسرة 2025 (ص. 33، « b/ Les allocations mensuelles»)، المادتين L. 221-1 وL. 222-2 وL. 222-3 من CFSF، L. 211-2 وL. 211-5 من CRPA، L. 112-3 وL. 112-8 من CRPA، R. 223-2 من CFSF.",
  fa: "مبانی: Règlement départemental Enfance-Famille 2025 (ص. ۳۳، « b/ Les allocations mensuelles»)، مواد L. 221-1، L. 222-2 وL. 222-3 از CASF، L. 211-2 وL. 211-5 وL. 112-3 وL. 112-8 از CRPA، R. 223-2 از CASF.",
  ps: "بنسټونه: Règlement départemental Enfance-Famille 2025 (مخ ۳۳، « b/ Les allocations mensuelles»)، مادې L. 221-1، L. 222-2 او L. 222-3 از CASF، L. 211-2 او L. 211-5، L. 112-3 او L. 112-8 از CRPA، R. 223-2 از CASF.",
  tr: "Dayanaklar: Règlement départemental Enfance-Famille 2025 (s. 33, “b/ Les allocations mensuelles”), md. L. 221-1, L. 222-2 ve L. 222-3 CASF, L. 211-2 ve L. 211-5 CRPA, L. 112-3 ve L. 112-8 CRPA, R. 223-2 CASF.",
  ka: "საფუძველი: Règlement départemental Enfance-Famille 2025 (გვ. 33, „b/ Les allocations mensuelles“), მუხთ. L. 221-1, L. 222-2 და L. 222-3 CASF, L. 211-2 და L. 211-5 CRPA, L. 112-3 და L. 112-8 CRPA, R. 223-2 CASF.",
  ru: "Основания: Règlement départemental Enfance-Famille 2025 (с. 33, « b/ Les allocations mensuelles»), ст. L. 221-1, L. 222-2 и L. 222-3 CASF, L. 211-2 и L. 211-5 CRPA, L. 112-3 и L. 112-8 CRPA, R. 223-2 CASF.",
  hy: "Հիմքերը՝ Règlement départemental Enfance-Famille 2025 (էջ 33, « b/ Les allocations mensuelles»), հոդվածներ L. 221-1, L. 222-2 և L. 222-3 CASF, L. 211-2 և L. 211-5 CRPA, L. 112-3 և L. 112-8 CRPA, R. 223-2 CASF։",
  tg: "Асосҳо: Règlement départemental Enfance-Famille 2025 (с. 33, « b/ Les allocations mensuelles»), моддаҳои L. 221-1, L. 222-2 ва L. 222-3 CASF, L. 211-2 ва L. 211-5 CRPA, L. 112-3 ва L. 112-8 CRPA, R. 223-2 CASF.",
  am: "ማራጫን፦ Règlement départemental Enfance-Famille 2025 (ገጽ 33, « b/ Les allocations mensuelles»), አንብሮች L. 221-1, L. 222-2 እና L. 222-3 CASF, L. 211-2 እና L. 211-5 CRPA, L. 112-3 እና L. 112-8 CRPA, R. 223-2 CASF።",
  ce: "Асосхо: Règlement départemental Enfance-Famille 2025 (бет 33, « b/ Les allocations mensuelles»), мод L. 221-1, L. 222-2 а L. 222-3 CASF, L. 211-2 а L. 211-5 CRPA, L. 112-3 а L. 112-8 CRPA, R. 223-2 CASF.",
  kk: "Негіздер: Règlement départemental Enfance-Famille 2025 (33-бет, « b/ Les allocations mensuelles»), L. 221-1, L. 222-2 және L. 222-3 CASF, L. 211-2 және L. 211-5 CRPA, L. 112-3 және L. 112-8 CRPA, R. 223-2 CASF.",
  pt: "Fundamentos: Règlement départemental Enfance-Famille 2025 (p. 33, « b/ Les allocations mensuelles»), arts. L. 221-1, L. 222-2 e L. 222-3 CASF, L. 211-2 e L. 211-5 CRPA, L. 112-3 e L. 112-8 CRPA, R. 223-2 CASF.",
};

/** Message affiche quand le destinataire n'a pas ete renseigne. */
const EMAIL_MANQUANT = {
  fr: "Aucune adresse de destinataire : indiquez l'adresse de la Cellule migrants avant d'envoyer.",
  en: "No recipient address: enter the Migrants Unit address before sending.",
  es: "Sin dirección del destinatario: indica la dirección de la Unidad de Migrantes antes de enviar.",
  uk: "Немає адреси одержувача: вкажіть адресу Підрозділу мігрантів перед надсиланням.",
  ar: "لا يوجد عنوان للمستلم: أدخل عنوان وحدة المهاجرين قبل الإرسال.",
  fa: "نشانی گیرنده خالی است: پیش از ارسال، نشانی واحد مهاجران را وارد کنید.",
  ps: "د پته‌والی پته نده: له لېږلو مخکې د مهاجرانو واحد پته ولیکئ.",
  tr: "Alıcı adresi yok: göndermeden önce Göçmen Biriminin adresini girin.",
  ka: "მიმღებლის მისამართი არ არის: გაგზავნამდე შეიყვანეთ მიგრაციების განყოფილობის მისამართი.",
  ru: "Адрес получателя не указан: впишите адрес Cellule migrants перед отправкой.",
  hy: "Ստացողի հասցեն չկա: ուղարկելուց առաջ գրեք գաղթաշխտների բաժնի հասցեն։",
  tg: "Супорандаи муҳриси нест: пеш аз фиристодан супорандаи вониши муҳоҷирониро вочисод кун.",
  am: "የተቀበሪ አድራሻ የለም: ከመላክትዎ በፊት የስልጣን ክፍሉን አድራሻ ያስገቡ።",
  ce: "Адреса получателя уьна: кӀерифе аз йиса аш, адрес ГӀоцӀарчу къунал тӀэфто жоч.",
  kk: "Алуштың мекенжайы жоқ: жібермес бұрын мигранттар бөлімінің мекенжайын енгізіңіз.",
  pt: "Sem endereço do destinatário: indique o endereço da Unidade de Migrantes antes de enviar.",
};

const NOUVELLES = {
  fr: {
    envoyerMailFr: "Envoyer par courriel (français, officiel)",
    envoyerMailTrad: "Envoyer par courriel (traduction)",
    copierLettre: "Copier le texte de la lettre",
    copieLettre: "Lettre copiée",
    versionFr: "Français",
    versionTrad: "Traduction",
  },
  en: {
    envoyerMailFr: "Send by email (French, official)",
    envoyerMailTrad: "Send by email (translation)",
    copierLettre: "Copy the letter text",
    copieLettre: "Letter copied",
    versionFr: "French",
    versionTrad: "Translation",
  },
  es: {
    envoyerMailFr: "Enviar por correo (francés, oficial)",
    envoyerMailTrad: "Enviar por correo (traducción)",
    copierLettre: "Copiar el texto de la carta",
    copieLettre: "Carta copiada",
    versionFr: "Francés",
    versionTrad: "Traducción",
  },
  uk: {
    envoyerMailFr: "Надіслати поштою (французькою, офіційно)",
    envoyerMailTrad: "Надіслати поштою (переклад)",
    copierLettre: "Скопіювати текст листа",
    copieLettre: "Лист скопійовано",
    versionFr: "Французькою",
    versionTrad: "Переклад",
  },
  ar: {
    envoyerMailFr: "الإرسال بالبريد (بالفرنسية، النسخة الرسمية)",
    envoyerMailTrad: "الإرسال بالبريد (الترجمة)",
    copierLettre: "نسخ نص الرسالة",
    copieLettre: "نُسخت الرسالة",
    versionFr: "بالفرنسية",
    versionTrad: "الترجمة",
  },
  fa: {
    envoyerMailFr: "ارسال با ایمیل (به فرانسه، رسمی)",
    envoyerMailTrad: "ارسال با ایمیل (ترجمه)",
    copierLettre: "رونوشت‌برداری از متن نامه",
    copieLettre: "نامه رونوشت شد",
    versionFr: "به فرانسه",
    versionTrad: "ترجمه",
  },
  ps: {
    envoyerMailFr: "له پیښلې له لارې (په فرانسوي، رسمي)",
    envoyerMailTrad: "له پیښلې له لارې (ژبا)",
    copierLettre: "د لیک متن کاپي کړئ",
    copieLettre: "لیک کاپي شو",
    versionFr: "په فرانسوي",
    versionTrad: "ژبا",
  },
  tr: {
    envoyerMailFr: "E-posta ile gönder (Fransızca, resmî)",
    envoyerMailTrad: "E-posta ile gönder (çeviri)",
    copierLettre: "Mektup metnini kopyala",
    copieLettre: "Mektup kopyalandı",
    versionFr: "Fransızca",
    versionTrad: "Çeviri",
  },
  ka: {
    envoyerMailFr: "ელფოსტით გაგზავნა (ფრანგუზ უროგანი)",
    envoyerMailTrad: "ელფოსტით გაგზავნა (თარგმანი)",
    copierLettre: "წერილის ტექსტის კოპირება",
    copieLettre: "წერილი დაკოპირდა",
    versionFr: "ფრანგუზ უროგანი",
    versionTrad: "თარგმანი",
  },
  ru: {
    envoyerMailFr: "Отправить по почте (французский, официальный)",
    envoyerMailTrad: "Отправить по почте (перевод)",
    copierLettre: "Скопировать текст письма",
    copieLettre: "Письмо скопировано",
    versionFr: "Французский",
    versionTrad: "Перевод",
  },
  hy: {
    envoyerMailFr: "Ուղարկել էլ. փոստով (ֆրանսերեն, պաշտոնական)",
    envoyerMailTrad: "Ուղարկել էլ. փոստով (թարգմանություն)",
    copierLettre: "Կրկնակել նամակի տեքստը",
    copieLettre: "Նամակը կրկնակեցվեց",
    versionFr: "Ֆրանսերեն",
    versionTrad: "Թարգմանություն",
  },
  tg: {
    envoyerMailFr: "Аз ба почта (франсӣ, расмӣ)",
    envoyerMailTrad: "Аз ба почта (тарҷума)",
    copierLettre: "Матни нусхаи мактуб копия кун",
    copieLettre: "Мактуб нусха гирифта шуд",
    versionFr: "Франсӣ",
    versionTrad: "Тарҷума",
  },
  am: {
    envoyerMailFr: "በኢሜይል ላክ (በፈራንስኛ፣ ኦፊሴላዊ)",
    envoyerMailTrad: "በኢሜይል ላክ (ትርጉም)",
    copierLettre: "የደብዳቤ ጽሑፍ ቅዳል",
    copieLettre: "ደብዳቤ ተቅዳል",
    versionFr: "በፈራንስኛ",
    versionTrad: "ትርጉም",
  },
  ce: {
    envoyerMailFr: "Ахьыз е-почтакӀе кӀелу (галӏа, расми)",
    envoyerMailTrad: "Ахьыз е-почтакӀе кӀелу (тарҷума)",
    copierLettre: "ХуцӀан мазфӀе къобал кӀе",
    copieLettre: "ХуцӀан къобан да",
    versionFr: "Галӏа",
    versionTrad: "Тарҷума",
  },
  kk: {
    envoyerMailFr: "Электрондық поштамен жіберу (французша, ресми)",
    envoyerMailTrad: "Электрондық поштамен жіберу (аударма)",
    copierLettre: "Хат мәтінін көшірмелеу",
    copieLettre: "Хат көшірмеленді",
    versionFr: "Французша",
    versionTrad: "Аударма",
  },
  pt: {
    envoyerMailFr: "Enviar por email (francês, oficial)",
    envoyerMailTrad: "Enviar por email (tradução)",
    copierLettre: "Copiar o texto da carta",
    copieLettre: "Carta copiada",
    versionFr: "Francês",
    versionTrad: "Tradução",
  },
};

const CONFIDENTIALITE = {
  fr: "Vos données restent dans votre navigateur. Le site ne construit que le texte, le lien d'envoi et le PDF : l'envoi reste de votre ressort, et l'adresse du service est affichée pour que vous la vérifiiez avant de partir.",
  ru: "Данные остаются в вашем браузере. Сайт только собирает текст, ссылку для отправки и PDF: отправка — за вами, а адрес службы показан, чтобы вы его проверили.",
};

const CHAMPS_FR = {
  DEST_EMAIL: "Adresse email de la Cellule migrants",
  DEPOT_MODE: "Comment la demande sera-t-elle déposée ?",
  DEPOT_LIEU: "Service où la demande sera remise",
  NOM: "Nom",
  PRENOM: "Prénom",
  ADRESSE: "Adresse",
  CODE_POSTAL: "Code postal",
  VILLE: "Ville",
  EMAIL: "Votre adresse email",
  TEL: "Votre téléphone",
  ENFANT_PRENOM: "Prénom de l'enfant",
  ENFANT_NOM: "Nom de l'enfant",
  LIEN_PARENTE: "Votre lien avec l'enfant",
  MONTANT: "Montant demandé (euros)",
  MOIS: "Mois concerné",
  ANNEE: "Année",
  BESOIN: "Besoins couverts",
  REVENU: "Ressources du foyer",
  DROIT_TRAVAIL: "Je ne dispose pas du droit de travailler",
  RESIDENT_ETRANGER:
    "Je suis étranger résidant en France, sans condition de régularité de mon séjour",
  COMPTE: "Je dispose d'un compte bancaire ou postal",
  PIECES_JOINTES: "Des pièces sont jointes à la demande",
  PIECES: "Pièces jointes (une par ligne)",
  LIEU: "Lieu",
  DATE: "Date",
};

const GROUPES_FR = {
  destinataire: "Service destinataire",
  depot: "Mode de dépôt",
  identite: "Vos coordonnées",
  enfant: "L'enfant concerné",
  demande: "La demande",
  situation: "Votre situation",
  paiement: "Versement",
  pieces: "Pièces jointes",
  signature: "Signature",
};

const REMARQUES_FR = {
  DEST_EMAIL:
    "Adresse à laquelle la Cellule migrants reçoit les saisies. Elle apparaît dans la lettre : vérifiez-la avant d'envoyer.",
  DEPOT_MODE:
    "Le courriel est le mode le plus simple et le plus rapide. La remise en personne ajoute au dos un cadre d'accusé de réception à faire viser par le service.",
  DEPOT_LIEU: "Indiquez le service et, si vous la connaissez, son adresse.",
  MONTANT:
    "Barème du Règlement, p. 33 : 100 € pour un enfant, 200 € pour deux, 300 € pour trois, 400 € pour quatre, 500 € à partir de cinq.",
  BESOIN: "À adapter à la situation de l'enfant.",
  REVENU:
    "Indiquez le montant mensuel total, ou « 0 € » si la famille n'a aucune ressource.",
  RESIDENT_ETRANGER:
    "Ajoute un paragraphe : le droit de l'enfant ne dépend pas du statut administratif du parent.",
  COMPTE:
    "Le Règlement réserve le versement par chèques d'accompagnement personnalisé aux personnes qui n'ont ni compte bancaire ni compte postal.",
};

const CHAMPS_RU = {
  DEST_EMAIL: "Эл. почта Cellule migrants",
  DEPOT_MODE: "Как будет подано заявление?",
  DEPOT_LIEU: "Служба, в которую подаётся заявление",
  NOM: "Фамилия",
  PRENOM: "Имя",
  ADRESSE: "Адрес",
  CODE_POSTAL: "Почтовый индекс",
  VILLE: "Город",
  EMAIL: "Ваша эл. почта",
  TEL: "Ваш телефон",
  ENFANT_PRENOM: "Имя ребёнка",
  ENFANT_NOM: "Фамилия ребёнка",
  LIEN_PARENTE: "Ваше родство с ребёнком",
  MONTANT: "Запрашиваемая сумма (евро)",
  MOIS: "Месяц",
  ANNEE: "Год",
  BESOIN: "Покрываемые потребности",
  REVENU: "Доходы семьи",
  DROIT_TRAVAIL: "У меня нет права на работу",
  RESIDENT_ETRANGER:
    "Я — иностранец, проживающий во Франции, без условия регулярности пребывания",
  COMPTE: "У меня есть банковский или почтовый счёт",
  PIECES_JOINTES: "К заявлению прилагаются документы",
  PIECES: "Прилагаемые документы (по одному в строке)",
  LIEU: "Место",
  DATE: "Дата",
};

const GROUPES_RU = {
  destinataire: "Служба-получатель",
  depot: "Способ подачи",
  identite: "Ваши контакты",
  enfant: "Ребёнок",
  demande: "Заявление",
  situation: "Ваша ситуация",
  paiement: "Выплата",
  pieces: "Прилагаемые документы",
  signature: "Подпись",
};

const REMARQUES_RU = {
  DEST_EMAIL:
    "Адрес, на который Cellule migrants принимает обращения. Он попадает в текст письма: проверьте его перед отправкой.",
  DEPOT_MODE:
    "Электронная почта — самый простой способ. При подаче лично внизу добавляется рамка для отметки службы.",
  DEPOT_LIEU: "Укажите службу и, если знаете, её адрес.",
  MONTANT:
    "Барём Регламента, с. 33: 100 € на одного ребёнка, 200 € на двоих, 300 € на троих, 400 € на четверых, от пяти — 500 €.",
  BESOIN: "Подстройте под ситуацию ребёнка.",
  REVENU: "Укажите общий месячный доход семьи или «0 €», если ресурсов нет.",
  RESIDENT_ETRANGER:
    "Добавляет абзац: право ребёнка не зависит от административного положения родителя.",
  COMPTE:
    "Регламент оставляет выплату чеками (CAP) только тем, у кого нет ни банковского, ни почтового счёта.",
};

/** Libelles des champs du formulaire, par locale. */
const CHAMPS = {
  en: {
    DEST_EMAIL: "Migrants Unit email address",
    DEPOT_MODE: "How will the request be submitted?",
    DEPOT_LIEU: "Service where the request will be handed in",
    NOM: "Last name",
    PRENOM: "First name",
    ADRESSE: "Address",
    CODE_POSTAL: "Postcode",
    VILLE: "Town or city",
    EMAIL: "Your email address",
    TEL: "Your phone number",
    ENFANT_PRENOM: "Child's first name",
    ENFANT_NOM: "Child's last name",
    LIEN_PARENTE: "Your relationship to the child",
    MONTANT: "Amount requested (euros)",
    MOIS: "Month concerned",
    ANNEE: "Year",
    BESOIN: "Needs covered",
    REVENU: "Household income",
    DROIT_TRAVAIL: "I am not allowed to work",
    RESIDENT_ETRANGER:
      "I am a foreign national residing in France, with no requirement that my stay be regular",
    COMPTE: "I have a bank or postal account",
    PIECES_JOINTES: "Documents are attached to the request",
    PIECES: "Attached documents (one per line)",
    LIEU: "Place",
    DATE: "Date",
  },
  es: {
    DEST_EMAIL: "Correo electrónico de la Unidad de Migrantes",
    DEPOT_MODE: "¿Cómo se presentará la solicitud?",
    DEPOT_LIEU: "Servicio donde se entregará la solicitud",
    NOM: "Apellidos",
    PRENOM: "Nombre",
    ADRESSE: "Dirección",
    CODE_POSTAL: "Código postal",
    VILLE: "Ciudad",
    EMAIL: "Su correo electrónico",
    TEL: "Su teléfono",
    ENFANT_PRENOM: "Nombre del niño",
    ENFANT_NOM: "Apellidos del niño",
    LIEN_PARENTE: "Su vínculo con el niño",
    MONTANT: "Importe solicitado (euros)",
    MOIS: "Mes correspondiente",
    ANNEE: "Año",
    BESOIN: "Necesidades cubiertas",
    REVENU: "Ingresos del hogar",
    DROIT_TRAVAIL: "No tengo permiso para trabajar",
    RESIDENT_ETRANGER:
      "Soy extranjero residente en Francia, sin condición de regularidad de mi séjour",
    COMPTE: "Tengo una cuenta bancaria o postal",
    PIECES_JOINTES: "Se adjuntan documentos a la solicitud",
    PIECES: "Documentos adjuntos (uno por línea)",
    LIEU: "Lugar",
    DATE: "Fecha",
  },
  uk: {
    DEST_EMAIL: "Ел. пошта Підрозділу мігрантів",
    DEPOT_MODE: "Як буде подано заяву?",
    DEPOT_LIEU: "Служба, до якої подається заява",
    NOM: "Прізвище",
    PRENOM: "Ім'я",
    ADRESSE: "Адреса",
    CODE_POSTAL: "Поштовий індекс",
    VILLE: "Місто",
    EMAIL: "Ваша ел. пошта",
    TEL: "Ваш телефон",
    ENFANT_PRENOM: "Ім'я дитини",
    ENFANT_NOM: "Прізвище дитини",
    LIEN_PARENTE: "Ваш зв'язок із дитиною",
    MONTANT: "Сума, яку ви просите (євро)",
    MOIS: "Відповідний місяць",
    ANNEE: "Рік",
    BESOIN: "Потребности, що покриваються",
    REVENU: "Доходи родини",
    DROIT_TRAVAIL: "Я не маю права працювати",
    RESIDENT_ETRANGER:
      "Я — іноземець, який проживає у Франції, без умови регулярності перебування",
    COMPTE: "У мене є банківський або поштовий рахунок",
    PIECES_JOINTES: "До заяви додаються документи",
    PIECES: "Додані документи (по одному в рядку)",
    LIEU: "Місце",
    DATE: "Дата",
  },
  ar: {
    DEST_EMAIL: "البريد الإلكتروني لوحدة المهاجرين",
    DEPOT_MODE: "كيف سيُقدَّم الطلب؟",
    DEPOT_LIEU: "الخدمة التي سيُقدَّم فيها الطلب",
    NOM: "الاسم العائلي",
    PRENOM: "الاسم الشخصي",
    ADRESSE: "العنوان",
    CODE_POSTAL: "الرمز البريدي",
    VILLE: "المدينة",
    EMAIL: "بريدك الإلكتروني",
    TEL: "رقم هاتفك",
    ENFANT_PRENOM: "اسم الطفل",
    ENFANT_NOM: "اسم عائلة الطفل",
    LIEN_PARENTE: "صلة القرابة بالطفل",
    MONTANT: "المبلغ المطلوب (أورو)",
    MOIS: "الشهر المعني",
    ANNEE: "السنة",
    BESOIN: "الاحتياجات المغطاة",
    REVENU: "دخل الأسرة",
    DROIT_TRAVAIL: "ليست لديّ صلاحية العمل",
    RESIDENT_ETRANGER:
      "أنا أجنبي مقيم في فرنسا، دون شرط انتظام مدة إقامتي",
    COMPTE: "لديّ حساب بنكي أو بريدي",
    PIECES_JOINTES: "مرفقة وثائق مع الطلب",
    PIECES: "الوثائق المرفقة (واحدة في كل سطر)",
    LIEU: "المكان",
    DATE: "التاريخ",
  },
  fa: {
    DEST_EMAIL: "نشانی ایمیل واحد مهاجران",
    DEPOT_MODE: "درخواست چگونه ارائه می‌شود؟",
    DEPOT_LIEU: "سرویسی که درخواست در آن تحویل می‌شود",
    NOM: "نام خانوادگی",
    PRENOM: "نام",
    ADRESSE: "نشانی",
    CODE_POSTAL: "کد پستی",
    VILLE: "شهر",
    EMAIL: "نشانی ایمیل شما",
    TEL: "شماره تلفن شما",
    ENFANT_PRENOM: "نام کودک",
    ENFANT_NOM: "نام خانوادگی کودک",
    LIEN_PARENTE: "رابطه شما با کودک",
    MONTANT: "مبلغ درخواستی (یورو)",
    MOIS: "ماه مورد نظر",
    ANNEE: "سال",
    BESOIN: "نیازهایی که پوشش داده می‌شود",
    REVENU: "درآمد خانواده",
    DROIT_TRAVAIL: "اجازه کار کردن ندارم",
    RESIDENT_ETRANGER:
      "من مهاجر مقیم فرانسه هستم، بدون شرط قانونی بودن اقامت",
    COMPTE: "حساب بانکی یا پستی دارم",
    PIECES_JOINTES: "به درخواست مدارک پیوست شده است",
    PIECES: "مدارک پیوست (هر سطر یکی)",
    LIEU: "محل",
    DATE: "تاریخ",
  },
  ps: {
    DEST_EMAIL: "د مهاجرانو واحد برېښنالیک پته",
    DEPOT_MODE: "غښتنه څنګه وړاندول کېږي؟",
    DEPOT_LIEU: "هغه خدمت چې غښتنه پکې وړاندول کېږي",
    NOM: "کورنی نوم",
    PRENOM: "نوم",
    ADRESSE: "پته",
    CODE_POSTAL: "پستي کوډ",
    VILLE: "ښار",
    EMAIL: "ستاسو برېښنالیک پته",
    TEL: "ستاسو ټلیفون",
    ENFANT_PRENOM: "ماشوم نوم",
    ENFANT_NOM: "ماشوم کورنی نوم",
    LIEN_PARENTE: "ستاسو اړیکه له ماشوم سره",
    MONTANT: "غوښتل شوی مبلغ (یورو)",
    MOIS: "پر اړ د میاشتې لپاره",
    ANNEE: "کال",
    BESOIN: "پوښل شوی اړتیاوې",
    REVENU: "د کورنۍ عاید",
    DROIT_TRAVAIL: "زه د کار کولو اجازه نه لرم",
    RESIDENT_ETRANGER:
      "زه د فرانسې په فرانسه کې اوسېدونکی مهاجر یم، پرته له د اقامت د منظمتې شرط",
    COMPTE: "زه بانکي یا پوستي حساب لرم",
    PIECES_JOINTES: "له غښتنې سره اسناد پیوست شوي",
    PIECES: "پیوست شوي اسناد (هره کرښه یو)",
    LIEU: "ځای",
    DATE: "نېټه",
  },
  tr: {
    DEST_EMAIL: "Göçmen Biriminin e-posta adresi",
    DEPOT_MODE: "Talep nasıl iletilecek?",
    DEPOT_LIEU: "Talebin verileceği birim",
    NOM: "Soyadı",
    PRENOM: "Adı",
    ADRESSE: "Adres",
    CODE_POSTAL: "Posta kodu",
    VILLE: "Şehir",
    EMAIL: "E-posta adresiniz",
    TEL: "Telefon numaranız",
    ENFANT_PRENOM: "Çocuğun adı",
    ENFANT_NOM: "Çocuğun soyadı",
    LIEN_PARENTE: "Çocukla yakınlığınız",
    MONTANT: "Talep edilen tutar (euro)",
    MOIS: "İlgili ay",
    ANNEE: "Yıl",
    BESOIN: "Karşılanan ihtiyaçlar",
    REVENU: "Ailenin geliri",
    DROIT_TRAVAIL: "Çalışma hakkım yok",
    RESIDENT_ETRANGER:
      "Fransa'da ikamet eden yabancıyım; ikametimin düzenli olması şartı yok",
    COMPTE: "Banka veya posta hesabım var",
    PIECES_JOINTES: "Talebe belgeler eklenmiştir",
    PIECES: "Ekli belgeler (her satıra bir tane)",
    LIEU: "Yer",
    DATE: "Tarih",
  },
  ka: {
    DEST_EMAIL: "მიგრაციების განყოფილობის ელფოსტის მისამართი",
    DEPOT_MODE: "როგორ იგზავნება თუ მოთხოვნა?",
    DEPOT_LIEU: "სამსახური, სადაც მოთხოვნა გადაეცემა",
    NOM: "გვარი",
    PRENOM: "სახელი",
    ADRESSE: "მისამართი",
    CODE_POSTAL: "საფოსტო კოდი",
    VILLE: "ქალაქი",
    EMAIL: "თქვენი ელფოსტის მისამართი",
    TEL: "თქვენი ტელეფონი",
    ENFANT_PRENOM: "ბავშვის სახელი",
    ENFANT_NOM: "ბავშვის გვარი",
    LIEN_PARENTE: "ბავშვთან თქვენი ურთიერთობა",
    MONTANT: "მოთხოვნილი თანახა (ევრო)",
    MOIS: "შესაბამისი თვე",
    ANNEE: "წელი",
    BESOIN: "დაფარილი საჭირობები",
    REVENU: "ოჯახის შემოსავალი",
    DROIT_TRAVAIL: "სამუშაოობის უფლება არ მაქვს",
    RESIDENT_ETRANGER:
      "საფრანკეთში მცხოვერი უცხოველი ვარ, პრეზიდენციის რეგულარობის მოთხოვნის გარეშე",
    COMPTE: "მაქვს საბანკო ან საფოსტო ანგარიში",
    PIECES_JOINTES: "მოთხოვნას თან ერთავები დოკუმენტები",
    PIECES: "დანართული დოკუმენტები (თითოეული სტრიქონზე)",
    LIEU: "ადგილი",
    DATE: "თარიღი",
  },
  ru: {
    DEST_EMAIL: "Эл. почта Cellule migrants",
    DEPOT_MODE: "Как будет подано заявление?",
    DEPOT_LIEU: "Служба, в которую подаётся заявление",
    NOM: "Фамилия",
    PRENOM: "Имя",
    ADRESSE: "Адрес",
    CODE_POSTAL: "Почтовый индекс",
    VILLE: "Город",
    EMAIL: "Ваша эл. почта",
    TEL: "Ваш телефон",
    ENFANT_PRENOM: "Имя ребёнка",
    ENFANT_NOM: "Фамилия ребёнка",
    LIEN_PARENTE: "Ваше родство с ребёнком",
    MONTANT: "Запрашиваемая сумма (евро)",
    MOIS: "Месяц",
    ANNEE: "Год",
    BESOIN: "Покрываемые потребности",
    REVENU: "Доходы семьи",
    DROIT_TRAVAIL: "У меня нет права на работу",
    RESIDENT_ETRANGER:
      "Я — иностранец, проживающий во Франции, без условия регулярности пребывания",
    COMPTE: "У меня есть банковский или почтовый счёт",
    PIECES_JOINTES: "К заявлению прилагаются документы",
    PIECES: "Прилагаемые документы (по одному в строке)",
    LIEU: "Место",
    DATE: "Дата",
  },
  hy: {
    DEST_EMAIL: "Գաղթաշխտների բաժնի էլ. փոստի հասցեն",
    DEPOT_MODE: "Ինչպես կլինի դիմումը ներկայացվելը?",
    DEPOT_LIEU: "Այն բաժինը, որտեղ կներկայացվի դիմումը",
    NOM: "Անուն",
    PRENOM: "Անուն",
    ADRESSE: "Հասցե",
    CODE_POSTAL: "Փոստակի կոդ",
    VILLE: "Քաղաք",
    EMAIL: "Ձեր էլ. փոստի հասցեն",
    TEL: "Ձեր հեռախոսը",
    ENFANT_PRENOM: "Երեխայի անուն",
    ENFANT_NOM: "Երեխայի ազգային",
    LIEN_PARENTE: "Ձեր կապը երեխայի հետ",
    MONTANT: "Պահանջվող գումարը (եվրո)",
    MOIS: "Համապատասխան ամիս",
    ANNEE: "Տարի",
    BESOIN: "Ծածվող կարիքներ",
    REVENU: "Ընտանիքի եկամուտը",
    DROIT_TRAVAIL: "Ես աշխատանքի իրավունք չունեմ",
    RESIDENT_ETRANGER:
      "Ես ֆրանսիայում բնակվող օտարագիտ եմ, բնակության կանոնականության պայմանի բացառությամբ",
    COMPTE: "Բանկային կամ փոստային հաշիվ ունեմ",
    PIECES_JOINTES: "Դիմումին փաստաթղթեր են կցված",
    PIECES: "Կցված փաստաթղթեր (մեկ տողում մեկը)",
    LIEU: "Կայղ",
    DATE: "Ամսաթիվ",
  },
  tg: {
    DEST_EMAIL: "Пошти электрониии вониши муҳоҷирон",
    DEPOT_MODE: "Дархости чӣ гуна супорида мешавад?",
    DEPOT_LIEU: "Хизмате, ки дар он супорида мешавад",
    NOM: "Номи илла",
    PRENOM: "Ном",
    ADRESSE: "Суроға",
    CODE_POSTAL: "Рамзи почта",
    VILLE: "Шаҳр",
    EMAIL: "Пошти электрониии шумо",
    TEL: "Рақами телефони шумо",
    ENFANT_PRENOM: "Номи кӯдак",
    ENFANT_NOM: "Номи иллаи кӯдак",
    LIEN_PARENTE: "Пайвансти шумо бо кӯдак",
    MONTANT: "Маблағ (евро)",
    MOIS: "Моҳи дастгиршаванда",
    ANNEE: "Сол",
    BESOIN: "Эҳтиёҷотҳое, ки пӯшида мешаванд",
    REVENU: "Даромади оила",
    DROIT_TRAVAIL: "Ман ҳуқуки кор надорам",
    RESIDENT_ETRANGER:
      "Ман дар Фаронса истиқом мекунам, бе шарти муқаррарии иқомат",
    COMPTE: "Ман ҳисоби бонкӣ ё почтаӣ дорам",
    PIECES_JOINTES: "Ба дархости аҳолӣ замида шудааст",
    PIECES: "Аҳолӣ замидашуда (як сатр якто)",
    LIEU: "Ҷой",
    DATE: "Сана",
  },
  am: {
    DEST_EMAIL: "የስልጣን ክፍሉ ኢሜይል አድራሻ",
    DEPOT_MODE: "ጥያቄው በማን መቅረብ ነው?",
    DEPOT_LIEU: "ጥያቄው የሚቀርበበት አገልግሎት",
    NOM: "የመጠርስ ስም",
    PRENOM: "ስም",
    ADRESSE: "አድራሻ",
    CODE_POSTAL: "የፖስታ ኮድ",
    VILLE: "ከተማ",
    EMAIL: "የእርስዎ ኢሜይል አድራሻ",
    TEL: "የእርስዎ ስልክ",
    ENFANT_PRENOM: "የልጅው ስም",
    ENFANT_NOM: "የልጅው የመጠርስ ስም",
    LIEN_PARENTE: "ከልጅዎ ጋር ያለዎት ግንኙነት",
    MONTANT: "የሚጠየቀው መጠን (ኤውሮ)",
    MOIS: "ተፈጽሚው ወር",
    ANNEE: "ዓመት",
    BESOIN: "የሚሸፈኑ ፍላጎቶች",
    REVENU: "የቤተሰብ ገቢ",
    DROIT_TRAVAIL: "የመሥራት መብት የለልኝ",
    RESIDENT_ETRANGER:
      "በፍራንስ ውስጥ የሚገኝ ነጭ ሰው ነኝ፣ የመትረሻዬን ሁኔታ ሳይጠብቅ ነኝ",
    COMPTE: "የባንክ ወይም የፖስታ ሂሳብ አለኝ",
    PIECES_JOINTES: "ከጥያቄው ጋር ሰነድች ተያይዋል",
    PIECES: "ተያይዋለት ሰነዶች (አንድ መስመር አንድ)",
    LIEU: "ቦታ",
    DATE: "ቀን",
  },
  ce: {
    DEST_EMAIL: "Эл. почта ГӀоцӀарчу къунал",
    DEPOT_MODE: "КӀан хӀерин цӀе изалт шу?",
    DEPOT_LIEU: "Къунал, кӀол цӀе изалт шу",
    NOM: "ЦӀе талӀэ",
    PRENOM: "ЦӀе яз",
    ADRESSE: "Адрес",
    CODE_POSTAL: "Почтовый код",
    VILLE: "Шаьра",
    EMAIL: "Санун эл. почта",
    TEL: "Санун телефон",
    ENFANT_PRENOM: "Йиса цӀе яз",
    ENFANT_NOM: "Йиса цӀе талӀэ",
    LIEN_PARENTE: "Санун цӀе йисал",
    MONTANT: "Сумма евро",
    MOIS: "БӀахуьт",
    ANNEE: "Сол",
    BESOIN: "ХӀо зохуьш",
    REVENU: "Семейн доход",
    DROIT_TRAVAIL: "Санун бӀаргӀан акъе йе",
    RESIDENT_ETRANGER:
      "Санун — Франциза цуьхуьлу па制止, ма божьше хьэзар ире тӀы",
    COMPTE: "Санун банкӀа я пошта хьэсан акъе",
    PIECES_JOINTES: "ГӀоцӀарчу шедигъ вӀа хьэра",
    PIECES: "Хьэра шедигъ (са шедигъ са цӀе)",
    LIEU: "ГӀат",
    DATE: "Та",
  },
  kk: {
    DEST_EMAIL: "Мигранттар бөлімінің электрондық поштасы",
    DEPOT_MODE: "Сұрау қалай тапсырылады?",
    DEPOT_LIEU: "Сұрау тапсырылатын қызмет",
    NOM: "Тегі",
    PRENOM: "Аты",
    ADRESSE: "Мекенжайы",
    CODE_POSTAL: "Пошта коды",
    VILLE: "Қала",
    EMAIL: "Сіздің электрондық поштаңыз",
    TEL: "Сіздің телефоныңыз",
    ENFANT_PRENOM: "Баланың аты",
    ENFANT_NOM: "Баланың тегі",
    LIEN_PARENTE: "Баламен байланысыңыз",
    MONTANT: "Сұралған сома (евро)",
    MOIS: "Қатысты ай",
    ANNEE: "Жыл",
    BESOIN: "Қамтылатын қажеттіліктер",
    REVENU: "Отбаны табысы",
    DROIT_TRAVAIL: "Менің жұмыс істеу құқығым жоқ",
    RESIDENT_ETRANGER:
      "Мен Францияда тұратын шетелдікпін, тұрудың заңдылық шарты жоқ",
    COMPTE: "Менің банктік немесе пошталық шотым бар",
    PIECES_JOINTES: "Сұрауға құжаттар қосылған",
    PIECES: "Қосылған құжаттар (әр жолда біреу)",
    LIEU: "Жер",
    DATE: "Күн",
  },
  pt: {
    DEST_EMAIL: "Endereço de email da Unidade de Migrantes",
    DEPOT_MODE: "Como será entregue o pedido?",
    DEPOT_LIEU: "Serviço onde o pedido será entregue",
    NOM: "Apelido",
    PRENOM: "Nome",
    ADRESSE: "Morada",
    CODE_POSTAL: "Código postal",
    VILLE: "Localidade",
    EMAIL: "O seu endereço de email",
    TEL: "O seu telefone",
    ENFANT_PRENOM: "Nome da criança",
    ENFANT_NOM: "Apelido da criança",
    LIEN_PARENTE: "A sua relação com a criança",
    MONTANT: "Montante pedido (euros)",
    MOIS: "Mês a que se refere",
    ANNEE: "Ano",
    BESOIN: "Necessidades cobertas",
    REVENU: "Rendimento do agregado familiar",
    DROIT_TRAVAIL: "Não tenho direito a trabalhar",
    RESIDENT_ETRANGER:
      "Sou estrangeiro residente em França, sem condição de regularidade da minha permanência",
    COMPTE: "Tenho conta bancária ou postal",
    PIECES_JOINTES: "São juntos documentos ao pedido",
    PIECES: "Documentos anexos (um por linha)",
    LIEU: "Local",
    DATE: "Data",
  },
};

/** Titres des groupes du formulaire, par locale. */
const GROUPES = {
  en: {
    destinataire: "Recipient service",
    depot: "Mode of submission",
    identite: "Your details",
    enfant: "The child concerned",
    demande: "The request",
    situation: "Your situation",
    paiement: "Payment",
    pieces: "Attached documents",
    signature: "Signature",
  },
  es: {
    destinataire: "Servicio destinatario",
    depot: "Modo de presentación",
    identite: "Sus datos",
    enfant: "El niño en cuestión",
    demande: "La solicitud",
    situation: "Su situación",
    paiement: "Pago",
    pieces: "Documentos adjuntos",
    signature: "Firma",
  },
  uk: {
    destinataire: "Служба-отримувач",
    depot: "Спосіб подачі",
    identite: "Ваші контактні дані",
    enfant: "Дитина",
    demande: "Заява",
    situation: "Ваша ситуація",
    paiement: "Виплата",
    pieces: "Прикладені документи",
    signature: "Підпис",
  },
  ar: {
    destinataire: "الخدمة المستلمة",
    depot: "طريقة تقديم الطلب",
    identite: "بياناتك",
    enfant: "الطفل المعني",
    demande: "الطلب",
    situation: "وضعيتك",
    paiement: "الدفع",
    pieces: "الوثائق المرفقة",
    signature: "التوقيع",
  },
  fa: {
    destinataire: "سرویس دریافت‌کننده",
    depot: "شیوهٔ ارائه",
    identite: "اطلاعات شما",
    enfant: "کودک مورد نظر",
    demande: "درخواست",
    situation: "وضعیت شما",
    paiement: "پرداخت",
    pieces: "مدارک پیوست",
    signature: "امضا",
  },
  ps: {
    destinataire: "د پته‌والې خدمت",
    depot: "د لېږلو لاره",
    identite: "ستاسو معلومات",
    enfant: "د اړوند ماشوم",
    demande: "غښتنه",
    situation: "ستاسو وضعیت",
    paiement: "ورکړه",
    pieces: "پیوست شوي اسناد",
    signature: "لاسل",
  },
  tr: {
    destinataire: "Alıcı birim",
    depot: "Teslim biçimi",
    identite: "Bilgileriniz",
    enfant: "İlgili çocuk",
    demande: "Talep",
    situation: "Durumunuz",
    paiement: "Ödeme",
    pieces: "Ekli belgeler",
    signature: "İmza",
  },
  ka: {
    destinataire: "მიმღებლი სამსახური",
    depot: "გადაცემის მეთოდი",
    identite: "თქვენი მონაცემები",
    enfant: "შესაბამისი ბავშვი",
    demande: "მოთხოვნა",
    situation: "თქვენი მდგომარეობა",
    paiement: "გადახდა",
    pieces: "დანართული დოკუმენტები",
    signature: "ხელმოწერა",
  },
  ru: {
    destinataire: "Служба-получатель",
    depot: "Способ подачи",
    identite: "Ваши контакты",
    enfant: "Ребёнок",
    demande: "Заявление",
    situation: "Ваша ситуация",
    paiement: "Выплата",
    pieces: "Прилагаемые документы",
    signature: "Подпись",
  },
  hy: {
    destinataire: "Ստացող բաժին",
    depot: "Ներկայացման ձև",
    identite: "Ձեր տվյալները",
    enfant: "Հիշվող երեխան",
    demande: "Դիմում",
    situation: "Ձեր իրավիճակը",
    paiement: "Վճարում",
    pieces: "Կցված փաստաթղթեր",
    signature: "Ստորագրություն",
  },
  tg: {
    destinataire: "Хизмати қабулкунанда",
    depot: "Натижаи супоридан",
    identite: "Маълумоти шумо",
    enfant: "Кӯдаки дастгиршаванда",
    demande: "Дархости шумо",
    situation: "Вазъи шумо",
    paiement: "Пардохт",
    pieces: "Аҳолӣ замидашуда",
    signature: "Имзо",
  },
  am: {
    destinataire: "የተቀበሪ አገልግሎት",
    depot: "የማቅረብ ዘዴ",
    identite: "የእርስዎ መረጃ",
    enfant: "የሚያለሰሰ ልጅ",
    demande: "ጥያቄው",
    situation: "አካባቢዎ",
    paiement: "ክፍያ",
    pieces: "ተያይዋለት ሰነዶች",
    signature: "ፊርማ",
  },
  ce: {
    destinataire: "Къунал билдажо",
    depot: "Супорифе тайина",
    identite: "Санун маълумот",
    enfant: "ЦӀе дастгиршаванда",
    demande: "ГӀоцӀарчу",
    situation: "Санун вази",
    paiement: "Пардохт",
    pieces: "Шедигъ хьэра",
    signature: "Къурат",
  },
  kk: {
    destinataire: "Қабыздайтын қызмет",
    depot: "Тапсыру тәсілі",
    identite: "Сіздің мәліметтеріңіз",
    enfant: "Қатысты бала",
    demande: "Сұрау",
    situation: "Сіздің жағдайыңыз",
    paiement: "Төлем",
    pieces: "Қосылған құжаттар",
    signature: "Қолтаңба",
  },
  pt: {
    destinataire: "Serviço destinatário",
    depot: "Modo de entrega",
    identite: "Os seus dados",
    enfant: "A criança em causa",
    demande: "O pedido",
    situation: "A sua situação",
    paiement: "Pagamento",
    pieces: "Documentos anexos",
    signature: "Assinatura",
  },
};

/** Sous-titres de champs, par locale. */
const REMARQUES = {
  en: {
    DEST_EMAIL:
      "The address where the Migrants Unit receives requests. It appears in the letter: check it before sending.",
    DEPOT_MODE:
      "Email is the simplest and quickest method. Submitting in person adds an acknowledgement box at the bottom for the service to stamp.",
    DEPOT_LIEU: "Give the service and, if you know it, its address.",
    MONTANT:
      "Règlement scale, p. 33: €100 for one child, €200 for two, €300 for three, €400 for four, €500 from five.",
    BESOIN: "Adjust to the child's situation.",
    REVENU: "Give the total monthly income, or “€0” if the family has no resources.",
    RESIDENT_ETRANGER:
      "Adds a paragraph: the child's rights do not depend on the parent's immigration status.",
    COMPTE:
      "The Règlement reserves payment by personalised accompanying vouchers for people with no bank or postal account.",
  },
  es: {
    DEST_EMAIL:
      "Dirección donde la Unidad de Migrantes recibe las solicitudes. Aparece en la carta: verifíquela antes de enviar.",
    DEPOT_MODE:
      "El correo electrónico es el modo más sencillo y rápido. La entrega en persona añade al final un recuadro de acuse de recepción que el servicio debe sellar.",
    DEPOT_LIEU: "Indique el servicio y, si la conoce, su dirección.",
    MONTANT:
      "Baremo del Règlement, p. 33: 100 € por un niño, 200 € por dos, 300 € por tres, 400 € por cuatro, 500 € a partir de cinco.",
    BESOIN: "Ajústelo a la situación del niño.",
    REVENU: "Indique el importe mensual total, o «0 €» si la familia no tiene recursos.",
    RESIDENT_ETRANGER:
      "Añade un párrafo: el derecho del niño no depende de la situación administrativa del progenitor.",
    COMPTE:
      "El Règlement reserva el pago mediante cheques de acompañamiento personalizados a quienes no tienen cuenta bancaria ni postal.",
  },
  uk: {
    DEST_EMAIL:
      "Адреса, на який Підрозділ мігрантів приймає звернення. Вона потрапляє в лист: перевірте її перед надсиланням.",
    DEPOT_MODE:
      "Електронна пошта — найпростіший спосіб. Подання особисто додає внизу рамку для підтвердження приймання, яку ставить служба.",
    DEPOT_LIEU: "Вкажіть службу і, якщо знаєте, її адресу.",
    MONTANT:
      "Бар'єм Регламенту, с. 33: 100 € на одну дитину, 200 € на двох, 300 € на трьох, 400 € на чотирьох, від п'яти — 500 €.",
    BESOIN: "Підстройте під ситуацію дитини.",
    REVENU: "Вкажіть загальний місячний дохід родини або «0 €», якщо ресурсів немає.",
    RESIDENT_ETRANGER:
      "Додає абзац: право дитини не залежить від адміністративного стану батьків.",
    COMPTE:
      "Регламент залишає виплату чеками (CAP) лише тим, у кого немає ні банківського, ні поштового рахунку.",
  },
  ar: {
    DEST_EMAIL:
      "العنوان الذي تتلقى فيه وحدة المهاجرين الطلبات. يظهر في الرسالة: تحقق منه قبل الإرسال.",
    DEPOT_MODE:
      "البريد الإلكتروني هو أبسط طريقة وأسرعها. التسليم شخصيًا يضيف في الأسفل صندوق إشعار استلام باسم الخدمة.",
    DEPOT_LIEU: "اذكر الخدمة وعنوانها إن كنت تعرفه.",
    MONTANT:
      "سلم اللائحة، ص. 33: 100 يورو لطفل واحد، 200 يورو لطفلين، 300 يورو لثلاثة، 400 يورو لأربعة، 500 يورو من خمسة فصاعدًا.",
    BESOIN: "عدّله حسب وضعية الطفل.",
    REVENU: "اذكر المبلغ الشهري الإجمالي، أو «0 يورو» إن كانت الأسرة بلا موارد.",
    RESIDENT_ETRANGER:
      "يضيف فقرة: حق الطفل لا يتوقف على الوضعية الإدارية للوالدين.",
    COMPTE:
      "تحتفظ اللائحة بالدفع عبر شيكات المرافقة المخصصة لمن لا يملك حسابًا بنكيًا أو بريديًا.",
  },
  fa: {
    DEST_EMAIL:
      "نشانی‌ای که واحد مهاجران درخواست‌ها را دریافت می‌کند. در نامه می‌آید؛ پیش از ارسال بررسی‌اش کنید.",
    DEPOT_MODE:
      "ایمیل ساده‌ترین و سریع‌ترین راه است. تحویل حضوری در پایین نامه جعبهٔ رسید تحویل می‌افزاید که سرویس مهر می‌کند.",
    DEPOT_LIEU: "سرویس و در صورت دانستن، نشانی‌اش را بنویسید.",
    MONTANT:
      "بارِ‌م راهنما، ص. ۳۳: ۱۰۰ یورو برای یک کودک، ۲۰۰ برای دو، ۳۰۰ برای سه، ۴۰۰ برای چهار، از پنج ۵۰۰ یورو.",
    BESOIN: "آن را با وضعیت کودک تطبیق دهید.",
    REVENU: "درآمد کل ماهانه را بنویسید، یا «۰ یورو» اگر خانواده هیچ منبعی ندارد.",
    RESIDENT_ETRANGER:
      "یک بند اضافه می‌کند: حق کودک به وضعیت اداری والدین بستگی ندارد.",
    COMPTE:
      "راهنما پرداخت با چک‌های همراه اختصاصی را فقط برای کسانی نگه داشته که حساب بانکی یا پستی ندارند.",
  },
  ps: {
    DEST_EMAIL:
      "هغه پته چې د مهاجرانو واحد یې د غښتنو اخیست. په لیک کې ښکاره ده: له لېږلو مخکې یې وګورئ.",
    DEPOT_MODE:
      "برېښنالیک پته ساده او چټک لاره ده. په شخصي توګه د استعفا پر مهال لاندې د قبولېدو د کومرې کادر اضافه کېږي چې خدمت یې مهر کوي.",
    DEPOT_LIEU: "خدمت او که پته یې پوهېږئ، د هغه پته ولیکئ.",
    MONTANT:
      "د لائحې کچه، مخ ۳۳: د یو ماشوم لپاره ۱۰۰ یورو، د دوه لپاره ۲۰۰، د درېو لپاره ۳۰۰، د څلورو لپاره ۴۰۰، له پنځو څخه ۵۰۰ یورو.",
    BESOIN: "د ماشوم په وضعیت کې یې برازګر کړئ.",
    REVENU: "د کورنۍ مجموعې میاشتیزه عاید ولیکئ، یا «۰ یورو» که کورنۍ هیڅ منبع نه لري.",
    RESIDENT_ETRANGER:
      "یوه پاراګراف زیاتوي: د ماشوم حق د والدینو په اداري پېژندنه پورند نه دی.",
    COMPTE:
      "لائحه د هغه د چکونو په ورکړه چې بانکي یا پوستي حساب نه لري پاتې کوي.",
  },
  tr: {
    DEST_EMAIL:
      "Göçmen Biriminin talepleri aldığı adres. Mektupta görünür: göndermeden önce doğrulayın.",
    DEPOT_MODE:
      "E-posta en basit ve en hızlı yöntemdir. Yerinde teslimde sayfanın altına servis tarafından damgalanacak bir teslim makamı kutusu eklenir.",
    DEPOT_LIEU: "Servisi ve biliyorsanız adresini yazın.",
    MONTANT:
      "Règlement cetveli, s. 33: bir çocuk için 100 €, iki için 200 €, üç için 300 €, dört için 400 €, beş ve üzeri için 500 €.",
    BESOIN: "Çocuğun durumuna göre uyarlayın.",
    REVENU: "Aylık toplam geliri yazın; aile hiçbir kaynağı yoksa «0 €» yazın.",
    RESIDENT_ETRANGER:
      "Bir paragraf ekler: çocuğun hakkı ebeveynin idari durumuna bağlı değildir.",
    COMPTE:
      "Règlement, kişiselleştirilmiş destek çekleriyle ödemeyi yalnızca banka veya posta hesabı olmayan kişiler için saklar.",
  },
  ka: {
    DEST_EMAIL:
      "მიგრაციების განყოფილობა მოთხოვნებს იღებს მისამართი. წერილში ჩანს: გაგზავნამდე შეამოწმეთ.",
    DEPOT_MODE:
      "ელფოსტი ყველაზე მარტივი და სწრაფი გზაა. პირადად გადაცემისას ქვემოთ ემაგება მიმღებლის მიერ დამოწმებადი უწიფჭევი.",
    DEPOT_LIEU: "მიუთითეთ სამსახური და, თუ იცით, მისი მისამართი.",
    MONTANT:
      "რეგლამენტის სკალა, გვ. 33: 100 € ერთი ბავშვისთვის, 200 € ორისთვის, 300 € სამისთვის, 400 € ოთხისთვის, ხუთიდან 500 €.",
    BESOIN: "მოარგეთ ბავშვის მდგომარეობას.",
    REVENU: "მიუთითეთ საერთო თვიური შემოსავალი, ან «0 €», თუ ოჯახს რანური რესურსი არ აქვს.",
    RESIDENT_ETRANGER:
      "ამატებს აბზავს: ბავშვის უფლება მშობლების ადმინისტრაციულ სტატუსზე არ არის დამოკიდებული.",
    COMPTE:
      "რეგლამენტი მხოლოდ იმ პირებს უნიშნავს, ვისაც არც საბანკო და არც საფოსტო ანგარიში აქვს, შესაძლოების გადახდას პერსონალიზებული ჩეკებით.",
  },
  ru: {
    DEST_EMAIL:
      "Адрес, на который Cellule migrants принимает обращения. Он попадает в текст письма: проверьте его перед отправкой.",
    DEPOT_MODE:
      "Электронная почта — самый простой способ. При подаче лично внизу добавляется рамка для отметки службы.",
    DEPOT_LIEU: "Укажите службу и, если знаете, её адрес.",
    MONTANT:
      "Барём Регламента, с. 33: 100 € на одного ребёнка, 200 € на двоих, 300 € на троих, 400 € на четверых, от пяти — 500 €.",
    BESOIN: "Подстройте под ситуацию ребёнка.",
    REVENU: "Укажите общий месячный доход семьи или «0 €», если ресурсов нет.",
    RESIDENT_ETRANGER:
      "Добавляет абзац: право ребёнка не зависит от административного положения родителя.",
    COMPTE:
      "Регламент оставляет выплату чеками (CAP) только тем, у кого нет ни банковского, ни почтового счёта.",
  },
  hy: {
    DEST_EMAIL:
      "Գաղթաշխտների բաժինը դիմումները ստանում է այս հասցեով։ Այն հայտնվում է նամակում՝ ստուգեք այն ուղարկելուց առաջ։",
    DEPOT_MODE:
      "Էլ. փոստն ամենապարզ ու ամենատար ձևն է։ Անձնակերպ հանձնելու դեպքում ներքևում ավելացվում է ընդունման հաստատումների շրջանակ, որը ծառայությունը կնշմանդի։",
    DEPOT_LIEU: "Գրեք բաժինը և, եթե գիտեք, նրա հասցեն։",
    MONTANT:
      "Ռեգլամենտի սանդղակ՝ էջ 33. 100 €՝ մեկ երեխայի համար, 200 €՝ երկու, 300 €՝ երեք, 400 €՝ չորս, հինգից՝ 500 €։",
    BESOIN: "Կարգեք ըստ երեխայի իրավիճակի։",
    REVENU: "Գրեք ընտանիքի ամսնական ընդհանուր եկամուտը, կամ «0 €», եթե ընտանիքն ունի որևէ ռեսուրս։",
    RESIDENT_ETRANGER:
      "Ավելացնում է պարբերություն. երեխայի իրավունքը չի կախված ծնողների վարչական դրույթից։",
    COMPTE:
      "Ռեգլամենտը CAP-ով վճարումը վերապահում է միայն այնպեսների համար, ովքեր ոչ բանկային, ոչ էլ փոստային հաշիվ չունեն։",
  },
  tg: {
    DEST_EMAIL:
      "Супорандаи вониши муҳоҷирон дархостро қабул мекунад. Дар мактуб мешавад: пеш аз фиристодан санҷед.",
    DEPOT_MODE:
      "Пошти электрониий номи хурд ва зудтарин роҳ аст. Ҳангоми супоридани шахсӣ дар поёки мактуб қутӣ барои навиштани қабулӣ илова карда мешавад.",
    DEPOT_LIEU: "Хизмату ва агар аз он маълум аст, супорандаи онро нависед.",
    MONTANT:
      "Меъмории Рекламент, с. 33: 100 € барои як кӯдак, 200 € барои ду, 300 € барои се, 400 € барои чор, аз панҷ 500 €.",
    BESOIN: "Бо вазъи кӯдак мутобиқ кунед.",
    REVENU: "Даромади умумии моҳонаро нависед, ё «0 €», агар оила ҳеҷ манбаъ надорад.",
    RESIDENT_ETRANGER:
      "Як сарчашва илова мекунад: ҳуқуқи кӯдак ба вазъи административии волидона вобаста нест.",
    COMPTE:
      "Рекламент пардохт бо чекҳоро танҳо барои онҳое нигоҳ медорад, ки ҳеҷ ҳисоби бонкӣ ва ҳеҷ почтаӣ надоранд.",
  },
  am: {
    DEST_EMAIL:
      "የስልጣን ክፍሉ ጥያቄዎችን የሚቀበረው አድራሻ። በደብዳቤው ውስጥ ይታያል፦ ከመላክትዎ በፊት ያረጋግጡ።",
    DEPOT_MODE:
      "ኢሜይል ቀላሉና ፈጣን መንገድ ነው። በእራስ በመስገብ ላይ ከታች የአገልግሎት ምስር የሚሰከር የመቀበል ማረጋገጫ ያከለከላል።",
    DEPOT_LIEU: "አገልግሎቱንና ካታወቁ አድራሱን ያስገቡ።",
    MONTANT:
      "የRèglement መስፈርት፣ ገ. 33፦ ለአንድ ልጅ 100 €፣ ለሁለት 200 €፣ ለሶስት 300 €፣ ለአራት 400 €፣ ከአምስት ጀርተም 500 €።",
    BESOIN: "ለልጁው ሁኔታ ያስተካክሉ።",
    REVENU: "የቤተሰብ ወርሃዊ ጠቅላላ ገቢ ያስገቡ፣ ወይም «0 €» የሌለ መርጃ ከሆነ።",
    RESIDENT_ETRANGER:
      "አንድ አርግራፍ ይጨምራል፦ የልጅ መብት በወላጆች የአስተዳደር ሁኔታ ላይ አይገምንም።",
    COMPTE:
      "Règlement በግል ድጋፍ ቼክ ክፍያን ለሌላቸው ብቻ ያስቀምጣል፤ የሌላቸው ባንክ ወይም ፖስታ ሂሳብ የለባቸው።",
  },
  ce: {
    DEST_EMAIL:
      "Адреса, кӀе ГӀоцӀарчу къунал гӀоцӀарчу шедигъ ешахуь. Къокъан лӀе зигъ: кӀерифе аз йиса аш гӀоцъ.",
    DEPOT_MODE:
      "Е-почта дукхам зегъа йиса аз е. ШахсӀа вӀа бачӀе вӀехь бачӀара кӀетагӀарчу къоб Ӏуц.",
    DEPOT_LIEU: "Къунал аз адрес аз маълум аст.",
    MONTANT:
      "Ду Рекламент таблица, 33: цӀе 100 €, иуьтӀе 200 €, гъуистӀе 300 €, тӀухуьмӀе 400 €, ӀуьхӀмӀе 500 €.",
    BESOIN: "Йиса цӀе вазис пай йиса ку.",
    REVENU: "Семейн ӀуьхӀан доход ӀуьхӀанк, Ӏа «0 €», нагӀиста зохуьш унн.",
    RESIDENT_ETRANGER:
      "Цуьхуз дар бӀаргӀар йылмей икӏин Ӏу: йиса цӀе цӀе хуьлум щимахуьгӀа хьэрахӀнда кӀатахь.",
    COMPTE:
      "Рекламент CAP чеки хӀебхӀе зохуьшшӏ хьэныгъ аз са мис бусна е и цӀехӀе къобан.",
  },
  kk: {
    DEST_EMAIL:
      "Мигранттар бөлімі сұрауларды осы адрес бойынша қабылдайды. Ол хатта көрінеді: жібермес бұрын тексеріңіз.",
    DEPOT_MODE:
      "Электрондық пошта — ең қарапайым әрі жылдам жол. Жеке өтіп қабылдау кезінде төменде қызмет қол қоятын растау аяғы қосылады.",
    DEPOT_LIEU: "Қызметті және білсеңіз оның мекенжайын жазыңыз.",
    MONTANT:
      "Рекламент шкаласы, 33-бет: бір балаға 100 €, екі балаға 200 €, үш балаға 300 €, төрт балаға 400 €, бес баладан бастап 500 €.",
    BESOIN: "Баланың жағдайына қарай бейімдеңіз.",
    REVENU: "Отбаның айлық жиынтық табысын жазыңыз, ал ресурсі болмаса «0 €».",
    RESIDENT_ETRANGER:
      "Бір абзац қосады: баланың құқығы ата-ананың экімшілік мәртебесіне тәуелді емес.",
    COMPTE:
      "Рекламент жеке төлем чектерімен төлеуді тек банка немесе пошта шоты жоқ адамдарға сақтайды.",
  },
  pt: {
    DEST_EMAIL:
      "Morada onde a Unidade de Migrantes recebe os pedidos. Aparece na carta: verifique-a antes de enviar.",
    DEPOT_MODE:
      "O email é o modo mais simples e mais rápido. A entrega presencial acrescenta no fim um quadro de recibo de entrega para o serviço carimbar.",
    DEPOT_LIEU: "Indique o serviço e, se a conhecer, a sua morada.",
    MONTANT:
      "Escala do Règlement, p. 33: 100 € por uma criança, 200 € por duas, 300 € por três, 400 € por quatro, 500 € a partir de cinco.",
    BESOIN: "Ajuste à situação da criança.",
    REVENU: "Indique o rendimento mensal total, ou «0 €» se a família não tiver recursos.",
    RESIDENT_ETRANGER:
      "Acrescenta um parágrafo: o direito da criança não depende da situação administrativa dos pais.",
    COMPTE:
      "O Règlement reserva o pagamento por cheques de acompanhamento personalizados a quem não tem conta bancária ou postal.",
  },
};

/**
 * Corrections ciblees : chaines heritees de l'ancien formulaire dont la
 * traduction etait meleee (amharique dans le tadjik, russe transcrit en
 * georgien). Elles sont remplacees ici, pas traduites a l'aveugle.
 */
const CORRECTIONS = {
  tg: {
    version: "Версияи мактуб",
    versionCourte: "Кӯтоҳ",
    versionComplete: "Пурра",
    apercu: "Предварии мактуб",
    vide: "Мактубро тайёр кардан барои дидан, майдонҳоро пур кунед.",
    imprimer: "Чоп кардан / PDF",
    copierAdresse: "Нусхаи суроға",
    copie: "Суроға нусха гирифта шуд",
    champsManquants: "Майдонҳои пурнашуда:",
    emailArenseigner: "Департамент суроғаи почтаи электронииро эълон намекунад.",
    pageOfficielle: "Саҳифаи расмӣ",
    confidentialite:
      "Маълумоти шумо дар браузери шумо мемонанд. Сайт танҳо матн ва PDF-ро тайёр мекунад: фиристодан дар масъулиёти шумост, ва суроға пеш аз фиристодан нишон дода мешавад, то ки шумо онро саркашӣ кунед.",
    reglement: "Муҳоида (Règlement)-ро аз назар бигузаред",
    imprimerFr: "Бардории форсӣ (расмӣ)",
    imprimerTrad: "Бардории тарҷума",
  },
  ka: {
    champsManquants: "შეუვსებელი ველები:",
    emailArenseigner: "დეპარტამენტი ელ. ფოსტის მისამართს არ აქვეყნებს.",
  },
};

for (const locale of LOCALES) {
  const chemin = join("src", "messages", `${locale}.json`);
  const brut = readFileSync(chemin, "utf8");
  const json = JSON.parse(brut);
  const forms = json.forms;

  forms.titres = { "allocations-mensuelles": TITRES[locale] };
  forms.subtitle = SUBTITLES[locale];
  forms.legalNote = LEGAL[locale];
  Object.assign(forms, NOUVELLES[locale]);
  Object.assign(forms, PANNEAU[locale]);
  forms.emailManquant = EMAIL_MANQUANT[locale];
  Object.assign(forms, CORRECTIONS[locale] ?? {});
  if (CONFIDENTIALITE[locale]) forms.confidentialite = CONFIDENTIALITE[locale];

  if (locale === "fr") {
    forms.champs = CHAMPS_FR;
    forms.groupes = GROUPES_FR;
    forms.remarques = REMARQUES_FR;
  } else if (locale === "ru") {
    forms.champs = CHAMPS_RU;
    forms.groupes = GROUPES_RU;
    forms.remarques = REMARQUES_RU;
  } else {
    forms.champs = CHAMPS[locale];
    forms.groupes = GROUPES[locale];
    forms.remarques = REMARQUES[locale];
  }

  writeFileSync(chemin, JSON.stringify(json, null, 2) + "\n", "utf8");
  console.log(`  ${locale} : ok`);
}

console.log("Clés i18n du formulaire mises à jour.");
