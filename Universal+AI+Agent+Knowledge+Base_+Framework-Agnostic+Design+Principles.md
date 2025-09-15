# Universal AI Agent Knowledge Base: Framework-Agnostic Design Principles

## Overview

This knowledge base provides comprehensive, language-agnostic guidelines for AI agents working on any software project. These principles apply universally across all programming languages, frameworks, and technology stacks - from Python and Java to Go, Rust, JavaScript, C#, and beyond.

## Core Problem Statement

**AI Agent Tendency**: Creating large, monolithic files that are difficult for humans to understand, maintain, and debug.

**Solution**: Strict adherence to modular design principles, file size constraints, and automatic refactoring triggers that ensure maintainable, human-readable codebases.

## Universal Architectural Principles

### 1. SOLID Principles (Language Agnostic)

#### Single Responsibility Principle (SRP)
**Rule**: Every class, function, or module should have one reason to change.

```
✅ GOOD Examples:
- UserValidator.py - Only validates user data
- EmailService.java - Only handles email operations  
- FileReader.go - Only reads files
- DatabaseConnection.cs - Only manages database connections

❌ BAD Examples:
- UserManager.py - Validates, saves, emails, and logs users
- UtilityHelper.java - Does everything utility-related
- DataHandler.go - Reads files, processes data, sends emails
```

#### Open/Closed Principle (OCP)
**Rule**: Software entities should be open for extension, closed for modification.

```
✅ GOOD - Plugin/Strategy Pattern:
// Base interface/abstract class
interface PaymentProcessor {
    processPayment(amount, method)
}

// Extensions without modifying base
class CreditCardProcessor implements PaymentProcessor
class PayPalProcessor implements PaymentProcessor
class CryptoProcessor implements PaymentProcessor
```

#### Liskov Substitution Principle (LSP)
**Rule**: Objects should be replaceable with instances of their subtypes.

#### Interface Segregation Principle (ISP)
**Rule**: Clients shouldn't depend on interfaces they don't use.

#### Dependency Inversion Principle (DIP)
**Rule**: Depend on abstractions, not concretions.

### 2. Universal File Size Constraints

**CRITICAL LIMITS** (Enforced across all languages):

| File Type | Maximum Lines | Refactor Trigger |
|-----------|---------------|------------------|
| **Classes/Components** | 150 lines | Extract methods/subclasses |
| **Functions/Methods** | 50 lines | Break into smaller functions |
| **Service/API Files** | 200 lines | Split by domain/responsibility |
| **Utility Files** | 100 lines | Group by functionality |
| **Configuration Files** | 80 lines | Split by environment/feature |
| **Test Files** | 300 lines | Split by test suites |

**Automatic Refactoring Triggers**:
- File exceeds line limit → Immediate refactoring required
- Function has > 3 parameters → Consider parameter objects
- Class has > 7 methods → Consider composition
- Module imports > 15 dependencies → Review architecture

### 3. Universal Directory Structure

**Distributed Development Project Organization**:

**Sophisticated Multi-Team Architecture for Distributed Development**:

