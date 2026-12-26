<!--B:00-header | type=header | champs=NOM,PRENOM,ADRESSE,CODE_POSTAL,VILLE,EMAIL,TEL,DEST_EMAIL,LIEU,DATE-->

صاحب الطلب: {{NOM}} {{PRENOM}}، {{ADRESSE}}، {{CODE_POSTAL}} {{VILLE}}<Br>
البريد الإلكتروني: {{EMAIL}}<br>
الهاتف: {{TEL}}<br>
<Br>
المرسل إليه: Cellule migrants — Département de Maine-et-Loire<br>
البريد الإلكتروني: {{DEST_EMAIL}}<br>
<Br>
حُرّر في {{LIEU}}، بتاريخ {{DATE}}<br>

<!--B:01-depot-email | type=procedure | quand=champ:DEPOT_MODE=email | champs=DEPOT_MODE,DEST_EMAIL-->

يُرسل هذا الطلب بالبريد الإلكتروني إلى العنوان {{DEST_EMAIL}}. وهذه طريقة إرسال مشروعة: فالمادة [art. L. 112-8 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367348) تعترف للمستخدم بحق تقديم طلباته إلى الإدارة إلكترونيًا. وأطلب تأكيد استلام هذا الطلب عبر إشعار إلكتروني يذكر التاريخ، ورقم التسجيل إن وُجد.

<!--B:02-depot-personnel | type=procedure | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE,DEPOT_LIEU-->

يُقدَّم هذا الطلب شخصيًا إلى مصلحة {{DEPOT_LIEU}}. وأطلب تحرير **إيصال استلام (acte de réception)** يذكر التاريخ واسم المصلحة واسم الموظف الذي سجّل الطلب، وأن تُسلَّم لي نسخة منه.

<!--B:03-objet | type=objet | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE-->

**الموضوع:** طلب **منحة شهرية (allocation mensuelle)** بمبلغ **{{MONTANT}} يورو** عن شهر {{MOIS}} {{ANNEE}}، لصالح القاصرة {{ENFANT_PRENOM}} {{ENFANT_NOM}} (مساعدة مالية في المنزل، في إطار ASE)

<!--B:04-demandeur | type=situation | champs=NOM,PRENOM,LIEN_PARENTE,ENFANT_PRENOM,ENFANT_NOM,ADRESSE,CODE_POSTAL,VILLE,MONTANT,MOIS,ANNEE,BESOIN-->

