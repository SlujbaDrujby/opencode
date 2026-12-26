<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Applicant: {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
Email: {{EMAIL}}<br>
Telephone: {{TEL}}<br>
<Br>
Recipient: Cellule migrants — Département de Maine-et-Loire<br>
Email: {{DEST_EMAIL}}<br>
<Br>
Done at {{LIEU}}, on {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

This application is sent by email to the address {{DEST_EMAIL}}. This method of submission is valid: [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) recognises the right of applicants to submit their applications to the administration in electronic form. I request confirmation of receipt of this application by electronic notification stating the date and, where applicable, the registration number.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

This application is handed in in person at the {{DEPOT_LIEU}} service. I request that an **acte de réception (acknowledgement of receipt)** be drawn up stating the date, the name of the service and the name of the agent who registered the application, and that a copy be given to me.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Subject:** application for an **allocation mensuelle (monthly allowance)** of **{{MONTANT}} euros** for {{MOIS}} {{ANNEE}}, on behalf of the minor child {{ENFANT_PRENOM}} {{ENFANT_NOM}} (financial assistance at home, under the ASE)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

I, {{NOM}} {{PRENOM}}, {{LIEN_PARENTE}} of the minor child {{ENFANT_PRENOM}} {{ENFANT_NOM}}. Address: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. I hereby request the payment of a **monthly allowance of {{MONTANT}} euros for {{MOIS}} {{ANNEE}}**, under the child welfare assistance scheme (aide sociale à l'enfance, ASE), in order to cover the child's essential needs ({{BESOIN}}).

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

The household's income amounts to **{{REVENU}}**{{#if DROIT_TRAVAIL}}; I do not have the right to work{{/if}}. This application is made in the child's best interests.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

The parent's administrative status does not extend to the minor: the child is not required to hold a residence permit (titre de séjour) ([art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)), and assistance under the ASE is granted without any condition as to the parents' regular stay ([art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)); the child's best interests are paramount (art. 2 § 2 and 3 of the [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention)).

<!--B:07-base-juridique | type=motif_juridique-->

On the basis of art. [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) and [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) of the code de l'action sociale et des familles (CASF), the Département is required to provide material support to families in difficulty and to pay financial assistance in the form of monthly allowances.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**I REQUEST:**<Br>
#. To **set and pay a monthly allowance of {{MONTANT}} euros** for {{MOIS}} {{ANNEE}}, on behalf of the minor child {{ENFANT_PRENOM}} {{ENFANT_NOM}}, on the basis of [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) and art. [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) and [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF (financial assistance at home in the form of monthly allowances) ;<br>
#. Where the ceilings set by the Règlement are exceeded, to **forward this application to an ad-hoc commission** for examination of a dérogation (derogation) (Règlement, p. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; and, by way of precedent, of the Conseil d'État, [29 May 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. To notify me of a **reasoned decision** (décision motivée) — granting or refusal — specifying the means and time limits for appeal, on the basis of [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) and [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) (Règlement, p. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. To issue me an **acknowledgement of receipt** (accusé de réception) of this application, on the basis of [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) ;<br>
#. To take into account, for the **method of payment**, that the Règlement reserves assistance in the form of chèques d'accompagnement personnalisé (personalised accompanying vouchers) for cases where the beneficiary has neither a bank account nor a postal account (Règlement, p. 33, « Procédure ») : {{#if COMPTE=oui}}I have a bank account or a postal account, and the sum must therefore be credited to that account.{{/if}}{{#if COMPTE=non}}having neither a bank account nor a postal account, I request that the sum be paid to me in the form of personalised accompanying vouchers, delivered to my home or handed over to me in person.{{/if}}

<!--B:09-procedure | type=procedure-->

This application must be examined without delay. The administration's deadline for replying is two months from the date of filing of a complete file; the absence of a reply beyond this period is equivalent to an implicit decision of refusal (Règlement, p. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Enclosures:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**Area reserved for the service — acknowledgement of receipt:**<Br>

| Date of filing | Service | Signature |
| --- | --- | --- |
|  |  |  |

Signature of the applicant:<Br>
<br>
<br>
