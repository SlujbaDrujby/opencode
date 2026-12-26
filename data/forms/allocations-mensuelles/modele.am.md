<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

ጥያቄ አቅራቢ፡ {{NOM}} {{PRENOM}}፣ {{ADRESSE}}፣ {{CODE_POSTAL}} {{VILLE}}<Br>
ኢሜይል፡ {{EMAIL}}<br>
ስልክ፡ {{TEL}}<br>
<Br>
ተቀባይ፡ Cellule migrants — Département de Maine-et-Loire<br>
ኢሜይል፡ {{DEST_EMAIL}}<br>
<Br>
በ{{LIEU}}፣ በ{{DATE}} ተዘጋጅቷል<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

የዚህ ጥያቄ በኢሜይል አድራሽ {{DEST_EMAIL}} በመላክ ይቀርባል። ይህ የመላክ ዘዴ ትክክል ነው፦ [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) ተጠቃሚውን በኤሌክትሮኒክ ቅርጾ ለመንግሥቱ የማቅረብ መብት ይሰጣል። የዚህ የጥያቄ ውሂብ በኢሜይል ማስታወቂያ ተረጋግጧል፤ የይህን ቀን እና አላስፈላጊው የመዝገብ ቁጥር የጠቀሰበት ማስታወቂያ እንጠብረኝ።

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

የዚህ ጥያቄ በእጅ በራሱ በ{{DEPOT_LIEU}} ክፍል ይሰጣል። ይህ ጥያቄ እንደተመዘገበ **የመቀበል ሰነዶ (acte de réception)** በይሁሉ ቀንን፣ የክፍሉን ስም እና ጥያቄውን የወሰደውን የሰራሽ ስም የያለበት ልብን የተዘጋጀ መሆኑንና አንድ ቅጂ ይሰጡኝ እንጠብረኝ።

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**የጽህፈት ይዘት፡** የ**ወርስ ክፍያ (allocation mensuelle)** በ**{{MONTANT}} ዩሮ** መጠን ለ{{MOIS}} {{ANNEE}} ወር በመጠበቅ የያለትና ልጅ ልጅ {{ENFANT_PRENOM}} {{ENFANT_NOM}} የተጠየቀ ጥያቄ (በቤት ውስጥ የገንዘብ እገዛ፣ በASE መሠረት)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

