<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

غوښتونکی: {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
برېښنیک لیک: {{EMAIL}}<br>
ټلیفون: {{TEL}}<br>
<Br>
Receiver: Cellule migrants — Département de Maine-et-Loire<br>
برېښنیک لیک: {{DEST_EMAIL}}<br>
<Br>
په {{LIEU}} کې، نېټه {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

دا غوښتنه په برېښنیک لیک له لارې {{DEST_EMAIL}} پته ته لېږل کېږي. دا لېږل شکل قانونی دی: [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) کاروونکي ته حق ورکوي چې خپلې غوښتنې په برېښنیکي بڼه ادارې ته وسپاري. غواړم چې د دې غوښتنې د ترلاسه کېدو تأیید په برېښنیکي اطلاعیه ورکړل شي، چې پکې نېټه او، که ګرته، د ثبت نوم ونه یو، یادونه وي.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

دا غوښتنه په شخصي توګه {{DEPOT_LIEU}} ته وسپارل کېږي. غواړم چې د دې لپاره **acte de réception (د stubedۍ رسید)** جوړ شي، چې پکې نېټه، د ټولنې نوم او د هغه کارمند نوم چې غوښتنه ثبت کړې وي، ذکر شي، او ما ته یې یو کاپي وسپارل شي.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**موضوع:** د **allocation mensuelle (میاشتیزه مرسته)** غوښتنه، د **{{MONTANT}} یورو** شمېر د {{MOIS}} {{ANNEE}} لپاره، به نفع د کوچنۍ ماشوم {{ENFANT_PRENOM}} {{ENFANT_NOM}} (د کور دننه مالي مرسته — aide financière à domicile — د ASE په څښه)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

زه، {{NOM}} {{PRENOM}}، {{LIEN_PARENTE}} د کوچنۍ ماشوم {{ENFANT_PRENOM}} {{ENFANT_NOM}} یم. پته: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. په دې لیک له لارې غواړم چې **د {{MONTANT}} یورو شمېر د {{MOIS}} {{ANNEE}} لپاره میاشتیزه مرسته** د ماشومانو د اجتماعي مرستې (aide sociale à l'enfance — ASE) په چارچو کې، د کوچنۍ ماشوم د بنسټیزو اړتیاوو په تړه ({{BESOIN}}) وټکل شي او ورکړل شي.

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

د کورنۍ منابع **{{REVENU}}** ته رسېږي{{#if DROIT_TRAVAIL}}؛ زه د کار کولو حق نلرم{{/if}}. غوښتنه د ماشوم په مصلحت کې ډېږل شوې ده.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

د والدین اداري وضعیت د کوچنۍ ماشوم په اړه نه دی: ماشوم ته د اقامت د اجازې نامه (titre de séjour) درلودل یو اړین نه دی (د [art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)) او د ASE په څښه مرسته د والدینو د اقامت د قانونی کېدو د شرط پرته ورکول کېږي (د [art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743))؛ د ماشوم ډېږه لوړه مصلحت بنسټیزه ده (د [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention) 2 ماده § 2 او 3).

<!--B:07-base-juridique | type=motif_juridique-->

د د اجتماعي چلند او کورنۍ په کوډ (code de l'action sociale et des familles — CASF) د [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891)، [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) او [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) د مادې په بنسټ کې، Département په دنده ده چې سختۍ ته په ورته کې کورنیو ته مادي مرسته ورکړي او په میاشتیزو مرستو بڼه مالي مرسته وټکي.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**زه غواړم چې:**<Br>
#. د **{{MONTANT}} یورو شمېر د {{MOIS}} {{ANNEE}} لپاره میاشتیزه مرسته ټاکل شي او ورکړل شي**، به نفع د کوچنۍ ماشوم {{ENFANT_PRENOM}} {{ENFANT_NOM}}، د [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) او د [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) او [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) د مادې په بنسټ کې (په میاشتیزو مرستو بڼه د کور دننه مالي مرسته — aide financière à domicile)؛<br>
#. د Règlement ټاکلو سقفونو د تېرولو په صورت کې، **دا غوښتنه ad hoc کمیسیون ته وسپارل شي** ترڅو تر هغې dérogation (استثنا) د بررسی په موخه وکړل شي (Règlement، مخ 33، « b/ Les allocations mensuelles »: « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; او، د یې precedent په توګه، د شورای دولت (Conseil d'État)، [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467)؛<br>
#. ما ته **په قانون او په حقایقو کې د دلیل سره پرېکړه** — د ورکولو یا د رد کولو — تسلیم شي، چې پکې د اعتراضې لارې او مېعادونه ښکاره شي، د [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) او د [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) د مادې په بنسټ کې (Règlement، مخ 33، « 2- Décision »: « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide »)؛<br>
#. ما ته د دې غوښتنې **د stubedۍ رسید** صادر کړئ، د [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) د مادې په بنسټ کې؛<br>
#. په **د ورکولو بڼه** په اړه پام وساتئ، چې Règlement د مرستې د ورکولو لپاره، هغه حالتونه چې مرستې ګټونکی نه بانکي حساب لري او نه پوڅتي حساب، د chèques d'accompagnement personnalisé (د مرستې چکونو) په بڼه خانديوي (Règlement، مخ 33، « Procédure »): {{#if COMPTE=oui}}زه بانکي یا پوڅتي حساب لرم، ځکه باید دې مبلغ په همدې حساب کې وسپارل شي.{{/if}}{{#if COMPTE=non}}زه نه بانکي حساب لرم او نه پوڅتي حساب، غواړم چې دې مبلغ ما ته د chèques d'accompagnement personnalisé (د مرستې چکونو) په بڼه وسپارل شي، چې زما په کور کې یا په لاسو کې په مستقیم لاس کې واچولل شي.{{/if}}

<!--B:09-procedure | type=procedure-->

دا غوښتنه پرته له ځنګ به بررسی شي. د ادارې د ځواب مېعاد له بشپړې پرونې د وږېدو له نېټې څخه دوه میاشتې ده؛ د دې مېعاد څخه وروسته د ځواب پرته ځوندي کېدل د رد کړنې د یوې ضمني پرېکړې سره برابر دي (Règlement، مخ 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

ضمیمه شوي اسناد:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**د څنګه لخپاره شوی چارچوب — acte de réception (د stubedۍ رسید):**<Br>

| د سپارلو نېټه | اداره | مهر او لاسلیکه |
| --- | --- | --- |
|  |  |  |

د غوښتونکي لاسلیکه:<Br>
<br>
<br>
