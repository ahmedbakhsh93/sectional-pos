# نظام كاشير سيكشونال (SECTIONAL)

نظام كاشير لمحل تطريز في السعودية (محل سيكشونال، السجل التجاري 7030702497، جوال المحل 0555095147).
الواجهة عربية (RTL) وتشتغل من أي متصفح: آيباد، جوال، كمبيوتر.

## الملفات
- `src/app.html`: مصدر التطبيق كامل (HTML + CSS + JS في ملف واحد).
- `src/logo.png`: شعار SECTIONAL (أسود، خلفية شفافة).
- `src/qrcode.js`: مكتبة qrcode-generator 1.4.4 (MIT) لرمز QR حق الزكاة.
- `build.py`: يبني `index.html` بدمج المكتبة والشعار داخل الملف (`python3 build.py`).
- `index.html`: النسخة الجاهزة اللي يفتحها المحل.

## الموجود حالياً
- تسجيل دخول (admin / 1234 أول مرة) وصلاحيات مدير وكاشير.
- شاشة رئيسية: المنتجات (يمين)، الكاشير (يسار)، Cash out (تحت)، وأزرار الفواتير والعملاء والإعدادات.
- **الكاشير:**
  - العميل بالجوال: العميل القديم يطلع اسمه ومدينته وزياراته ومشترياته ونقاطه.
  - إضافة بنود يدوي بالأنواع: منتج، تطريز، خياطة، طباعة، نحت.
  - تاريخ التسليم والملاحظات.
  - الدفع: شبكة، كاش، تحويل بنكي، تابي.
  - خصم إضافي.
- **الولاء:** ١ ريال = ١ نقطة، وكل ١٠٠٠ نقطة = خصم ٥٠ ريال، والنقاط ما تنتهي.
- **عرض السعر:** رقم Q-، صلاحية ٧ أيام، تحويله لفاتورة، وإرساله واتساب أو PDF.
- **الفاتورة:**
  - الطباعة نسخة المحل بس، على طابعة حرارية ٨٠ مم.
  - للعميل: PDF أو صورة عن طريق Web Share، أو رسالة واتساب نصية منسقة (wa.me).
- **الضريبة:** خيار تشغيل وإيقاف، ومطفية حالياً (المحل غير مسجل). لما تتفعل تطلع فاتورة ضريبية مبسطة مع QR (TLV).
- **المنتجات:** أقسام، داخلها مجموعات، داخلها منتجات. "قسم المدارس" فيه:
  - تطريز المدارس
  - عروض الشنط المدرسية (مرة في السنة لمدة ٦٠ يوم)
  - يتعدل من الإعدادات، وتقدر توقف أي مجموعة مؤقتاً.
- **Cash out:** مصروفات من كاش المحل أو بالبطاقة، مع "الكاش المفروض في الدرج" = مبيعات الكاش − مصروف الكاش.
- **التخزين:** Firebase (مشروع `sectional-pos`).
  - Firestore: `settings/main`، `catalog/main`، `customers/{phone}`، `invoices/{auto}` (فيها حقل `no`)، `quotes/{no}`، `expenses/{id}`، `staff/{uid}`، `meta/counters`، `meta/init`.
  - الدخول: Firebase Auth، واسم المستخدم يتحول لإيميل `username@sectional-pos.firebaseapp.com`.
  - أول تشغيل يطلع شاشة "تجهيز النظام" تسوي حساب المدير.
  - المدير يضيف الموظفين ويوقفهم من الإعدادات (عن طريق app ثاني عشان ما يطلع من حسابه).
  - ترقيم الفواتير وعروض الأسعار بـ transaction على `meta/counters`، فما يتكرر الرقم بين الأجهزة.
  - المزامنة لحظية بـ onSnapshot (آخر ٤٠٠ يوم)، مع enablePersistence عشان يشتغل لو انقطع النت شوي. المصروفات تنحفظ أوفلاين، والفواتير تحتاج اتصال.
  - صلاحيات القاعدة في `firestore.rules`.
  - زر "نقل بيانات هذا الجهاز القديمة للسحابة" ينقل بيانات localStorage القديمة (`tatreez_pos_v1`).
  - مكتبات Firebase 13.4.0 (compat) محفوظة في `vendor/`.
  - للاختبار المحلي: افتح `index.html?emu` مع Firebase emulators (auth على 9099، firestore على 8080).

## رغبات العميل
- الصفحات تكون خفيفة وسهلة.
- الشعار في النص، والاسم العربي مو لازم.
- بدون صور خيوط، تنكتب في الملاحظات.