```
project-root/
├── domains/                    # Business domains (team ownership)
│   ├── user-management/        # Team A owns this domain (3-5 developers)
│   │   ├── api/               # REST/GraphQL endpoints
│   │   │   ├── controllers/   # HTTP request handlers (45-89 lines each)
│   │   │   ├── middleware/    # Domain-specific middleware (67-78 lines)
│   │   │   ├── validators/    # Input validation (34-56 lines each)
│   │   │   └── routes/        # Route definitions (23-45 lines each)
│   │   ├── core/              # Business logic & entities
│   │   │   ├── entities/      # Domain entities (78-134 lines each)
│   │   │   ├── services/      # Business services (89-150 lines each)
│   │   │   ├── repositories/  # Data access interfaces (45-67 lines)
│   │   │   ├── value-objects/ # Domain value objects (23-56 lines)
│   │   │   └── aggregates/    # Domain aggregates (98-145 lines)
│   │   ├── data/              # Data access & repositories
│   │   │   ├── repositories/  # Repository implementations (89-123 lines)
│   │   │   ├── models/        # Database models (67-89 lines each)
│   │   │   ├── migrations/    # Database migrations (34-78 lines)
│   │   │   └── seeders/       # Data seeders (45-67 lines)
│   │   ├── ui/                # Frontend components (micro-frontend ready)
│   │   │   ├── components/    # React/Vue/Angular components (52-95 lines)
│   │   │   ├── pages/         # Page components (78-134 lines)
│   │   │   ├── hooks/         # Custom hooks/composables (34-89 lines)
│   │   │   ├── stores/        # Domain-specific state (67-98 lines)
│   │   │   ├── styles/        # Component styles (23-45 lines)
│   │   │   └── federation/    # Module federation config (56-78 lines)
│   │   ├── workflows/         # Business process orchestration
│   │   │   ├── sagas/         # Saga orchestrators (123-189 lines)
│   │   │   ├── activities/    # Workflow activities (45-89 lines)
│   │   │   ├── compensations/ # Rollback handlers (67-98 lines)
│   │   │   └── definitions/   # Workflow definitions (34-67 lines)
│   │   ├── tests/             # Domain-specific tests
│   │   │   ├── unit/          # Unit tests (89-145 lines per suite)
│   │   │   ├── integration/   # Integration tests (123-189 lines)
│   │   │   ├── e2e/           # End-to-end tests (145-234 lines)
│   │   │   ├── contracts/     # Contract tests (67-98 lines)
│   │   │   └── performance/   # Performance tests (89-134 lines)
│   │   ├── events/            # Domain events & handlers
│   │   │   ├── handlers/      # Event handlers (78-123 lines each)
│   │   │   ├── publishers/    # Event publishers (56-89 lines)
│   │   │   ├── subscribers/   # Event subscribers (67-98 lines)
│   │   │   ├── schemas/       # Event schemas (34-67 lines)
│   │   │   └── sagas/         # Event-driven sagas (123-178 lines)
│   │   ├── contracts/         # Public interfaces/DTOs
│   │   │   ├── dtos/          # Data transfer objects (23-56 lines)
│   │   │   ├── interfaces/    # Public interfaces (34-78 lines)
│   │   │   ├── events/        # Event contracts (45-67 lines)
│   │   │   ├── apis/          # API contracts (56-89 lines)
│   │   │   └── versioning/    # Contract versioning (34-56 lines)
│   │   ├── security/          # Domain-specific security
│   │   │   ├── policies/      # Security policies (67-89 lines)
│   │   │   ├── validators/    # Security validators (45-78 lines)
│   │   │   └── encryption/    # Domain encryption (56-89 lines)
│   │   ├── monitoring/        # Domain observability
│   │   │   ├── metrics/       # Custom metrics (45-67 lines)
│   │   │   ├── alerts/        # Alert definitions (34-56 lines)
│   │   │   └── dashboards/    # Monitoring dashboards (78-123 lines)
│   │   ├── config/            # Domain-specific configuration
│   │   │   ├── environments/  # Environment configs (45-78 lines)
│   │   │   ├── features/      # Feature flags (23-45 lines)
│   │   │   └── policies/      # Domain policies (56-89 lines)
│   │   └── docs/              # Domain documentation
│   │       ├── architecture/  # Domain architecture (89-145 lines)
│   │       ├── api/           # API documentation (67-123 lines)
│   │       ├── workflows/     # Process documentation (78-134 lines)
│   │       └── runbooks/      # Operational guides (89-156 lines)
│   │
│   ├── order-processing/       # Team B owns this domain (4-6 developers)
│   │   ├── api/               # Order management endpoints
│   │   │   ├── controllers/   # Order controllers (89-134 lines each)
│   │   │   ├── middleware/    # Order middleware (56-89 lines)
│   │   │   └── validators/    # Order validation (45-78 lines)
│   │   ├── core/              # Order business logic
│   │   │   ├── entities/      # Order entities (98-156 lines)
│   │   │   ├── services/      # Order services (123-189 lines)
│   │   │   ├── aggregates/    # Order aggregates (134-198 lines)
│   │   │   └── policies/      # Business policies (67-123 lines)
│   │   ├── data/              # Order data layer
│   │   │   ├── repositories/  # Order repositories (98-145 lines)
│   │   │   ├── models/        # Order models (78-123 lines)
│   │   │   └── projections/   # Read model projections (89-134 lines)
│   │   ├── ui/                # Order management UI
│   │   │   ├── components/    # Order components (67-123 lines)
│   │   │   ├── pages/         # Order pages (89-156 lines)
│   │   │   ├── workflows/     # UI workflows (78-134 lines)
│   │   │   └── federation/    # Module federation (45-78 lines)
│   │   ├── workflows/         # Complex business orchestration
│   │   │   ├── orchestrators/ # Saga orchestrators (145-234 lines)
│   │   │   ├── activities/    # Workflow activities (67-123 lines)
│   │   │   ├── compensations/ # Compensation handlers (89-145 lines)
│   │   │   ├── definitions/   # Process definitions (56-98 lines)
│   │   │   └── engines/       # Workflow engines (123-189 lines)
│   │   ├── integrations/      # External service adapters
│   │   │   ├── adapters/      # Service adapters (89-134 lines)
│   │   │   ├── clients/       # HTTP/gRPC clients (67-123 lines)
│   │   │   ├── mappers/       # Data mappers (45-89 lines)
│   │   │   ├── gateways/      # Payment gateways (98-156 lines)
│   │   │   └── webhooks/      # Webhook handlers (78-123 lines)
│   │   ├── inventory/         # Inventory management
│   │   │   ├── services/      # Inventory services (123-178 lines)
│   │   │   ├── reservations/  # Stock reservations (89-134 lines)
│   │   │   ├── tracking/      # Inventory tracking (67-123 lines)
│   │   │   └── forecasting/   # Demand forecasting (145-234 lines)
│   │   ├── fulfillment/       # Order fulfillment
│   │   │   ├── picking/       # Order picking (78-123 lines)
│   │   │   ├── packing/       # Order packing (67-98 lines)
│   │   │   ├── shipping/      # Shipping management (89-145 lines)
│   │   │   └── tracking/      # Shipment tracking (56-89 lines)
│   │   ├── contracts/         # Order domain contracts
│   │   │   ├── apis/          # Order APIs (67-123 lines)
│   │   │   ├── events/        # Order events (45-89 lines)
│   │   │   └── integrations/  # Integration contracts (78-134 lines)
│   │   ├── tests/             # Comprehensive testing
│   │   │   ├── unit/          # Unit tests (98-156 lines per suite)
│   │   │   ├── integration/   # Integration tests (134-234 lines)
│   │   │   ├── workflows/     # Workflow tests (123-189 lines)
│   │   │   └── performance/   # Load tests (145-267 lines)
│   │   ├── monitoring/        # Order monitoring
│   │   │   ├── metrics/       # Order metrics (67-98 lines)
│   │   │   ├── alerts/        # Business alerts (45-78 lines)
│   │   │   └── analytics/     # Order analytics (89-145 lines)
│   │   └── config/            # Order configuration
│   │       ├── workflows/     # Workflow configs (56-89 lines)
│   │       ├── integrations/  # Integration configs (67-123 lines)
│   │       └── policies/      # Business policies (78-134 lines)
│   │
│   ├── payment-gateway/        # Team C owns this domain (2-4 developers)
│   │   ├── api/               # Payment endpoints
│   │   │   ├── controllers/   # Payment controllers (78-123 lines)
│   │   │   ├── middleware/    # Security middleware (89-134 lines)
│   │   │   └── validators/    # Payment validators (56-89 lines)
│   │   ├── core/              # Payment business logic
│   │   │   ├── entities/      # Payment entities (89-145 lines)
│   │   │   ├── services/      # Payment services (123-189 lines)
│   │   │   ├── processors/    # Payment processors (98-156 lines)
│   │   │   └── strategies/    # Payment strategies (67-123 lines)
│   │   ├── data/              # Payment data layer
│   │   │   ├── repositories/  # Payment repositories (89-134 lines)
│   │   │   ├── models/        # Payment models (67-98 lines)
│   │   │   └── encryption/    # Data encryption (78-123 lines)
│   │   ├── security/          # Advanced security layer
│   │   │   ├── encryption/    # Multi-layer encryption (98-156 lines)
│   │   │   ├── tokenization/  # Card tokenization (89-134 lines)
│   │   │   ├── fraud/         # Fraud detection (123-189 lines)
│   │   │   ├── validators/    # Security validators (67-123 lines)
│   │   │   ├── policies/      # Security policies (78-134 lines)
│   │   │   └── monitoring/    # Security monitoring (89-145 lines)
│   │   ├── compliance/        # Regulatory compliance
│   │   │   ├── pci/           # PCI DSS compliance (123-189 lines)
│   │   │   ├── gdpr/          # GDPR compliance (89-145 lines)
│   │   │   ├── auditing/      # Audit logging (98-156 lines)
│   │   │   ├── reporting/     # Compliance reports (134-234 lines)
│   │   │   ├── rules/         # Compliance rules (67-123 lines)
│   │   │   └── certifications/ # Compliance certs (78-134 lines)
│   │   ├── gateways/          # Payment gateway integrations
│   │   │   ├── stripe/        # Stripe integration (89-145 lines)
│   │   │   ├── paypal/        # PayPal integration (78-134 lines)
│   │   │   ├── square/        # Square integration (67-123 lines)
│   │   │   ├── adapters/      # Gateway adapters (98-156 lines)
│   │   │   └── fallbacks/     # Fallback strategies (89-134 lines)
│   │   ├── reconciliation/    # Payment reconciliation
│   │   │   ├── matching/      # Transaction matching (123-189 lines)
│   │   │   ├── disputes/      # Dispute handling (89-145 lines)
│   │   │   ├── settlements/   # Settlement processing (98-156 lines)
│   │   │   └── reporting/     # Reconciliation reports (134-234 lines)
│   │   ├── contracts/         # Payment contracts
│   │   │   ├── apis/          # Payment APIs (78-123 lines)
│   │   │   ├── events/        # Payment events (56-89 lines)
│   │   │   └── webhooks/      # Webhook contracts (67-98 lines)
│   │   ├── tests/             # Security-focused testing
│   │   │   ├── unit/          # Unit tests (89-145 lines per suite)
│   │   │   ├── security/      # Security tests (123-189 lines)
│   │   │   ├── compliance/    # Compliance tests (98-156 lines)
│   │   │   └── penetration/   # Penetration tests (145-267 lines)
│   │   ├── monitoring/        # Payment monitoring
│   │   │   ├── fraud/         # Fraud monitoring (98-156 lines)
│   │   │   ├── performance/   # Performance monitoring (78-123 lines)
│   │   │   └── compliance/    # Compliance monitoring (89-145 lines)
│   │   └── config/            # Payment configuration
│   │       ├── gateways/      # Gateway configs (67-123 lines)
│   │       ├── security/      # Security configs (89-145 lines)
│   │       └── compliance/    # Compliance configs (78-134 lines)
│   │
│   └── notification-service/   # Team D owns this domain (2-3 developers)
│       ├── api/               # Notification endpoints
│       │   ├── controllers/   # Notification controllers (67-123 lines)
│       │   ├── webhooks/      # Webhook handlers (78-134 lines)
│       │   └── subscriptions/ # Subscription management (89-145 lines)
│       ├── core/              # Notification business logic
│       │   ├── entities/      # Notification entities (78-123 lines)
│       │   ├── services/      # Notification services (98-156 lines)
│       │   ├── templates/     # Message templates (67-123 lines)
│       │   └── routing/       # Message routing (89-134 lines)
│       ├── channels/          # Communication channels
│       │   ├── email/         # Email channel (123-189 lines)
│       │   ├── sms/           # SMS channel (89-145 lines)
│       │   ├── push/          # Push notifications (98-156 lines)
│       │   ├── slack/         # Slack integration (78-123 lines)
│       │   ├── webhooks/      # Webhook channel (67-98 lines)
│       │   └── in-app/        # In-app notifications (89-134 lines)
│       ├── delivery/          # Message delivery
│       │   ├── queues/        # Message queues (98-156 lines)
│       │   ├── retry/         # Retry mechanisms (78-123 lines)
│       │   ├── throttling/    # Rate limiting (67-98 lines)
│       │   └── tracking/      # Delivery tracking (89-134 lines)
│       ├── personalization/   # Message personalization
│       │   ├── segmentation/  # User segmentation (123-189 lines)
│       │   ├── preferences/   # User preferences (89-145 lines)
│       │   ├── localization/  # Multi-language (98-156 lines)
│       │   └── optimization/  # Send time optimization (134-234 lines)
│       ├── analytics/         # Notification analytics
│       │   ├── tracking/      # Event tracking (89-134 lines)
│       │   ├── metrics/       # Delivery metrics (78-123 lines)
│       │   ├── reporting/     # Analytics reports (123-189 lines)
│       │   └── insights/      # Business insights (98-156 lines)
│       ├── contracts/         # Notification contracts
│       │   ├── apis/          # Notification APIs (67-123 lines)
│       │   ├── events/        # Notification events (56-89 lines)
│       │   └── templates/     # Template contracts (78-134 lines)
│       ├── tests/             # Notification testing
│       │   ├── unit/          # Unit tests (89-145 lines per suite)
│       │   ├── integration/   # Integration tests (123-189 lines)
│       │   ├── delivery/      # Delivery tests (98-156 lines)
│       │   └── performance/   # Load tests (134-234 lines)
│       ├── monitoring/        # Notification monitoring
│       │   ├── delivery/      # Delivery monitoring (89-134 lines)
│       │   ├── performance/   # Performance monitoring (78-123 lines)
│       │   └── quality/       # Message quality (67-98 lines)
│       └── config/            # Notification configuration
│           ├── channels/      # Channel configs (78-123 lines)
│           ├── templates/     # Template configs (67-98 lines)
│           └── delivery/      # Delivery configs (89-134 lines)
│
├── shared-kernel/              # Shared across all domains (all teams contribute)
│   ├── common/                # Common utilities & helpers
│   │   ├── validation/        # Universal validation framework
│   │   │   ├── rules/         # Validation rules (34-67 lines each)
│   │   │   ├── schemas/       # Validation schemas (45-89 lines)
│   │   │   ├── decorators/    # Validation decorators (23-56 lines)
│   │   │   ├── sanitizers/    # Input sanitizers (56-89 lines)
│   │   │   └── transformers/  # Data transformers (67-123 lines)
│   │   ├── logging/           # Centralized logging system
│   │   │   ├── loggers/       # Logger implementations (78-134 lines)
│   │   │   ├── formatters/    # Log formatters (45-78 lines)
│   │   │   ├── transports/    # Log transports (67-123 lines)
│   │   │   ├── aggregators/   # Log aggregators (89-145 lines)
│   │   │   ├── filters/       # Log filters (34-67 lines)
│   │   │   └── enrichers/     # Context enrichers (56-89 lines)
│   │   ├── monitoring/        # Comprehensive observability
│   │   │   ├── metrics/       # Metric collectors (89-134 lines)
│   │   │   ├── health/        # Health check framework (67-123 lines)
│   │   │   ├── tracing/       # Distributed tracing (98-156 lines)
│   │   │   ├── profiling/     # Performance profiling (78-134 lines)
│   │   │   ├── alerting/      # Alert management (89-145 lines)
│   │   │   └── dashboards/    # Monitoring dashboards (123-189 lines)
│   │   ├── caching/           # Multi-tier caching system
│   │   │   ├── providers/     # Cache providers (89-134 lines)
│   │   │   ├── strategies/    # Caching strategies (67-123 lines)
│   │   │   ├── serializers/   # Cache serializers (45-78 lines)
│   │   │   ├── invalidation/  # Cache invalidation (78-123 lines)
│   │   │   ├── warming/       # Cache warming (56-89 lines)
│   │   │   └── partitioning/  # Cache partitioning (89-134 lines)
│   │   ├── messaging/         # Advanced event bus & messaging
│   │   │   ├── brokers/       # Message brokers (123-189 lines)
│   │   │   ├── handlers/      # Message handlers (78-134 lines)
│   │   │   ├── serializers/   # Message serializers (56-89 lines)
│   │   │   ├── routing/       # Message routing (89-145 lines)
│   │   │   ├── dead-letter/   # Dead letter queues (67-123 lines)
│   │   │   ├── retry/         # Retry mechanisms (78-134 lines)
│   │   │   └── sagas/         # Distributed sagas (145-234 lines)
│   │   ├── security/          # Cross-cutting security
│   │   │   ├── authentication/# Auth framework (98-156 lines)
│   │   │   ├── authorization/ # Authorization engine (123-189 lines)
│   │   │   ├── encryption/    # Encryption utilities (89-134 lines)
│   │   │   ├── hashing/       # Secure hashing (45-78 lines)
│   │   │   ├── tokens/        # Token management (78-123 lines)
│   │   │   └── audit/         # Security auditing (89-145 lines)
│   │   ├── resilience/        # System resilience patterns
│   │   │   ├── circuit-breaker/# Circuit breaker (89-134 lines)
│   │   │   ├── bulkhead/      # Bulkhead isolation (67-123 lines)
│   │   │   ├── timeout/       # Timeout handling (45-78 lines)
│   │   │   ├── rate-limiting/ # Rate limiting (78-123 lines)
│   │   │   └── fallback/      # Fallback strategies (89-134 lines)
│   │   └── utilities/         # Common utility functions
│   │       ├── date-time/     # Date/time utilities (56-89 lines)
│   │       ├── string/        # String utilities (34-67 lines)
│   │       ├── collection/    # Collection utilities (67-123 lines)
│   │       ├── math/          # Mathematical utilities (45-78 lines)
│   │       ├── file/          # File utilities (78-134 lines)
│   │       └── network/       # Network utilities (89-145 lines)
│   │
│   ├── infrastructure/        # Shared infrastructure
│   │   ├── database/          # Connection management
│   │   │   ├── connections/   # Database connections
│   │   │   ├── migrations/    # Shared migrations
│   │   │   └── seeders/       # Data seeders
│   │   ├── auth/              # Authentication framework
│   │   │   ├── providers/     # Auth providers
│   │   │   ├── middleware/    # Auth middleware
│   │   │   └── guards/        # Route guards
│   │   ├── config/            # Configuration management
│   │   │   ├── loaders/       # Config loaders
│   │   │   ├── validators/    # Config validators
│   │   │   └── environments/  # Environment configs
│   │   ├── deployment/        # Deployment utilities
│   │   │   ├── scripts/       # Deployment scripts
│   │   │   ├── templates/     # Deployment templates
│   │   │   └── hooks/         # Deployment hooks
│   │   └── security/          # Security middleware
│   │       ├── encryption/    # Encryption utilities
│   │       ├── sanitization/  # Input sanitization
│   │       └── rate-limiting/ # Rate limiting
│   │
│   ├── contracts/             # Cross-domain contracts
│   │   ├── events/            # Domain event definitions
│   │   │   ├── schemas/       # Event schemas
│   │   │   ├── types/         # Event types
│   │   │   └── validators/    # Event validators
│   │   ├── apis/              # API contracts & schemas
│   │   │   ├── rest/          # REST API schemas
│   │   │   ├── graphql/       # GraphQL schemas
│   │   │   └── grpc/          # gRPC definitions
│   │   └── types/             # Shared type definitions
│   │       ├── primitives/    # Primitive types
│   │       ├── enums/         # Shared enumerations
│   │       └── interfaces/    # Shared interfaces
│   │
│   └── tools/                 # Development tools
│       ├── generators/        # Code generators
│       │   ├── templates/     # Code templates
│       │   ├── scaffolds/     # Project scaffolds
│       │   └── migrations/    # Migration generators
│       ├── validators/        # Contract validators
│       │   ├── api/           # API contract validators
│       │   ├── events/        # Event contract validators
│       │   └── schemas/       # Schema validators
│       └── testing/           # Testing utilities
│           ├── fixtures/      # Test fixtures
│           ├── mocks/         # Mock implementations
│           └── helpers/       # Test helpers
│
├── platforms/                  # Platform-specific implementations
│   ├── web-app/               # Web frontend platform
│   │   ├── shell/             # Micro-frontend shell
│   │   │   ├── router/        # Cross-domain routing
│   │   │   ├── layout/        # Shell layout components
│   │   │   └── loader/        # Module federation loader
│   │   ├── routing/           # Cross-domain routing
│   │   │   ├── guards/        # Route guards
│   │   │   ├── resolvers/     # Route resolvers
│   │   │   └── middleware/    # Route middleware
│   │   ├── state/             # Global state management
│   │   │   ├── store/         # Global store
│   │   │   ├── reducers/      # Global reducers
│   │   │   └── middleware/    # State middleware
│   │   └── themes/            # UI themes & design system
│   │       ├── tokens/        # Design tokens
│   │       ├── components/    # Shared UI components
│   │       └── styles/        # Global styles
│   │
│   ├── mobile-app/            # Mobile platform
│   │   ├── navigation/        # Mobile navigation
│   │   ├── components/        # Mobile-specific components
│   │   └── services/          # Mobile services
│   │
│   ├── desktop-app/           # Desktop platform
│   │   ├── windows/           # Desktop windows
│   │   ├── menus/             # Application menus
│   │   └── services/          # Desktop services
│   │
│   └── api-gateway/           # API aggregation layer
│       ├── routes/            # Gateway routes
│       ├── middleware/        # Gateway middleware
│       ├── transformers/      # Response transformers
│       └── policies/          # Gateway policies
│
├── deployments/               # Deployment configurations
│   ├── environments/          # Environment-specific configs
│   │   ├── development/
│   │   │   ├── docker-compose.yml
│   │   │   ├── env.yaml
│   │   │   └── secrets.yaml
│   │   ├── staging/
│   │   │   ├── kubernetes/
│   │   │   ├── terraform/
│   │   │   └── configs/
│   │   └── production/
│   │       ├── kubernetes/
│   │       ├── terraform/
│   │       └── configs/
│   ├── docker/                # Container definitions
│   │   ├── base/              # Base images
│   │   ├── services/          # Service-specific images
│   │   └── tools/             # Tool images
│   ├── kubernetes/            # K8s manifests
│   │   ├── namespaces/        # Namespace definitions
│   │   ├── services/          # Service manifests
│   │   ├── ingress/           # Ingress configurations
│   │   └── monitoring/        # Monitoring stack
│   ├── terraform/             # Infrastructure as code
│   │   ├── modules/           # Terraform modules
│   │   ├── environments/      # Environment-specific configs
│   │   └── providers/         # Provider configurations
│   └── pipelines/             # CI/CD pipeline definitions
│       ├── github/            # GitHub Actions
│       ├── gitlab/            # GitLab CI
│       ├── jenkins/           # Jenkins pipelines
│       └── azure/             # Azure DevOps
│
├── docs/                      # Documentation
│   ├── architecture/          # System architecture docs
│   │   ├── decisions/         # Architecture Decision Records
│   │   ├── diagrams/          # System diagrams
│   │   └── patterns/          # Design patterns
│   ├── domains/               # Domain-specific documentation
│   │   ├── user-management/   # Domain documentation
│   │   ├── order-processing/
│   │   └── payment-gateway/
│   ├── apis/                  # API documentation
│   │   ├── rest/              # REST API docs
│   │   ├── graphql/           # GraphQL docs
│   │   └── grpc/              # gRPC docs
│   ├── runbooks/              # Operational procedures
│   │   ├── deployment/        # Deployment procedures
│   │   ├── monitoring/        # Monitoring procedures
│   │   └── troubleshooting/   # Troubleshooting guides
│   └── onboarding/            # Team onboarding docs
│       ├── development/       # Development setup
│       ├── architecture/      # Architecture overview
│       └── workflows/         # Development workflows
│
├── tools/                     # Development & build tools
│   ├── build/                 # Build scripts & configurations
│   │   ├── webpack/           # Webpack configurations
│   │   ├── rollup/            # Rollup configurations
│   │   └── scripts/           # Build scripts
│   ├── testing/               # Testing frameworks & utilities
│   │   ├── frameworks/        # Testing frameworks
│   │   ├── utilities/         # Testing utilities
│   │   └── configs/           # Test configurations
│   ├── linting/               # Code quality tools
│   │   ├── eslint/            # ESLint configurations
│   │   ├── prettier/          # Prettier configurations
│   │   └── sonar/             # SonarQube configurations
│   ├── generators/            # Scaffolding tools
│   │   ├── domain/            # Domain generators
│   │   ├── component/         # Component generators
│   │   └── service/           # Service generators
│   └── migration/             # Data migration tools
│       ├── scripts/           # Migration scripts
│       ├── validators/        # Migration validators
│       └── rollback/          # Rollback utilities
│
└── tests/                     # Cross-domain integration tests
    ├── integration/           # Inter-domain integration tests
    │   ├── user-order/        # User-Order integration
    │   ├── order-payment/     # Order-Payment integration
    │   └── cross-domain/      # Multi-domain scenarios
    ├── e2e/                   # End-to-end user journeys
    │   ├── user-flows/        # Complete user journeys
    │   ├── admin-flows/       # Admin user journeys
    │   └── api-flows/         # API integration flows
    ├── performance/           # Load & performance tests
    │   ├── load/              # Load testing
    │   ├── stress/            # Stress testing
    │   └── benchmarks/        # Performance benchmarks
    └── contract/              # Contract testing
        ├── consumer/          # Consumer contract tests
        ├── provider/          # Provider contract tests
        └── schemas/           # Contract schemas
```

