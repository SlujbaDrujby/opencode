import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FORUM as FORUM_A } from "./i18n-forum-forum-a.mjs";
import { FORUM_B } from "./i18n-forum-forum-b.mjs";

const dir = join(process.cwd(), "src", "messages");

function deepMerge(target, source) {
  const out = Array.isArray(target) ? [...target] : { ...target };
  for (const [k, v] of Object.entries(source)) {
    if (
      v && typeof v === "object" && !Array.isArray(v) &&
      target[k] && typeof target[k] === "object" && !Array.isArray(target[k])
    ) {
      out[k] = deepMerge(target[k], v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

const NAV_LOGIN_LOGOUT = {
  fr: ["Connexion", "Déconnexion"],
  ru: ["Вход", "Выйти"],
  uk: ["Вхід", "Вийти"],
  ar: ["الدخول", "خروج"],
  fa: ["ورود", "خروج"],
  ps: ["ننوتل", "وتل"],
  tg: ["መእተዊ", "ውጺኢ"],
  am: ["ግቡ", "ውጣ"],
  en: ["Sign in", "Sign out"],
  tr: ["Giriş yap", "Çıkış yap"],
  ka: ["შესვლა", "გასვლა"],
  hy: ["Մտնել", "Ելք"],
  kk: ["Кіру", "Шығу"],
  ce: ["ЧугӀа", "Аравала"],
  es: ["Entrar", "Salir"],
  pt: ["Entrar", "Sair"],
};

const AUTH = {
  fr: {
    loginTitle: "Connexion",
    loginSubtitle: "Accédez au forum et posez vos questions",
    registerTitle: "Créer un compte",
    registerSubtitle: "Rejoignez la communauté — gratuit et sécurisé",
    name: "Nom",
    email: "E-mail",
    password: "Mot de passe",
    passwordHint: "Au moins 8 caractères",
    signIn: "Se connecter",
    signUp: "Créer mon compte",
    busy: "Veuillez patienter…",
    toRegister: "Pas encore de compte ?",
    signUpLink: "Créez-le",
    toLogin: "Déjà inscrit ?",
    signInLink: "Se connecter",
    invalidCredentials: "E-mail ou mot de passe incorrect.",
    registerError: "L'inscription a échoué. Cet e-mail est peut-être déjà utilisé.",
    passwordShort: "Le mot de passe doit contenir au moins 8 caractères.",
  },
  ru: {
    loginTitle: "Вход",
    loginSubtitle: "Войдите, чтобы участвовать в форуме и задавать вопросы",
    registerTitle: "Создать аккаунт",
    registerSubtitle: "Присоединяйтесь к сообществу — бесплатно и безопасно",
    name: "Имя",
    email: "Эл. почта",
    password: "Пароль",
    passwordHint: "Не менее 8 символов",
    signIn: "Войти",
    signUp: "Создать аккаунт",
    busy: "Подождите…",
    toRegister: "Нет аккаунта?",
    signUpLink: "Создать",
    toLogin: "Уже зарегистрированы?",
    signInLink: "Войти",
    invalidCredentials: "Неверная эл. почта или пароль.",
    registerError: "Регистрация не удалась. Возможно, эта почта уже занята.",
    passwordShort: "Пароль должен содержать не менее 8 символов.",
  },
  uk: {
    loginTitle: "Вхід",
    loginSubtitle: "Увійдіть, щоб брати участь у форумі та ставити питання",
    registerTitle: "Створити акаунт",
    registerSubtitle: "Приєднуйтесь до спільноти — безкоштовно й безпечно",
    name: "Ім'я",
    email: "Ел. пошта",
    password: "Пароль",
    passwordHint: "Щонайменше 8 символів",
    signIn: "Увійти",
    signUp: "Створити акаунт",
    busy: "Зачекайте…",
    toRegister: "Ще немає акаунта?",
    signUpLink: "Створити",
    toLogin: "Вже зареєстровані?",
    signInLink: "Увійти",
    invalidCredentials: "Невірна ел. пошта або пароль.",
    registerError: "Реєстрація не вдалася. Можливо, ця пошта вже зайнята.",
    passwordShort: "Пароль має містити щонайменше 8 символів.",
  },
  ar: {
    loginTitle: "تسجيل الدخول",
    loginSubtitle: "سجّل الدخول للمشاركة في المنتدى وطرح أسئلتك",
    registerTitle: "إنشاء حساب",
    registerSubtitle: "انضم إلى المجتمع — مجاناً وبأمان",
    name: "الاسم",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    passwordHint: "8 أحرف على الأقل",
    signIn: "تسجيل الدخول",
    signUp: "إنشاء حسابي",
    busy: "يرجى الانتظار…",
    toRegister: "ليس لديك حساب بعد؟",
    signUpLink: "أنشئ واحداً",
    toLogin: "مسجَّل بالفعل؟",
    signInLink: "تسجيل الدخول",
    invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    registerError: "فشل التسجيل. ربما هذا البريد مستخدم بالفعل.",
    passwordShort: "يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل.",
  },
  fa: {
    loginTitle: "ورود به حساب",
    loginSubtitle: "برای مشارکت در انجمن و پرسیدن پرسش‌هایتان وارد شوید",
    registerTitle: "ایجاد حساب",
    registerSubtitle: "به جامعه بپیوندید — رایگان و امن",
    name: "نام",
    email: "ایمیل",
    password: "گذرواژه",
    passwordHint: "حداقل ۸ نویسه",
    signIn: "ورود",
    signUp: "ایجاد حساب من",
    busy: "لطفاً صبر کنید…",
    toRegister: "هنوز حساب ندارید؟",
    signUpLink: "یکی بسازید",
    toLogin: "قبلاً ثبت‌نام کرده‌اید؟",
    signInLink: "ورود",
    invalidCredentials: "ایمیل یا گذرواژه نادرست است.",
    registerError: "ثبت‌نام ناموفق بود. شاید این ایمیل قبلاً استفاده شده باشد.",
    passwordShort: "گذرواژه باید دست‌کم ۸ نویسه باشد.",
  },
  ps: {
    loginTitle: "ننوتل",
    loginSubtitle: "د فورم کې برخه اخیستو او پوښتنو کولو لپاره وننوځئ",
    registerTitle: "حساب جوړول",
    registerSubtitle: "ټولنې ته راشئ — وړیا او خوندي",
    name: "نوم",
    email: "بریښنالیک",
    password: "پټ نوم",
    passwordHint: "لږ تر لږه ۸ توري",
    signIn: "ننوتل",
    signUp: "زما حساب جوړول",
    busy: "صبر وکړئ…",
    toRegister: "لا حساب نه لرئ؟",
    signUpLink: "جوړ یې کړئ",
    toLogin: "لا مخکې ثبت نام کړی؟",
    signInLink: "ننوتل",
    invalidCredentials: "بریښنالیک یا پټ نوم سم نه دی.",
    registerError: "ثبت نام ناکام شو. ښایي دا بریښنالیک له مخه کارېدلی وي.",
    passwordShort: "پټ نوم باید لږ تر لږه ۸ توري ولري.",
  },
  tg: {
    loginTitle: "መእተዊ",
    loginSubtitle: "ኣብ ፎረም ክተሳተፉ ንምእንታይ ኣተው",
    registerTitle: "ካውንት ፍጠር",
    registerSubtitle: "ናብቲ ማሕበር ተጸንበሩ — ብነጻን ብውሕስን",
    name: "ሽም",
    email: "ኢመይል",
    password: "ቃል ሕፋይ",
    passwordHint: "8 ፊደላት ወይ ዝያዳ",
    signIn: "ኣተው",
    signUp: "ካውንተይ ፍጠር",
    busy: "ተጸበው…",
    toRegister: "ካውንት የብሎም ድዩ?",
    signUpLink: "ፍጠሩ",
    toLogin: "ቀዲሙ ተመዚዝኩም ዶ?",
    signInLink: "ኣተው",
    invalidCredentials: "ኢመይል ወይ ቃል ሕፋይ ጌጋ እዩ.",
    registerError: "ምዝገባ ኣስዒባ እያ. እዚ ኢመይል ቐዲሙ ዝተጠቐም ከድል.",
    passwordShort: "እቲ ቃል ሕፋይ 8 ፊደላት ከይደሊ ኣሎዎ.",
  },
  am: {
    loginTitle: "ግቡ",
    loginSubtitle: "መድረኩ ላይ ለመሳተፍ ይግቡ",
    registerTitle: "መለያ ይፍጠሩ",
    registerSubtitle: "ወደ ማህበረሰቡ ይቀላቀሉ — ነጻ እና ደህንነቱ ተጠብቋል",
    name: "ስም",
    email: "ኢሜይል",
    password: "የይለፍ ቃል",
    passwordHint: "ቢያንስ 8 ቁምፊዎች",
    signIn: "ግቡ",
    signUp: "የእኔ መለያ ፍጠር",
    busy: "እባክዎ ይጠብቁ…",
    toRegister: "እስካሁን መለያ የለዎትም?",
    signUpLink: "ይፍጠሩ",
    toLogin: "አስቀድመው ተመዝግበዋል?",
    signInLink: "ግቡ",
    invalidCredentials: "ኢሜይል ወይም የይለፍ ቃል ስህተት ነው.",
    registerError: "ምዝገባው አልተሳካም. ይህ ኢሜይል ቀድሞ ጥቅም ላይ ይሆናል.",
    passwordShort: "የይለፍ ቃሉ ቢያንስ 8 ቁምፊዎች መሆን አለበት.",
  },
  en: {
    loginTitle: "Sign in",
    loginSubtitle: "Access the forum and ask your questions",
    registerTitle: "Create an account",
    registerSubtitle: "Join the community — free and secure",
    name: "Name",
    email: "Email",
    password: "Password",
    passwordHint: "At least 8 characters",
    signIn: "Sign in",
    signUp: "Create my account",
    busy: "Please wait…",
    toRegister: "No account yet?",
    signUpLink: "Create one",
    toLogin: "Already registered?",
    signInLink: "Sign in",
    invalidCredentials: "Incorrect email or password.",
    registerError: "Registration failed. This email may already be in use.",
    passwordShort: "The password must contain at least 8 characters.",
  },
  tr: {
    loginTitle: "Giriş yap",
    loginSubtitle: "Foruma katılmak ve sorularınızı sormak için giriş yapın",
    registerTitle: "Hesap oluştur",
    registerSubtitle: "Topluluğa katılın — ücretsiz ve güvenli",
    name: "Ad Soyad",
    email: "E-posta",
    password: "Şifre",
    passwordHint: "En az 8 karakter",
    signIn: "Giriş yap",
    signUp: "Hesabımı oluştur",
    busy: "Lütfen bekleyin…",
    toRegister: "Henüz hesabınız yok mu?",
    signUpLink: "Oluşturun",
    toLogin: "Zaten kayıtlı mısınız?",
    signInLink: "Giriş yap",
    invalidCredentials: "E-posta veya şifre hatalı.",
    registerError: "Kayıt başarısız oldu. Bu e-posta zaten kullanılıyor olabilir.",
    passwordShort: "Şifre en az 8 karakter olmalıdır.",
  },
  ka: {
    loginTitle: "შესვლა",
    loginSubtitle: "შედით ფორუმზე მონაწილეობის მისაღებად და კითხვების დასასმებლად",
    registerTitle: "ანგარიშის შექმნა",
    registerSubtitle: "შემოგვიერთდით — უფასოდ და უსაფრთხოდ",
    name: "სახელი",
    email: "ელ. ფოსტა",
    password: "პაროლი",
    passwordHint: "მინიმუმ 8 სიმბოლო",
    signIn: "შესვლა",
    signUp: "ჩემი ანგარიშის შექმნა",
    busy: "მოითმინეთ…",
    toRegister: "ჯერ არ გაქვთ ანგარიში?",
    signUpLink: "შექმენით",
    toLogin: "უკვე დარეგისტრირებული ხართ?",
    signInLink: "შესვლა",
    invalidCredentials: "ელ. ფოსტა ან პაროლი არასწორია.",
    registerError: "რეგისტრაცია ვერ შედგა. შესაძლოა ეს ფოსტა უკვე დაკავებულია.",
    passwordShort: "პაროლი უნდა შეიცავდეს მინიმუმ 8 სიმბოლოს.",
  },
  hy: {
    loginTitle: "Մուտք",
    loginSubtitle: "Մտեք ֆորում՝ մասնակցելու և հարցեր տալու համար",
    registerTitle: "Ստեղծել հաշիվ",
    registerSubtitle: "Միացեք համայնքին — անվճար և ապահով",
    name: "Անուն",
    email: "Էլ. հասցե",
    password: "Գաղտնաբառ",
    passwordHint: "Առնվազն 8 նիշ",
    signIn: "Մտնել",
    signUp: "Ստեղծել իմ հաշիվը",
    busy: "Խնդրում ենք սպասել…",
    toRegister: "Դեռ հաշիվ չունե՞ք։",
    signUpLink: "Ստեղծեք",
    toLogin: "Արդեն գրանցված ե՞ք։",
    signInLink: "Մտնել",
    invalidCredentials: "Էլ. հասցեն կամ գաղտնաբառը սխալ է։",
    registerError: "Գրանցումը չհաջողվեց։ Հնարավոր է՝ այս հասցեն արդեն զբաղված է։",
    passwordShort: "Գաղտնաբառը պետք է պարունակի առնվազն 8 նիշ։",
  },
  kk: {
    loginTitle: "Кіру",
    loginSubtitle: "Форумға қатысу және сұрақ қою үшін кіріңіз",
    registerTitle: "Аккаунт жасау",
    registerSubtitle: "Қауымдастыққа қосылыңыз — тегін және қауіпсіз",
    name: "Аты",
    email: "Эл. пошта",
    password: "Құпиясөз",
    passwordHint: "Кемінде 8 таңба",
    signIn: "Кіру",
    signUp: "Аккаунт жасау",
    busy: "Күте тұрыңыз…",
    toRegister: "Әлі аккаунтыңыз жоқ па?",
    signUpLink: "Жасаңыз",
    toLogin: "Бұрын тіркелген бе едіңіз?",
    signInLink: "Кіру",
    invalidCredentials: "Эл. пошта немесе құпиясөз дұрыс емес.",
    registerError: "Тіркелу сәтсіз аяқталды. Бұл пошта бұрын алынған болуы мүмкін.",
    passwordShort: "Құпиясөз кемінде 8 таңбадан тұруы керек.",
  },
  ce: {
    loginTitle: "ЧугӀар",
    loginSubtitle: "Форумехь дакъа лаца, хаттарш де — чугӀа",
    registerTitle: "Аккаунт кхолла",
    registerSubtitle: "Юкъаралле воха — махаьрша а, лардина а",
    name: "ЦӀе",
    email: "Электронни пошта",
    password: "Пароль",
    passwordHint: "КӀеззиг 8 билгало",
    signIn: "ЧугӀа",
    signUp: "Аккаунт кхолла",
    busy: "Хьоьжа…",
    toRegister: "Аккаунт яц хьоьган?",
    signUpLink: "Кхолла",
    toLogin: "Хьалха регистраци ена?",
    signInLink: "ЧугӀа",
    invalidCredentials: "Пошта а, пароль а цакъоьвшла.",
    registerError: "Регистраци цакхиина. ХӀара пошта хьалха лелош хила мега.",
    passwordShort: "Пароль кӀеззиг 8 билгало хила беза.",
  },
  es: {
    loginTitle: "Iniciar sesión",
    loginSubtitle: "Accede al foro y haz tus preguntas",
    registerTitle: "Crear una cuenta",
    registerSubtitle: "Únete a la comunidad — gratis y seguro",
    name: "Nombre",
    email: "Correo electrónico",
    password: "Contraseña",
    passwordHint: "Al menos 8 caracteres",
    signIn: "Iniciar sesión",
    signUp: "Crear mi cuenta",
    busy: "Un momento…",
    toRegister: "¿Aún no tienes cuenta?",
    signUpLink: "Créala",
    toLogin: "¿Ya estás registrado?",
    signInLink: "Iniciar sesión",
    invalidCredentials: "Correo o contraseña incorrectos.",
    registerError: "No se pudo completar el registro. Este correo quizá ya está en uso.",
    passwordShort: "La contraseña debe tener al menos 8 caracteres.",
  },
  pt: {
    loginTitle: "Entrar",
    loginSubtitle: "Acesse o fórum e faça suas perguntas",
    registerTitle: "Criar uma conta",
    registerSubtitle: "Junte-se à comunidade — grátis e seguro",
    name: "Nome",
    email: "E-mail",
    password: "Senha",
    passwordHint: "Pelo menos 8 caracteres",
    signIn: "Entrar",
    signUp: "Criar minha conta",
    busy: "Um instante…",
    toRegister: "Ainda não tem conta?",
    signUpLink: "Crie uma",
    toLogin: "Já está registrado?",
    signInLink: "Entrar",
    invalidCredentials: "E-mail ou senha incorretos.",
    registerError: "Não foi possível concluir o registro. Talvez este e-mail já esteja em uso.",
    passwordShort: "A senha deve ter pelo menos 8 caracteres.",
  },
};

const LOCALES = Object.keys(AUTH);
if (LOCALES.length !== 16) throw new Error(`Expected 16 locales, got ${LOCALES.length}`);

function keyPaths(obj, prefix = "") {
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out.push(...keyPaths(v, `${prefix}${k}.`));
    } else {
      out.push(`${prefix}${k}`);
    }
  }
  return out.sort();
}

const reference = keyPaths({ ...FORUM_A.fr, ...FORUM_B.fr });
let failed = false;

for (const locale of LOCALES) {
  const forum = { ...FORUM_A[locale], ...FORUM_B[locale] };
  if (!forum || !forum.title) throw new Error(`Missing FORUM translations for "${locale}"`);

  const paths = keyPaths(forum);
  const missing = reference.filter((p) => !paths.includes(p));
  const extra = paths.filter((p) => !reference.includes(p));
  if (missing.length || extra.length) {
    failed = true;
    console.error(`[forum.${locale}] missing: ${missing.join(", ") || "-"} | extra: ${extra.join(", ") || "-"}`);
  }

  const authKeys = Object.keys(AUTH[locale]).sort();
  const authRef = Object.keys(AUTH.fr).sort();
  const authDiff = authKeys.filter((k) => !authRef.includes(k)).concat(authRef.filter((k) => !authKeys.includes(k)));
  if (authDiff.length) {
    failed = true;
    console.error(`[auth.${locale}] key mismatch: ${authDiff.join(", ")}`);
  }
}
if (failed) throw new Error("Translation key parity check failed");

const navLogin = NAV_LOGIN_LOGOUT;
for (const locale of LOCALES) {
  const file = join(dir, `${locale}.json`);
  const current = JSON.parse(readFileSync(file, "utf8"));
  const merged = deepMerge(current, {
    nav: { login: navLogin[locale][0], logout: navLogin[locale][1] },
    auth: AUTH[locale],
    forum: { ...FORUM_A[locale], ...FORUM_B[locale] },
  });
  writeFileSync(file, JSON.stringify(merged, null, 2) + "\n");
  console.log(`${locale}.json updated`);
}

console.log("Done: nav.login/logout, auth.*, forum.* merged into all message files");
