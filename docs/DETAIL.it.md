<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · **Italiano** · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![La barra del titolo della pagina «File» nativa guadagna un'unica icona dell'albero dell'area di lavoro, il cui menu contiene fissa l'albero, donazioni e supporto, oltre alla modalità anteprima; il riquadro destro mostra due schede di anteprima nativa di DSH](images/window.en.png)

**Banco di lavoro per i file dell'area di lavoro** non è un altro file browser: potenzia la pagina «File» di DeepSeek Harness. Aggiunge solo un'unica icona dell'albero dell'area di lavoro alla barra del titolo di quella pagina — il suo menu contiene fissa l'albero / rimuovi fissaggio, donazioni e supporto, oltre alla modalità anteprima. Aprendo l'albero la puntina si illumina e la barra laterale destra si divide in due riquadri; facendo clic su un file lo si affida all'anteprima nativa di DSH. Per impostazione predefinita ogni file si apre in una nuova scheda di anteprima, come in un editor; un clic riporta a un'unica scheda con sostituzione sul posto. Percorso, aggiornamento, ricerca e menu di VS Code restano intatti.

## Funzionalità

- **Pagina nativa, potenziata**: la pagina «File» non viene sostituita né ridisegnata — vengono iniettati solo un'icona di ingresso e il suo menu.
- **Fissato all'apertura**: quando compare la scheda dell'albero la puntina si illumina e la barra laterale si divide (albero a sinistra, anteprima a destra); lo stato della puntina viene ricordato per sessione.
- **Anteprima nativa**: rendering Markdown, evidenziazione della sintassi, immagini / PDF / Office usano tutti i tipi di anteprima dell'host; il plugin non legge né converte mai il contenuto dei file.
- **Nuova scheda per impostazione predefinita, come in un editor**: ogni file su cui si fa clic apre una nuova scheda di anteprima e mantiene quelle già aperte; facendo clic su un file già aperto lo si porta in primo piano. La pagina iniziale fornita dall'host viene occupata solo dalla prima anteprima.
- **Sostituzione sul posto su richiesta**: dal menu dell'icona, cambia la riga della modalità anteprima in **Anteprima in sede** per tornare a un'unica scheda di anteprima che scambia il contenuto; in quella modalità ⌘/Ctrl-clic apre comunque una nuova scheda. La modalità viene ricordata per sessione.
- **Mostra nell'albero con un clic**: quando è fissato, la barra del titolo dell'anteprima offre un pulsante mirino; facendoci clic, l'albero fissato si espande fino a quel file, scorre in vista ed evidenzia l'intera riga. Le cartelle chiuse si aprono livello per livello e, rimuovendo il fissaggio, il pulsante scompare.
- **Donazioni e supporto**: la seconda voce del menu dell'icona apre una finestra che indica a quale plugin appartiene, con il gruppo QQ, i codici QR per le donazioni Alipay / WeChat Pay, la versione del plugin e i repository GitHub / Gitee; **Dettagli del plugin ›** in fondo apre la pagina di questo plugin nel pannello **Plugins** di DSH per abilitarlo, disabilitarlo o configurarlo; i codici QR si ingrandiscono dentro DSH invece di aprire il browser.
- **19 lingue dell'interfaccia**, in base alla lingua di DSH, incluso l'arabo da destra a sinistra; nessun passaggio di build, nessuna dipendenza aggiuntiva.

## Utilizzo

1. Apri la barra laterale destra, fai clic su **+** e scegli la scheda **Albero file fissato** nella pagina guida.
2. La puntina si illumina automaticamente e la barra laterale destra si divide in due riquadri (se esistono già due riquadri o lo spazio non basta valgono le regole di posizionamento dell'host).
3. Fai clic su un file nell'albero → si apre nell'anteprima nativa di DSH (per impostazione predefinita in una nuova scheda di anteprima).
4. Fai clic su un altro file → si apre un'altra scheda e le precedenti restano; facendo clic su un file già aperto lo si porta solo in primo piano. Per tornare a un'unica scheda di anteprima con sostituzione sul posto, apri il menu dell'**icona dell'albero dell'area di lavoro** e cambia la riga della modalità anteprima in **Anteprima in sede** (in quella modalità ⌘/Ctrl-clic apre comunque una nuova scheda).
5. Quando è fissato, fai clic sul pulsante mirino nella barra del titolo dell'anteprima per espandere l'albero fissato fino a quel file ed evidenziare l'intera riga (le cartelle chiuse si aprono livello per livello).
6. Togli la spunta a **Fissa l'albero** nel menu per riavere il comportamento dell'host; rimettila per fissare di nuovo. La seconda voce del menu — **Donazioni e supporto** — apre la finestra di feedback.

## Sicurezza e privacy

- Solo lettura: il plugin non dispone di alcuna capacità di scrittura e non modifica mai i permessi dei file dell'host.
- Non legge mai il contenuto dei file: passa solo gli indirizzi dei file all'anteprima nativa, che mantiene i controlli dell'area di lavoro e dei permessi dell'host.
- Nessun dato viene raccolto o caricato; lo stato della puntina e la memoria del riquadro di anteprima vivono solo nel `localStorage` locale.

## Compatibilità

- Richiede DSH `>= 0.2.2-rc.5`.
- Usa solo le API pubbliche della barra laterale destra; non sostituisce l'interfaccia dell'host e non interferisce con altri plugin.

## Partecipa alla discussione

Gruppo QQ: **391528810** — scansiona per entrare.

[![Codice QR del gruppo QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versione 0.8.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). La sezione «Sostieni il progetto» del README contiene i codici per le donazioni dell'autore; **Donazioni e supporto** nel menu dell'icona nella barra del titolo dei file apre la stessa finestra dentro DSH, dove i codici QR si possono ingrandire sul posto. Il pulsante **Dettagli del plugin ›** nella finestra porta alla pagina di questo plugin nel pannello **Plugins** di DSH, dove puoi abilitarlo, disabilitarlo o configurarlo.