**Advanced Team Ownership & Boundaries**:

```
Sophisticated Domain Ownership Matrix:
┌─────────────────────┬─────────────┬─────────────┬─────────────┬─────────────┐
│ Domain              │ Team A      │ Team B      │ Team C      │ Team D      │
│                     │ (3-5 devs)  │ (4-6 devs)  │ (2-4 devs)  │ (2-3 devs)  │
├─────────────────────┼─────────────┼─────────────┼─────────────┼─────────────┤
│ user-management/    │ ✅ Owner    │ 📖 Consumer │ 📖 Consumer │ 📖 Consumer │
│ - Authentication    │ ✅ Full     │ 🔌 API Only │ 🔌 API Only │ 🔌 API Only │
│ - User Profiles     │ ✅ Full     │ 📖 Read     │ 📖 Read     │ 📖 Read     │
│ - Permissions       │ ✅ Full     │ 🔌 API Only │ 🔌 API Only │ 🔌 API Only │
├─────────────────────┼─────────────┼─────────────┼─────────────┼─────────────┤
│ order-processing/   │ 📖 Consumer │ ✅ Owner    │ 📖 Consumer │ 📖 Consumer │
│ - Order Management  │ 🔌 API Only │ ✅ Full     │ 📖 Read     │ 📖 Read     │
│ - Inventory         │ 📖 Read     │ ✅ Full     │ 📖 Read     │ 📖 Read     │
│ - Fulfillment       │ 📖 Read     │ ✅ Full     │ 📖 Read     │ 🔌 API Only │
│ - Workflows         │ 📖 Read     │ ✅ Full     │ 🔌 API Only │ 🔌 API Only │
├─────────────────────┼─────────────┼─────────────┼─────────────┼─────────────┤
│ payment-gateway/    │ 📖 Consumer │ 📖 Consumer │ ✅ Owner    │ 📖 Consumer │
│ - Payment Processing│ 🔌 API Only │ 🔌 API Only │ ✅ Full     │ 📖 Read     │
│ - Security & Fraud  │ 📖 Read     │ 📖 Read     │ ✅ Full     │ 📖 Read     │
│ - Compliance        │ 📖 Read     │ 📖 Read     │ ✅ Full     │ 📖 Read     │
│ - Reconciliation    │ 📖 Read     │ 🔌 API Only │ ✅ Full     │ 📖 Read     │
├─────────────────────┼─────────────┼─────────────┼─────────────┼─────────────┤
│ notification-service│ 📖 Consumer │ 📖 Consumer │ 📖 Consumer │ ✅ Owner    │
│ - Email/SMS/Push    │ 🔌 API Only │ 🔌 API Only │ 🔌 API Only │ ✅ Full     │
│ - Templates         │ 📖 Read     │ 📖 Read     │ 📖 Read     │ ✅ Full     │
│ - Delivery Tracking │ 📖 Read     │ 📖 Read     │ 📖 Read     │ ✅ Full     │
│ - Analytics         │ 📖 Read     │ 📖 Read     │ 📖 Read     │ ✅ Full     │
│ order-processing/   │ 📖 Consumer │ ✅ Owner    │ 📖 Consumer │
│ payment-gateway/    │ 📖 Consumer │ 📖 Consumer │ ✅ Owner    │
│ shared-kernel/      │ 🤝 Shared   │ 🤝 Shared   │ 🤝 Shared   │
│ platforms/web-app/  │ 🎨 Frontend │ 🎨 Frontend │ 🎨 Frontend │
└─────────────────────┴─────────────┴─────────────┴─────────────┘

Legend:
✅ Owner: Full read/write access, responsible for maintenance
📖 Consumer: Read-only access, can use public contracts
🤝 Shared: Collaborative ownership with approval process
🎨 Frontend: Micro-frontend module ownership
```

