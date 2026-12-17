# Progettazione – API Biblioteca

## Risorsa

Un **libro** ha la struttura:

```json
{
  "id": 1,
  "titolo": "Il nome della rosa",
  "autore": "Umberto Eco",
  "anno": 1980,
  "disponibile": true
}
```

| Campo        | Tipo     | Regole                                            |
|--------------|----------|---------------------------------------------------|
| id           | intero   | assegnato dal server (`nextId++`), non modificabile |
| titolo       | stringa  | obbligatorio, non vuoto                           |
| autore       | stringa  | obbligatorio, non vuoto                           |
| anno         | intero   | obbligatorio, tra 1000 e l'anno corrente          |
| disponibile  | booleano | facoltativo (default `true`)                      |

## Tabella degli endpoint

| Metodo | Endpoint    | Descrizione                       | Codici di stato previsti |
|--------|-------------|-----------------------------------|--------------------------|
| GET    | /libri      | Elenco di tutti i libri (filtro opzionale `?autore=`) | 200 |
| GET    | /libri/:id  | Dettaglio di un libro             | 200, 404                 |
| POST   | /libri      | Crea un nuovo libro               | 201, 400                 |
| PUT    | /libri/:id  | Sostituisce un libro esistente    | 200, 400, 404            |
| PATCH  | /libri/:id  | Aggiorna parzialmente un libro    | 200, 400, 404            |
| DELETE | /libri/:id  | Elimina un libro                  | 204, 404                 |

Formato degli errori: `{ "errore": "messaggio" }`, con l'aggiunta di `"dettagli": [...]` per gli errori di validazione.

## Domande guida

**Perché gli endpoint usano sostantivi al plurale e non verbi?**
In REST l'URL identifica una *risorsa* (una "cosa"), non un'azione. L'azione è già espressa dal metodo HTTP: `GET /libri` legge, `POST /libri` crea, `DELETE /libri/3` elimina. Scrivere `/getLibri` o `/eliminaLibro` duplicherebbe l'informazione e renderebbe l'API incoerente. Il plurale indica la *collezione* (`/libri`), mentre `/libri/:id` indica un singolo elemento di quella collezione.

**Perché la richiesta è stateless? Cosa implica?**
Stateless significa che il server non conserva lo stato della conversazione con il client tra una richiesta e l'altra: ogni richiesta contiene tutte le informazioni necessarie per essere elaborata (URL, metodo, header, body). Implicazioni:
- ogni richiesta è indipendente e può essere gestita da qualsiasi istanza del server → scalabilità più semplice;
- il client deve inviare ogni volta ciò che serve (es. credenziali/token di autenticazione);
- non esistono "sessioni" lato server da mantenere o perdere.
(Lo *stato delle risorse*, cioè l'array dei libri, invece esiste: stateless riguarda il rapporto client-server, non i dati.)

**Qual è la differenza tra PUT e PATCH?**
- **PUT** sostituisce *integralmente* la risorsa: il client invia la rappresentazione completa del libro; tutti i campi obbligatori devono essere presenti. È idempotente (ripetere la stessa PUT dà sempre lo stesso risultato).
- **PATCH** aggiorna *solo i campi inviati*: ad esempio `{ "disponibile": false }` cambia solo la disponibilità e lascia invariati titolo, autore e anno.
