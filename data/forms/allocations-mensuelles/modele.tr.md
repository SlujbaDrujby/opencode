<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Talep eden: {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
E-posta: {{EMAIL}}<br>
Telefon: {{TEL}}<br>
<Br>
Alıcı: Cellule migrants — Département de Maine-et-Loire<br>
E-posta: {{DEST_EMAIL}}<br>
<Br>
{{LIEU}}, {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

Bu talep {{DEST_EMAIL}} adresine e-posta yoluyla iletilmektedir. Bu gönderim biçimi usule uygundur: [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) kullanıcıya, taleplerini elektronik formda idareye iletme hakkını tanır. Lütfen bu talebin alındığını, tarihini ve varsa kayıt numarasını belirten bir elektronik bildirimle teyit etmenizi rica ederim.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

Bu talep {{DEPOT_LIEU}} servisine elden teslim edilmektedir. Bunun için bir **teslim belgesi (acte de réception)** düzenlenmesini, bu belgede tarihin, servis adının ve talebi kaydeden memurun adının yer almasını ve bir suretinin bana verilmesini rica ederim.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Konu :** reşit olmayan çocuk {{ENFANT_PRENOM}} {{ENFANT_NOM}} adına, {{MOIS}} {{ANNEE}} dönemi için **{{MONTANT}} euro** tutarında **allocation mensuelle (aylık ödeme)** talebi (ASE kapsamında evde mali yardım)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

Ben, {{NOM}} {{PRENOM}}, reşit olmayan çocuk {{ENFANT_PRENOM}} {{ENFANT_NOM}} adına başvuran {{LIEN_PARENTE}}. Adres: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. Bu yazıyla, çocuğun temel ihtiyaçlarının karşılanması amacıyla sosyal çocuk yardımı (aide sociale à l'enfance — ASE) çerçevesinde, {{MOIS}} {{ANNEE}} dönemi için **{{MONTANT}} euro** tutarında **allocation mensuelle (aylık ödeme)** ödenmesini talep ederim ({{BESOIN}}).

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

Hane halkının geliri **{{REVENU}}**{{#if DROIT_TRAVAIL}} ; çalışma hakkım bulunmuyor{{/if}}. Bu talep çocuğun yararı için iletilmektedir.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

Velinin idari durumu reşit olmayan çocuğa uygulanmaz: çocuk oturma izni (titre de séjour) bulundurmakla yükümlü değildir ([art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)) ve ASE kapsamındaki yardım, velilerin ikamet düzenliliği koşuluna bağlı olmaksızın verilir ([art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)) ; çocuğun üstün yararı esastır (art. 2 § 2 et 3 de la [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention)).

<!--B:07-base-juridique | type=motif_juridique-->

Code de l'action sociale et des familles (CASF) [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) ve [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) maddeleri uyarınca, Département, zor durumdaki ailelere maddi destek sağlamak ve aylık ödeme (allocation mensuelle) biçiminde mali yardım ödemekle yükümlüdür.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**SİZDEN RİCA EDERİM:**<Br>
#. {{MOIS}} {{ANNEE}} dönemi için **{{MONTANT}} euro** tutarında **allocation mensuelle (aylık ödeme)** ödenmesini, reşit olmayan çocuk {{ENFANT_PRENOM}} {{ENFANT_NOM}} adına, [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) ile [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) ve [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF maddeleri uyarınca belirlemenizi ve ödemenizi (aide financière à domicile sous forme d'allocations mensuelles — aylık ödeme biçiminde evde mali yardım) ;<br>
#. Règlement ile belirlenen sınırların aşılması hâlinde, **bu talebi muafiyet (dérogation) incelemesi amacıyla ad-hoc komisyonuna iletmenizi** (Règlement, p. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; ve ayrıca Conseil d'État kararı [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. Bana **gerekçeli bir karar** bildirilmesini — ödeme veya ret — itiraz yolları ve süreleri belirtilerek, [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) ve [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) uyarınca (Règlement, p. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. Bu talep hakkında **teslim alındığımı gösteren makbuz (accusé de réception)** verilmesini, [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) uyarınca ;<br>
#. **Ödeme şekli** bakımından, Règlement'in yardımı yalnızca yararlanıcının hiçbir banka veya posta hesabı bulunmadığı durumlarda kişiselleştirilmiş destek çekleri (chèques d'accompagnement personnalisé) ile sınırlandırdığını (Règlement, p. 33, « Procédure ») dikkate almanızı: {{#if COMPTE=oui}}banka veya posta hesabım mevcuttur, bu nedenle tutarın bu hesaba yatırılması gerekir.{{/if}}{{#if COMPTE=non}}banka veya posta hesabım bulunmadığından, tutarın kişiselleştirilmiş destek çekleri (chèques d'accompagnement personnalisé) şeklinde, adresime gönderilmesini ya da bana elden teslim edilmesini rica ederim.{{/if}}

<!--B:09-procedure | type=procedure-->

Bu talep gecikmeksizin incelenmelidir. İdarenin yanıt verme süresi, eksiksiz dosyanın teslim tarihinden itibaren iki aydır; bu sürenin sonunda yanıt verilmemesi, örtülü ret kararına (décision implicite de rejet) denk sayılır (Règlement, p. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Ek belgeler:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**Servise ayrılmış bölüm — teslim belgesi (accusé de réception):**<Br>

| Teslim tarihi | Servis | İmza |
| --- | --- | --- |
|  |  |  |

Talep edenin imzası:<Br>
<br>
<br>
