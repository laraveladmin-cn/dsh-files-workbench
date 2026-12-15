<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · **Italiano** · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Screenshot: albero delle cartelle fissato a sinistra, anteprima codice nativa di DSH a destra, una scheda per file per impostazione predefinita](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② Menu dell'albero | ③ Clic destro dopo la selezione |
| --- | --- |
| ![Screenshot: il menu dell'albero con Fissa, anteprima in nuova scheda/in sede, mostra file nascosti, sette interruttori delle funzioni e Informazioni e supporto](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![Screenshot: dopo aver selezionato il codice, il menu contestuale con tre voci — Copia selezione / Incolla in una nuova conversazione / Incolla nella conversazione recente](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ Il riferimento arriva nel campo della conversazione | ⑤ Anteprima a segmenti per file sovradimensionati |
| --- | --- |
| ![Screenshot: il riferimento al codice appare come una pillola nel campo della conversazione — solo bozza, mai inviata automaticamente](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![Screenshot: anteprima a segmenti di un file sovradimensionato, solo 256 KiB per segmento, con segmento precedente / successivo / vai al byte / copia questo segmento](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**Banco di lavoro per i file dell'area di lavoro** non è un altro file browser: potenzia la pagina «File» di DeepSeek Harness. Aggiunge solo un'unica icona dell'albero dell'area di lavoro alla barra del titolo di quella pagina — il suo menu contiene cinque voci: Fissa, Nuova scheda per file, Anteprima in sede, Mostra file e cartelle nascosti e Informazioni e supporto (le due voci di anteprima compaiono solo quando l'albero è fissato). Aprendo l'albero la puntina si illumina e la barra laterale destra si divide in due riquadri; facendo clic su un file lo si affida all'anteprima nativa di DSH. Per impostazione predefinita ogni file si apre in una nuova scheda di anteprima, come in un editor; un clic riporta a un'unica scheda con sostituzione in sede. Percorso, aggiornamento, ricerca e menu di VS Code restano intatti.

## Funzionalità

- **Anteprima JSON (piega e JSON5, attiva per impostazione predefinita)**: `.json`/`.jsonc`/`.json5` si aprono in un albero JSON pieghevole (radice espansa, contenitori annidati compressi, espandi/comprimi tutto); passare al sorgente per l’evidenziazione JSON5; il JSON rigoroso offre il fallback JSON5; ricerca, selezione e aggiornamento automatico supportati; disattivabile dal menu.
- **Anteprima codice pieghevole (attiva per impostazione predefinita)**: file di codice come JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, template Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML e Vue si aprono direttamente nell’anteprima esistente con comprimi/espandi; la vista HTML renderizzata dell’host resta disponibile in «Apri con»; Blade comprime direttive di blocco come `@if`, `@foreach` e `@section`. Si disattiva dall’interruttore «Piegamento del codice» nel menu.
- **Pagina nativa, potenziata**: la pagina «File» non viene sostituita né ridisegnata — vengono iniettati solo un'icona di ingresso e il suo menu; la riga **Fissa** mostra a destra lo stato «Fissato / Non fissato».
- **Fissato all'apertura**: quando compare la scheda dell'albero la puntina si illumina e la barra laterale si divide (albero a sinistra, anteprima a destra); lo stato della puntina viene ricordato per sessione e un fissaggio rimosso manualmente non viene riattivato in silenzio.
- **Anteprima nativa**: rendering Markdown, evidenziazione della sintassi, immagini / PDF / Office usano tutti i tipi di anteprima dell'host; il plugin non legge né converte mai il contenuto dei file.
- **Nuova scheda per impostazione predefinita, come in un editor**: ogni file su cui si fa clic apre una nuova scheda di anteprima e mantiene quelle già aperte; facendo clic su un file già aperto lo si porta in primo piano. La pagina iniziale fornita dall'host viene occupata solo dalla prima anteprima.
- **Sostituzione in sede su richiesta**: dal menu dell'icona scegli **Anteprima in sede** per tornare a un'unica scheda di anteprima che scambia il contenuto (le due voci sono indipendenti e una spunta indica la modalità corrente; contano solo con l'albero fissato); in quella modalità ⌘/Ctrl-clic apre comunque una nuova scheda. La modalità viene ricordata per sessione.
- **Funziona ancora dopo un ricaricamento**: dopo un aggiornamento della pagina o un riavvio di DSH l'host ripristina i due riquadri mentre la memoria del plugin è vuota; prima di aprire un file il plugin adotta il riquadro già disegnato dall'host (legge solo la struttura della pagina, mai la memoria di layout dell'host), così i clic arrivano comunque in quel riquadro; se i riquadri sono stati uniti, li divide di nuovo.
- **I link della chat arrivano nel riquadro di anteprima**: quando è fissato, aprire un file da una conversazione AI (compreso un riferimento a un numero di riga) lo apre direttamente nel riquadro di anteprima invece di farlo lampeggiare prima nel riquadro dell'albero per poi spostarlo; se esiste un solo riquadro, il plugin lo divide e apre il file direttamente nel nuovo riquadro. I link web di una conversazione (HTTP/HTTPS, aperti dall'host come scheda del browser) arrivano anch'essi nel riquadro di anteprima senza coprire l'albero fissato a sinistra.
- **Mostra file e cartelle nascosti**: una volta selezionato nel menu, l'albero elenca subito i file e le directory nascosti che iniziano con un punto, come `.git`, `.trae` e `.DS_Store`, e deselezionarlo li nasconde di nuovo; è la stessa scelta del pulsante a forma di occhio dell'host nella barra di ricerca (ricordata per area di lavoro e conservata dopo un ricaricamento), quindi la spunta del menu corrisponde sempre all'interruttore dell'host.
- **Mostra nell'albero con un clic**: quando è fissato, la barra del titolo dell'anteprima offre un pulsante mirino; facendoci clic, l'albero fissato si espande fino a quel file, scorre in vista ed evidenzia l'intera riga. Le cartelle chiuse si aprono livello per livello e, rimuovendo il fissaggio, il pulsante scompare.
- **Azioni sulla selezione**: seleziona del testo nell'anteprima e fai clic con il tasto destro — **Copia selezione**, **Incolla in una nuova conversazione** e **Incolla nella conversazione recente** (solo bozza, mai inviata automaticamente); le anteprime di codice e di testo semplice citano l'intervallo esatto di righe e colonne e quelle Markdown, PDF e Office citano il percorso del file (e per PDF/Office l'intervallo di pagine) senza inventare numeri di riga, mentre l'**anteprima a segmenti** dei file oltre il limite prende solo il testo visibile (senza numeri di gutter né finte interruzioni di riga sui tagli rigidi). **Excel / CSV / TSV** sono disegnati su una canvas senza selezione DOM: seleziona le celle, premi **⌘/Ctrl+C** e incolla l'intervallo copiato dal gruppo di azioni dell'intestazione come citazione in blocco `tsv`; senza una copia recente cita solo il percorso. HTML (iframe isolato) e immagini offrono ancora solo il percorso, e l'anteprima HTML predefinita non trasferisce la selezione alla conversazione; per le pagine web si consiglia il plugin della community **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`).
- **Informazioni e supporto**: l'ultima voce del menu dell'icona apre una finestra che indica a quale plugin appartiene, con il gruppo QQ, i codici QR per le donazioni Alipay / WeChat Pay, la versione del plugin e i repository GitHub / Gitee; **Dettagli del plugin ›** in fondo apre la pagina di questo plugin nel pannello **Plugins** di DSH per abilitarlo, disabilitarlo o configurarlo; i codici QR si ingrandiscono in proporzione dentro DSH invece di aprire il browser.
- **19 lingue dell'interfaccia**, in base alla lingua di DSH, incluso l'arabo da destra a sinistra; l'artefatto pubblicato è un unico `client.js` — nessun passaggio di build, nessuna dipendenza di runtime aggiuntiva.

## Installazione

- **Marketplace dei plugin**: cerca `dsh-files-workbench` nel marketplace dei plugin di DSH, poi abilitalo nell'elenco **Plugins**.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (qualsiasi profilo; riavvia DSH dopo).
- **Directory locale**: DSH → **Plugins** → **Aggiungi plugin** → seleziona questo repository; oppure lascia che un agente chiami `install_bundle` di `plugin_manager` con questa cartella.
- Riavvia DSH (macOS `Cmd+Q`, poi riaprilo) o ricarica la pagina (`Cmd+R`) dopo l'installazione o l'aggiornamento, in modo che venga caricato il nuovo bundle client.

## Utilizzo

1. Apri la barra laterale destra, fai clic su **+** e scegli la scheda nativa **File dell'area di lavoro** nella pagina guida (il plugin non aggiunge una propria scheda).
2. La puntina si illumina automaticamente e la barra laterale destra si divide in due riquadri (se esistono già due riquadri o lo spazio non basta valgono le regole di posizionamento dell'host).
3. Fai clic su un file nell'albero → si apre nell'anteprima nativa di DSH (per impostazione predefinita in una nuova scheda di anteprima).
4. Fai clic su un altro file → si apre un'altra scheda e le precedenti restano; facendo clic su un file già aperto lo si porta solo in primo piano. Per tornare a un'unica scheda di anteprima con sostituzione in sede, apri il menu dell'**icona dell'albero dell'area di lavoro** e scegli **Anteprima in sede** (in quella modalità ⌘/Ctrl-clic apre comunque una nuova scheda). Scegli **Nuova scheda per file** per tornare indietro.
5. Quando è fissato, fai clic sul pulsante mirino nella barra del titolo dell'anteprima per espandere l'albero fissato fino a quel file ed evidenziare l'intera riga (le cartelle chiuse si aprono livello per livello).
6. Per vedere anche i file nascosti: apri il menu dell'**icona dell'albero dell'area di lavoro** e seleziona **Mostra file e cartelle nascosti**; l'albero elenca subito i file e le directory nascosti che iniziano con un punto. Deseleziona per ripristinare il filtro.
7. Scegli **Fissa** nel menu (a destra mostra «Fissato») per restituire il controllo all'host; scegli di nuovo per fissare ancora. L'ultima voce del menu — **Informazioni e supporto** — apre la finestra di feedback.

## Sicurezza e privacy

- Solo lettura: il plugin non dispone di alcuna capacità di scrittura e non modifica mai i permessi dei file dell'host.
- Non legge mai il contenuto dei file: passa solo gli indirizzi dei file all'anteprima nativa, che mantiene i controlli dell'area di lavoro e dei permessi dell'host.
- Nessun dato viene raccolto o caricato; lo stato della puntina e la memoria della modalità di anteprima vivono solo nel `localStorage` locale.

## Compatibilità

- Richiede DSH `>= 0.2.2-rc.5`.
- **Piattaforma**: funziona su macOS, Windows e Linux ovunque venga eseguito DSH. Il plugin è puro JavaScript lato client: nessun modulo nativo, nessun codice specifico per il sistema operativo e nessuna dipendenza di runtime aggiuntiva (scorciatoie: ⌘ su macOS, Ctrl su Windows e Linux).
- Usa solo le API pubbliche della barra laterale destra; non sostituisce l'interfaccia dell'host e non interferisce con altri plugin.

## Partecipa alla discussione

Gruppo QQ: **391528810** — scansiona per entrare.

Versione 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). La sezione «Sostieni il progetto» del README contiene i codici per le donazioni dell'autore; **Informazioni e supporto** nel menu dell'icona nella barra del titolo dei file apre la stessa finestra dentro DSH, dove i codici QR si possono ingrandire sul posto. Il pulsante **Dettagli del plugin ›** nella finestra porta alla pagina di questo plugin nel pannello **Plugins** di DSH, dove puoi abilitarlo, disabilitarlo o configurarlo.

## Supporto

| Informazioni e supporto | Codice QR ingrandito nell'app |
| --- | --- |
| ![Finestra Informazioni e supporto](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![Codice QR ingrandito](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![Codice QR del gruppo QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![Codice QR Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Codice QR WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
