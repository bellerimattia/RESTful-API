# Biblioteca API

Servizio web RESTful per gestire il catalogo dei libri della biblioteca dell'istituto.
Permette di creare, leggere, aggiornare ed eliminare libri (CRUD). I dati sono tenuti in memoria in un array JavaScript, quindi si azzerano a ogni riavvio del server.

## Tecnologie usate

- [Node.js](https://nodejs.org/) (v18 o superiore)
- [Express](https://expressjs.com/)

## Installazione e avvio

```bash
git clone https://github.com/<utente>/biblioteca-api.git
cd biblioteca-api
npm install
node server.js        # oppure: npm start
```

Il server risponde su `http://localhost:3000`.

## Endpoint

| Metodo | Endpoint    | Descrizione                       | Codici di stato |
|--------|-------------|-----------------------------------|-----------------|
| GET    | /libri      | Elenco di tutti i libri (filtro opzionale `?autore=`) | 200 |
| GET    | /libri/:id  | Dettaglio di un libro             | 200, 404        |
| POST   | /libri      | Crea un nuovo libro               | 201, 400        |
| PUT    | /libri/:id  | Sostituisce un libro esistente    | 200, 400, 404   |
| PATCH  | /libri/:id  | Aggiorna parzialmente un libro    | 200, 400, 404   |
| DELETE | /libri/:id  | Elimina un libro                  | 204, 404        |

### Regole di validazione

- `titolo`, `autore`: stringhe non vuote (obbligatori in POST e PUT)
- `anno`: numero intero tra 1000 e l'anno corrente (obbligatorio in POST e PUT)
- `disponibile`: booleano, facoltativo (default `true`)
- In PATCH ogni campo è facoltativo, ma quelli presenti devono rispettare le stesse regole

## Esempi

### Creare un libro

```bash
curl -i -X POST http://localhost:3000/libri \
  -H "Content-Type: application/json" \
  -d '{"titolo":"I promessi sposi","autore":"A. Manzoni","anno":1827,"disponibile":true}'
```

Risposta:

```
HTTP/1.1 201 Created
Location: /libri/3

{"id":3,"titolo":"I promessi sposi","autore":"A. Manzoni","anno":1827,"disponibile":true}
```

### Leggere un libro inesistente

```bash
curl -i http://localhost:3000/libri/999
```

Risposta:

```
HTTP/1.1 404 Not Found

{"errore":"Libro non trovato"}
```

### Body non valido

```bash
curl -i -X POST http://localhost:3000/libri \
  -H "Content-Type: application/json" -d '{"titolo":""}'
```

Risposta:

```
HTTP/1.1 400 Bad Request

{"errore":"Dati non validi","dettagli":["'titolo' è obbligatorio e deve essere una stringa non vuota","'autore' è obbligatorio e deve essere una stringa non vuota","'anno' deve essere un numero intero tra 1000 e 2026"]}
```

### Aggiornamento parziale

```bash
curl -i -X PATCH http://localhost:3000/libri/1 \
  -H "Content-Type: application/json" -d '{"disponibile":false}'
```

Risposta:

```
HTTP/1.1 200 OK

{"id":1,"titolo":"Il nome della rosa","autore":"Umberto Eco","anno":1980,"disponibile":false}
```

## Bonus ed estensioni realizzati

- Filtro per autore con query string: `GET /libri?autore=eco` (ricerca parziale, senza distinzione maiuscole/minuscole)
- Header `Location: /libri/{id}` nella risposta 201 della POST
- Funzione `validaLibro(body, parziale)` riutilizzata da POST, PUT e PATCH, con messaggi di errore dettagliati
- JSON malformato nel body → 400 con messaggio in JSON (invece della pagina di errore HTML di Express)
- Rotte inesistenti → 404 in JSON
- Corretto il bug dell'esempio del materiale didattico: la PUT sostituisce realmente l'elemento nell'array

## Documentazione aggiuntiva

- [PROGETTAZIONE.md](PROGETTAZIONE.md) – progettazione degli endpoint e risposte alle domande guida
- [TEST.md](TEST.md) – tabella dei test manuali eseguiti
