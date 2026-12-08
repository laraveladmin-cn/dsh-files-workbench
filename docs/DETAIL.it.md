<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · **Italiano** · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Albero dei file fissato a sinistra, anteprima nativa di DSH a destra](images/window.en.png)

**Banco di lavoro per i file dell'area di lavoro** inserisce nella barra laterale destra di DSH una scheda ad albero «File dell'area di lavoro» fissata in modo permanente. All'apertura la puntina si illumina da sola e la barra laterale si divide in due riquadri; facendo clic su un file lo si apre nell'anteprima file nativa di DeepSeek Harness (rendering Markdown, evidenziazione della sintassi, immagini, PDF, Office) e facendo clic su un altro file l'anteprima viene sostituita sul posto. L'albero non si sposta mai, il plugin non disegna mai un proprio visualizzatore e per sessione vengono usati al massimo due riquadri.

## Funzionalità

- **Albero dei file fissato**: l'albero nativo delle directory dell'area di lavoro come scheda di pagina; facendo clic sui file non viene mai sostituito.
- **Fissata all'apertura**: aprendo la scheda si illumina la puntina e la barra laterale si divide; lo stato della puntina viene ricordato per sessione.
- **Anteprima nativa**: i file sono resi dai tipi di anteprima di DeepSeek Harness, quindi Markdown, codice con evidenziazione della sintassi, immagini, PDF e file Office funzionano senza che il plugin legga o converta nulla.
- **Aggiornamenti sul posto**: una scheda di anteprima per riquadro — facendo clic su un altro file se ne sostituisce il contenuto invece di accumulare schede.
- **Informazioni e supporto**: il ♥ nella barra delle schede dell'albero mostra il gruppo QQ, i codici QR per le donazioni, la versione del plugin e i repository GitHub / Gitee; i codici QR si ingrandiscono dentro DSH invece di aprire una scheda del browser.
- **Segue la lingua dell'interfaccia**: testi per 19 lingue dell'interfaccia, inclusa la disposizione da destra a sinistra per l'arabo.

## Utilizzo

1. Apri la barra laterale destra e fai clic sul **+** in cima; la guida mostra la scheda **Albero dei file fissato**.
2. Fai clic su di essa: la scheda dell'albero si apre, la puntina si illumina e la barra laterale si divide in due riquadri.
3. Fai clic su un file nell'albero → l'anteprima nativa di DSH lo apre nel riquadro di destra.
4. Fai clic su un altro file → l'anteprima viene sostituita sul posto; l'albero resta fissato.
5. Rimuovi il fissaggio con la puntina nel titolo della scheda; fai di nuovo clic (o riapri la scheda del plugin) per ripristinare. Il ♥ apre «Informazioni e supporto».

## Sicurezza e privacy

- Sola lettura: il plugin non ha alcuna capacità di scrittura e non modifica i permessi sui file dell'host.
- Il plugin non legge affatto i file dell'area di lavoro: gli indirizzi vengono passati all'anteprima nativa dell'host, che applica i suoi consueti controlli su area di lavoro e permessi.
- Nulla viene raccolto o caricato; lo stato della puntina, la memoria del riquadro di anteprima e lo stato della finestra risiedono nel `localStorage` locale.

## Compatibilità

- Richiede DSH `>= 0.2.2-rc.5`.
- Usa solo le API pubbliche della barra laterale destra dell'host; non sostituisce l'interfaccia dell'host e non interferisce con altri plugin.

## Partecipa alla discussione

Gruppo QQ: **391528810** — scansiona per unirti.

[![Codice QR del gruppo QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versione 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). La sezione «Sostieni il progetto» del README contiene i codici QR per le donazioni all'autore; il pulsante ♥ nella barra delle schede dell'albero apre la stessa finestra dentro DSH, dove i codici QR si ingrandiscono sul posto.
