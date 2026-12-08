<!--LANG_SWITCH--> [简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · **Italiano** · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Due schede: l'albero dei file dell'area di lavoro e l'anteprima del codice](images/split.en.png)

**Banco di lavoro per i file dell'area di lavoro** fissa una scheda ad albero «File dell'area di lavoro» nella barra laterale destra di DSH e mantiene il contenuto dei file in una scheda separata «Anteprima del codice». Facendo clic su un file nell'albero si aggiorna solo l'anteprima — la scheda dell'albero non viene mai sostituita. Facendo clic sulla puntina nel titolo della scheda dell'albero si divide la barra laterale, così albero e anteprima restano affiancati. Sola lettura, nessuna dipendenza aggiuntiva, 19 lingue dell'interfaccia.

## Funzionalità

- **Albero dei file fissato**: l'albero delle directory nativo dell'area di lavoro come scheda; facendo clic sui file non viene mai sostituito.
- **Anteprima sul posto**: clicca un file dopo l'altro — la stessa scheda di anteprima si aggiorna sul posto invece di accumularsi.
- **Fissaggio = divisione**: un clic divide la barra laterale e inserisce un'anteprima vuota nel secondo riquadro; rimuovendo il fissaggio l'anteprima resta lì per essere riutilizzata.
- **Sola lettura per design**: nessuna scrittura, rinomina o eliminazione; le letture passano attraverso la capacità `workspaceFiles` dell'host e restano all'interno dell'area di lavoro.
- **Segue la lingua dell'interfaccia**: testi per 19 lingue dell'interfaccia, inclusa la disposizione da destra a sinistra per l'arabo.

## Utilizzo

1. Apri la barra laterale destra e fai clic su **+** in alto; la guida mostra le schede **File dell'area di lavoro** e **Anteprima del codice**.
2. Fai clic su **File dell'area di lavoro** per aprire l'albero, poi fai clic su qualsiasi file per visualizzarlo nella scheda di anteprima.
3. Per visualizzare affiancati, fai clic sulla puntina a sinistra del titolo della scheda dell'albero; la barra laterale si divide e i successivi clic sui file si aprono nel riquadro di anteprima.

## Sicurezza e privacy

- Sola lettura: il plugin non offre alcuna capacità di scrittura e non modifica i permessi dei file dell'host.
- Le letture usano la capacità dell'host associata alla sessione e non leggono mai contenuti al di fuori dell'area di lavoro.
- Nulla viene raccolto o caricato; lo stato di fissaggio risiede solo nel `localStorage` locale.

## Compatibilità

- Richiede DSH `>= 0.2.2-rc.5`.
- Usa solo le API pubbliche della barra laterale destra dell'host; non sostituisce l'interfaccia dell'host e non interferisce con altri plugin.

## Unisciti alla discussione

Gruppo QQ: **391528810** — scansiona per unirti.

[![Codice QR del gruppo QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Se il banco di lavoro ti è utile, la sezione «Sostieni il progetto» del README contiene i codici QR per le donazioni all'autore; il pulsante ♥ nella barra del titolo della scheda dell'albero apre le stesse informazioni dentro DSH.
