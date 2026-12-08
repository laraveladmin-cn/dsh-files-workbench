<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · **Türkçe** · [Tiếng Việt](DETAIL.vi.md)

![Yerleşik “Dosyalar” sayfasının başlık çubuğuna sabitleme ve destek simgeleri eklendi; sağ bölme DSH'nin yerleşik önizlemesi](images/window.en.png)

**Çalışma Alanı Dosya Tezgahı** yeni bir dosya tarayıcısı değildir: DeepSeek Harness'ın kendi “Dosyalar” sayfasını iyileştirir. O sayfanın başlık çubuğuna yalnızca iki simge ekler — **📌 sabitle** ve **♥ hakkında ve destek**. Ağacı açmak sabitleme iğnesini yakar ve sağ kenar çubuğunu iki bölmeye ayırır; bir dosyaya tıklamak dosyayı DSH'nin yerleşik önizlemesine devreder, başka bir dosyaya tıklamak ise içeriği aynı sekmede değiştirir. Yol, yenile, arama ve VS Code menüsü olduğu gibi kalır.

## Özellikler

- **Yerleşik sayfa, iyileştirilmiş**: “Dosyalar” sayfası değiştirilmez veya yeniden çizilmez — yalnızca iki simge enjekte edilir.
- **Açılışta sabit**: ağaç sekmesi göründüğünde sabitleme iğnesi yanar ve kenar çubuğu bölünür (solda ağaç, sağda önizleme); sabitleme durumu oturum başına hatırlanır.
- **Yerleşik önizleme**: Markdown işleme, söz dizimi vurgulama, görseller / PDF / Office tamamen host'un kendi önizleme türlerini kullanır; eklenti dosya içeriğini hiçbir zaman okumaz veya dönüştürmez.
- **Yerinde değiştirme**: her bölme tek bir önizleme sekmesi tutar; bu yüzden dosya değiştirmek sekmeleri biriktirmeden ve ağacı oynatmadan içeriği değiştirir.
- **Hakkında ve destek**: ♥, hangi eklentiye ait olduğunu belirten bir iletişim kutusu açar; kutuda QQ grubu, Alipay / WeChat Pay bağış QR kodları, eklenti sürümü ve GitHub / Gitee depoları yer alır; alttaki **Eklenti ayrıntıları ›** bağlantısı bu eklentinin sayfasını DSH'nin **Plugins** panelinde açar; buradan etkinleştirebilir, devre dışı bırakabilir veya yapılandırabilirsiniz; QR kodlar tarayıcı açmak yerine DSH içinde büyütülür.
- **19 arayüz dili**, DSH dilini izler; sağdan sola Arapça dahil; derleme adımı yok, ek bağımlılık yok.

## Kullanım

1. Sağ kenar çubuğunu açın, **+** düğmesine tıklayın ve kılavuz sayfasındaki **Sabitlenmiş dosya ağacı** kartını seçin.
2. Sabitleme iğnesi otomatik yanar ve sağ kenar çubuğu iki bölmeye ayrılır (zaten iki bölme varsa veya yer yoksa host'un yerleştirme kuralları geçerlidir).
3. Ağaçtaki bir dosyaya tıklayın → DSH'nin yerleşik önizlemesinde açılır.
4. Başka bir dosyaya tıklayın → önizleme yerinde değiştirilir ve ağaç sabit kalır.
5. Sabitlemeyi kaldırıp host davranışına dönmek için iğneye tıklayın; yeniden sabitlemek için tekrar tıklayın. ♥ “Hakkında ve destek”i açar.

## Güvenlik ve gizlilik

- Salt okunur: eklentinin hiçbir yazma yeteneği yoktur ve host'un dosya izinlerini asla değiştirmez.
- Eklenti dosya içeriğini hiçbir zaman okumaz: yalnızca dosya adreslerini yerleşik önizlemeye iletir; çalışma alanı ve izin denetimleri host'ta kalır.
- Hiçbir veri toplanmaz veya yüklenmez; sabitleme durumu ve önizleme bölmesi belleği yalnızca yerel `localStorage` içinde yaşar.

## Uyumluluk

- DSH `>= 0.2.2-rc.5` gerektirir.
- Yalnızca sağ kenar çubuğunun genel API'lerini kullanır; host arayüzünü değiştirmez ve diğer eklentilere müdahale etmez.

## Tartışmaya katılın

QQ grubu: **391528810** — katılmak için tarayın.

[![LaravelAdmin QQ grubu QR kodu](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Sürüm 0.6.1 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). README'nin “Projeyi destekleyin” bölümünde yazarın bağış kodları vardır; dosyalar başlık çubuğundaki ♥ aynı iletişim kutusunu DSH içinde açar ve QR kodlar orada büyütülebilir. İletişim kutusundaki **Eklenti ayrıntıları ›** bağlantısı, bu eklentinin DSH'nin **Plugins** panelindeki sayfasına gider; oradan etkinleştirebilir, devre dışı bırakabilir veya yapılandırabilirsiniz.
