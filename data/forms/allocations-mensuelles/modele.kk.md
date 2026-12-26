<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

Өтініш беруші: {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
Электрондық пошта: {{EMAIL}}<br>
Телефон: {{TEL}}<br>
<Br>
Адресат: Cellule migrants — Département de Maine-et-Loire<br>
Электрондық пошта: {{DEST_EMAIL}}<br>
<Br>
{{LIEU}} жерінде, {{DATE}} күні<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

Осы өтініш {{DEST_EMAIL}} мекенжайына электрондық пошта арқылы жіберіледі. Осы жіберу тәсілі заңды: [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) пайдаланушыға өтініштерін электрондық нұсқада мемлекеттік органға жіберу құқығын береді. Осы өтініштің қабылданғанын, оның күнін және қажет болса тіркеу нөмірін көрсететін электрондық хабарландыру арқылы растауын сұраймын.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

Осы өтініш {{DEPOT_LIEU}} қызметіне жеке қолмен тапсырылады. Оны тіркеу кезінде **acte de réception** (қабылдау туралы акт) жасалуында күні, қызметтің атауы және өтінішті қабылдаған қызметкердің аты жазылсын, сонымен қатар оның көшірмесі маған берілсін деп сұраймын.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**Тақырып:** {{MOIS}} {{ANNEE}} үшін **{{MONTANT}} евро** мөлшеріндегі **айлық төлем** (allocation mensuelle) беру туралы өтініш — {{ENFANT_PRENOM}} {{ENFANT_NOM}} кәмелеттік баласына (aide financière à domicile — ASE аясындағы үйде тұратын ақшалай көмек)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

Мен, {{NOM}} {{PRENOM}}, {{ENFANT_PRENOM}} {{ENFANT_NOM}} кәмелеттік баласының {{LIEN_PARENTE}}. Мекенжай: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. Осымен балаларға әлеуметтік көмек (aide sociale à l'enfance — ASE) аясында {{MOIS}} {{ANNEE}} үшін **{{MONTANT}} евро** мөлшеріндегі **айлық төлем** (allocation mensuelle) төленуін сұраймын — баланың негізгі қажеттері ({{BESOIN}}) қамтамасыз ету үшін.

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

Отбасының (үй шамасының) табысы **{{REVENU}}** құрайды{{#if DROIT_TRAVAIL}}; жұмыс істеуге құқығым жоқ{{/if}}. Өтініш баланың мүддесі үшін берілуде.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

Ата-ананың әкімшілік жағдайы кәмелеттік тұлға таралмайды: бала құқықты тұру құжатын (titre de séjour) міндетті емес ([art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)), әрі ASE аясындағы көмек ата-аналардың құқықты тұруына қатысты шарт қойылмай беріледі ([art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)); баланың жоғары мүддесі бірінші орында болады (art. 2 § 2 et 3 de la [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention)).

<!--B:07-base-juridique | type=motif_juridique-->

Әлеуметтік қызмет және отбасы кодексінің (CASF) [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) және [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) баптарының негізінде Департамент қиын жағдайдағы отбасыларға материалдық қолдау көрсетуге және айлық төлемдер түрінде ақшалай көмек төлеуге міндетті.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**МЕН СҰРАЙМЫН:**<Br>
#. {{MOIS}} {{ANNEE}} үшін **{{MONTANT}} евро** мөлшерінде айлық төлем белгілеуге және {{ENFANT_PRENOM}} {{ENFANT_NOM}} кәмелеттік баласына төлеуге — [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) және [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) және [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF негізінде (aide financière à domicile sous forme d'allocations mensuelles) ;<br>
#. Регламентте белгіленген лимиттер асылған жағдайда, ережеден шығару (dérogation) мәселесін қарау үшін осы өтінішті ad hoc комиссиясына жіберуге — (Регламент, 33-бет, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; және прецедент ретінде Conseil d'État (Мемлекеттік кеңес) [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. Менге **мотивациялы шешім** (тағайындау немесе бас тарту) хабарландыруға, оның ішінде шақыру жолдары мен мерзімдерін көрсетіп, [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) және [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) негізінде (Регламент, 33-бет, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. Осы өтініш бойынша маған **accusé de réception** (қабылдау туралы растау) беруге — [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) негізінде ;<br>
#. Төлеу тәсіліне қатысты, Регламент жеке төлем чектері (chèques d'accompagnement personnalisé) түріндегі көмекті тек алушыда банк немесе пошта шоты мүлдем болмаған жағдайда ғана сақтайтынын ескеруге — (Регламент, 33-бет, « Procédure ») : {{#if COMPTE=oui}}менде банк немесе пошта шоты бар, сондықтан сома осы шотқа есептелуі тиіс.{{/if}}{{#if COMPTE=non}}менде банк немесе поста шоты жоқ, сондықтан соманы жеке төлем чектері (chèques d'accompagnement personnalisé) түрінде, менің тұрған жеріме жеткізіп беруге немесе қолма-қол беруге төлеуін сұраймын.{{/if}}

<!--B:09-procedure | type=procedure-->

Осы өтініш кешіктірілмей қаралуы тиіс. Мемлекеттік органның жауап беру мерзімі толық өтініш түсірілген күннен бастап екі ай болып табылады; осы мерзімнен асқан жауаптың болмауы бас тарту туралы байырша (шектеусіз) шешімге теңесемелді (Регламент, 7-бет).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

Тіркелген құжаттар:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**Қызметке арналған бөлім — accusé de réception (қабылдау туралы растау):**<Br>

| Түсіру күні | Қызмет | Қолы |
| --- | --- | --- |
|  |  |  |

Өтініш берушінің қолы:<Br>
<br>
<br>