**Distributed Development Benefits**:

1. **Team Isolation**: Each domain is owned by a specific team
2. **Parallel Development**: Teams can work independently without conflicts
3. **Clear Boundaries**: Well-defined contracts between domains
4. **Independent Deployment**: Each domain can be deployed separately
5. **Scalable Architecture**: Easy to add new domains and teams
6. **Reduced Coupling**: Minimal dependencies between domains
7. **Faster Development**: No waiting for other teams to complete work
8. **Better Testing**: Domain-specific test suites with clear ownership

## High-Level Design (HLD) Principles

### 1. Layered Architecture Pattern

**Universal 4-Layer Architecture**:

```
┌─────────────────────────────────────┐
│         Presentation Layer          │
│    (Controllers, Views, APIs)       │
├─────────────────────────────────────┤
│         Application Layer           │
│   (Use Cases, Handlers, Workflows)  │
├─────────────────────────────────────┤
│           Domain Layer              │
│  (Business Logic, Entities, Rules)  │
├─────────────────────────────────────┤
│        Infrastructure Layer         │
│  (Database, External APIs, Files)   │
└─────────────────────────────────────┘
```

**Layer Responsibilities**:

1. **Presentation Layer**:
   - Handle user input/output
   - Format responses
   - Route requests
   - Maximum 100 lines per controller/handler

