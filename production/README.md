# Production Stack Blueprint

Target stack:

- `customer-web`: Next.js + TypeScript
- `core-api`: Spring Boot
- `data`: PostgreSQL + Redis + Kafka
- `analytics`: ClickHouse
- `infra`: Docker Compose locally, Kubernetes for production

## Modules

- POS
- Order Management
- Inventory
- CRM
- Back Office
- Analytics

## Notes

This folder is a production-ready scaffold. Java is not installed in this environment, so the Spring Boot service is provided as source skeleton only.

## Structure

- `apps/customer-web`: customer-facing QR ordering web app in Next.js
- `services/core-api`: Spring Boot transactional core API
- `docker-compose.yml`: local infrastructure for PostgreSQL, Redis, Kafka, and ClickHouse
- `docs/architecture.md`: service boundaries and event topics

## Suggested Next Steps

1. Install Node.js dependencies in `apps/customer-web`
2. Install Java 21 and Maven for `services/core-api`
3. Start local infra with Docker Compose
4. Connect `customer-web` to `core-api` endpoints for menu and order creation
