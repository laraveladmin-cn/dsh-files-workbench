<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · **हिन्दी** · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![मूल फ़ाइलें पेज के हेडर में पिन, पूर्वावलोकन मोड और सहायता बटन जुड़ते हैं; दायाँ पैन DSH के मूल पूर्वावलोकन के दो टैब दिखाता है](images/window.en.png)

**वर्कस्पेस फ़ाइल वर्कबेंच** कोई दूसरा फ़ाइल ब्राउज़र नहीं है: यह DeepSeek Harness के अपने “फ़ाइलें” पेज को बेहतर बनाता है। यह उस पेज के हेडर में बस तीन आइकन जोड़ता है — **📌 पिन**, **🔀 पूर्वावलोकन मोड** और **♥ परिचय और समर्थन**। ट्री खुलने पर पिन जल जाता है और दायाँ साइडबार दो पैन में बँट जाता है; किसी फ़ाइल पर क्लिक करने से वह DSH के मूल पूर्वावलोकन को सौंप दी जाती है। डिफ़ॉल्ट रूप से हर फ़ाइल एडिटर की तरह नए पूर्वावलोकन टैब में खुलती है, और एक क्लिक से वापस एक ही टैब पर जगह-पर-बदलाव पर लौटा जा सकता है। पथ, रीफ़्रेश, खोज और VS Code मेन्यू अछूते रहते हैं।

## विशेषताएँ

- **मूल पेज, बेहतर बनाया गया**: “फ़ाइलें” पेज न बदला जाता है न फिर से बनाया जाता है — केवल तीन आइकन इंजेक्ट किए जाते हैं।
- **खुलते ही पिन**: ट्री टैब दिखते ही पिन जल उठता है और साइडबार बँट जाता है (बाईं ओर ट्री, दाईं ओर पूर्वावलोकन); पिन की स्थिति प्रति सत्र याद रखी जाती है।
- **मूल पूर्वावलोकन**: Markdown रेंडरिंग, कोड हाइलाइटिंग, छवियाँ / PDF / Office सब होस्ट के अपने पूर्वावलोकन प्रकारों का उपयोग करते हैं; प्लगइन कभी फ़ाइल सामग्री नहीं पढ़ता और न ही बदलता है।
- **डिफ़ॉल्ट रूप से नया टैब, एडिटर की तरह**: क्लिक की गई हर फ़ाइल नया पूर्वावलोकन टैब खोलती है और पहले से खुले टैब बने रहते हैं; किसी खुली फ़ाइल पर क्लिक करने से बस वही फ़ोकस होती है। होस्ट का पहले से दिया गया पेज केवल पहला पूर्वावलोकन लेता है।
- **ज़रूरत पड़ने पर जगह पर बदलाव**: **🔀 पूर्वावलोकन मोड** पर क्लिक करके एक ही पूर्वावलोकन टैब पर लौटें जो सामग्री बदलता है; उस मोड में ⌘/Ctrl-क्लिक अब भी नया टैब खोलता है। मोड प्रति सत्र याद रखा जाता है।
- **एक क्लिक में दिखाना**: पिन होने पर पूर्वावलोकन हेडर में एक क्रॉसहेयर बटन होता है; उस पर क्लिक करने से पिन किया गया ट्री उस फ़ाइल तक खुलता है, दिखाई देने तक स्क्रॉल होता है और पूरी पंक्ति हाइलाइट होती है। बंद फ़ोल्डर एक-एक स्तर खुलते हैं, और पिन हटाने पर बटन छिप जाता है।
- **परिचय और समर्थन**: ♥ एक डायलॉग खोलता है जो बताता है कि यह किस प्लगइन का है, साथ में QQ समूह, Alipay / WeChat दान QR कोड, प्लगइन संस्करण और GitHub / Gitee रिपॉज़िटरी हैं; नीचे **प्लगइन विवरण ›** इस प्लगइन का पेज DSH के **Plugins** पैनल में खोलता है ताकि इसे सक्षम, अक्षम या कॉन्फ़िगर किया जा सके; QR कोड ब्राउज़र खोलने के बजाय DSH के भीतर बड़े हो जाते हैं।
- **19 इंटरफ़ेस भाषाएँ**, DSH की भाषा के अनुसार, दाएँ-से-बाएँ अरबी सहित; कोई बिल्ड चरण नहीं, कोई अतिरिक्त निर्भरता नहीं।