2. **Application Layer**:
   - Orchestrate business operations
   - Handle use cases
   - Coordinate between layers
   - Maximum 150 lines per use case

3. **Domain Layer**:
   - Core business logic
   - Domain entities and rules
   - Business invariants
   - Maximum 200 lines per domain service

4. **Infrastructure Layer**:
   - External system integration
   - Data persistence
   - Third-party services
   - Maximum 150 lines per adapter

### 2. Microservices vs Modular Monolith Decision Tree

```
Project Size < 10 developers? ──→ Modular Monolith
│
├─ Team distributed globally? ──→ Microservices
│
├─ Different scaling requirements? ──→ Microservices
│
└─ Single deployment preferred? ──→ Modular Monolith
```

### 3. Data Flow Patterns

**Command Query Responsibility Segregation (CQRS)**:
```
Commands (Write) ──→ Command Handlers ──→ Domain ──→ Database
Queries (Read)   ──→ Query Handlers   ──→ Read Models
```

**Event-Driven Architecture**:
```
Action ──→ Event ──→ Event Handlers ──→ Side Effects
```

## Low-Level Design (LLD) Principles

### 1. Function Design Rules

**Function Signature Guidelines**:
```
✅ GOOD:
def calculate_tax(income: float, tax_rate: float) -> float
func ProcessOrder(order Order) (OrderResult, error)
public Money CalculateDiscount(Order order, Customer customer)

❌ BAD:
def process(data, flag, mode, options, config, debug)
func DoStuff(a, b, c, d, e, f, g, h interface{})
public Object HandleEverything(Object... params)
```

