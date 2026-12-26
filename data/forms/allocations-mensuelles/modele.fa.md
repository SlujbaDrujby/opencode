<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

درخواست‌کننده: {{NOM}} {{PRENOM}}، {{ADRESSE}}، {{CODE_POSTAL}} {{VILLE}}<Br>
ایمیل: {{EMAIL}}<br>
تلفن: {{TEL}}<br>
<Br>
گیرنده: Cellule migrants — Département de Maine-et-Loire<br>
ایمیل: {{DEST_EMAIL}}<br>
<Br>
تنظیم در {{LIEU}}، در تاریخ {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

این درخواست به‌صورت الکترونیکی و از طریق ایمیل به نشانی {{DEST_EMAIL}} ارسال می‌شود. این شیوهٔ ارسال رسمی است: [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) حق ارائهٔ درخواست‌ها به اداره به شکل الکترونیکی را برای شهروند به رسمیت می‌شناسد. تقاضا دارم دریافت این درخواست با یک اعلان الکترونیکی که تاریخ و در صورت وجود، شمارهٔ ثبت را ذکر کند، تأیید شود.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

این درخواست به‌صورت حضوری به واحد {{DEPOT_LIEU}} تحویل داده می‌شود. تقاضا دارم برای آن **acte de réception (رسید تحویل)** تنظیم شود که تاریخ، نام واحد و نام کارشناسی که درخواست را ثبت کرده است در آن ذکر گردد و رونوشتی از آن به من داده شود.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**موضوع:** درخواست **allocation mensuelle (کمک‌زندهٔ ماهانه)** به مبلغ **{{MONTANT}} یورو** بابت {{MOIS}} {{ANNEE}}، به سود کودک خردسال {{ENFANT_PRENOM}} {{ENFANT_NOM}} (کمک مالی در منزل، در چارچوب ASE)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

من، {{NOM}} {{PRENOM}}، {{LIEN_PARENTE}} کودک خردسال {{ENFANT_PRENOM}} {{ENFANT_NOM}}. نشانی: {{ADRESSE}}، {{CODE_POSTAL}} {{VILLE}}. بدین‌وسیله درخواست می‌کنم **کمک‌زندهٔ ماهانه (allocation mensuelle) به مبلغ {{MONTANT}} یورو بابت {{MOIS}} {{ANNEE}}** در چارچوب کمک‌های اجتماعی به کودکان (aide sociale à l'enfance — ASE) پرداخت شود تا نیازهای اساسی کودک ({{BESOIN}}) تأمین گردد.

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

منابع درآمدی خانوار من برابر است با **{{REVENU}}**{{#if DROIT_TRAVAIL}}؛ من حق کار کردن ندارم{{/if}}. این درخواست به نفع کودک تنظیم شده است.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

وضعیت اداری والد به کودک خردسال تسری ندارد: کودک ملزم به داشتن titre de séjour (اجازهٔ اقامت) نیست ([art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)) و کمک در چارچوب ASE بدون شرط قانونی بودن اقامت والدین اعطا می‌شود ([art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743))؛ منفعت عالی کودک در اولویت است (art. 2 § 2 et 3 de la [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention)).

<!--B:07-base-juridique | type=motif_juridique-->

بر پایهٔ [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891)، [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) و [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) از code de l'action sociale et des familles (CASF — قانون اقدامات اجتماعی و خانواده)، دپارتمان موظف است به خانواده‌هایی که در تنگدستی به سر می‌برند حمایت مادی برساند و کمک مالی را به شکل کمک‌زندهٔ ماهانه پرداخت کند.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**درخواست می‌کنم:**<Br>
#. **تعیین و پرداخت کمک‌زندهٔ ماهانه (allocation mensuelle) به مبلغ {{MONTANT}} یورو** بابت {{MOIS}} {{ANNEE}} به سود کودک خردسال {{ENFANT_PRENOM}} {{ENFANT_NOM}}، بر پایهٔ [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) و [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) و [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF (aide financière à domicile sous forme d'allocations mensuelles)؛<br>
#. در صورت تجاوز از سقف‌های تعیین‌شده در Règlement، **انتقال این درخواست به یک commission ad-hoc (کمیسیون ویژه) با هدف بررسی یک dérogation (استثنا)** (Règlement, p. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc »)؛ و نیز با استناد به سابقهٔ پیشین شورای دولتی (Conseil d'État)، [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467)؛<br>
#. ابلاغ **تصمیم مستدل** به من — اعطا یا رد — با ذکر راه‌ها و مهلت‌های اعتراض، بر پایهٔ [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) و [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) (Règlement, p. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide »)؛<br>
#. صدور **accusé de réception (رسید دریافت)** برای این درخواست، بر پایهٔ [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338)؛<br>
#. در نظر گرفتن این نکته برای **شیوهٔ پرداخت** که Règlement کمک را در قالب chèques d'accompagnement personnalisé (چک‌های همراه اختصاصی) تنها در مواردی مجاز می‌داند که دریافت‌کننده هیچ حساب بانکی یا پستی در اختیار نداشته باشد (Règlement, p. 33, « Procédure ») : {{#if COMPTE=oui}}من حساب بانکی یا پستی در اختیار دارم، بنابراین مبلغ باید به همان حساب واریز شود.{{/if}}{{#if COMPTE=non}}هیچ حساب بانکی یا پستی در اختیار ندارم و تقاضا دارم مبلغ به شکل chèques d'accompagnement personnalisé پرداخت شود که به نشانی منزل من یا به‌صورت حضوری تحویل گردد.{{/if}}

<!--B:09-procedure | type=procedure-->

بررسی این درخواست باید بدون تأخیر انجام شود. مهلت پاسخ اداره دو ماه از تاریخ ثبت پروندهٔ کامل است؛ نبود پاسخ پس از این مهلت به معنای تصمیم ضمنی مبنی بر رد است (Règlement, p. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

مدارک پیوست:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**بخش reserved برای واحد — رسید دریافت:**<Br>

| تاریخ ثبت | واحد | تأیید |
| --- | --- | --- |
|  |  |  |

امضای درخواست‌کننده:<Br>
<br>
<br>
