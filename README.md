# Greenlink API

Backend API for the Greenlink app, built with TypeScript, Express.js, and PostgreSQL.

## Installation

### Local Development

1. Clone the repository:
```bash
git clone https://github.com/allerta-meteo/api.git
cd api
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables (see Configuration section)

4. Build the project:
```bash
npm run build
```

5. Start the application:
```bash
npm start
```

### Docker Compose (Recommended)

The easiest way to run the application is using Docker Compose:

```bash
docker compose up
```

This will:
- Build the API container
- Start a PostgreSQL database
- Expose the API on port 4000
- Enable hot-reload for development

Access the API at: `http://localhost:4000`

## Configuration

The application uses the following environment variables:

### Database Configuration

- `DB_HOST` - Database host (default: `localhost`)
- `DB_PORT` - Database port (default: `5432`)
- `DB_NAME` - Database name (default: `postgres`)
- `DB_USER` - Database user (default: `postgres`)
- `DB_PASS` - Database password (default: `postgres`)

## API Documentation

The API includes auto-generated OpenAPI/Swagger documentation. When the application is running, access the documentation at:

```
http://localhost:4000/api-docs
```

The OpenAPI specification is defined in `openapi.yaml`.

## License

This project is licensed under the GNU General Public License v3.0 - see the [LICENSE](LICENSE) file for details.

