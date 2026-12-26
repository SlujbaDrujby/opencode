<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Solicitante: {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
Correo electrónico: {{EMAIL}}<br>
Teléfono: {{TEL}}<br>
<Br>
Destinatario: Cellule migrants — Département de Maine-et-Loire<br>
Correo electrónico: {{DEST_EMAIL}}<br>
<Br>
Hecho en {{LIEU}}, el {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

La presente solicitud se dirige por correo electrónico a la dirección {{DEST_EMAIL}}. Este modo de envío es válido: el [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) reconoce al usuario el derecho a dirigir sus solicitudes a la administración en forma electrónica. Solicito que se me confirme la recepción de la presente solicitud mediante una notificación electrónica que indique la fecha y, en su caso, el número de registro.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

La presente solicitud se entrega en persona en el servicio {{DEPOT_LIEU}}. Solicito que se levante un **acte de réception** (acta de recepción) que indique la fecha, el nombre del servicio y el nombre del agente que haya registrado la solicitud, y que se me entregue una copia.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Objeto:** solicitud de **allocation mensuelle** (pago mensual) por un importe de **{{MONTANT}} euros** correspondiente a {{MOIS}} {{ANNEE}}, en beneficio de la menor {{ENFANT_PRENOM}} {{ENFANT_NOM}} (ayuda financiera a domicilio, en el marco de la ASE)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

Yo, {{NOM}} {{PRENOM}}, {{LIEN_PARENTE}} de la menor {{ENFANT_PRENOM}} {{ENFANT_NOM}}. Dirección: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. Por la presente solicito el pago de una **allocation mensuelle (pago mensual) por un importe de {{MONTANT}} euros correspondiente a {{MOIS}} {{ANNEE}}**, en el marco de la aide sociale à l'enfance (ayuda social a la infancia — ASE), con el fin de cubrir las necesidades esenciales de la menor ({{BESOIN}}).

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

Los ingresos del hogar ascienden a **{{REVENU}}**{{#if DROIT_TRAVAIL}} ; no dispongo del derecho a trabajar{{/if}}. La solicitud se presenta en interés de la menor.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

La situación administrativa del progenitor no se extiende a la menor: la menor no está obligada a poseer un titre de séjour (título de residencia) (l'[art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)) y la ayuda en el marco de la ASE se concede sin condición de regularidad de la residencia de los padres (l'[art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)) ; el interés superior de la menor es primordial (art. 2 § 2 et 3 de la [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention)).

<!--B:07-base-juridique | type=motif_juridique-->

Sobre la base de los art. [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) y [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) del código de la acción social y de las familias (CASF), el Département está obligado a prestar un apoyo material a las familias en dificultad y a verser una ayuda financiera en forma de allocations mensuelles.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**SOLICITO:**<Br>
#. **Fijar y abonar una allocation mensuelle de {{MONTANT}} euros** correspondiente a {{MOIS}} {{ANNEE}}, en beneficio de la menor {{ENFANT_PRENOM}} {{ENFANT_NOM}}, sobre la base del [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) y de los art. [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) y [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF (aide financière à domicile sous forme d'allocations mensuelles) ;<br>
#. En caso de superar los límites fijados por el Règlement, de **transmitir la presente solicitud a una commission ad-hoc** con el fin de examinar una dérogation (dispensa) (Règlement, p. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; y, a título de precedente, del Conseil d'État, [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. Notificarme una **decisión motivada** —de concesión o de denegación— que precise las vías y los plazos de recurso, sobre la base del [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) y del [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) (Règlement, p. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. Expedirme un **accusé de réception** (acuse de recibo) de la presente solicitud, sobre la base del [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) ;<br>
#. Tener en cuenta, para el **modo de pago**, que el Règlement reserva la ayuda en forma de chèques d'accompagnement personnalisé (cheques de acompañamiento personalizados) a los casos en que la persona beneficiaria no disponga de ninguna cuenta bancaria ni postal (Règlement, p. 33, « Procédure ») : {{#if COMPTE=oui}}dispongo de una cuenta bancaria o postal, y la suma deberá por tanto abonarse en esa cuenta.{{/if}}{{#if COMPTE=non}}sin disponer de ninguna cuenta bancaria ni postal, solicito que la suma me sea abonada en forma de chèques d'accompagnement personnalisé, entregados en mi domicilio o en mano.{{/if}}

<!--B:09-procedure | type=procedure-->

La presente solicitud debe examinarse sin demora. El plazo de respuesta de la administración es de dos meses a partir de la fecha de presentación de un expediente completo ; la ausencia de respuesta una vez vencido ese plazo equivale a una decisión implícita de rechazo (Règlement, p. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Piezas adjuntas:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**Espacio reservado al servicio — accusé de réception (acuse de recibo):**<Br>

| Fecha de presentación | Servicio | Visto |
| --- | --- | --- |
|  |  |  |

Firma de la persona solicitante:<Br>
<br>
<br>
