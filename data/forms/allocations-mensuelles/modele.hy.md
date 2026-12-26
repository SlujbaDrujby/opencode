<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Հայցող՝ {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
Էլ. փոստ՝ {{EMAIL}}<br>
Հեռախոս՝ {{TEL}}<br>
<Br>
Ստացող՝ Cellule migrants — Département de Maine-et-Loire<br>
Էլ. փոստ՝ {{DEST_EMAIL}}<br>
<Br>
Տեղածվել է {{LIEU}}-ում, {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

Ներկա հայցումը ուղարկվում է էլեկտրոնային փոստով՝ {{DEST_EMAIL}} հասցեին։ Այս ուղարկման ձևը սահմանադրությանն համապատասխան է. [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) հոդվածը ճանաչում է օգտագործողին իրավունքը դիմել վարչակազմին էլեկտրոնային ձևով։ Պահանջում եմ էլեկտրոնային ծանուցմամբ (notification) հաստատել ներկա հայցումի ստացումը՝ նշելով ամսաթիվը և, հնարավոր է, գրաստեղանման համարը։

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

Ներկա հայցումը սերմանառնվում է անձնական կերպով՝ {{DEPOT_LIEU}} բաժնում։ Պահանջում եմ դրա վրա տեղածվել **ընդունման արձանագրություն (acte de réception)**, որտեղ նշված կլինեն ամսաթիվը, բաժնի անվանումը և հայցումը գրանցող աշխատակցի անունը, և ինձ տրվի դրա պատճենը։

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Խնդիր՝** **allocation mensuelle (ամսնական վճար)** վճարելու դիմում՝ **{{MONTANT}} եյրո** չափով՝ {{MOIS}} {{ANNEE}} ժամկազույքի համար, {{ENFANT_PRENOM}} {{ENFANT_NOM}} անչափահաս երեխայի շահույթին (տուն տեսական ֆինանսական օգնություն՝ aide financière à domicile՝ ASE-ի շրջանքում)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

Ես, {{NOM}} {{PRENOM}}, {{LIEN_PARENTE}}՝ անչափահաս երեխայի {{ENFANT_PRENOM}} {{ENFANT_NOM}}։ Հասցե՝ {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}։ Ներկայով պահանջում եմ **ամսնական վճարի վճարատրում՝ {{MONTANT}} եյրո չափով՝ {{MOIS}} {{ANNEE}} ժամկազույքի համար**, երեխաների հասարակական օգնության (aide sociale à l'enfance, ASE) շրջանքում՝ երեխայի անհրաժեշտ կարիքները ծածկելու համար ({{BESOIN}})։

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

Նտանիքի տնտեսական միջոցները կազմում են **{{REVENU}}**{{#if DROIT_TRAVAIL}}; ես չունեմ աշխատանքի իրավունք{{/if}}։ Հայցումը մոտիվացված է երեխայի շահույթով։

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

Ծնողի ադմինիստրատիվ դրույթը չի տարածվում անչափահասի վրա. երեխային պարտավոր չէ ունենալ կողմնակից (titre de séjour) (l'[art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)) և ASE-ի շրջանքում օգնությունը տրվում է առանց ծնողների գործընթացի կանոնականության պայմանի (l'[art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)) ; երեխայի գերագույն շահը առաջատար է (art. 2 § 2 et 3 de la [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention))։

<!--B:07-base-juridique | type=motif_juridique-->

Հիմնվելով ընտանիքների և սոցիալական գործողությունների կոդեքսի (code de l'action sociale et des familles, CASF) [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) և [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) հոդվածների, Département-ը պարտավոր է նյութական աջակցություն հայտնել դժվարություն ունեցող ընտանիքներին և վճարել ֆինանսական օգնություն՝ allocation mensuelle (ամսնական վճար) ձևով։

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**ԽՆԴՈՒՄ ԵՄ՝**<Br>
#. Նշանակել և վճարել **ամսնական վճար՝ {{MONTANT}} եյրո** չափով՝ {{MOIS}} {{ANNEE}} ժամկազույքի համար, {{ENFANT_PRENOM}} {{ENFANT_NOM}} անչափահաս երեխայի շահույթին, [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) և [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794), [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF հոդվածների հիմնումով (տուն տեսական ֆինանսական օգնություն՝ aide financière à domicile՝ ամսնական վճարների ձևով) ;<br>
#. Եթե խախախոնվում են Règlement-ով սահմանված առաստաղները, **հայցումը հանձնել ad-hoc հանդիպող կազմին (commission ad-hoc)**՝ dérogation (շրջանից դուրս բացառության խնդրումը) ուսումնասիրելու համար (Règlement, p. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; և, որպես նախադիրք, Conseil d'État-ի [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. Տեղել ինձ **հիմքավորված որոշում (décision motivée)** — վճարի նշանակում կամ մերժում՝ բողոքի ձևերի և ժամկազույքների նշումով, [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) և [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) հոդվածների հիմնումով (Règlement, p. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. Տեղել ինձ ներկա հայցումի **ընդունման հաստատում (accusé de réception)**, [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) հոդվածի հիմնումով ;<br>
#. Ուշադրություն դարձնել **առանցքի ձևին**, որ Règlement-ը աջակցական անձնական չեկերով (chèques d'accompagnement personnalisé) տրվող օգնությունը վերապահում է այն դեպքերի համար, երբ ստացողը ոչ մի բանկային, ոչ էլ փոստային հաշիվ ունի (Règlement, p. 33, « Procédure ») : {{#if COMPTE=oui}}ես ունեմ բանկային կամ փոստային հաշիվ, և հետևաբար գումարը պետք է վճարվի այդ հաշվին։{{/if}}{{#if COMPTE=non}}ոչ ունենալով ո՛չ բանկային, ո՛չ փոստային հաշիվ, պահանջում եմ, որ գումարը ինձ վճարվի աջակցական անձնական չեկերով (chèques d'accompagnement personnalisé), որոնք տրվեն իմ տուն կամ անձնական ձեռքին։{{/if}}

<!--B:09-procedure | type=procedure-->

Ներկա հայցումը պետք է ուսումնասիրվի առանց հետհետականության։ Վարչակազմի պատասխանելու ժամկազույքը երկու ամիս է՝ սկսվում է ամբողջական գործընթացի հանձնման ամսաթվից ; այդ ժամկազույքը սահմանվածից հետո պատասխանի բացակայությունը համարժեք է լինում բացահայտված մերժման որոշման (décision implicite de rejet) (Règlement, p. 7)։

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Կցված փաստաթղթեր՝<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**Սպասարկող բաժնի համար նախատեսված բլանկ — accusé de réception :**<Br>

| Հանձնման ամսաթիվ | Բաժին | Ստորագրություն |
| --- | --- | --- |
|  |  |  |

Դեմողի ստորագրություն՝<Br>
<br>
<br>
