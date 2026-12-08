<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · **Türkçe** · [Tiếng Việt](DETAIL.vi.md)

![Solda sabitlenmiş dosya ağacı, sağda DSH'nin yerel önizlemesi](images/window.en.png)

**Çalışma Alanı Dosya Tezgahı**, DSH'nin sağ kenar çubuğuna kalıcı olarak sabitlenmiş tek bir “Çalışma alanı dosyaları” ağaç sekmesi yerleştirir. Açıldığında sabitleme iğnesi kendiliğinden yanar ve kenar çubuğu iki bölmeye ayrılır; bir dosyaya tıklandığında DeepSeek Harness'ın kendi dosya önizlemesinde açılır (Markdown oluşturma, kod vurgulama, görseller, PDF'ler, Office) ve başka bir dosyaya tıklandığında önizleme yerinde değiştirilir. Ağaç asla yerinden oynamaz, eklenti asla kendi görüntüleyicisini çizmez ve oturum başına en fazla iki bölme kullanılır.

## Özellikler

- **Sabitlenmiş dosya ağacı**: yerel çalışma alanı dizin ağacı bir sayfa sekmesi olarak; dosyalara tıklamak onu asla değiştirmez.
- **Açılışta sabitleme**: sekmeyi açmak sabitleme iğnesini yakar ve kenar çubuğunu böler; sabitleme durumu oturum başına hatırlanır.
- **Yerel önizleme**: dosyalar DeepSeek Harness'ın kendi önizleme türleri tarafından oluşturulur; böylece Markdown, söz dizimi vurgulamalı kod, görseller, PDF'ler ve Office dosyaları eklentinin hiçbir şey okumasına veya dönüştürmesine gerek kalmadan çalışır.
- **Yerinde güncellemeler**: bölme başına tek önizleme sekmesi — başka bir dosyaya tıklamak sekmeleri üst üste yığmak yerine içeriğini değiştirir.
- **Hakkında ve destek**: ağaç sekme şeridindeki ♥, QQ grubunu, bağış QR kodlarını, eklenti sürümünü ve GitHub / Gitee depolarını gösterir; QR kodlar tarayıcı sekmesi açmak yerine DSH içinde büyütülür.
- **Arayüz dilini izler**: Arapça için sağdan sola düzen dahil olmak üzere 19 arayüz dili için metinler.

## Kullanım

1. Sağ kenar çubuğunu açın ve üstteki **+** düğmesine tıklayın; kılavuz **Sabitlenmiş dosya ağacı** kartını gösterir.
2. Karta tıklayın: ağaç sekmesi açılır, sabitleme iğnesi yanar ve kenar çubuğu iki bölmeye ayrılır.
3. Ağaçtaki bir dosyaya tıklayın → DSH'nin yerel önizlemesi onu sağ bölmede açar.
4. Başka bir dosyaya tıklayın → önizleme yerinde değiştirilir; ağaç sabit kalır.
5. Sekme başlığındaki sabitleme iğnesiyle sabitlemeyi kaldırın; geri yüklemek için tekrar tıklayın (veya eklenti sekmesini yeniden açın). ♥, Hakkında ve destek'i açar.

## Güvenlik ve gizlilik

- Salt okunur: eklentinin yazma yeteneği yoktur ve host'un dosya izinlerini değiştirmez.
- Eklenti çalışma alanı dosyalarını hiç okumaz: adresler host'un kendi önizlemesine verilir ve o da olağan çalışma alanı ve izin denetimlerini uygular.
- Hiçbir şey toplanmaz veya yüklenmez; sabitleme durumu, önizleme bölmesi belleği ve iletişim kutusu durumu yerel `localStorage` içinde yaşar.

## Uyumluluk

- DSH `>= 0.2.2-rc.5` gerektirir.
- Yalnızca host'un genel sağ kenar çubuğu API'lerini kullanır; host arayüzünü değiştirmez veya diğer eklentilere müdahale etmez.

## Tartışmaya katılın

QQ grubu: **391528810** — katılmak için tarayın.

[![LaravelAdmin QQ grubu QR kodu](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Sürüm 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). README'nin “Projeyi destekleyin” bölümü yazarın bağış QR kodlarını içerir; ağaç sekme şeridindeki ♥ düğmesi aynı iletişim kutusunu DSH içinde açar ve QR kodlar orada yerinde büyütülür.
