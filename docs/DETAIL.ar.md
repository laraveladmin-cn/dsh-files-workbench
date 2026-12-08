<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · **العربية** · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![شريط عنوان صفحة «الملفات» الأصلية يكتسب أيقونتي التثبيت والدعم؛ والجزء الأيمن هو معاينة DSH الأصلية](images/window.en.png)

**منضدة ملفات مساحة العمل** ليست متصفح ملفات آخر: إنها تُحسّن صفحة «الملفات» الخاصة بـ DeepSeek Harness نفسها. تضيف فقط أيقونتين إلى شريط عنوان تلك الصفحة — **📌 التثبيت** و**♥ حول الإضافة والدعم**. فتح الشجرة يضيء التثبيت ويقسم الشريط الجانبي الأيمن إلى جزأين؛ النقر على ملف يسلّمه إلى معاينة DSH الأصلية، والنقر على ملف آخر يستبدل المحتوى في علامة التبويب نفسها. وتبقى عناصر المسار والتحديث والبحث وقائمة VS Code دون تغيير.

## الميزات

- **صفحة أصلية معزّزة**: لا تُستبدل صفحة «الملفات» ولا يُعاد رسمها — تُحقن أيقونتان فقط.
- **تثبيت عند الفتح**: عند ظهور تبويب الشجرة يضيء التثبيت وينقسم الشريط (الشجرة يسارًا، المعاينة يمينًا)؛ وتُحفظ حالة التثبيت لكل جلسة.
- **معاينة أصلية**: عرض Markdown وإبراز الشيفرة والصور / PDF / Office كلها تستخدم أنواع المعاينة الخاصة بالمضيف؛ ولا تقرأ الإضافة محتويات الملفات ولا تحوّلها.
- **استبدال في المكان**: يحتفظ كل جزء بعلامة تبويب معاينة واحدة، فتبديل الملفات يبدّل محتواها دون تكديس علامات تبويب أو تحرك الشجرة.
- **إظهار بنقرة واحدة**: في وضع التثبيت، يعرض شريط عنوان المعاينة زر تصويب؛ النقر عليه يوسّع الشجرة المثبتة إلى ذلك الملف، ويمرّرها إلى مجال الرؤية ويُبرز الصف بأكمله. تُفتح المجلدات المطوية مستوى بعد مستوى، ويختفي الزر عند إلغاء التثبيت.
- **حول الإضافة والدعم**: يفتح ♥ حوارًا يذكر الإضافة التي ينتمي إليها، ويضم مجموعة QQ، ورموز QR للتبرع (Alipay / WeChat)، وإصدار الإضافة، ومستودعَي GitHub / Gitee؛ ويؤدي **تفاصيل الإضافة ›** في الأسفل إلى صفحة هذه الإضافة في لوحة **الإضافات** (Plugins) في DSH لتمكينها أو تعطيلها أو تهيئتها؛ وتُكبَّر رموز QR داخل DSH بدلًا من فتح متصفح.
- **19 لغة واجهة**، تتبع لغة DSH، بما في ذلك العربية من اليمين إلى اليسار؛ بلا خطوة بناء وبلا تبعيات إضافية.

## الاستخدام

1. افتح الشريط الجانبي الأيمن، وانقر على **+** واختر بطاقة **شجرة ملفات مثبَّتة** في صفحة الدليل.
2. يضيء التثبيت تلقائيًا وينقسم الشريط الجانبي الأيمن إلى جزأين (إذا كان الجزءان موجودين بالفعل أو لا توجد مساحة، تطبَّق قواعد التوزيع الخاصة بالمضيف).
3. انقر على ملف في الشجرة ← يُفتح في معاينة DSH الأصلية.
4. انقر على ملف آخر ← تُستبدل المعاينة في مكانها وتبقى الشجرة مثبّتة.
5. في وضع التثبيت، انقر على زر التصويب في شريط عنوان المعاينة لتوسيع الشجرة المثبتة إلى ذلك الملف وإبراز الصف بأكمله (تُفتح المجلدات المطوية مستوى بعد مستوى).
6. انقر على التثبيت لإلغائه واستعادة سلوك المضيف؛ وانقر عليه مجددًا لإعادة التثبيت. ويفتح ♥ حوار «حول الإضافة والدعم».

## الأمان والخصوصية

- للقراءة فقط: لا تملك الإضافة أي قدرة كتابة ولا تغيّر أذونات ملفات المضيف أبدًا.
- لا تقرأ محتويات الملفات إطلاقًا: تُسلّم عناوين الملفات فقط إلى المعاينة الأصلية، التي تحتفظ بفحوصات مساحة العمل والأذونات الخاصة بالمضيف.
- لا يُجمع أي شيء ولا يُرفع؛ تعيش حالة التثبيت وذاكرة جزء المعاينة في `localStorage` المحلي فقط.

## التوافق

- يتطلب DSH `>= 0.2.2-rc.5`.
- يستخدم واجهات الشريط الجانبي الأيمن العامة فقط؛ لا يستبدل واجهة المضيف ولا يتعارض مع الإضافات الأخرى.

## انضم إلى النقاش

مجموعة QQ: **391528810** — امسح الرمز للانضمام.

[![رمز QR لمجموعة LaravelAdmin على QQ](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

الإصدار 0.7.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). قسم «ادعم المشروع» في README يحمل رموز QR للتبرع الخاصة بالمؤلف؛ وزر ♥ في شريط عنوان صفحة الملفات يفتح الحوار نفسه داخل DSH، حيث يمكن تكبير رموز QR في مكانها. وبالنقر على **تفاصيل الإضافة ›** في الحوار تنتقل إلى صفحة هذه الإضافة في لوحة **الإضافات** (Plugins) في DSH، حيث يمكنك تمكينها أو تعطيلها أو تهيئتها.
