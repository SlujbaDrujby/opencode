<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Demandeur : {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
Courriel : {{EMAIL}}<br>
Téléphone : {{TEL}}<br>
<Br>
Destinataire : Cellule migrants — Département de Maine-et-Loire<br>
Courriel : {{DEST_EMAIL}}<br>
<Br>
Fait à {{LIEU}}, le {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

La présente demande est adressée par courriel à l'adresse {{DEST_EMAIL}}. Ce mode d'envoi est régulier : l'[art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) reconnaît à l'usager le droit d'adresser ses demandes à l'administration sous forme électronique. Je demande confirmation de la réception de la présente demande par une notification électronique mentionnant la date et, le cas échéant, le numéro d'enregistrement.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

La présente demande est remise en personne au service {{DEPOT_LIEU}}. Je demande qu'il en soit dressé un **acte de réception** mentionnant la date, le nom du service et le nom de l'agent ayant enregistré la demande, et qu'une copie me soit remise.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Objet :** demande d'**allocation mensuelle** d'un montant de **{{MONTANT}} euros** au titre de {{MOIS}} {{ANNEE}}, au bénéfice de l'enfant mineure {{ENFANT_PRENOM}} {{ENFANT_NOM}} (aide financière à domicile, au titre de l'ASE)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

Je, {{NOM}} {{PRENOM}}, {{LIEN_PARENTE}} de l'enfant mineure {{ENFANT_PRENOM}} {{ENFANT_NOM}}. Adresse : {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. Je demande par la présente le versement d'une **allocation mensuelle d'un montant de {{MONTANT}} euros au titre de {{MOIS}} {{ANNEE}}**, dans le cadre de l'aide sociale à l'enfance (ASE), afin de couvrir les besoins essentiels de l'enfant ({{BESOIN}}).

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

Les ressources du foyer s'élèvent à **{{REVENU}}**{{#if DROIT_TRAVAIL}} ; je ne dispose pas du droit de travailler{{/if}}. La demande est formée dans l'intérêt de l'enfant.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

La situation administrative du parent ne s'étend pas au mineur : l'enfant n'est pas tenu de détenir un titre de séjour (l'[art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)) et l'aide au titre de l'ASE est accordée sans condition de régularité du séjour des parents (l'[art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)) ; l'intérêt supérieur de l'enfant est primordial (art. 2 § 2 et 3 de la [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention)).

<!--B:07-base-juridique | type=motif_juridique-->

Sur le fondement des art. [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) et [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) du code de l'action sociale et des familles (CASF), le Département est tenu d'apporter un soutien matériel aux familles en difficulté et de verser une aide financière sous la forme d'allocations mensuelles.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**JE DEMANDE :**<Br>
#. De **fixer et verser une allocation mensuelle de {{MONTANT}} euros** au titre de {{MOIS}} {{ANNEE}}, au bénéfice de l'enfant mineure {{ENFANT_PRENOM}} {{ENFANT_NOM}}, sur le fondement de l'[art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) et des art. [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) et [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF (aide financière à domicile sous forme d'allocations mensuelles) ;<br>
#. En cas de dépassement des plafonds fixés par le Règlement, de **transmettre la présente demande à une commission ad-hoc** aux fins d'examen d'une dérogation (Règlement, p. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; et, à titre de précédent, du Conseil d'État, [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. De me notifier une **décision motivée** — attribution ou refus — précisant les voies et délais de recours, sur le fondement de l'[art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) et de l'[art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) (Règlement, p. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. De me délivrer un **accusé de réception** de la présente demande, sur le fondement de l'[art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) ;<br>
#. De tenir compte, pour le **mode de versement**, de ce que le Règlement réserve l'aide sous forme de chèques d'accompagnement personnalisé aux cas où le bénéficiaire ne dispose d'aucun compte bancaire ni postal (Règlement, p. 33, « Procédure ») : {{#if COMPTE=oui}}je dispose d'un compte bancaire ou postal, et la somme devra donc être créditée sur ce compte.{{/if}}{{#if COMPTE=non}}ne disposant d'aucun compte bancaire ni postal, je demande que la somme me soit versée sous forme de chèques d'accompagnement personnalisé, remis à mon domicile ou en mains propres.{{/if}}

<!--B:09-procedure | type=procedure-->

La présente demande doit être examinée sans délai. Le délai de réponse de l'administration est de deux mois à compter de la date de dépôt d'un dossier complet ; l'absence de réponse au-delà de ce délai équivaut à une décision implicite de rejet (Règlement, p. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Pièces jointes :<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**Cadre réservé au service — accusé de réception :**<Br>

| Date de dépôt | Service | Visa |
| --- | --- | --- |
|  |  |  |

Signature du demandeur :<Br>
<br>
<br>