**Function Complexity Limits**:
- **Cyclomatic Complexity**: Maximum 10
- **Parameters**: Maximum 4 (use parameter objects for more)
- **Nested Levels**: Maximum 3 levels deep
- **Lines**: Maximum 50 lines

### 2. Class Design Patterns

**Composition Over Inheritance**:
```
✅ GOOD - Composition:
class EmailService {
    private validator: EmailValidator
    private sender: EmailSender
    private logger: Logger
}

❌ BAD - Deep Inheritance:
class BaseEmailServiceWithValidationAndLoggingAndSending
```

**Dependency Injection Pattern**:
```
// Constructor Injection (Universal Pattern)
class OrderService {
    constructor(
        paymentService: PaymentService,
        inventoryService: InventoryService,
        notificationService: NotificationService
    )
}
```

### 3. Error Handling Patterns

**Result/Either Pattern** (Language Agnostic):
```
// Instead of exceptions for business logic
Result<Order, ValidationError> validateOrder(OrderData data)
Either<Error, User> authenticateUser(Credentials creds)
Optional<Product> findProduct(ProductId id)
```

**Centralized Error Handling**:
```
// Global error handler
interface ErrorHandler {
    handle(error: Error, context: Context): Response
}
```

## Automatic Refactoring Rules

### 1. File Size Monitoring

