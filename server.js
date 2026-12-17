const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());

// Dati in memoria
let libri = [
  { id: 1, titolo: "Il nome della rosa", autore: "Umberto Eco", anno: 1980, disponibile: true },
  { id: 2, titolo: "Se questo è un uomo", autore: "Primo Levi", anno: 1947, disponibile: false }
];
let nextId = 3;

/**
 * Valida il body di un libro.
 * @param {object} body    - dati ricevuti
 * @param {boolean} parziale - true per PATCH (i campi sono facoltativi)
 * @returns {string[]} elenco degli errori (vuoto se valido)
 */
function validaLibro(body, parziale = false) {
  const errori = [];
  const annoCorrente = new Date().getFullYear();

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return ['Il body deve essere un oggetto JSON'];
  }

  // Un campo va controllato se è obbligatorio (POST/PUT) o se è presente (PATCH)
  const daControllare = (campo) => !parziale || body[campo] !== undefined;

  if (daControllare('titolo')) {
    if (typeof body.titolo !== 'string' || body.titolo.trim() === '') {
      errori.push("'titolo' è obbligatorio e deve essere una stringa non vuota");
    }
  }
  if (daControllare('autore')) {
    if (typeof body.autore !== 'string' || body.autore.trim() === '') {
      errori.push("'autore' è obbligatorio e deve essere una stringa non vuota");
    }
  }
  if (daControllare('anno')) {
    if (!Number.isInteger(body.anno) || body.anno < 1000 || body.anno > annoCorrente) {
      errori.push(`'anno' deve essere un numero intero tra 1000 e ${annoCorrente}`);
    }
  }
  // disponibile è facoltativo anche in POST/PUT (default true), ma se c'è deve essere booleano
  if (body.disponibile !== undefined && typeof body.disponibile !== 'boolean') {
    errori.push("'disponibile' deve essere un valore booleano (true/false)");
  }
  if (parziale) {
    const ammessi = ['titolo', 'autore', 'anno', 'disponibile'];
    const presenti = Object.keys(body).filter(k => ammessi.includes(k));
    if (presenti.length === 0) {
      errori.push('Nessun campo valido da aggiornare');
    }
  }
  return errori;
}

// Trova un libro dall'id nell'URL; restituisce undefined se l'id non è valido o non esiste
function trovaLibro(idParam) {
  const id = Number(idParam);
  return libri.find(l => l.id === id);
}

// 3.1 GET /libri  (bonus: filtro ?autore=...)
app.get('/libri', (req, res) => {
  const { autore } = req.query;
  if (autore) {
    const filtro = autore.toLowerCase();
    return res.status(200).json(libri.filter(l => l.autore.toLowerCase().includes(filtro)));
  }
  res.status(200).json(libri);
});

// 3.2 GET /libri/:id
app.get('/libri/:id', (req, res) => {
  const libro = trovaLibro(req.params.id);
  if (!libro) return res.status(404).json({ errore: 'Libro non trovato' });
  res.status(200).json(libro);
});

// 3.3 POST /libri
app.post('/libri', (req, res) => {
  const errori = validaLibro(req.body);
  if (errori.length > 0) return res.status(400).json({ errore: 'Dati non validi', dettagli: errori });

  const nuovo = {
    id: nextId++,
    titolo: req.body.titolo.trim(),
    autore: req.body.autore.trim(),
    anno: req.body.anno,
    disponibile: req.body.disponibile ?? true
  };
  libri.push(nuovo);
  res.status(201).location(`/libri/${nuovo.id}`).json(nuovo); // bonus: header Location
});

// 3.4 PUT /libri/:id  (sostituzione integrale)
app.put('/libri/:id', (req, res) => {
  const indice = libri.findIndex(l => l.id === Number(req.params.id));
  if (indice === -1) return res.status(404).json({ errore: 'Libro non trovato' });

  const errori = validaLibro(req.body);
  if (errori.length > 0) return res.status(400).json({ errore: 'Dati non validi', dettagli: errori });

  // Correzione del "bug didattico" del PDF: la risorsa va davvero sostituita nell'array
  libri[indice] = {
    id: libri[indice].id,
    titolo: req.body.titolo.trim(),
    autore: req.body.autore.trim(),
    anno: req.body.anno,
    disponibile: req.body.disponibile ?? true
  };
  res.status(200).json(libri[indice]);
});

// 3.5 PATCH /libri/:id  (aggiornamento parziale)
app.patch('/libri/:id', (req, res) => {
  const libro = trovaLibro(req.params.id);
  if (!libro) return res.status(404).json({ errore: 'Libro non trovato' });

  const errori = validaLibro(req.body, true);
  if (errori.length > 0) return res.status(400).json({ errore: 'Dati non validi', dettagli: errori });

  if (req.body.titolo !== undefined) libro.titolo = req.body.titolo.trim();
  if (req.body.autore !== undefined) libro.autore = req.body.autore.trim();
  if (req.body.anno !== undefined) libro.anno = req.body.anno;
  if (req.body.disponibile !== undefined) libro.disponibile = req.body.disponibile;
  res.status(200).json(libro);
});

// 3.6 DELETE /libri/:id
app.delete('/libri/:id', (req, res) => {
  const indice = libri.findIndex(l => l.id === Number(req.params.id));
  if (indice === -1) return res.status(404).json({ errore: 'Libro non trovato' });
  libri.splice(indice, 1);
  res.status(204).end(); // 204: nessun body
});

// JSON malformato nel body -> 400 invece dell'errore HTML di default
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ errore: 'JSON non valido nel body della richiesta' });
  }
  next(err);
});

// Qualsiasi altra rotta -> 404 in JSON
app.use((req, res) => {
  res.status(404).json({ errore: 'Endpoint non trovato' });
});

app.listen(PORT, () => {
  console.log(`Server in ascolto su http://localhost:${PORT}`);
});