እኔ፣ {{NOM}} {{PRENOM}}፣ {{LIEN_PARENTE}} የያለትና ልጅ ልጅ {{ENFANT_PRENOM}} {{ENFANT_NOM}}። አድራሽ፦ {{ADRESSE}}፣ {{CODE_POSTAL}} {{VILLE}}። በዚህ በማህበራዊ የልጆች እገዛ (aide sociale à l'enfance — ASE) በመሠረት የልጁን አስፈላጊ ፍላጎት ለመሸፍን **ለ{{MOIS}} {{ANNEE}} ወር የ{{MONTANT}} ዩሮ መጠን ወርስ ክፍያ** እንጠብረኝ ({{BESOIN}})።

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

የቤተሰብ ምንዛሪ **{{REVENU}}** ይሆናል{{#if DROIT_TRAVAIL}}፤ የሥራ መብት አላለኝም{{/if}}። ይህ ጥያቄ በልጁ እውቀት የተሰጠ ነው።

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

የዋላው የአስተዳዳር መደበኛ ሁኔታ ወደ ያለትና ልጅ ልጅ አይስፋፋም፦ ልጁ የአካል አቋማና መኖር ደረሰኝ (titre de séjour) ማዘድ አይጠበቅም ([art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908)) እና በASE መሠረት የሚሰጠው እገዛ የዋላው የመኖር ሁኔታ ትክክለኛ እንደሆነ ሁኔታ የማይጠበቅ (l'[art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743))፤ የልጁ ከፍተኛ ምስሌት በጣም ወሳኝ ነው (art. 2 § 2 et 3 de la [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention))።

<!--B:07-base-juridique | type=motif_juridique-->

በማህበራዊ እርምጃና ቤተሰብ ጥበብ (code de l'action sociale et des familles — CASF) art. [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891)፣ [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) እና [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) መሠረት፣ ክፍተት ውስጥ ያሉ ቤተሰቦችን በተጠንቀቀር ለመደገፍ እና በወርስ ክፍያ ቅርጾ የገንዘብ እገዛ ለመክፈል ከተያዘ የተሸገጠ ነው።

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**እንጠብራለን፦**<Br>
#. **ለ{{MOIS}} {{ANNEE}} ወር የ{{MONTANT}} ዩሮ መጠን ወርስ ክፍያ በመወሰንና በመክፈል** በያለትና ልጅ ልጅ {{ENFANT_PRENOM}} {{ENFANT_NOM}} ምላሽ በሁሉም የያሉ [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) እና art. [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) እና [L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF መሠረት (በወርስ ክፍያ ቅርጾ በቤት ውስጥ የገንዘብ እገዛ) ;<br>
#. በRèglement የተወሰኑ ገንቦች በገብሮ በላይ ሲሆን ለልዩነት (dérogation) ግምገማ ማቅረብ ይህም ጥያቄውን **ወደ ad-hoc ኮሚሲዮን ለመላክ** (Règlement, p. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc ») ; እና በምሳሌነት የConseil d'État [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467) ;<br>
#. **በሂሳብና በእውነት የተመለከተ ውሳኔ** — ምድብ ማድረግ ወይም ውድቅ ማድረግ — የአስተበሳሽ መንገዶችንና ጊዜዎችን የሚገልጽ በራስ ምስክ እንጠብረኝ፣ በራሱ የያሉ [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) እና [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) መሠረት (Règlement, p. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ; « La notification d'attribution indique la durée, le montant et la périodicité de l'aide ») ;<br>
#. የዚህ ጥያቄን **የመቀበል ሰነዶ (accusé de réception)** እንደራሴ ይስጡኝ፣ በራሱ የያሉ [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338) መሠረት ;<br>
#. በ**የክፍያ ዘዴ** ላይ ስለ የገንዘብ እገዛ ማስታወቂያ ዘዴ አስተዳደር ተጠቃሚው የባንክ ወይም የፖስታ ሂሳብ ካልኖ የሚሰጠውን እገዛ በየግል ድጋፍ ቼቁ (chèques d'accompagnement personnalisé) ቅርጾ እንደሚቀርብ መሆኑን ሊያስተዳደር በራስ ይጠብርኝ (Règlement, p. 33, « Procédure ») : {{#if COMPTE=oui}}የባንክ ወይም የፖስታ ሂሳብ አለኝ፣ ስለዚህም ገንዘቡ በዚህ ሂሳብ ላይ መልጣት አለበት።{{/if}}{{#if COMPTE=non}}የባንክ ወይም የፖስታ ሂሳብ ስለምንተስለት፣ ገንዘቡ በየግል ድጋፍ ቼቁ (chèques d'accompagnement personnalisé) ቅርጾ በራሴ ወይም በእጅ በመስጠት እንደሚሰጣኝ እንጠብረኝ።{{/if}}

<!--B:09-procedure | type=procedure-->

ይህ ጥያቄ ወዲያውኑ መታየት አለበት። የአስተዳደሩ የመልስ ጊዜ ከሙሉ ዶክሙኑ የተሰጠው ቀን ጀምሮ ሁለት ወራት ነው፤ ከዚህ ጊዜ በላይ መልስ ካልተሰጠ ይህም በተጣራሚ አደጋ የተከለከለ ውሳኔ ይቆየላል (Règlement, p. 7)።

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

የተያያዘ ሰነዶች፦<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**ለክፍል የተዘጋጀ መስክ — የመቀበል ማረጋገጫ፦**<Br>

| የመላክ ቀን | ክፍል | ፊርማ |
| --- | --- | --- |
|  |  |  |

የጥያቄ አቅራቢ ፊርማ፦<Br>
<br>
<br>
