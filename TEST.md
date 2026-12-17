# Test manuali

Test eseguiti con `curl` in sequenza, partendo dal server appena avviato (dati iniziali: libri con id 1 e 2).

| #  | Richiesta | Atteso | Ottenuto | Esito |
|----|-----------|--------|----------|-------|
| 1  | `GET /libri` | 200, array di 2 libri | 200, array con id 1 e 2 | OK |
| 2  | `GET /libri/1` | 200, libro id 1 | 200, "Il nome della rosa" | OK |
| 3  | `GET /libri/999` | 404, `{"errore":"Libro non trovato"}` | 404, `{"errore":"Libro non trovato"}` | OK |
| 4  | `GET /libri?autore=eco` (bonus) | 200, solo i libri di Eco | 200, array con il solo id 1 | OK |
| 5  | `POST /libri` con "I promessi sposi", A. Manzoni, 1827 | 201, libro con id 3, header `Location: /libri/3` | 201, id 3, `Location: /libri/3` | OK |
| 6  | `POST /libri` con body `{"titolo":""}` | 400 con messaggio esplicativo | 400, errori su titolo, autore e anno | OK |
| 7  | `POST /libri` con `anno: 3000` | 400 | 400, "'anno' deve essere un numero intero tra 1000 e 2026" | OK |
| 8  | `PUT /libri/1` con autore "U. Eco", disponibile false | 200, libro sostituito | 200, autore "U. Eco", disponibile false | OK |
| 9  | `PUT /libri/1` con `anno: "millenovecento"` | 400 | 400, errore su anno | OK |
| 10 | `PUT /libri/999` (body valido) | 404 | 404, `{"errore":"Libro non trovato"}` | OK |
| 11 | `PATCH /libri/1` con `{"disponibile":true}` | 200, cambia solo `disponibile` | 200, disponibile true, altri campi invariati | OK |
| 12 | `PATCH /libri/1` con `{"disponibile":"si"}` | 400 | 400, "'disponibile' deve essere un valore booleano" | OK |
| 13 | `PATCH /libri/999` | 404 | 404 | OK |
| 14 | `DELETE /libri/2` | 204, nessun body | 204 No Content, body vuoto | OK |
| 15 | `DELETE /libri/2` (di nuovo) | 404 | 404, `{"errore":"Libro non trovato"}` | OK |
| 16 | `POST /libri` con JSON malformato `{titolo:` | 400 | 400, `{"errore":"JSON non valido nel body della richiesta"}` | OK |
| 17 | `GET /libri` (stato finale) | 200, libri id 1 e 3 | 200, id 1 (aggiornato) e id 3 | OK |

**Risultato: 17/17 test superati.**

## Comandi usati

```bash
curl -i http://localhost:3000/libri
curl -i http://localhost:3000/libri/1
curl -i http://localhost:3000/libri/999
curl -i "http://localhost:3000/libri?autore=eco"

curl -i -X POST http://localhost:3000/libri \
  -H "Content-Type: application/json" \
  -d '{"titolo":"I promessi sposi","autore":"A. Manzoni","anno":1827,"disponibile":true}'

curl -i -X POST http://localhost:3000/libri \
  -H "Content-Type: application/json" -d '{"titolo":""}'

curl -i -X PUT http://localhost:3000/libri/1 \
  -H "Content-Type: application/json" \
  -d '{"titolo":"Il nome della rosa","autore":"U. Eco","anno":1980,"disponibile":false}'

curl -i -X PUT http://localhost:3000/libri/1 \
  -H "Content-Type: application/json" \
  -d '{"titolo":"Il nome della rosa","autore":"U. Eco","anno":"millenovecento","disponibile":false}'

curl -i -X PATCH http://localhost:3000/libri/1 \
  -H "Content-Type: application/json" -d '{"disponibile":true}'

curl -i -X DELETE http://localhost:3000/libri/2
```
