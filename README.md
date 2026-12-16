# Moduli di LightWebVTT

Lo store gratuito dei moduli di [LightWebVTT](https://github.com/froll0/LightWebVTT): sistemi di gioco, schede e compendi scritti dalla comunità.

- **Sito:** https://froll0.github.io/LightWebVTT-modules/
- **Elenco per i server:** https://froll0.github.io/LightWebVTT-modules/index.json

Non ci sono account, pagamenti o tracciamento. Questo repository contiene solo l'elenco dei moduli. Ogni modulo resta di chi lo ha scritto: qui ci sono il link al suo file `.zip` e la sua impronta (sha256).

*English below.*

## Installare un modulo

Hai due strade, con lo stesso risultato:

- **Dal tuo LightWebVTT.** Apri la pagina **Moduli del server** (`/admin`), scheda **Store**, e premi **Installa**.
- **Dal sito.** Apri la pagina del modulo, scrivi l'indirizzo del tuo server e premi **Apri e installa**. Si apre la pagina Moduli del tuo server su quel modulo.

In entrambi i casi il server scarica lo `.zip`, controlla che l'impronta sia quella scritta qui, verifica il modulo e lo installa senza riavvio.

## Pubblicare un modulo

Serve un account GitHub. Prima prepara il modulo seguendo la guida [Sviluppare moduli](https://github.com/froll0/LightWebVTT/blob/HEAD/docs/SVILUPPARE-MODULI.md).

1. **Controlla il modulo.** Comprimi la cartella del modulo in uno `.zip` e controllalo con LightWebVTT:

   ```
   lightwebvtt -check-module mio-modulo.zip
   ```

   Se è tutto in ordine, stampa `OK` e, nell'ultima riga, id, versione e impronta.

2. **Metti lo `.zip` online** a un indirizzo `https://` che non cambierà. Va bene un rilascio (Release) di un tuo repository GitHub.

3. **Compila il modulo del sito.** Apri la pagina [Pubblica un modulo](https://froll0.github.io/LightWebVTT-modules/#/pubblica) e incolla il link. Il sito prepara il file `modules/<id>.json` e apre GitHub per proporlo: GitHub crea una richiesta di modifica (*pull request*).

4. **Aspetta la verifica.** Una verifica automatica scarica il file e controlla l'impronta, il modulo e la licenza. Poi un revisore della comunità approva la richiesta.

Dopo l'approvazione il modulo compare sul sito e in ogni server entro qualche minuto.

Per una **nuova versione** carica il nuovo `.zip` con un nuovo numero di versione nel `module.json` e ripeti dal punto 3. Il sito aggiunge la versione in cima a quelle che ci sono già, e le versioni vecchie restano scaricabili. Ogni server installa la versione più recente compatibile con la propria versione di LightWebVTT.

### Cosa controlla il revisore

- Il modulo ha una licenza che ne permette la distribuzione (campo `license` del `module.json`). Se la licenza la richiede, l'attribuzione è nel campo `attribution`.
- I contenuti sono tuoi, oppure hai il diritto di distribuirli: niente testi o immagini copiati da manuali non liberi.
- Il nome e la descrizione dicono onestamente cosa contiene il modulo.
- Il link allo `.zip` punta a un indirizzo stabile.

### Il file `modules/<id>.json`

```json
{
  "id": "mio-modulo",
  "category": "fantasy",
  "homepage": "https://github.com/io/mio-modulo",
  "versions": [
    { "version": "1.1.0", "url": "https://github.com/io/mio-modulo/releases/download/v1.1.0/mio-modulo.zip", "sha256": "…", "date": "2026-12-16" },
    { "version": "1.0.0", "url": "https://github.com/io/mio-modulo/releases/download/v1.0.0/mio-modulo.zip", "sha256": "…", "date": "2026-11-02" }
  ]
}
```

| Campo | Significato |
|---|---|
| `id` | Lo stesso `id` del `module.json` e del nome del file. |
| `category` | Uno tra `fantasy`, `scifi`, `horror`, `historical`, `modern`, `generic`, `other`. |
| `homepage` | Facoltativa: la pagina del progetto (`https://`). |
| `versions` | Le versioni pubblicate. `url` è il link allo `.zip`, `sha256` la sua impronta, `date` la data (AAAA-MM-GG). |

Il resto non va scritto qui perché lo store lo legge dal `module.json` dentro lo `.zip`: nome, descrizione, autori, licenza, lingue e versione minima di LightWebVTT.

## Come funziona

- A ogni richiesta di modifica e a ogni modifica di `main`, GitHub Actions esegue `tools/build.py` ([build.yml](.github/workflows/build.yml)). Lo script legge `modules/*.json` e scarica ogni `.zip`. Poi controlla impronta, id e versione, e verifica il modulo con `lightwebvtt -check-module`, compilato dal sorgente più recente. Alla fine scrive il sito con `index.json`.
- Su `main` il sito è pubblicato con GitHub Pages. Ogni lunedì il controllo riparte, per accorgersi dei link che non funzionano più.
- Per provare in locale servono Python 3 e LightWebVTT:

  ```
  python3 tools/build.py --site-url http://localhost:8000/ --lvtt /percorso/lightwebvtt
  cd _site && python3 -m http.server
  ```

- Un server LightWebVTT legge un altro elenco con l'opzione `-store-url`. Per esempio, `-store-url off` toglie lo store.

## Licenza

Il sito e gli strumenti di questo repository sono distribuiti con licenza [AGPL-3.0](LICENSE), come LightWebVTT. Ogni modulo ha la sua licenza, indicata sulla sua pagina.

---

## English

The free module store for [LightWebVTT](https://github.com/froll0/LightWebVTT): game systems, sheets and compendiums written by the community. This repository only lists modules. Each module stays with its author: the store keeps the link to its `.zip` file and its sha256 fingerprint.

- **Install:** use the **Store** tab of your server's **Server modules** page (`/admin`). You can also use **Open and install** on a module's page on the site.
- **Publish:**
  1. Check your zip with `lightwebvtt -check-module your-module.zip`.
  2. Put it online at a stable `https://` address, for example a GitHub release.
  3. Fill in [Publish a module](https://froll0.github.io/LightWebVTT-modules/#/pubblica): it prepares `modules/<id>.json` and opens a pull request on GitHub.
  4. An automatic check verifies the fingerprint, the module and the license. Then a community reviewer approves it.
- **New version:** upload a new zip with a new version in `module.json`, then repeat step 3. Older versions stay available.

The site and tools are AGPL-3.0. Each module has its own license.
