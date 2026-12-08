<!--LANG_SWITCH--> [简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · **Türkçe** · [Tiếng Việt](DETAIL.vi.md)

![İki sekme: çalışma alanı dosya ağacı ve kod önizlemesi](images/split.en.png)

**Çalışma Alanı Dosya Tezgahı**, DSH'nin sağ kenar çubuğunda “Çalışma alanı dosyaları” adlı bir ağaç sekmesini sabitler ve dosya içeriklerini ayrı bir “Kod önizlemesi” sekmesinde tutar. Ağaçtaki bir dosyaya tıklamak yalnızca önizlemeyi günceller — ağaç sekmesi asla değiştirilmez. Ağaç sekmesi başlığındaki sabitleme simgesine tıklamak kenar çubuğunu böler; böylece ağaç ve önizleme yan yana kalır. Salt okunur, ek bağımlılık yok, 19 arayüz dili.

## Özellikler

- **Sabitlenmiş dosya ağacı**: yerel çalışma alanı dizin ağacı bir sekme olarak; dosyalara tıklamak onu asla değiştirmez.
- **Yerinde önizleme**: dosya dosya tıklayın — aynı önizleme sekmesi üst üste yığılmak yerine yerinde güncellenir.
- **Sabitleme = bölme**: tek tıklama kenar çubuğunu böler ve ikinci bölmeye boş bir önizleme koyar; sabitleme kaldırıldığında önizleme yeniden kullanılmak üzere orada kalır.
- **Tasarım gereği salt okunur**: yazma, yeniden adlandırma veya silme yok; okumalar host'un `workspaceFiles` yeteneği üzerinden yapılır ve çalışma alanı içinde kalır.
- **Arayüz dilini izler**: Arapça için sağdan sola düzen dahil olmak üzere 19 arayüz dili için metinler.

## Kullanım

1. Sağ kenar çubuğunu açın ve üstteki **+** düğmesine tıklayın; kılavuz **Çalışma alanı dosyaları** ve **Kod önizlemesi** kartlarını gösterir.
2. Ağacı açmak için **Çalışma alanı dosyaları** kartına tıklayın, ardından herhangi bir dosyaya tıklayarak onu önizleme sekmesinde görüntüleyin.
3. Yan yana görüntülemek için ağaç sekmesi başlığının solundaki sabitleme simgesine tıklayın; kenar çubuğu bölünür ve sonraki dosya tıklamaları önizleme bölmesinde açılır.

## Güvenlik ve gizlilik

- Salt okunur: eklenti hiçbir yazma yeteneği sunmaz ve host'un dosya izinlerini değiştirmez.
- Okumalar oturuma bağlı host yeteneğini kullanır ve çalışma alanı dışındaki içerikleri asla okumaz.
- Hiçbir şey toplanmaz veya yüklenmez; sabitleme bayrağı yalnızca yerel `localStorage` içinde bulunur.

## Uyumluluk

- DSH `>= 0.2.2-rc.5` gerektirir.
- Yalnızca host'un genel sağ kenar çubuğu API'lerini kullanır; host arayüzünün yerini almaz ve diğer eklentileri etkilemez.

## Tartışmaya katılın

QQ grubu: **391528810** — katılmak için tarayın.

[![LaravelAdmin QQ grubu QR kodu](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Tezgah işinize yarıyorsa README'deki “Projeyi destekleyin” bölümü yazarın bağış QR kodlarını içerir; ağaç sekmesinin başlık çubuğundaki ♥ düğmesi aynı bilgileri DSH içinde açar.