أنا، {{NOM}} {{PRENOM}}، {{LIEN_PARENTE}} للطفلة القاصرة {{ENFANT_PRENOM}} {{ENFANT_NOM}}. العنوان: {{ADRESSE}}، {{CODE_POSTAL}} {{VILLE}}. وأطلب بموجب هذا الطلب صرف **منحة شهرية (allocation mensuelle) بمبلغ {{MONTANT}} يورو عن شهر {{MOIS}} {{ANNEE}}**، في إطار المساعدة الاجتماعية للطفولة (aide sociale à l'enfance — ASE)، من أجل تغطية الحاجات الأساسية للطفلة ({{BESOIN}}).

<!--B:05-faits | type=situation | champs=REVENU,DROIT_TRAVAIL-->

تبلغ إيرادات الأسرة **{{REVENU}}**{{#if DROIT_TRAVAIL}} ؛ ولا تتوفر لديّ صلاحية العمل{{/if}}. وقد رُفع هذا الطلب مصلحةً للطفلة.

<!--B:06-statut-enfant | type=motif_juridique | quand=champ:RESIDENT_ETRANGER=vrai | champs=RESIDENT_ETRANGER-->

لا يمتد الوضع الإداري لولي الأمر إلى القاصرة: فالطفلة غير ملزمة بحمل عنوان إقامة (titre de séjour) ([art. L. 411-1 CESEDA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042776908))، وتُمنح المساعدة في إطار ASE دون شرط انتظام إقامة الوالدين ([art. L. 111-2, 1° CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030957743))؛ وتُعدّ مصلحة الطفلة العليا ذات أولوية (art. 2 § 2 et 3 de la [CIDE](https://www.unicef.org/fr/convention-droits-enfant/texte-convention)).

<!--B:07-base-juridique | type=motif_juridique-->

بناءً على المواد [L. 221-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891)، [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) و[L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) من مدونة العمل الاجتماعي والأسرة (CASF)، يلتزم Département بتقديم دعم مادي للأسر التي في وضعية صعبة، ودفع مساعدة مالية في شكل منحة شهرية (allocation mensuelle).

<!--B:08-demande | type=demande | champs=ENFANT_PRENOM,ENFANT_NOM,MONTANT,MOIS,ANNEE,COMPTE-->

**أطلب:**<Br>
#. **تحديد منحة شهرية (allocation mensuelle) بمبلغ {{MONTANT}} يورو** ومنحها عن شهر {{MOIS}} {{ANNEE}}، لصالح القاصرة {{ENFANT_PRENOM}} {{ENFANT_NOM}}، استنادًا إلى [art. L. 221-1 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045136891) وإلى المادتين [L. 222-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796794) و[L. 222-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006796796) CASF (مساعدة مالية في المنزل في شكل منحة شهرية)؛<br>
#. وفي حالة تجاوز الحدود التي يقرها Règlement، **إحالة هذا الطلب إلى لجنة ad-hoc** من أجل دراسة استثناء (dérogation) (Règlement, p. 33, « b/ Les allocations mensuelles » : « L'allocation mensuelle ne peut être versée plus de quatre fois par an sauf si ce refus est susceptible de créer une situation de danger pour l'enfant, ou si la famille présente une vulnérabilité particulière, auquel cas une demande de dérogation sera adressée à une commission ad-hoc »)؛ وكذلك بسابقة من جانب مجلس الدولة (Conseil d'État)، [29 mai 2019, n° 417467](https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2019-05-29/417467)؛<br>
#. إخطاري بقرار مُعلَّل (منح أو رفض) يوضّح طرق الطعن ومدده، استنادًا إلى [art. L. 211-2 et L. 211-5 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367505) وإلى [art. R. 223-2 CASF](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033170608) (Règlement, p. 33, « 2- Décision » : « Le refus sera dûment motivé en droit […] et en faits […] » ؛ « La notification d'attribution indique la durée, le montant et la périodicité de l'aide »)؛<br>
#. إصدار **إشعار باستلام** هذا الطلب لي، استنادًا إلى [art. L. 112-3 CRPA](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031367338)؛<br>
#. مراعاة **طريقة الأداء**، إذ يقتصر Règlement على صرف المساعدة في شكل شيكات مرافقة مخصّصة (chèques d'accompagnement personnalisé) على الحالات التي لا يتوفر لدى المستفيد فيها أي حساب بنكي أو بريدي (Règlement, p. 33, « Procédure ») : {{#if COMPTE=oui}}لديّ حساب بنكي أو بريدي، ويجب أن يُحوَّل المبلغ إلى هذا الحساب.{{/if}}{{#if COMPTE=non}}لا يتوفر لديّ أي حساب بنكي أو بريدي، وأطلب صرف المبلغ في شكل شيكات مرافقة مخصّصة (chèques d'accompagnement personnalisé)، تُسلَّم إلى عنواني أو تُسلَّم باليد.{{/if}}

<!--B:09-procedure | type=procedure-->

يجب دراسة هذا الطلب دون تأخير. ومهلة رد الإدارة شهران ابتداءً من تاريخ إيداع ملف كامل؛ وغياب الرد بعد انقضاء هذه المهلة يُعدّ قرارًا ضمنيًا بالرفض (Règlement, p. 7).

<!--B:10-pieces | type=pieces | quand=champ:PIECES_JOINTES=vrai | champs=PIECES_JOINTES,PIECES-->

المرفقات:<Br>
{{PIECES}}

<!--B:11-signature | type=signature | champs=NOM,PRENOM,LIEU,DATE-->

{{NOM}} {{PRENOM}}

<!--B:12-cadre-service | type=signature | quand=champ:DEPOT_MODE=personne | champs=DEPOT_MODE-->

**الإطار المخصص للمصلحة — إشعار باستلام الطلب:**<Br>

| تاريخ الإيداع | المصلحة | التأشير |
| --- | --- | --- |
|  |  |  |

توقيع صاحب الطلب:<Br>
<br>
<br>
