<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Requerente: {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
Correio eletrónico: {{EMAIL}}<br>
Telefone: {{TEL}}<br>
<Br>
Destinatário: Cellule migrants — Département de Maine-et-Loire<br>
Correio eletrónico: {{DEST_EMAIL}}<br>
<Br>
Feito em {{LIEU}}, em {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

A presente requisição é enviada por correio eletrónico para o endereço {{DEST_EMAIL}}. Este modo de envio é regular: o [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) reconhece ao utente o direito de dirigir os seus pedidos à administração sob a forma eletrónica. Peço confirmação da receção da presente requisição através de uma notificação eletrónica que mencione a data e, se for caso disso, o número de registo.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

A presente requisição é entregue em mão no serviço {{DEPOT_LIEU}}. Peço que seja lavrado um **auto de receção (acte de réception)** que mencione a data, o nome do serviço e o nome do agente que registou a requisição, e que me seja entregue uma cópia.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Assunto:** pedido de **subsídio mensal (allocation mensuelle)** no montante de **{{MONTANT}} euros** a título de {{MOIS}} {{ANNEE}}, a favor da menor {{ENFANT_PRENOM}} {{ENFANT_NOM}} (ajuda financeira ao domicílio, a título da ASE)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

Eu, {{NOM}} {{PRENOM}}, {{LIEN_PARENTE}} da menor {{ENFANT_PRENOM}} {{ENFANT_NOM}}. Morada: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. Pelo presente solicito o pagamento de um **subsídio mensal (allocation mensuelle) no montante de {{MONTANT}} euros a título de {{MOIS}} {{ANNEE}}**, no quadro da ajuda social à infância (ASE), a fim de cobrir as necessidades essenciais da criança ({{BESOIN}}).

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

Os recursos do agregado familiar ascendem a **{{REVENU}}**{{#if DROIT_TRAVAIL}}; não tenho autorização para trabalhar{{/if}}. A requisição é apresentada no interesse da criança.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

A situação administrativa do progenitor não se estende ao menor: a criança não é obrigada a possuir um titre de séjour (título de residência) (o [art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)) e a ajuda a título da ASE é concedida sem condição de regularidade da permanência dos pais (o [art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)); o interesse superior da criança é primordial (art. 2 § 2 e 3 da [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention)).

<!--B:07-base-juridique | type=motif_juridique-->

Com base nos art. [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) e [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) do Código da Ação Social e das Famílias (CASF), o Département é obrigado a prestar um apoio material às famílias em dificuldade e a conceder uma ajuda financeira sob a forma de subsídios mensais.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**PEÇO:**<Br>
#. De **fixar e pagar um subsídio mensal de {{MONTANT}} euros** a título de {{MOIS}} {{ANNEE}}, a favor da menor {{ENFANT_PRENOM}} {{ENFANT_NOM}}, com base no [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) e nos art. [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) e [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF (ajuda financeira ao domicílio sob a forma de subsídios mensais) ;<br>
#. Em caso de ultrapassagem dos limites fixados no Règlement, de **encaminhar a presente requisição para uma comissão ad-hoc**, a fim de apreciação de uma dérogation (isenção) (Règlement, p. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; e, a título de precedente, do Conseil d'État, [29 de maio de 2019, n.º 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. De me notificar uma **decisão fundamentada** — atribuição ou recusa — indicando as vias e os prazos de recurso, com base no [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) e no [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) (Règlement, p. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. De me entregar um **acuse de receção (accusé de réception)** da presente requisição, com base no [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) ;<br>
#. De ter em conta, quanto ao **modo de pagamento**, que o Règlement reserva a ajuda sob a forma de cheques d'accompagnement personnalisé (cheques de acompanhamento personalizados) aos casos em que o beneficiário não disponha de qualquer conta bancária ou postal (Règlement, p. 33, « Procédure ») : {{#if COMPTE=oui}}tenho uma conta bancária ou postal, e o montante deverá, por isso, ser creditado nessa conta.{{/if}}{{#if COMPTE=non}}não dispondo de qualquer conta bancária ou postal, peço que o montante me seja pago sob a forma de cheques d'accompagnement personnalisé, entregues no meu domicílio ou em mão.{{/if}}

<!--B:09-procedure | type=procedure-->

A presente requisição deve ser analisada sem demora. O prazo de resposta da administração é de dois meses a contar da data de entrega de um processo completo; a ausência de resposta para além deste prazo equivale a uma decisão implícita de recusa (Règlement, p. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Documentos anexos:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**Quadro reservado ao serviço — acuse de receção:**<Br>

| Data de entrega | Serviço | Visto |
| --- | --- | --- |
|  |  |  |

Assinatura do requerente:<Br>
<br>
<br>
