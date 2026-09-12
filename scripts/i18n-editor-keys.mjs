import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EDITOR = {
  fr: {
    editor: {
      toggle: "Mode édition",
      exit: "Terminer",
      saved: "Enregistré",
      save: "Enregistrer",
      saving: "Enregistrement…",
      reset: "Annuler la modification",
      overridden: "modifié",
    },
    account: {
      title: "Mon compte",
      currentPassword: "Mot de passe actuel",
      newPassword: "Nouveau mot de passe",
      save: "Changer le mot de passe",
      busy: "Enregistrement…",
      changeOk: "Mot de passe modifié.",
      changeError:
        "Échec de la modification du mot de passe. Vérifiez le mot de passe actuel.",
    },
  },
  ru: {
    editor: {
      toggle: "Режим редактирования",
      exit: "Завершить",
      saved: "Сохранено",
      save: "Сохранить",
      saving: "Сохранение…",
      reset: "Сбросить правку",
      overridden: "изменено",
    },
    account: {
      title: "Мой аккаунт",
      currentPassword: "Текущий пароль",
      newPassword: "Новый пароль",
      save: "Сменить пароль",
      busy: "Сохранение…",
      changeOk: "Пароль изменён.",
      changeError:
        "Не удалось изменить пароль. Проверьте текущий пароль.",
    },
  },
  uk: {
    editor: {
      toggle: "Режим редагування",
      exit: "Завершити",
      saved: "Збережено",
      save: "Зберегти",
      saving: "Збереження…",
      reset: "Скасувати зміну",
      overridden: "змінено",
    },
    account: {
      title: "Мій акаунт",
      currentPassword: "Поточний пароль",
      newPassword: "Новий пароль",
      save: "Змінити пароль",
      busy: "Збереження…",
      changeOk: "Пароль змінено.",
      changeError:
        "Не вдалося змінити пароль. Перевірте поточний пароль.",
    },
  },
  en: {
    editor: {
      toggle: "Edit mode",
      exit: "Exit",
      saved: "Saved",
      save: "Save",
      saving: "Saving…",
      reset: "Reset edit",
      overridden: "edited",
    },
    account: {
      title: "My account",
      currentPassword: "Current password",
      newPassword: "New password",
      save: "Change password",
      busy: "Saving…",
      changeOk: "Password changed.",
      changeError:
        "Could not change password. Check your current password.",
    },
  },
  es: {
    editor: {
      toggle: "Modo de edición",
      exit: "Salir",
      saved: "Guardado",
      save: "Guardar",
      saving: "Guardando…",
      reset: "Deshacer cambio",
      overridden: "editado",
    },
    account: {
      title: "Mi cuenta",
      currentPassword: "Contraseña actual",
      newPassword: "Nueva contraseña",
      save: "Cambiar contraseña",
      busy: "Guardando…",
      changeOk: "Contraseña cambiada.",
      changeError:
        "No se pudo cambiar la contraseña. Verifica la actual.",
    },
  },
  pt: {
    editor: {
      toggle: "Modo de edição",
      exit: "Sair",
      saved: "Salvo",
      save: "Salvar",
      saving: "Salvando…",
      reset: "Desfazer alteração",
      overridden: "editado",
    },
    account: {
      title: "Minha conta",
      currentPassword: "Senha atual",
      newPassword: "Nova senha",
      save: "Alterar senha",
      busy: "Salvando…",
      changeOk: "Senha alterada.",
      changeError:
        "Não foi possível alterar a senha. Verifique a atual.",
    },
  },
  tr: {
    editor: {
      toggle: "Düzenleme modu",
      exit: "Çıkış",
      saved: "Kaydedildi",
      save: "Kaydet",
      saving: "Kaydediliyor…",
      reset: "Değişikliği geri al",
      overridden: "düzenlendi",
    },
    account: {
      title: "Hesabım",
      currentPassword: "Mevcut şifre",
      newPassword: "Yeni şifre",
      save: "Şifreyi değiştir",
      busy: "Kaydediliyor…",
      changeOk: "Şifre değiştirildi.",
      changeError:
        "Şifre değiştirilemedi. Mevcut şifrenizi kontrol edin.",
    },
  },
  ar: {
    editor: {
      toggle: "وضع التحرير",
      exit: "إنهاء",
      saved: "تم الحفظ",
      save: "حفظ",
      saving: "جارٍ الحفظ…",
      reset: "إلغاء التعديل",
      overridden: "معدَّل",
    },
    account: {
      title: "حسابي",
      currentPassword: "كلمة المرور الحالية",
      newPassword: "كلمة المرور الجديدة",
      save: "تغيير كلمة المرور",
      busy: "جارٍ الحفظ…",
      changeOk: "تم تغيير كلمة المرور.",
      changeError: "تعذر تغيير كلمة المرور. تحقق من كلمة المرور الحالية.",
    },
  },
  fa: {
    editor: {
      toggle: "حالت ویرایش",
      exit: "پایان",
      saved: "ذخیره شد",
      save: "ذخیره",
      saving: "در حال ذخیره…",
      reset: "بازگردانی تغییر",
      overridden: "ویرایش‌شده",
    },
    account: {
      title: "حساب من",
      currentPassword: "رمز فعلی",
      newPassword: "رمز جدید",
      save: "تغییر رمز",
      busy: "در حال ذخیره…",
      changeOk: "رمز تغییر کرد.",
      changeError: "تغییر رمز ممکن نشد. رمز فعلی را بررسی کنید.",
    },
  },
  ps: {
    editor: {
      toggle: "سمول حالت",
      exit: "پای ته",
      saved: "خوندي شو",
      save: "خوندي کول",
      saving: "خونديول کیږي…",
      reset: "بدلون بیرته راګرځول",
      overridden: "بدل شوی",
    },
    account: {
      title: "زما حساب",
      currentPassword: "اوسنی پټ نوم",
      newPassword: "نوی پټ نوم",
      save: "پټ نوم بدلول",
      busy: "خونديول کیږي…",
      changeOk: "پټ نوم وبدلېد.",
      changeError: "د پټ نوم بدلون ناکام شو. اوسنی پټ نوم وګورئ.",
    },
  },
  tg: {
    editor: {
      toggle: "ለውጲ ጽሕፈት",
      exit: "ውጺኢት",
      saved: "ተመዝገበ",
      save: "መዝገብ",
      saving: "ይመዝገብ ኣሎ…",
      reset: "ምስሒር",
      overridden: "ተቐይሩ",
    },
    account: {
      title: "ናይኒ ሂሳብ",
      currentPassword: "ናይ ሕጂ መደሓፊ ቃል",
      newPassword: "ሓድሽ መደሓፊ ቃል",
      save: "መደሓፊ ቃል ለውጲ",
      busy: "ይመዝገብ ኣሎ…",
      changeOk: "መደሓፊ ቃል ተቐይሩ.",
      changeError:
        "ለውጲ ኣይተሳንሐን. ናይ ሕጂ መደሓፊ ቃል ኣረጋግጹ.",
    },
  },
  am: {
    editor: {
      toggle: "የማስተካከያ ሁኔታ",
      exit: "ውጣ",
      saved: "ተቀምጧል",
      save: "አስቀምጥ",
      saving: "በማስቀመጥ ላይ…",
      reset: "ለውጡን መለስ",
      overridden: "ተቀይሯል",
    },
    account: {
      title: "የእኔ መለያ",
      currentPassword: "አሁንኛው የይለፍ ቃል",
      newPassword: "አዲስ የይለፍ ቃል",
      save: "የይለፍ ቃል ቀይር",
      busy: "በማስቀመጥ ላይ…",
      changeOk: "የይለፍ ቃል ተቀይሯል.",
      changeError:
        "መቀየር አልተሳካም. አሁንኛውን የይለፍ ቃል ያረጋግጡ.",
    },
  },
  ka: {
    editor: {
      toggle: "რედაქტირების რეჟიმი",
      exit: "გამოსვლა",
      saved: "შენახულია",
      save: "შენახვა",
      saving: "ინახება…",
      reset: "ცვლილების გაუქმება",
      overridden: "შეცვლილია",
    },
    account: {
      title: "ჩემი ანგარიში",
      currentPassword: "მიმდინარე პაროლი",
      newPassword: "ახალი პაროლი",
      save: "პაროლის შეცვლა",
      busy: "ინახება…",
      changeOk: "პაროლი შეიცვალა.",
      changeError:
        "პაროლის შეცვლა ვერ მოხერხდა. შეამოწმეთ მიმდინარე პაროლი.",
    },
  },
  hy: {
    editor: {
      toggle: "Խմբագրման ռեժիմ",
      exit: "Ելք",
      saved: "Պահպանված է",
      save: "Պահպանել",
      saving: "Պահպանվում է…",
      reset: "Հետարկել փոփոխությունը",
      overridden: "խմբագրված",
    },
    account: {
      title: "Իմ հաշիվը",
      currentPassword: "Ընթացիկ գաղտնաբառ",
      newPassword: "Նոր գաղտնաբառ",
      save: "Փոխել գաղտնաբառը",
      busy: "Պահպանվում է…",
      changeOk: "Գաղտնաբառը փոխված է.",
      changeError:
        "Չհաջողվեց փոխել գաղտնաբառը. ստուգեք ընթացիկ գաղտնաբառը.",
    },
  },
  kk: {
    editor: {
      toggle: "Өңдеу режимі",
      exit: "Шығу",
      saved: "Сақталды",
      save: "Сақтау",
      saving: "Сақталуда…",
      reset: "Өзгерісті қайтару",
      overridden: "өңделген",
    },
    account: {
      title: "Менің аккаунтым",
      currentPassword: "Ағымдағы құпиясөз",
      newPassword: "Жаңа құпиясөз",
      save: "Құпиясөзді өзгерту",
      busy: "Сақталуда…",
      changeOk: "Құпиясөз өзгертілді.",
      changeError:
        "Құпиясөзді өзгерту мүмкін болмады. Ағымдағы құпиясөзді тексеріңіз.",
    },
  },
  ce: {
    editor: {
      toggle: "Тадаран режим",
      exit: "Ара",
      saved: "Ирзина",
      save: "Ирзе",
      saving: "Ирзеш…",
      reset: "Хийцам юхакхачор",
      overridden: "хийцина",
    },
    account: {
      title: "Сан аккаунт",
      currentPassword: "ХӀинцалера пароль",
      newPassword: "Керла пароль",
      save: "Пароль хийцар",
      busy: "Ирзеш…",
      changeOk: "Пароль хийцина.",
      changeError:
        "Пароль хийца цало. ХӀинцалера пароль терчина.",
    },
  },
};

const dir = join(process.cwd(), "src", "messages");
let touched = 0;
for (const [locale, extra] of Object.entries(EDITOR)) {
  const file = join(dir, `${locale}.json`);
  const data = JSON.parse(readFileSync(file, "utf8"));
  let changed = false;
  for (const section of ["editor", "account"]) {
    if (!data[section]) {
      data[section] = extra[section];
      changed = true;
    }
  }
  if (changed) {
    writeFileSync(file, JSON.stringify(data, null, 2) + "\n", "utf8");
    touched++;
    console.log(`updated ${locale}.json`);
  }
}
console.log(`done, ${touched} files updated`);
