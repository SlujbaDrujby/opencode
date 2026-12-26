<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

მომართველი: {{NOM}} {{PRENOM}}, {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}<Br>
ელ. ფოსტა: {{EMAIL}}<br>
ტელეფონი: {{TEL}}<br>
<Br>
მიმღებელი: Cellule migrants — Département de Maine-et-Loire<br>
ელ. ფოსტა: {{DEST_EMAIL}}<br>
<Br>
შედგინებულია {{LIEU}}-ში, {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

წინამდებ მოთხარობა გაიგზავნება ელექტრონული ფოსტით, მისამართზე {{DEST_EMAIL}}. ეს გადაცემის ფორმა საბაითია: [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) აღიარებს მომხმარებელს უფლება მიმართოს თავისი მოთხარობები ადმინისტრაციას ელექტრონული ფორმით. ვთხოვთ დაედასტუროს წინამდებ მოთხარობის მიღება ელექტრონული შეტყობინებით, რომელიც შეიცავს თარიღს და, თუ განსაზღვრულია, რეგისტრაციულ ნომერს.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

წინამდებ მოთხარობა ჩაბარებულია პირადად {{DEPOT_LIEU}}-ის სამსახურში. ვთხოვთ გაიწეროს მისი შესახებ **acte de réception (მიღების დასტურება)**, რომელიც შეიცავს თარიღს, სამსახურის სახელსა და მოთხარობის რეგისტრაცია განმხორციელებელი თანამსახურის სახელს, და მისი ერთი ეგზემპლარი მიმიცემ გადამეცემოს.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**თემა:** **allocation mensuelle (თვიური დახმარება)**-ის მოთხარობა **{{MONTANT}} ევროს** ოდენობით {{ANNEE}} წლის {{MOIS}} თვისთვის, სარგებლოდ უსრულწლოვანი ბავშვის {{ENFANT_PRENOM}} {{ENFANT_NOM}}-ისთვის (სახლში გაცემი ფინანსური დახმარება, ASE-ის ფარგლებში)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

მე, {{NOM}} {{PRENOM}}, {{LIEN_PARENTE}} უსრულწლოვანი ბავშვის {{ENFANT_PRENOM}} {{ENFANT_NOM}}-ის. მისამართი: {{ADRESSE}}, {{CODE_POSTAL}} {{VILLE}}. წინამდებით ვითხოვთ **{{MONTANT}} ევროს თვიური დახმარების გაცემას {{ANNEE}} წლის {{MOIS}} თვისთვის**, ბავშვთა საზრდალობის დახმარების (aide sociale à l'enfance (ASE)) ფარგლებში, რომ დაეფაროს ბავშვის ძირითადი საჭიროებები ({{BESOIN}}).

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

ოჯახის შემოსაველები შედგება **{{REVENU}}**{{#if DROIT_TRAVAIL}}; მე არ მაქვს შრომის უფლება{{/if}}. მოთხარობა წარმოდგენილია ბავშვის ინტერესეში.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

მშობლის ადმინისტრაციული მდგომარეობა უსრულწლოვანს არ ვრწვდება: ბავშვი არ არის ვალდეული ფლორის ნომერის (titre de séjour) ქონება ([art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)) დ ASE-ის ფარგლებში დახმარება გაიცემა მშობლების ყოფითი რეგიმრობის პირობის გარეშე ([art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743)) ; ბავშვის უკეთესო ინტერესი უპირისტეგოა ([CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention) 2-და მუსლის 3-და პუნქტები).

<!--B:07-base-juridique | type=motif_juridique-->

სოციალური ქმედებებისა და ოჯახის კოდექსის (CASF) art. [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891), [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) და [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) საფუძველზე დეპარტამენტი ვალდეულია რთულ მდგომარეობაში მყოფან ოჯახებს მატერიალური მხარდაჭერა გასაცემოს და თვიური დახმარებების სახით ფინანსური დახმარება გადასახილოს.

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**ვითხოვ:**<Br>
#. **{{MONTANT}} ევროს თვიური დახმარების დანიშნულება და გაცემა** {{ANNEE}} წლის {{MOIS}} თვისთვის უსრულწლოვანი ბავშვის {{ENFANT_PRENOM}} {{ENFANT_NOM}}-ის სარგებლოდ, art. [L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) და art. [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) და [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF-ის საფუძველზე (aide financière à domicile sous forme d'allocations mensuelles) ;<br>
#. Règlement-ის მიერ დადაგენილი ლიმიტების გადაჭარბების შემთხვევაში — **წინამდებ მოთხარობის გადაცემა ad-hoc კომისიაზე** dérogation (განსაგებობის) განხილვის მიზნით (Règlement, გვ. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; ასევე Conseil d'État (სახელმწიფო საბჭო)-ის პრეცედენტის, [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. **მოტივირებული გადაწყვეტის გაცემა** — დარიფების ან უარის შესახებ — სად განსაზღვრულია გასაჩინოგნო ნება და ვადები, art. [L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) და art. [R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) საფუძველზე (Règlement, გვ. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. **accusé de réception (მიღების დადასტურება)**-ის გაცემა წინამდებ მოთხარობის შესახებ, art. [L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) საფუძველზე ;<br>
#. **გადახადის სახელხდობის გათვალისწინებაში** — Règlement-ის მიერ დახმარება chèques d'accompagnement personnalisé (მოთხარობის საფასურცელო შემოწმება)-ის სახით გაიცემა მხოლოდ იმ შემთხვევებში, როცა დამხმარებელს არ აქვს არც საბანკო, არც საფოსტო ანგარიში (Règlement, გვ. 33, « Procédure ») : {{#if COMPTE=oui}}მე მაქვს საბანკო ან საფოსტო ანგარიში, შესაბამისად თანხა უნდა ჩაირიცხოს ამ ანგარიშზე.{{/if}}{{#if COMPTE=non}}მე არ მაქვს არც საბანკო, არც საფოსტო ანგარიში, ვთხოვთ თანხის გაცემას chèques d'accompagnement personnalisé-ის სახით, რომელიც მომაცემ გადაეცეს ჩემი საცხოვრებო ადგილას ან პირადად ხელში ჩამომცემა.{{/if}}

<!--B:09-procedure | type=procedure-->

წინამდებ მოთხარობა უნდა განხილდეს დაყოვნების გარეშე. ადმინისტრაციის პასუხის ვადა ორი თვეაა სრული საქმეების დადების თარიღიდან ; ამ ვადის გასვლის შემთხვევაში პასუხის არარსებობა სწორებით უარის დაუდვნელ გადაწყვეტას უდრისს (Règlement, გვ. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

თანამოსწირი დოკუმენტები:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**სამსახურისთვის განკუთვლილი ნაწილი — მიღების დადასტურება:**<Br>

| დადების თარიღი | სამსახური | ვიზა |
| --- | --- | --- |
|  |  |  |

მომართველის ხელმოწერა:<Br>
<br>
<br>
