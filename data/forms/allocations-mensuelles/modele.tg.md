<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Дархосткунанда: {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
Почтаи электронӣ: {{EMAIL}}<br>
Телефон: {{TEL}}<br>
<Br>
Қабулкунанда: Cellule migrants — Département de Maine-et-Loire<br>
Почтаи электронӣ: {{DEST_EMAIL}}<br>
<Br>
Дар {{LIEU}}, санаи {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

Ҳамин дархост ба аризаи {{DEST_EMAIL}} таваккал ба почтаи электронӣ фиристода мешавад. Ин навъи фиристодан мувофиқи қоида аст: [ст. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) ба корбаран ҳуқуқи дархости худро ба шакли электронӣ ба идора пешниҳод карданро эътироф мекунад. Ман тасдиқи дастгирии ин дархости мазкур бо огоҳномаи электронӣ, ки дар он сана ва дар сурати имкон бошан рақами бақайдгирӣ зикр шуда бошад, талаб мекунам.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

Ҳамин дархост шахсан ба шӯъраи {{DEPOT_LIEU}} супориш мешавад. Ман талаб мекунам, ки ба он **расм дар бобити сабул (acte de réception)** тайёр карда шавад, дар он сана, номи шӯъра ва номи корманди сабулкунанда зикр шуда бошад, ва нусхаи он ба ман дода шавад.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Мавзӯъ:** дархости **кумаки моҳӯрӣ (allocation mensuelle)** ба миқдори **{{MONTANT}} евро** барои {{MOIS}} {{ANNEE}} — ба манфиати кӯдаки ноболисод {{ENFANT_PRENOM}} {{ENFANT_NOM}} (кӯмаки молиявӣ дар хона, аз рӯи ASE)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

Ман, {{NOM}} {{PRENOM}}, {{LIEN_PARENTE}} кӯдаки ноболисод {{ENFANT_PRENOM}} {{ENFANT_NOM}}. Суроға: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. Ман бо ин татлиб мекунам, ки **кумаки моҳӯрӣ ба миқдори {{MONTANT}} евро барои {{MOIS}} {{ANNEE}}** дар доираи кӯмаки иҷтимоӣ ба кӯдакон (aide sociale à l'enfance — ASE) барои қоплаши ниёзҳои асосии кӯдак ({{BESOIN}}) гузариш карда шавад.

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

Даромади хонавода ба миқдори **{{REVENU}}**{{#if DROIT_TRAVAIL}}; ман ҳуқуки кор кардан надорам{{/if}}. Дархост дар манфиати кӯдак пеш шудааст.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

Ваъдаи адонии пайдора ба кӯдаки ноболисод дастгир карда намешавад: кӯдак ҳуҷуқи истикомад (titre de séjour) доштан намебошад ([ст. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)) ва кӯмак аз рӯи ASE бе шарти мувофиқати истикомади пайдорагон дода мешавад ([ст. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)); манфиати баландтар кӯдак асл аст (ст. 2 § 2 ва 3 [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention)).

<!--B:07-base-juridique | type=motif_juridique-->

Дар асоси моддаҳои [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) ва [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) Кодекси амали иҷтимоӣ ва оила (CASF), Департамент уҳд дорад ба хонаводаҳои душмурд дастгирии моддӣ расм кунад ва кумаки молиявӣ дар шакли кумакҳои моҳӯрӣ ба чора расмонад.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**МАН ТАТЛИБ МЕКУНАМ:**<Br>
#. **Муқаррар ва гузариши кумаки моҳӯрӣ ба миқдори {{MONTANT}} евро** барои {{MOIS}} {{ANNEE}} ба манфиати кӯдаки ноболисод {{ENFANT_PRENOM}} {{ENFANT_NOM}}, дар асоси [ст. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) ва моддаҳои [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) ва [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF (кӯмаки молиявӣ дар хона дар шакли кумакҳои моҳӯрӣ) ;<br>
#. Дар ҳолати гузариши аз ҳаддҳои муайяншудаи Рӯйзаме, **фарстиши ин дархости мазкур ба комиссияи ad-hoc** барои баррасии истисно (dérogation) (Рӯйзаме, с. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; ва ҳамчун амали пеш аз Шӯрои Давлатӣ, [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. **Ба ман қарорномаи бо дастлоз (décision motivée)** — додан ё рад кардан — расм ба ман расмонад, бо зикри роҳҳо ва мӯҳлатҳои шикорхуд, дар асоси [ст. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) ва [ст. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) (Рӯйзаме, с. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. **Ба ман ҳуҷуқи қабул (accusé de réception)** аз ин дархост дода шавад, дар асоси [ст. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) ;<br>
#. **Роҳи гузариш**-ро ба ин назар гирифта шавад, зеро Рӯйзаме кӯмакро дар шакли чекҳои дастгирии шахсӣ (chèques d'accompagnement personnalisé) танҳо ба он ҳолатҳо пеш мебинӯяд, ки қабулкунанда ҳеҷ ҳисоби бонкӣ ё почтаӣ надорад (Рӯйзаме, с. 33, « Procédure ») : {{#if COMPTE=oui}}ман ҳисоби бонкӣ ё почтаӣ дорам, бинобар ин сумма бояд ба ҳамон ҳисоб ворид карда шавад.{{/if}}{{#if COMPTE=non}}ман ҳеҷ ҳисоби бонкӣ ё почтаӣ надорам, бинобар ин талаб мекунам, ки сумма ба ман дар шакли чекҳои дастгирии шахсӣ (chèques d'accompagnement personnalisé), ки ба хонам ё аз рӯи даст супориш шавад, дода шавад.{{/if}}

<!--B:09-procedure | type=procedure-->

Ҳамин дархост бояд бе таваккуф барраси шавад. Мӯҳлати ҷавоби додан аз ҷониби идора аз рӯи санаи пешниҳоди даст файзи ду моҳ аст; ғайриаз ин, дар ин мӯҳлат ҷавоб нашуда ба мувофиқати қарори хали нашудан (ради бе қарор) баробар донида мешавад (Рӯйзаме, с. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Пешниҳодшудаҳои ҳамроҳ:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**Чаҳри барои шӯъра — ҳуҷуқи қабул:**<Br>

| Санаи пешниҳод | Шӯъра | Имзо |
| --- | --- | --- |
|  |  |  |

Имзои дархосткунанда:<Br>
<br>
<br>
