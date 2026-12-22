<p align="center">
  <a href="https://saif97o.github.io/Baynana/v4/"><img src="./baynana-cover.png" width="100%" alt="بيننا | صمّم بطاقة تجمع مدينتين مثل الحلّة والعمارة، وأضف إهداء على ظهرها"></a>
</p>

<p align="center">
  <a href="https://saif97o.github.io/Baynana/v4/"><b>صمّم بطاقتك الآن</b></a>　 ·　 <a href="https://saif97o.github.io/Baynana/">شاهد وجهي البطاقة وكل الإصدارات</a>　 ·　 <a href="https://github.com/Saif97o/Baynana">ملفات المشروع</a>
</p>

<div dir="rtl">

## من الحلّة إلى العمارة ♡

بين المدينتين في الصورة **٢٦٦ كم** بخطّ مستقيم. على وجه البطاقة يجمعهما مسار على شكل قلب، وعلى ظهرها مساحة لكلماتك وأغنية تختارها.

**جرّبها بنفسك** في [صفحة الإصدارات](https://saif97o.github.io/Baynana/). اضغط «شاهد الإهداء» لقلب البطاقة، ثم افتح المصمّم واختر مدينتين من العراق أو خارجه.

## أيّ بطاقة تحب تصمّم؟

| افتح المصمّم | ما تضيفه إلى بطاقتك |
| --- | --- |
| [**أغنيتنا · v4**](https://saif97o.github.io/Baynana/v4/) | أضف رابط أغنية ليظهر رمز QR على الظهر، أو ارفع صورة الباركود. |
| [**صورتنا · v3**](https://saif97o.github.io/Baynana/v3/) | ضع صورة كل شخص فوق مدينته بدل دبوس القلب. |
| [**ألواننا · v2**](https://saif97o.github.io/Baynana/v2/) | اختر من 12 نمط خريطة وخصّص خطوط المدن والعنوان والإهداء بالعربية والإنجليزية. |
| [**مدينتانا · v1**](https://saif97o.github.io/Baynana/v1/) | حدّد المدينتين وارسم مسار القلب واكتب إهداءك. |

كل إصدار يضمّ مزايا الإصدارات السابقة. اضغط على شعار **بيننا** داخل المصمّم للرجوع إلى صفحة الاختيار.

## قبل ما تطبع

<details open>
<summary><b>كيف أجهّز وجهي البطاقة للطباعة؟</b></summary>

1. راجع موضع الدبوسين وأسماء المدن على الوجه الأمامي.
2. افتح «الوجه الخلفي» واقرأ الإهداء. إذا أضفت رمز أغنية، امسحه بكاميرا هاتفك للتأكّد من الرابط.
3. نزّل التصميم بصيغة **PDF** أو **PNG**. مقاس البطاقة العمودية **53.98 × 85.60 ملم**. عند طباعة ملف PDF اختر الحجم الفعلي **100%**.

</details>

<details>
<summary><b>أين تنحفظ صوري وتصاميمي؟</b></summary>

تُعالج الصور ونصوص الإهداء محلياً في المتصفح. يحتفظ كل إصدار بتصميمه على جهازك بشكل مستقل. استخدم «نقل التصميم» عند توفره قبل مسح بيانات المتصفح أو تغيير الجهاز. احتفظ بالملف خارج المستودع العام لأنه قد يتضمّن صوراً وروابط وإحداثيات خاصة.

</details>

## للمطوّرين

<details>
<summary><b>تشغيل المشروع على جهازك</b></summary>

الموقع ثابت ويعمل من دون قاعدة بيانات أو مفتاح API. إذا كان Git وPython 3 مثبتين، نفّذ الأوامر التالية ثم افتح [الموقع المحلي](http://localhost:8000/).

<div dir="ltr">

```bash
git clone https://github.com/Saif97o/Baynana.git
cd Baynana
python -m http.server 8000 --bind 127.0.0.1
```

</div>

تجمع صفحة [index.html](./index.html) الإصدارات الأربعة. احتفظ بمجلد [shared](./shared/) بجوار مجلدات الإصدارات، لأن الخرائط والخطوط والرموز مشتركة بينها. تعتمد معاينة الصفحة الرئيسية على [محرّك الرسم في الإصدار الأول](./v1/art.js).

</details>

<details>
<summary><b>النشر على GitHub Pages وحلّ مشاكل العرض</b></summary>

1. فك ضغط الحزمة على جهازك. افتح المجلد الذي ترى فيه `index.html` والمجلدات `shared` و`v1` و`v2` و`v3` و`v4`.
2. أنشئ [مستودعاً جديداً](https://github.com/new) باسم مثل `baynana`. اختر **Public** إذا كنت تستخدم GitHub Free وتريد نشر الموقع للجميع. انتبه إلى أن الكود وملفاته ستكون متاحة للعموم في المستودع العام.
3. استخدم **uploading an existing file** في صفحة المستودع الفارغ، أو **Add file → Upload files** في مستودع قائم. اسحب محتويات المجلد كاملة إلى نافذة الرفع، مع الحفاظ على بنية المجلدات. تحقّق أن `index.html` موجود في جذر المستودع. احفظ التغييرات عبر **Commit changes**.
4. افتح **Settings → Pages**. اختر **Deploy from a branch** ثم فرع الرفع، غالباً `main`، والمجلد `/ (root)`. اضغط **Save**.
5. بعد انتهاء النشر، استخدم **Visit site** من صفحة Pages. لمسار مباشر إلى الإصدار الأخير أضف `v4/` إلى رابط الموقع المنتهي بشرطة مائلة. مثال توضيحي إذا كان اسم المستودع `baynana` هو `https://USERNAME.github.io/baynana/v4/`.

إذا غابت الخرائط أو الخطوط، تحقّق من وجود `shared/atlas.js` و`shared/fonts` و`shared/pict` ومن تطابق حالة الأحرف في أسماء الملفات. عند استخدام أرشيف إصدار مستقل، ارفع محتوياته وحده في الجذر.

[دليل رفع الملفات](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [إعداد مصدر النشر](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

</details>

<details>
<summary><b>مصادر الخرائط وحقوق الاستخدام</b></summary>

بيانات المدن من [GeoNames](https://www.geonames.org/) تحت [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)، بصيغة مختصرة وأسماء منقحة. طبقات الخريطة من [Natural Earth](https://www.naturalearthdata.com/). المسارات توضيحية والمسافة تقديرية بخط جوي.

احتفظ بإشعارات تراخيص الخطوط والرموز والأيقونات والخرائط والمكتبات الموجودة في `shared/` و`shared/fonts/` و`v4/qr-license.txt` عند إعادة توزيع المشروع.

</details>

</div>

---

<p align="center"><a href="https://saif97o.github.io/Baynana/"><img src="./shared/pin.svg" width="30" alt="بيننا"><br><b>اختَر مدينتيك وابدأ التصميم</b></a></p>