## उपयोग

1. दायाँ साइडबार खोलें, **+** पर क्लिक करें और गाइड पेज पर **पिन किया गया फ़ाइल ट्री** कार्ड चुनें।
2. पिन अपने आप जल जाता है और दायाँ साइडबार दो पैन में बँट जाता है (यदि पहले से दो पैन हैं या जगह नहीं है, तो होस्ट के प्लेसमेंट नियम लागू होते हैं)।
3. ट्री में किसी फ़ाइल पर क्लिक करें → वह DSH के मूल पूर्वावलोकन में खुलती है (डिफ़ॉल्ट रूप से नए पूर्वावलोकन टैब में)।
4. दूसरी फ़ाइल पर क्लिक करें → एक और टैब खुलता है और पहले वाले बने रहते हैं; किसी खुली फ़ाइल पर क्लिक करने से बस वही फ़ोकस होती है। एक ही टैब पर जगह-पर-बदलाव में लौटने के लिए हेडर में **🔀 पूर्वावलोकन मोड** पर क्लिक करें (उस मोड में ⌘/Ctrl-क्लिक अब भी नया टैब खोलता है)।
5. पिन होने पर पूर्वावलोकन हेडर के क्रॉसहेयर बटन पर क्लिक करें ताकि पिन किया गया ट्री उस फ़ाइल तक खुल जाए और पूरी पंक्ति हाइलाइट हो जाए (बंद फ़ोल्डर एक-एक स्तर खुलते हैं)।
6. अनपिन करके होस्ट का व्यवहार वापस पाने के लिए पिन पर क्लिक करें; दोबारा पिन करने के लिए फिर क्लिक करें। ♥ “परिचय और समर्थन” खोलता है।

## सुरक्षा और गोपनीयता

- केवल पढ़ने के लिए: प्लगइन में कोई लेखन क्षमता नहीं है और यह होस्ट की फ़ाइल अनुमतियाँ कभी नहीं बदलता।
- यह फ़ाइल सामग्री कभी नहीं पढ़ता: केवल फ़ाइल पते मूल पूर्वावलोकन को सौंपता है, जो होस्ट की वर्कस्पेस और अनुमति जाँच बनाए रखता है।
- कोई डेटा एकत्र या अपलोड नहीं होता; पिन की स्थिति और पूर्वावलोकन-पैन स्मृति केवल स्थानीय `localStorage` में रहती है।

## अनुकूलता

- DSH `>= 0.2.2-rc.5` आवश्यक है।
- केवल सार्वजनिक दाएँ-साइडबार API का उपयोग करता है; यह होस्ट UI नहीं बदलता और अन्य प्लगइन में बाधा नहीं डालता।

## चर्चा में शामिल हों

QQ समूह: **391528810** — जुड़ने के लिए स्कैन करें।

[![LaravelAdmin QQ समूह QR कोड](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

संस्करण 0.8.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench)। README के “परियोजना का समर्थन करें” खंड में लेखक के दान कोड हैं; फ़ाइलें हेडर का ♥ वही डायलॉग DSH के भीतर खोलता है, जहाँ QR कोड मौके पर ही बड़े किए जा सकते हैं। डायलॉग में **प्लगइन विवरण ›** इस प्लगइन के पेज पर DSH के **Plugins** पैनल में ले जाता है, जहाँ इसे सक्षम, अक्षम या कॉन्फ़िगर किया जा सकता है।