## الخطوة الجاية (متفق عليها)
1. **المرحلة ١:** رفع النظام أونلاين. (الكود جاهز، والباقي تفعيل Firestore وAuth ولصق القواعد والاستضافة.)
   - المستودع: GitHub `ahmedbakhsh93/sectional-pos`.
   - الاستضافة: GitHub Pages.
   - Firebase: Firestore + Auth، عشان المزامنة بين الأجهزة ودخول الموظفين والنسخ السحابي.
2. **المرحلة ٢:** واتساب تلقائي عبر WhatsApp Cloud API من Meta.
   - يحتاج سيرفر (Cloud Function) وقالب رسالة معتمد فيه مرفق PDF.
   - الرقم: 0555095147. المحل عنده واتساب بزنس (التطبيق).
3. **المرحلة ٣ (أفكار):**
   - حالة الطلب ورسالة "طلبك جاهز"
   - تذكير قبل التسليم
   - تقرير يومي للمالك
   - كتالوج أونلاين
   - المخزون

## الحالة (2026-12-12)
- Firebase جاهز: قاعدة البيانات + القواعد منشورة + Email/Password مفعّل.
- الموقع شغال على: https://ahmedbakhsh93.github.io/sectional-pos/
- الخطوة الجاية: نجرب النظام مع صاحب المحل ونعدّل، وبعدها نسوي **داشبورد للمدير** (مبيعات، مصاريف، عملاء، تقارير).

