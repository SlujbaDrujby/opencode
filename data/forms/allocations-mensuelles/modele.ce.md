<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Дархосткунанда: {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
ГӀоцӀеку: {{EMAIL}}<br>
Телефон: {{TEL}}<br>
<Br>
Приёмник: Cellule migrants — Département de Maine-et-Loire<br>
ГӀоцӀеку: {{DEST_EMAIL}}<br>
<Br>
ГӀат {{LIEU}}, та {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

Со гӀоцӀарчу {{DEST_EMAIL}} адресахь гӀоцӀекушнакха йина йисиз. Опу гӀат шуьйра ду: [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) къобхунга лелош вергана администрациехь тезкӏарзош своего доьзархо гӀоцӀеку формăхь йукъ дарйи. Мо соьгӀу етхан борав гойтуш гӀоцӀекушнакха, та а еза гӀоцӀарчу КӀало билгалбоккху шена.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

Со гӀоцӀарчу {{DEPOT_LIEU}} гӀуллакх тӏехула ТӀаза йицӀе етхан борав йисиз. Мо соьгӀу сабул пайдару (acte de réception) тарло соьгӀу: та, гӀуллакх цӏарахь а етхан борав инспекторш цӏарахь ведущий йиш билгалбоккху шена, а со Копий етхан борав.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Къочуч:** **allocation mensuelle (хьалха йолу алламан дакъа)** гӀоцӀарчу — **{{MONTANT}} евро**, {{MOIS}} бутт {{ANNEE}} сол а, {{ENFANT_PRENOM}} {{ENFANT_NOM}} гӀеметтахӀоттазниг цӏебизна тӏехула (гӏо-дӏаэцан меттаза — aide financière à domicile — ASE билгалбоккху)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

Со, {{NOM}} {{PRENOM}}, {{LIEN_PARENTE}} гӀеметтахӀоттазниг цӏебизна {{ENFANT_PRENOM}} {{ENFANT_NOM}} берен. ГӀат: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. Мо соьгӀу {{MONTANT}} евро хьалха йолу дакъа (allocation mensuelle) {{MOIS}} бутт {{ANNEE}} сол а етхан борав, берийн социалан гӏо (aide sociale à l'enfance, ASE) билгалбоккху тӏехула, цӏебизна коьрта лардаран ({{BESOIN}}) кӯмак тӏехула.

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

Дай-наннош ресурсаш **{{REVENU}}**{{#if DROIT_TRAVAIL}}; мо кор йукъ ца йолу{{/if}}. ГӀоцӀарчу цӏебизна интересахь дӏаделла ю.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

Да-нан административан гӀат ца вуьзза гӀеметтахӀоттазниг цӏебизна тӏехула: цӏебизна titre de séjour (некъа-кехат) къоб ца тоь а бахьана ца йолу ([art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)), а ASE билгалбоккху лардаран да-нан некъа-кехат шуьйра гӀат ца къездаккхар ([art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)); цӏебизна интереси коьрта барамаш йолу ([CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention) 2-чу § а 3-чу статьяш).

<!--B:07-base-juridique | type=motif_juridique-->

Социальни гӏуллакхан а, доьзалшан а кодекс (CASF) art. [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) а [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) къарочу, Департамент йукъ тоь, хаьржиначу доьзалшашхь материални кӯмак а, хьалха йолу алламан дакъа (allocation mensuelle) хуьлуш гӏо-дӏаэцан меттаза (aide financière à domicile) пул етхан борав а.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**Мо соьгӀу:**<Br>
#. **{{MONTANT}} евро хьалха йолу алламан дакъа (allocation mensuelle)** ялларх етхан борав а етхан борав {{MOIS}} бутт {{ANNEE}} сол а, {{ENFANT_PRENOM}} {{ENFANT_NOM}} гӀеметтахӀоттазниг цӏебизна тӏехула, [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) а art. [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) а [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF билгалбоккху (гӏо-дӏаэцан меттаза — aide financière à domicile — хьалха йолу алламан дакъа хуьлуш);<br>
#. Règlement тӏехь лакхахунна ца хуьлуш кечахь — со гӀоцӀарчу ад-хок комиссие тӏедоьтту, хьӀасагӀа (dérogation) хьэкъаш тӏехула соьгӀу (Règlement, 33-чу беттан, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; а масала ну — Conseil d'État, [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. Со сацам (décision motivée) хаамбар дӏаделла соьгӀу — ялларх йа отказ — арз (recours) тарлу некъаш а етхан динаш билгалбоккху шена, [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) а [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) билгалбоккху (Règlement, 33-чу беттан, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. Бакъдар (accusé de réception) со гӀоцӀарчу тӏехула дӏаделла соьгӀу, [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) билгалбоккху;<br>
#. Пул етхан дакъечун (mode de versement) хьажа соьгӀу: Règlement тӏехь гӀоцӀарчу къоб (chèques d'accompagnement personnalisé) хуьлуш дакъа нагахь сан бенефициарна банкӀа я пошта акъе ца йолу хьуьлу (Règlement, 33-чу беттан, « Procédure ») : {{#if COMPTE=oui}}мо банкӀа я пошта акъе тоь, иза а сумма кӏарзара оцу акъе тӏехь кредит йиш ю.{{/if}}{{#if COMPTE=non}}мо банкӀа я пошта акъе ца тоь, сумма гӀоцӀарчу къоб (chèques d'accompagnement personnalisé) хуьлуш етхан борав соьгӀу, цӏа тӏехула е йе хьалхьа етхан борав.{{/if}}

<!--B:09-procedure | type=procedure-->

Со гӀоцӀарчу даккха таро хуьлуш еза. Администрацин жоп дан хан — ши бутт, дӏаделчу дийнахьа ца хуьлу; етхан хан шуьйра жоп ца хьазарань — иза отказ лара мегар ду (Règlement, 7-чу беттан).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Тӏехула къоб:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**ГӀуллакх тӏехула кӏарзам — бакъдар (accusé de réception):**<Br>

| Дӏаделлу та | ГӀуллакх | Виза |
| --- | --- | --- |
|  |  |  |

Дархосткунанда къурат:<Br>
<br>
<br>
