<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Заявник: {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
Ел. пошта: {{EMAIL}}<br>
Телефон: {{TEL}}<br>
<Br>
Одержувач: Cellule migrants — Département de Maine-et-Loire<br>
Ел. пошта: {{DEST_EMAIL}}<br>
<Br>
Складено в {{LIEU}}, {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

Цю заяву направлено електронною поштою на адресу {{DEST_EMAIL}}. Такий спосіб подачі є правомірним: [ст. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) визнає за користувачем право звертатися до органів влади в електронній формі. Прошу підтвердити отримання цієї заяви відповідним електронним повідомленням із зазначенням дати та, за наявності, реєстраційного номера.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

Цю заяву подано особисто до служби {{DEPOT_LIEU}}. Прошу оформити **акт приймання (acte de réception)** із зазначенням дати, назви служби та імені службовця, який прийняв заяву, і надати мені його копію.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Предмет:** запит про **щомісячну виплату (allocation mensuelle)** в розмірі **{{MONTANT}} євро** за {{MOIS}} {{ANNEE}} р., на користь неповнолітньої дитини {{ENFANT_PRENOM}} {{ENFANT_NOM}} (фінансова допомога на дому, в межах ASE)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

Я, {{NOM}} {{PRENOM}}, {{LIEN_PARENTE}} неповнолітньої дитини {{ENFANT_PRENOM}} {{ENFANT_NOM}}. Адреса: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. Настоящим прошу виплату **щомісячної виплати в розмірі {{MONTANT}} євро за {{MOIS}} {{ANNEE}} р.** у межах соціальної допомоги дітям (aide sociale à l'enfance — ASE), щоб покрити основні потреби дитини ({{BESOIN}}).

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

Доходи сімейного бюджету складають **{{REVENU}}**{{#if DROIT_TRAVAIL}}; я не маю права на працю{{/if}}. Заява подається в інтересах дитини.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

Адміністративний статус батьків не поширюється на неповнолітню дитину: дитина не зобов'язана мати titre de séjour (посвідчення про проживання) ([ст. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)), а допомога в межах ASE надається без умови регулярності перебування батьків ([ст. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)); найвищий інтерес дитини є першочерговим (ст. 2 § 2 та 3 [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention)).

<!--B:07-base-juridique | type=motif_juridique-->

На підставі ст. [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) та [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) Кодексу соціальної дії та сім'ї (code de l'action sociale et des familles — CASF) Департамент зобов'язаний надавати матеріальну підтримку сім'ям у складному становищі та виплачувати фінансову допомогу у формі щомісячних виплат.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**ПРОШУ:**<Br>
#. **Призначити і виплатити щомісячну виплату (allocation mensuelle) в розмірі {{MONTANT}} євро** за {{MOIS}} {{ANNEE}} р., на користь неповнолітньої дитини {{ENFANT_PRENOM}} {{ENFANT_NOM}}, на підставі [ст. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) та ст. [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) і [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF (aide financière à domicile sous forme d'allocations mensuelles) ;<br>
#. У разі перевищення лімітів, установлених Règlement, **передати цю заяву до комісії ad-hoc** для розгляду питання про dérogation (звільнення) (Règlement, с. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; а також, з посиланням на прецедент Conseil d'État, [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. Повідомити мене про **мотивоване рішення** — про призначення або відмову — із зазначенням способів і строків оскарження, на підставі [ст. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) та [ст. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) (Règlement, с. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. Видати мені **акт про приймання (accusé de réception)** цієї заяви, на підставі [ст. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) ;<br>
#. Визначити **спосіб виплати** з урахуванням того, що Règlement передбачає виплату допомоги у формі chèques d'accompagnement personnalisé (персоналізованих супровідних чеків) лише у випадках, коли одержувач не має ані банківського, ані поштового рахунку (Règlement, с. 33, « Procédure ») : {{#if COMPTE=oui}}я маю банківський або поштовий рахунок, отже суму слід зарахувати на цей рахунок.{{/if}}{{#if COMPTE=non}}не маючи ані банківського, ані поштового рахунку, прошу виплатити суму у формі chèques d'accompagnement personnalisé, доставлених додому або вручених особисто.{{/if}}

<!--B:09-procedure | type=procedure-->

Цю заяву слід розглянути без зволікань. Строк відповіді адміністрації становить два місяці з дати подання повного пакета документів; відсутність відповіді після спличення цього строку прирівнюється до замовчуваного рішення про відмову (Règlement, с. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Додані документи:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**Місце, відведене службі — підтвердження приймання (accusé de réception) :**<Br>

| Дата подання | Служба | Підпис |
| --- | --- | --- |
|  |  |  |

Підпис заявника:<Br>
<br>
<br>