## آخر ما وقفنا عنده (2026-12-13)
- **مصاريف المحل** (`costs/{id}`: إيجار، رواتب، تجديدات) للمدير بس: الكود مرفوع، والمالك نشر قاعدة `costs` في Firebase Rules.
- المالك **يجرب النظام الحين** وبيرجع بملاحظات. أول شي في الجلسة الجاية: اسأله عن نتيجة التجربة.
- **داشبورد المالك التاريخي** (artifact خاص بالمالك، slug `3c822887-fc10-4585-a16e-05f0b92b0535`، الرابط https://claude.ai/artifact/8UNGTLTQVSffk1aNEcP9W4):
  - مبني من شيتات OPS 2025–2026. الملفات الأصلية (Excel) مو محفوظة، والبيانات محفوظة داخل الداشبورد (daily / monthly / expenses).
  - انضاف له قسم **عدد العملاء (Footfall)**: كل Transaction = عميل واحد. هذي قاعدة المقارنة لـ 2027.
  - من ١ أبريل لين ١٢ ديسمبر: 1,397 عميل في 2026 مقابل 858 في 2025 (+63%). مجموع 2026 = 1,616 عميل، بمعدل 5.6 عميل لكل يوم دوام. (13 ديسمبر: صححنا أرقام ديسمبر من صورة الشيت المحدث: 6,052 ريال، 39 عميل).
  - من 2027 العدد ياخذ من فواتير النظام. يقدر يحسب العملاء المختلفين بالجوال، بس يبقى العدد الأساسي = عدد الفواتير عشان المقارنة تكون عادلة.
- خالص داخل النظام: داشبورد المالك، التقرير الشهري (العملاء = الفواتير + الفوت فول)، الوضع الليلي، صفحة مصاريف المحل وصافي الربح.
- **الباقي بالترتيب:**
  1. ~~تحديث قواعد Firebase حقت costs~~ ✅ (13 ديسمبر).
  2. طباعة مباشرة من الآيباد على Epson TM-m30II (لما توصل الطابعة).
  3. واتساب بزنس API.
  4. تجربة كاملة للنظام قبل ١ يناير ٢٠٢٧.
  5. تقرير نهاية اليوم (EOD).
- طريقة الشغل: نعدل `src/app.html` وبعدين `python3 build.py`. المالك يبي الرد بالسعودي وباختصار.

## مهام لاحقة (طلبها صاحب المحل)
- **تقرير نهاية اليوم (EOD):** زر "إغلاق اليوم" يجمع مبيعات اليوم (عدد الفواتير، الإجمالي، تقسيم حسب طريقة الدفع: كاش/شبكة/تحويل/تابي، الخصومات والنقاط، المصاريف، صافي الكاش في الدرج) ويرسل ملخص منسق بالواتساب للقروب (واتساب بدون رقم ← يختار القروب).
- **داشبورد المالك (من ١ يناير ٢٠٢٧):** لما يبدأ النظام، الداشبورد ياخذ أرقامه من فواتير النظام مباشرة: مبيعات كل خدمة (تطريز/خياطة/طباعة/نحت-ليزر/منتجات) شهرياً وسنوياً مع المنحنى، أكثر المنتجات طلباً، الضعيف، نسبة تحقيق التارجت لكل شهر وسببه، ومقارنة بالسنة اللي قبل. يبقى بسيط. الداشبورد التاريخي (٢٠٢٥–٢٠٢٦ من شيتات OPS) موجود كـ artifact خاص بالمالك.
- **(2026-12-12) واجهة:** شاشة افتتاح (إبرة تخيط تحت الشعار)، تحية بالاسم، حركات خفيفة، علامة نجاح بعد الحفظ. النصوص بالعربية الفصحى، وزر EN للإنجليزية (ترجمة الواجهة عبر قاموس EN في src/app.html؛ الفواتير ورسائل الواتساب تبقى بالعربي).
- **البائع:** خانة "الموظف" في الكاشير (الأسماء من الإعدادات: sellers). هدف كل موظف ينحسب من invoice.seller، فيقدرون يستخدمون حساب واحد مشترك.

## واتساب API (2026-12-13)
- YCloud مربوط بالرقم نفسه (Coexistence)، WABA 104958116004941. ٣ قوالب In review: order_ready / order_delivered / invoice_receipt.
- Cloudflare Worker: https://green-meadow-6eeb.sectional-store.workers.dev (الكود في worker/whatsapp.js). المتغيرات مضافة: YCLOUD_KEY (Secret)، FROM، ORIGIN، PROJECT.
- (14 ديسمبر) القوالب انقبلت (Active). الكاشير مربوط: الفاتورة PDF تنرسل تلقائي بعد الدفع (`waAuto`)، زر "📣 إبلاغ العميل إن طلبه جاهز" في الاستلام وتفاصيل الفاتورة، و"تم الاستلام" تلقائي بعد التسليم. الزر اليدوي يطلع بس لو فشل الإرسال. جربها المالك على رقمه ونجحت (فاتورة 1018).
- (14 ديسمبر) النقاط: 1000 نقطة = 50 ريال، الخانة تحت طريقة الدفع وتطلع بس لما يوصل الحد. كل نقطة صالحة سنة من يوم كسبها (`lots` في العميل، الصرف من الأقدم). العملاء القدام بدون lots تنحسب نقاطهم من آخر زيارة.
- (17 ديسمبر) رابط تقييم قوقل: https://g.page/r/CWLOTgkMoBf9EBM/review. قالب `order_delivered_v2` (Utility, ar): نفس النص بمتغير {{1}} = رقم الفاتورة + زر URL ثابت "قيّمنا على قوقل ⭐". انرسل للمراجعة 17 ديسمبر، والـ Worker الجديد (يدعم TPL_*) انتشر نفس اليوم. باقي بعد القبول: متغير TPL_DELIVERED=order_delivered_v2 في Cloudflare. المحفظة في YCloud انشحنت 20 دولار.
- توثيق البزنس في Meta مؤجل (الحد 250 عميل/يوم يكفي). يحتاج سجل تجاري + موقع.

## مهمة جديدة: نشر السوشال ميديا بالذكاء الاصطناعي (طلبها المالك 13 ديسمبر)
- الموظف يرفع صورة الشغل من التطبيق يومياً، والذكاء الاصطناعي يكتب الوصف بالسعودي ويضيف الهاشتاقات، وبعدها تنتشر على إنستقرام sectional.store (مربوط بصفحة فيسبوك Sectional.store في Meta Business).
- الفكرة: صفحة "📸 نشر" في التطبيق ← Worker يكتب الكابشن عن طريق Claude API ← المالك يوافق بضغطة (اختياري) ← ينشر عبر Instagram Graph API.
- التحسين على الصورة خفيف بس (إضاءة وقص)، بدون تغيير شكل المنتج.
- يحتاج: Meta App + توكن إنستقرام، ومفتاح Claude API (Secret في Cloudflare). التكلفة قليلة جداً.
- الترتيب: بعد ربط واتساب.
- **تحديث من المالك:** يبي الذكاء الاصطناعي يحلل المنتج نفسه ويعدّل الصورة/الفيديو بشكل احترافي، وكل البوستات بنفس الستايل (هوية موحدة). يعني:
  - تحليل الصورة (نوع المنتج، الخدمة، الألوان) واختيار القالب المناسب.
  - صور: قص موحد (4:5 / 9:16)، تعديل الإضاءة والألوان، إزالة الخلفية واستبدالها بخلفية الهوية (أسود وأبيض SECTIONAL)، شعار صغير.
  - فيديو: ريلز قصير تلقائي من الصور/المقطع (قالب ثابت + حركة + موسيقى مرخصة + الشعار في النهاية).
  - المنتج نفسه يبقى حقيقي بدون تغيير (التطريز والألوان والمقاس كما هي).
  - يحتاج: Claude للتحليل والكابشن، أداة تعديل صور (إزالة خلفية/تحسين)، ومعالجة فيديو (مثلاً ffmpeg في سيرفر أو خدمة).
- **الخلفيات والقوالب:** المالك ترك التصميم لنا ("سوّها مناسبة، ملفتة للعميل، مرتبة"). الاتجاه المقترح: خلفيات بهوية SECTIONAL (أسود/أبيض فاخر + لمسة لون خفيفة حسب المنتج)، استوديو نظيف بظل ناعم، مساحة موحدة للشعار، ٣–٤ قوالب ثابتة بس (منتج مفرد / قبل-بعد / تفاصيل التطريز قريب / ريلز) عشان الحساب يطلع متناسق. نعرض عليه نماذج قبل التشغيل.
- (2026-12-13) **رصيد الصندوق:** `settings.float` (الكاش المعدود) + `settings.floatAt` (وقت العد). النقد المتوقع = المعدود + مبيعات الكاش − مصروفات الكاش من بعد وقت العد (رصيد يتراكم، `drawerAt`). أول عدّ 265 ريال الساعة 4:37 العصر يوم 13 ديسمبر. لو المالك غيّر الرقم في الإعدادات يبدأ العد من جديد.
- **مرجع الستايل من المالك (docs/social-ref/):** خلفية حائط كحلي غامق، راف ذهبي وتعليقة بيضاء، المنتج في النص بإضاءة استوديو ناعمة، إكسسوارات خفيفة (نبتة صغيرة يسار، صناديق بيضاء مكتوب عليها حسب الفئة، مثلاً KIDSWEAR، يمين). نسختين: منتجين جنب بعض (مربع)، ومنتج واحد (4:5). التطريز يبان واضح وحاد. هذا القالب الأساسي، ونغيّر كلمة الصندوق حسب الفئة (KIDSWEAR / SCHOOL / UNIFORM ...).
- **الريلز بصوت:** المالك يبي تعليق صوتي على الفيديو. الخيارات: (١) صوت ذكاء اصطناعي سعودي (TTS)، أو (٢) صوت المالك نفسه مستنسخ بموافقته (يسجل دقيقتين). النص يكتبه Claude قصير (١٠–٢٠ ثانية) + ترجمة مكتوبة على الشاشة + موسيقى مرخصة خفيفة. يحتاج خدمة TTS (مفتاح Secret).
- (13 ديسمبر) المالك قال: نص التعليق الصوتي يكتبه Claude حسب كل منتج. نسوي **تجربة (بروفا)** أول قبل التشغيل، والوقت متاح لين آخر الشهر. المالك بيرسل صور المنتجات وحدة وحدة في الشات، ونطلّع لكل وحدة: تحليل + كابشن + هاشتاقات + نص صوتي + محاولة تعديل الصورة.
- (13 ديسمبر) **صندوق المحتوى:** artifact للمالك https://claude.ai/artifact/4sPbzC6U6231M95dtpJMWR (slug `1f5488c1-7201-43b5-833f-f60de68d79f2`). يرفع فيه صور/فيديو، وكل ملف ينحفظ في db `posts/{id}` = {asset, kind, cat, note, at, status:new|done, caption?, voice?}. نجهّز الكابشن والنص الصوتي ونكتبها في نفس المستند (status=done).
- مهمة مجدولة يومية (`trig_01W33Gh6Z5p14kuHxnpSdRbn`): 2:47 الظهر بتوقيت الرياض كل يوم (من 1 يناير 2027 المحل ما يقفل الأربعاء)، مع إشعار للجوال. بدون connector، فهي تذكير بس. لو انضاف claude-artifacts للمهمة صارت تجهّز الكابشنات تلقائي.
- (13 ديسمبر) **مبيعات قبل النظام:** `settings/legacy` = {days:{'YYYY-MM-DD':{cash,card,bank,tx,qty}}}. المالك يدخلها من الإعدادات (سطر لكل يوم). `SI()` يرجّع فواتير النظام + فواتير وهمية للأيام القديمة، وفواتير النظام في نفس اليوم تنشال. الداشبورد والتقارير تستخدم `SI()`، بس الصندوق والاستلام وقائمة الفواتير تستخدم `db.invoices`.
- (13 ديسمبر) **المرجع للأرقام الشهرية = شيت Dashboard** في ملفات OPS 2025/2026 (المالك صحّح فيه أغلاط الأيام). داشبورد التاريخ مشى عليه: 2025 = 156,293، و2026 لين 12 ديسمبر = 202,897. المصاريف والصافي كمان حسب الشيت، وتشمل التحويلات والسحوبات زي ما هي. استثناء: مارس/مايو/يوليو/أغسطس 2026 محسوبة من مجموع الأيام، لأن Income في 5 أيام كان غلط والمالك أكد. البيانات اليومية (الفوت فول وأيام الأسبوع) ما تغيّرت.

## Instagram auto-posting (worker/social.js) — started 13 Dec 2026
- Plan: owner uploads to the content inbox → Claude (daily scheduled task, needs the claude-artifacts connector) removes the background (rembg isnet-general-use), puts the product on the SECTIONAL stone background with the navy logo + gold line (1080×1350), writes the caption + 5 hashtags (Instagram allows 5 max), then POSTs to the worker `/post` with `at` = planned time.
- Worker `sectional-social` (Cloudflare, free): KV binding `KV`, secrets `IG_TOKEN` (Instagram long-lived token, Instagram API with Instagram Login) and `POST_KEY`, cron `*/10 * * * *`. Refreshes the token weekly by itself. `/queue` shows what was posted.
- Still needed from the owner: Meta developer app + token into Cloudflare; then the session's network must allow the worker host and POST_KEY saved with request_credential.
- Limits (be honest with the owner): the Instagram API cannot add trending songs from Instagram's music library; TikTok's API posts publicly only after TikTok audits the app. Views cannot be guaranteed; a paid boost is the only reliable way to hit a number.
- APPROVED post style (13 Dec): product cut out with rembg, on the warm stone gradient, navy SECTIONAL logo top-right with a gold line under it, soft shadow, 1080×1350. Script: docs/social-ref/compose.py (expects cut.png and ../logo.png), example: docs/social-ref/approved-style-1.jpg. Navy wall background only for coloured items (black on navy disappears).
- Owner wants Instagram + TikTok together, with trending music, and target 10k views per post.
- Targets: 30,000/month until Dec 2026, 45,000 from Jan 2027 (tgtFor in app.html).
- Dashboard now: today, month vs target, 14 days, then a button to the "التقارير" view (monthly KPIs, tips, net profit, products, sections, weekdays, hours, payments).

## المخزون + النسخة الاحتياطية (13 ديسمبر 2026)
- `stock/{id}` {name, kind 'منتج'|'خامة', unit, qty, cost (متوسط مرجّح), min, alias[]} + `stockMoves/{id}` سجل الحركات (رصيد أول، بيع، استلام، صرف، جرد).
- الفاتورة تخصم المنتج تلقائياً داخل نفس الـ transaction إذا اسم السطر = اسم الصنف أو أحد أسماء البيع (alias). الخامات تنصرف يدوياً.
- القاعدة: الموظف يقرأ المخزون ويقدر بس ينقص qty (مع at). الإضافة والحذف والتعديل للمدير. **لازم المالك ينشر القواعد الجديدة في Firebase Rules.**
- تكلفة البضاعة المباعة (بالمتوسط الحالي) تنخصم في صافي الربح بالتقارير. تنبيه "قرب يخلص" في الداش بورد.
- نسخة احتياطية: على اللابتوب/الكمبيوتر تنزل لحالها كل 7 أيام لما المالك يفتح النظام (settings/backup {at}). الجوال/الآيباد: تذكير في الداش بورد.

## Partial payment (14 Dec 2026)
- Cart button "💵 دفع جزئي": invoice gets `paid`, `rest`, `parts:[{d,m,a,by}]`. A cashier needs an owner approval (kind `part`, or `disc` with `rest` when there is also a discount); rules check `rest` matches the approval.
- Pickup hides the hand-over buttons until the rest is collected ("استلمت المتبقي" pushes a part, sets rest 0). Rules refuse a staff update that leaves rest > 0.
- Sales count the full total on the invoice day; payment-method totals, cash drawer and end-of-day use `recv(i)` parts by the day the money came in. Owner published the new rules and tested it live.
- Instalments (same day): "💰 استلام دفعة" (pickup and invoice details) takes any amount up to what is owed, adds a part, and opens a linked receipt `<no>-<n>` (title "إيصال دفعة · ملحق بالفاتورة"), auto-sent by WhatsApp as the invoice PDF. Invoice docs show the full payment history. Rules: staff may lower `rest` only, and deliver only at rest 0 (owner must republish rules).

## Working day = until the end-of-day report is sent (14 Dec 2026)
- Sending the report (WhatsApp button in "إغلاق اليوم") stores `meta/counters.closes[day] = time`. `bizDay(t)`: after that close → next day; between 00:00–06:00 while the previous day is still open → previous day. All sales/expense/payment day grouping uses `bizDay`. The screen day `todayK()` is the calendar day (a day closed before midnight stays on screen until 12am), or yesterday after midnight while it is still open. No rules change (counters are staff-writable).

## Permanent history (14 Dec 2026)
- The app loads only 400 days of invoices. The owner's client keeps a per-day summary of every closed day in `settings/history.days[YYYY-MM-DD] = {cash,card,bank,tabby,other,tx,qty}` (saveHist: on invoice/counter changes and every 10 min). SI() fills days older than the window from it, so 3-year comparisons and the "🗂️ البيانات التاريخية للمشروع" card (all years) keep working.
- Legacy lines may also be whole months (`2026-01 5000`), spread evenly over the month, not counted as invoices. A settings button estimates 2024 as 2025 − 20% (owner's request; estimates, not records).

- (17 ديسمبر) **فحص القواعد:** `firestore.rules` فيها `match /rulecheck/{v}` بنسخة (`2026-12-17`)، والتطبيق (`RULES_V`) يقرأها للمالك. إذا انرفضت القراءة يطلع تنبيه «قواعد Firebase الجديدة ما انتشرت». **كل ما تتعدل القواعد، غيّر النسخة في المكانين.** ونفس التنبيه يطلع إذا تقدير 2024 ناقص عن 2025.

- (18 ديسمبر) **إلغاء / استرجاع:** زر «↩️ إلغاء / استرجاع» في تفاصيل الفاتورة. الكاشير يطلب (approval kind `ref`) والمالك يوافق، والمالك يقدر يسويه مباشرة. ينضاف للفاتورة دفعة سالبة `{a:-x,m,d,ref:true}` و`refunds[]`، فينخصم المبلغ من مبيعات يوم الاسترجاع ومن الصندوق (كاش) أو البنك (شبكة/تحويل/تابي). الإلغاء الكامل: `cancelled:true`, rest 0, delivered مع deliveredTo «إلغاء»، ويرجّع المخزون ونقاط العميل وزياراته. الجزئي: ينقص spent والنقاط بالنسبة. الملغاة ما تنحسب في عدد العملاء. ما يحتاج تعديل في القواعد.
- (18 ديسمبر) **رصيد البنك:** `settings.bank`/`bankAt` (صفحة الموظفين والأهداف). `bankCalc` يضيف شبكة/تحويل/تابي وإيداع الكاش، ويخصم مصروف البطاقة والمصاريف الثابتة بالبطاقة أو التحويل. يطلع في خانة الداش بورد في الرئيسية ومربع في الداش بورد اليومي.

## Debts (2026-12-20)
- "لك عند العملاء": invoices with `rest>0`, from `debtList()`. Opened from the home tile `#debtTile`, the dashboard chips and the monthly card.
- "ديون خاصة" (own home tile #pdebtTile, not on the dashboard): collection `debts` (admin only), docs `{name, amount, note, date, pays:[{a,m,d}], at, by}`. Not counted in sales or profit. A repayment with m === D_BANK ("من حساب المحل (البنك)") is subtracted in bankCalc; cash or outside payments change nothing.
- Rules version bumped to 2026-12-20 (RULES_V and rulecheck) for the new `debts` match.
- Worker: delivered now defaults to order_delivered_v2 (review button) and falls back to order_delivered if YCloud rejects it; TPL_DELIVERED not needed.

## Employee file in the app (2026-12-21)
- View `hr` (home tile #hrTile, admin only). Firestore collection `hr`: doc `main` {rent, gosi, govY, target}, one doc per employee (fields as in the private artifact page). Rules: admin only. RULES_V 2026-12-21.
- Data is moved in by the owner: private page "📤 نسخ للتطبيق" → app "📥 استيراد" (paste JSON). Never put employee data in this repo.