**Implementation Checklist**:
- [ ] Set up automated line counting in CI/CD
- [ ] Fail builds when files exceed limits
- [ ] Generate refactoring suggestions
- [ ] Track file size trends over time

**Refactoring Triggers**:

1. **Large File Detection**:
   ```
   IF file_lines > MAX_LINES:
       TRIGGER: Extract classes/functions
       ACTION: Split by responsibility
   ```

2. **Complex Function Detection**:
   ```
   IF function_complexity > 10:
       TRIGGER: Break down function
       ACTION: Extract helper functions
   ```

3. **God Class Detection**:
   ```
   IF class_methods > 10 OR class_lines > 200:
       TRIGGER: Split class
       ACTION: Apply Single Responsibility
   ```

### 2. Refactoring Patterns

#### Extract Method Pattern
```
// Before: Large function
def process_order(order_data):
    # 100+ lines of mixed logic
    
// After: Extracted methods
def process_order(order_data):
    validated_order = validate_order(order_data)
    payment_result = process_payment(validated_order)
    inventory_result = update_inventory(validated_order)
    send_confirmation(validated_order, payment_result)
```

#### Extract Class Pattern
```
// Before: God class
class OrderManager:
    # 50+ methods handling everything

// After: Separated responsibilities
class OrderValidator
class OrderProcessor  
class OrderNotifier
class OrderRepository
```

#### Extract Service Pattern
```
// Before: Controller with business logic
class OrderController:
    def create_order(self, request):
        # 50+ lines of business logic

// After: Service layer
class OrderController:
    def create_order(self, request):
        return self.order_service.create_order(request.data)

class OrderService:
    def create_order(self, order_data):
        # Business logic here
```

### 3. Code Quality Metrics

**Automated Quality Gates**:

| Metric | Threshold | Action |
|--------|-----------|--------|
| File Lines | > Limit | Force refactor |
| Function Complexity | > 10 | Extract methods |
| Class Methods | > 10 | Split class |
| Import Count | > 15 | Review dependencies |
| Test Coverage | < 80% | Add tests |
| Duplication | > 5% | Extract common code |

## Language-Specific Adaptations

### Python Projects
```
project/
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   ├── services/
│   │   └── repositories/
│   ├── application/
│   │   ├── use_cases/
│   │   └── handlers/
│   ├── infrastructure/
│   │   ├── database/
│   │   └── external/
│   └── presentation/
│       ├── api/
│       └── cli/
├── tests/
├── requirements.txt
└── setup.py
```

### Java Projects
```
src/
├── main/
│   └── java/
│       └── com/company/project/
│           ├── domain/
│           ├── application/
│           ├── infrastructure/
│           └── presentation/
├── test/
└── resources/
```

