# Greenlink API

API backend per l'app Greenlink, costruita con TypeScript, Express.js e PostgreSQL.

## Installazione

1. Clonare la repository:
```bash
git clone https://github.com/allerta-meteo/api.git
cd api
```

### Docker Compose (Consigliato)

2. Il modo più semplice per eseguire l'applicazione è usare Docker Compose:
```bash
docker compose up
```

Questo:
- Costruisce il container dell'API
- Avvia un database PostgreSQL
- Espone l'API sulla porta 4000
- Abilita l'hot-reload per lo sviluppo

Accedi all'API su: `http://localhost:4000`

### Sviluppo Locale

2. Installa le dipendenze:
```bash
npm install
```

3. Configura le variabili d'ambiente (vedi sezione [Configurazione](#configurazione))

4. Compila il progetto:
```bash
npm run build
```

5. Avvia l'applicazione:
```bash
npm start
```

## Configurazione

L'applicazione utilizza le seguenti variabili d'ambiente:

### Configurazione Database

- `DB_HOST` - Host del database (default: `localhost`)
- `DB_PORT` - Porta del database (default: `5432`)
- `DB_NAME` - Nome del database (default: `postgres`)
- `DB_USER` - Utente del database (default: `postgres`)
- `DB_PASS` - Password del database (default: `postgres`)

## Documentazione API

L'API include documentazione OpenAPI/Swagger generata automaticamente. Quando l'applicazione è in esecuzione, accedi alla documentazione su:

```
http://localhost:4000/api-docs
```

La specifica OpenAPI è definita in `openapi.yaml`.

## Licenza

Questo progetto è rilasciato sotto la Licenza Pubblica Generale GNU v3.0 - consulta il file [LICENSE](LICENSE) per i dettagli.

