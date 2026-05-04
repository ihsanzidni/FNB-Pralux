# Pralux F&B Production Architecture

## Recommended Stack

- `Next.js` for customer ordering and internal portals
- `Spring Boot` for transactional core APIs
- `PostgreSQL` for source of truth
- `Redis` for caching, sessions, rate limits, and idempotency
- `Kafka` for event-driven integration between modules
- `ClickHouse` for dashboards and analytics
- `OpenTelemetry`, `Prometheus`, and `Grafana` for observability

## Service Boundaries

### Customer Web

Handles menu browsing, cart, checkout, and QR payment UX.

### Core API

Owns order creation, payment status, inventory movement, CRM points, approvals, and analytics event emission.

### Analytics

Consumes events and serves outlet performance, item ranking, and peak-hour reports.

## Event Topics

- `order.created`
- `order.confirmed`
- `payment.settled`
- `inventory.reserved`
- `inventory.deducted`
- `crm.points.earned`
- `backoffice.approval.requested`
- `analytics.metric.updated`

## Local Infra

Use `docker-compose.yml` for PostgreSQL, Redis, Kafka, Zookeeper, and ClickHouse.