### Go Projects
```
project/
├── cmd/                 # Main applications
├── internal/            # Private application code
│   ├── domain/
│   ├── application/
│   ├── infrastructure/
│   └── presentation/
├── pkg/                 # Public library code
├── api/                 # API definitions
└── web/                 # Web assets
```

### C# Projects
```
Solution/
├── Domain/
├── Application/
├── Infrastructure/
├── Presentation/
├── Tests/
└── Shared/
```

### Node.js Projects
```
src/
├── domain/
├── application/
├── infrastructure/
├── presentation/
└── shared/
```

## Testing Strategy (Universal)

### 1. Test Pyramid
```
    ┌─────────────┐
    │     E2E     │  ← Few, expensive
    ├─────────────┤
    │ Integration │  ← Some, moderate cost
    ├─────────────┤
    │    Unit     │  ← Many, cheap
    └─────────────┘
```

### 2. Test Organization
```
tests/
├── unit/
│   ├── domain/
│   ├── application/
│   └── infrastructure/
├── integration/
│   ├── api/
│   └── database/
└── e2e/
    ├── user_journeys/
    └── system_tests/
```

### 3. Test File Size Limits
- **Unit Test Files**: Maximum 300 lines
- **Integration Test Files**: Maximum 500 lines
- **Test Methods**: Maximum 50 lines each

## Documentation Standards

### 1. Code Documentation
```
/**
 * Processes customer orders with validation and payment
 * 
 * @param orderData - Raw order information from client
 * @param customerId - Unique customer identifier
 * @returns Promise<OrderResult> - Processing result with order ID
 * @throws ValidationError - When order data is invalid
 * @throws PaymentError - When payment processing fails
 */
```

### 2. Architecture Documentation
- **README.md**: Project overview and setup
- **ARCHITECTURE.md**: High-level system design
- **API.md**: API documentation
- **DEPLOYMENT.md**: Deployment instructions

### 3. Decision Records
```
docs/
├── architecture/
│   ├── ADR-001-database-choice.md
│   ├── ADR-002-authentication-strategy.md
│   └── ADR-003-caching-approach.md
└── runbooks/
    ├── deployment.md
    └── troubleshooting.md
```

## Performance & Scalability Principles

### 1. Universal Performance Rules
- **Database Queries**: N+1 query detection and prevention
- **Caching Strategy**: Multi-level caching (memory, distributed, CDN)
- **Async Processing**: Non-blocking operations for I/O
- **Resource Management**: Proper connection pooling and cleanup

### 2. Scalability Patterns
- **Horizontal Scaling**: Stateless service design
- **Vertical Scaling**: Resource optimization
- **Data Partitioning**: Sharding strategies
- **Load Distribution**: Load balancing patterns

## Security Principles (Universal)

### 1. Input Validation
```
// Always validate at boundaries
function processUserInput(input: unknown): ValidatedInput {
    return validator.validate(input, schema);
}
```

### 2. Authentication & Authorization
```
// Separate concerns
interface AuthService {
    authenticate(credentials): AuthResult
    authorize(user, resource, action): boolean
}
```

### 3. Data Protection
- **Encryption**: At rest and in transit
- **Secrets Management**: External secret stores
- **Audit Logging**: Security event tracking

## Implementation Checklist

### Project Initialization
- [ ] Set up proper directory structure
- [ ] Configure automated quality gates
- [ ] Implement file size monitoring
- [ ] Set up dependency injection container
- [ ] Configure logging and monitoring
- [ ] Establish error handling patterns
- [ ] Set up testing framework

### Development Process
- [ ] Enforce file size limits in CI/CD
- [ ] Implement automated refactoring suggestions
- [ ] Use static analysis tools
- [ ] Maintain test coverage above 80%
- [ ] Document architectural decisions
- [ ] Review code for SOLID principle violations

### Code Review Checklist
- [ ] Files respect size limits
- [ ] Single Responsibility Principle followed
- [ ] Proper separation of concerns
- [ ] Dependencies injected, not hardcoded
- [ ] Error handling implemented
- [ ] Tests cover critical paths
- [ ] Documentation updated

## Monitoring & Maintenance

### 1. Code Quality Metrics
```
// Automated tracking
- File size distribution
- Cyclomatic complexity trends
- Dependency coupling metrics
- Test coverage evolution
- Technical debt accumulation
```

### 2. Refactoring Indicators
```
// Red flags requiring immediate attention
- Files > size limits
- Functions > complexity threshold
- Classes with > 10 methods
- Modules with > 15 dependencies
- Test coverage < 80%
- Build time > 10 minutes
```

### 3. Continuous Improvement
- **Weekly**: Review quality metrics
- **Monthly**: Refactor largest files
- **Quarterly**: Architecture review
- **Annually**: Technology stack evaluation

## Conclusion

This universal knowledge base ensures AI agents create maintainable, scalable, and well-structured codebases regardless of programming language or framework. The core principles are:

1. **Strict File Size Limits** - Prevent monolithic code
2. **SOLID Principles** - Ensure clean architecture
3. **Layered Architecture** - Proper separation of concerns
4. **Automatic Refactoring** - Continuous code improvement
5. **Universal Patterns** - Language-agnostic best practices
6. **Quality Gates** - Automated enforcement
7. **Comprehensive Testing** - Reliable software delivery

By following these principles, AI agents will produce code that is:
- ✅ **Human-Readable**: Small, focused files
- ✅ **Maintainable**: Clear separation of concerns
- ✅ **Scalable**: Proper architectural patterns
- ✅ **Testable**: Comprehensive test coverage
- ✅ **Robust**: Proper error handling
- ✅ **Documented**: Clear intent and usage

These guidelines work across Python, Java, Go, C#, JavaScript, Rust, and any other programming language or framework.