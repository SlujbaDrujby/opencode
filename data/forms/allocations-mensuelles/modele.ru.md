<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Заявитель: {{NOM}} {{PRENOM}}<br>
Адрес: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<br>
Телефон: {{TEL}}<br>
Эл. почта: {{EMAIL}}<br>
<Br>
Получатель: Cellule migrants — Департамент Мэн-и-Луар<br>
Эл. почта: {{DEST_EMAIL}}<br>
<Br>
{{LIEU}}, {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

Настоящее заявление направляется по электронной почте на адрес {{DEST_EMAIL}}. Такой способ подачи правомерен: [ст. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) признаёт за пользователем право обращаться в администрацию в электронной форме. Прошу подтвердить получение настоящего заявления ответным электронным уведомлением с указанием даты и, при наличии, регистрационного номера.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

Настоящее заявление подаётся лично в службу {{DEPOT_LIEU}}. Прошу выдать мне **расписку в приёме заявления** с указанием даты, наименования службы и фамилии принявшего сотрудника, а также получить её копию.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Тема:** запрос **ежемесячной выплаты (allocation mensuelle)** в размере **{{MONTANT}} евро** за {{MOIS}} {{ANNEE}} года — в пользу несовершеннолетнего ребёнка {{ENFANT_PRENOM}} {{ENFANT_NOM}} (финансовая помощь на дому, в рамках ASE)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

Я, {{NOM}} {{PRENOM}}, {{LIEN_PARENTE}} несовершеннолетнего ребёнка {{ENFANT_PRENOM}} {{ENFANT_NOM}}. Адрес: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. Настоящим запрашиваю выплату **ежемесячной выплаты в размере {{MONTANT}} евро за {{MOIS}} {{ANNEE}} года** в рамках помощи детям (aide sociale à l'enfance — ASE) для покрытия основных нужд ребёнка ({{BESOIN}}).

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

Доходы семьи составляют **{{REVENU}}**{{#if DROIT_TRAVAIL}}; у меня нет права на работу{{/if}}. Выплата запрашивается в интересах ребёнка.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

Положение родителя не распространяется на несовершеннолетнего: ребёнок не обязан иметь titre de séjour ([ст. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)), и помощь в рамках ASE оказывается без условия регулярности пребывания родителей ([ст. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743); ст. 2(2) и 3 [КПР](https://www.unicef.org/fr/convention-droits-enfant/texte-convention) — недискриминация и наилучшие интересы ребёнка).

<!--B:07-base-juridique | type=motif_juridique-->

На основании статей [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) и [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) кодекса социальных действий и помощи семье (CASF) Департамент обязан оказывать материальную поддержку семьям в трудном положении и выплачивать денежную помощь в форме ежемесячных выплат.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**ПРОШУ:**<Br>
#. **Назначить и выплатить ежемесячную выплату в размере {{MONTANT}} евро** за {{MOIS}} {{ANNEE}} года в пользу несовершеннолетнего ребёнка {{ENFANT_PRENOM}} {{ENFANT_NOM}} — на основании [ст. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) и [ст. L. 222-2 и L. 222-3 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) (aide financière à domicile sous forme d'allocations mensuelles) ;<br>
#. **В случае превышения установленных лимитов по Регламенту** — направить запрос на комиссию ad-hoc для рассмотрения dérogation (Регламент, с. 33, « b/ Les allocations mensuelles »: « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; а также прецедента [CE, 29.05.2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) — отказ по лимиту без обязательной социальной оценки незаконен ;<br>
#. **Направить мне мотивированное решение** (о выплате либо об отказе) с указанием способов и сроков обжалования — на основании [ст. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) и [ст. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) (Регламент, с. 33, « 2- Décision »: « Le refus sera dûment motivé en droit […] et en faits […] »; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. **Выдать аккузе де réception** на настоящий запрос — на основании [ст. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) ;<br>
#. **Уточнить способ выплаты**: Регламент допускает выплату в виде chèques d'accompagnement personnalisé только в том случае, если у получателя помощи отсутствует банковский или почтовый счёт (Регламент, с. 33, « Procédure »): {{#if COMPTE=oui}}у меня есть банковский или почтовый счёт, и сумма должна быть перечислена на этот счёт.{{/if}}{{#if COMPTE=non}}у меня отсутствует банковский и почтовый счёт, прошу выплатить сумму в виде chèques d'accompagnement personnalisé, доставленных по адресу или вручённых лично.{{/if}}

<!--B:09-procedure | type=procedure-->

Настоящее заявление должно быть рассмотрено без задержки. Срок ответа администрации — два месяца с даты подачи полного дела; отсутствие ответа по истечении этого срока приравнивается к молчаливому отказу (Регламент, с. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Прилагаемые документы:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**Место, отведённое службе — подтверждение приёма:**<Br>

| Дата приёма | Служба | Подпись |
| --- | --- | --- |
|  |  |  |

Подпись заявителя:<Br>
<br>
<br>
