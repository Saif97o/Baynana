<p align="center">
  <a href="https://saif97o.github.io/Baynana/v4/"><img src="./baynana-cover.png" width="100%" alt="بيننا | صمّم بطاقة تجمع مدينتين مثل الحلّة والعمارة، وأضف إهداء على ظهرها"></a>
</p>

<p align="center">
<a href="https://saif97o.github.io/Baynana/v4/"><img src="./design.png" width="94%" alt="صمّم بطاقتك"></a>
</p>

<p align="center">
<a href="https://saif97o.github.io/Baynana/v4/#dedication"><img src="./dedication.png" width="46%" alt="اكتب إهداءك"></a>
<a href="https://saif97o.github.io/Baynana/v4/#guide"><img src="./guide.png" width="46%" alt="دليل الاستخدام"></a>
</p>

<div dir="rtl">

<details open>
<summary><h2>📍 من الحلّة إلى العمارة ♡</h2></summary>

بين المدينتين في الصورة **٢٦٦ كم** بخطّ مستقيم. على وجه البطاقة يجمعهما مسار على شكل قلب، وعلى ظهرها مساحة لكلماتك وأغنية تختارها.

1. [**حدّد مدينتيك**](https://saif97o.github.io/Baynana/v4/) من العراق أو خارجه واختر واحداً من 12 نمطاً للخريطة.
2. [**أضف لمستك**](https://saif97o.github.io/Baynana/v4/#guide) بدبابيس القلوب أو صوركما، وخصّص الخطوط بالعربية والإنجليزية.
3. [**اقلب البطاقة**](https://saif97o.github.io/Baynana/v4/#dedication) واكتب إهداءك. أضف رابط أغنية ليظهر رمز QR أو ارفع صورة الباركود.

</details>

<details open>
<summary><h2>🖨️ قبل ما تطبع</h2></summary>

1. راجع موضع الدبوسين وأسماء المدن على الوجه الأمامي.
2. افتح [الوجه الخلفي](https://saif97o.github.io/Baynana/v4/#dedication) واقرأ الإهداء. إذا أضفت رمز أغنية، امسحه بكاميرا هاتفك للتأكّد من الرابط.
3. نزّل التصميم بصيغة **PDF** أو **PNG**. مقاس البطاقة العمودية **53.98 × 85.60 ملم**. عند طباعة ملف PDF اختر الحجم الفعلي **100%**.

</details>

<details>
<summary><h2>🔒 أين تنحفظ صوري وتصاميمي؟</h2></summary>

تُعالج الصور ونصوص الإهداء محلياً في المتصفح. يحتفظ المتصفح بتصميمك على جهازك. استخدم «نقل التصميم» عند توفره قبل مسح بيانات المتصفح أو تغيير الجهاز. احتفظ بالملف خارج المستودع العام لأنه قد يتضمّن صوراً وروابط وإحداثيات خاصة.

</details>

<details>
<summary><h2>🛠️ أدوات المطوّرين</h2></summary>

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

تفتح [الصفحة الرئيسية](./index.html) المصمّم مباشرة. احتفظ بمجلد [shared](./shared/) بجوار [ملفات المصمّم](./v4/) حتى تظهر الخرائط والخطوط والرموز.

</details>

<details>
<summary><b>النشر على GitHub Pages وحلّ مشاكل العرض</b></summary>

ارفع ملفات المشروع مع الحفاظ على بنية المجلدات ووجود `index.html` في الجذر. من **Settings → Pages** اختر **Deploy from a branch** ثم **main** والمجلد **/ (root)** واحفظ الإعدادات.

إذا غابت الخرائط أو الخطوط، تحقّق من وجود `shared/atlas.js` و`shared/fonts` و`shared/pict` ومن تطابق حالة الأحرف في أسماء الملفات.

[دليل رفع الملفات](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [إعداد مصدر النشر](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

</details>

<details>
<summary><b>مصادر الخرائط وحقوق الاستخدام</b></summary>

بيانات المدن من [GeoNames](https://www.geonames.org/) تحت [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)، بصيغة مختصرة وأسماء منقحة. طبقات الخريطة من [Natural Earth](https://www.naturalearthdata.com/). المسارات توضيحية والمسافة تقديرية بخط جوي.

احتفظ بإشعارات تراخيص الخطوط والرموز والأيقونات والخرائط والمكتبات الموجودة في `shared/` و`shared/fonts/` و`v4/qr-license.txt` عند إعادة توزيع المشروع.

</details>

</details>

</div>

---

<p align="center"><a href="https://saif97o.github.io/Baynana/"><img src="./shared/pin.svg" width="30" alt="بيننا"><br><b>اختَر مدينتيك وابدأ التصميم</b></a></p>
