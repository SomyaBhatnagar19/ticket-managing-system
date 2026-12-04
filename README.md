
# Ticket Management System

A full-stack facility and issue-tracking ticket management system built using React, Material UI, Python, Django, Django REST Framework, PostgreSQL, Redis, and Celery.

The application supports end-to-end ticket lifecycle management across four distinct user roles:

- **Client**
- **Facility Manager**
- **Department Point of Contact (POC)**
- **Worker / Technician**

**GitHub Repository:** https://github.com/SomyaBhatnagar19/ticket-managing-system.git

---

## Table of Contents

1. [Key Features](#key-features)
2. [Technology Stack](#technology-stack)
3. [Prerequisites](#prerequisites)
4. [Setup and Run Instructions](#setup-and-run-instructions)
5. [Environment Variables](#environment-variables)
6. [Test Commands](#test-commands)
7. [User Roles and Workflow](#user-roles-and-workflow)
8. [Ticket Lifecycle](#ticket-lifecycle)
9. [Data Model and Database Design](#data-model-and-database-design)
10. [API Endpoints](#api-endpoints)
11. [Architecture and Engineering Decisions](#architecture-and-engineering-decisions)
12. [Query Optimization](#query-optimization)
13. [Celery and Redis Asynchronous Processing](#celery-and-redis-asynchronous-processing)
14. [Assumptions and Limitations](#assumptions-and-limitations)
15. [AWS Production Deployment Approach](#aws-production-deployment-approach)
16. [Time Spent and Future Improvements](#time-spent-and-future-improvements)
17. [AI-Assisted Development Disclosure](#ai-assisted-development-disclosure)

---

## 1. Key Features

- Role-based authentication and authorization.
- Ticket creation and end-to-end lifecycle management.
- Department reassignment and worker assignment.
- Ticket resolution and assessment workflows.
- Role-specific ticket visibility and permissions.
- Ticket filtering, sorting, and pagination.
- RESTful APIs using Django REST Framework.
- PostgreSQL relational database integration.
- Asynchronous background processing using Celery and Redis.
- Automated backend and frontend testing.
- Docker-based application deployment.
- Reproducible sample-data setup for all four user roles.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Material UI, JavaScript |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL |
| Asynchronous Processing | Celery |
| Message Broker | Redis |
| Containerization | Docker, Docker Compose |
| Testing | Django Test Framework, Frontend Testing |
| Version Control | Git, GitHub |

---

## 3. Prerequisites

The following tools are required:

- Docker
- Docker Compose (v2.0+)
- Git

Optional for local execution without Docker:

- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis 7+

---

## 4. Setup and Run Instructions

### 4.1 Clone the Repository

```bash
git clone https://github.com/SomyaBhatnagar19/ticket-managing-system.git

cd ticket-managing-system
```

### 4.2 Configure Environment Variables

Create the required environment configuration using the project's environment variable template.

Ensure the database, Django, and Redis connection settings are configured correctly.

Refer to the Environment Variables section for details.

### 4.3 Build and Start the Application

Run the following command from the project root:

```bash
docker compose up --build
```

This builds and starts the application services, including:

- React frontend
- Django backend
- PostgreSQL database
- Redis
- Celery worker

### 4.4 Apply Database Migrations

Open another terminal from the project root and execute:

```bash
docker compose exec web python manage.py migrate
```

This applies all database migrations and prepares the database schema.

### 4.5 Load Sample Data

Use the sample-data setup provided in the repository to populate the database.

The sample data covers:

- Client users
- Facility Manager users
- Department POC users
- Worker users
- Departments
- Facilities and properties
- Sample tickets and related records

This allows the application workflows to be tested without manually creating all the initial records.

### 4.6 Access the Application

Once all services are running, access the frontend through the configured frontend URL.

The backend API can be accessed through the configured Django server URL.

To verify running services:

```bash
docker compose ps
```

To view application logs:

```bash
docker compose logs -f
```

To view Celery worker logs:

```bash
docker compose logs -f celery
```

### 4.7 Stop the Application

```bash
docker compose down
```

To stop the application and remove its containers and associated volumes:

```bash
docker compose down -v
```

**Note:** Removing volumes also deletes persisted database data. Use this command only when a database reset is intended.

---

## 5. Environment Variables

The application requires environment configuration for the backend, database, and asynchronous processing services.

The main configuration categories include:

| Variable | Purpose |
|---|---|
| SECRET_KEY | Django application secret |
| DEBUG | Django debug configuration |
| ALLOWED_HOSTS | Permitted application hosts |
| DATABASE_URL / DB settings | PostgreSQL connection |
| REDIS_URL | Redis connection |
| CELERY_BROKER_URL | Celery message broker |
| CELERY_RESULT_BACKEND | Celery task result storage |
| CORS_ALLOWED_ORIGINS | Permitted frontend origins |

The actual variable names should follow the project's environment configuration.

**Security considerations:**

- Never commit `.env` files.
- Never expose database passwords or Django secret keys.
- Use separate environment configurations for development and production.
- Restrict CORS origins in production.

---

## 6. Test Commands

Automated tests cover important application functionality, including API behavior, role-based permissions, state transitions, asynchronous processing, and frontend interactions.

### 6.1 Backend Tests

Run Django backend tests:

```bash
docker compose exec web python manage.py test
```

The backend test coverage includes:

- API functionality.
- Role-based authorization.
- Ticket lifecycle state transitions.
- Permission enforcement.
- Celery task execution.
- Celery retry behavior.
- Handling of duplicate task execution.

### 6.2 Frontend Tests

Run the frontend test suite from the frontend directory:

```bash
cd frontend
npm test
```

The frontend test coverage includes application interactions and relevant UI behavior.

### 6.3 Celery Worker Verification

Check the Celery worker logs:

```bash
docker compose logs -f celery
```

Verify that the worker starts successfully and processes queued background tasks.

---

## 7. User Roles and Workflow

The application implements four distinct user roles with separate responsibilities and access permissions.

### 7.1 Client

The Client is responsible for reporting and tracking facility-related issues.

Permissions:

- Create tickets.
- View tickets associated with their account.
- Track ticket progress.
- Add comments to tickets.
- Review resolution information.
- Mark resolved tickets as closed.

### 7.2 Facility Manager

The Facility Manager oversees facility-level ticket management.

Permissions:

- View tickets associated with the relevant facility.
- Monitor ticket progress.
- Reassign tickets to appropriate departments.
- Coordinate ticket assignment and escalation.

### 7.3 Department POC

The Department POC manages tickets assigned to their department.

Permissions:

- View tickets belonging to their department.
- Review ticket details.
- Assign tickets to eligible workers within their department.
- Forward or reassign tickets to another department where permitted.
- Monitor worker assignments and ticket progress.

### 7.4 Worker / Technician

The Worker is responsible for handling assigned tickets.

Permissions:

- View only tickets assigned to them.
- Review issue descriptions and ticket details.
- Work on assigned tickets.
- Submit resolution assessments.
- Provide assessment outcomes.

### Role-Based Access Summary

| Functionality | Client | Facility Manager | Department POC | Worker |
|---|---|---|---|---|
| Create Ticket | Yes | No | No | No |
| View Relevant Tickets | Yes | Yes | Yes | Assigned Only |
| Assign Worker | No | No | Yes | No |
| Change Department | No | Yes | Yes | No |
| Submit Assessment | No | No | No | Yes |
| Close Ticket | Yes | No | No | No |
| Add Comments | Yes | Yes | Yes | Yes |

All permissions are enforced through backend authorization rather than relying exclusively on frontend visibility.

---

## 8. Ticket Lifecycle

The ticket lifecycle follows a structured workflow to ensure that issues are assigned, assessed, and resolved appropriately.

### Workflow

1. **Ticket Creation**

   The Client creates a ticket by providing the relevant facility, department, issue details, and description.

2. **Department Assignment**

   The ticket is routed to the appropriate department for handling.

3. **Worker Assignment**

   The Department POC assigns an eligible worker from their department.

4. **Worker Assessment**

   The assigned worker reviews the issue and submits an assessment.

5. **Resolution Review**

   The submitted assessment is processed according to the selected outcome.

6. **Client Closure**

   The Client reviews the resolution and completes the closure workflow.

### Assessment Outcomes

| Assessment | Description |
|---|---|
| FULLY_RESOLVED | The issue has been completely resolved. |
| PARTIALLY_RESOLVED | The issue has been partially resolved. |
| SUGGEST_CHANGE | Further action or a different approach is required. |

The backend controls the allowed state transitions to prevent unauthorized or invalid workflow operations.

---

## 9. Data Model and Database Design

PostgreSQL is used as the primary relational database.

The database is structured around the application's users, organizational hierarchy, facilities, and ticket lifecycle.

### Main Data Entities

- **User:** Stores user authentication details and role information.
- **Department:** Represents organizational departments and their associated users.
- **Facility / Property:** Represents the facilities where issues are reported.
- **Ticket:** Stores ticket information, ownership, assignment, department, and status.
- **Issue:** Represents the issue categories associated with reported tickets.
- **Floor:** Stores relevant facility floor information.
- **Comments:** Stores communication and updates associated with tickets.
- **Assessment:** Stores worker assessment and resolution information.

### Database Design Considerations

- Relational relationships maintain data consistency.
- Foreign keys establish associations between users, departments, facilities, and tickets.
- Role information supports access-control decisions.
- Ticket status tracks lifecycle progression.
- Database migrations provide version-controlled schema changes.
- Sample data enables reproducible testing across user roles.

The database design separates user information, organizational information, and ticket-related information to support maintainability and future extensions.

---

## 10. API Endpoints

The backend exposes RESTful APIs using Django REST Framework.

API operations are organized around authentication, ticket management, organizational data, and workflow actions.

### API Categories

| Category | Responsibility |
|---|---|
| Authentication | Login and authenticated user information |
| Tickets | Ticket creation, listing, retrieval, and updates |
| Worker Assignment | Assign eligible workers to tickets |
| Department Management | Retrieve and change department assignments |
| Assessment | Submit and retrieve worker assessments |
| Comments | Add and retrieve ticket comments |
| Facilities | Retrieve facility and property information |
| Departments | Retrieve department information |
| Workers | Retrieve eligible department workers |

### Representative Ticket Operations

```text
GET     /api/tickets/
POST    /api/tickets/
GET     /api/tickets/{id}/
POST    /api/tickets/{id}/assign_worker/
POST    /api/tickets/{id}/change_department/
POST    /api/tickets/{id}/submit_assessment/
POST    /api/tickets/{id}/resolve/
```

The exact action URLs and HTTP methods should be verified against the Django URL configuration.

### API Design Considerations

- RESTful resource-oriented endpoints.
- Authentication and role-based authorization.
- Server-side filtering and pagination.
- Input validation through serializers.
- Appropriate HTTP status codes.
- Consistent API response handling.
- Backend enforcement of ticket ownership and assignment rules.

---

## 11. Architecture and Engineering Decisions

The application follows a frontend-backend architecture with independent services for persistence and asynchronous processing.

### High-Level Architecture

```text
                 USER
                   |
                   v
            REACT FRONTEND
             MATERIAL UI
                   |
                   | HTTP / REST API
                   v
           DJANGO REST FRAMEWORK
                   |
             BUSINESS LOGIC
                   |
          +--------+--------+
          |                 |
          v                 v
      POSTGRESQL          REDIS
          |                 |
          |                 v
          |           CELERY WORKER
          |                 |
          +-----------------+
```

### Frontend Architecture

React provides the user interface and application interactions.

Material UI is used for consistent UI components and responsive layouts.

The frontend communicates with Django REST APIs for authentication, ticket operations, and workflow management.

### Backend Architecture

Django handles business logic, authentication, authorization, and database interactions.

Django REST Framework provides API endpoints, serializers, validation, and permission handling.

Business rules are enforced on the backend to ensure that users cannot perform actions outside their assigned roles.

### Database Architecture

PostgreSQL provides persistent relational storage.

The ORM manages database interactions and relationships between application entities.

### Containerization

Docker Compose orchestrates the application services and simplifies local setup.

It provides a reproducible development environment across different machines.

### Engineering Decisions

- Separate frontend and backend responsibilities.
- Centralize business rules in the backend.
- Enforce role-based access at the API level.
- Use relational database constraints and migrations.
- Use asynchronous processing for background operations.
- Keep application configuration outside source code.
- Use automated tests to validate critical workflows.

---

## 12. Query Optimization

Database query efficiency is important for maintaining application responsiveness as ticket records increase.

The implementation focuses on minimizing unnecessary database operations.

Key optimization considerations include:

### 12.1 Related Object Loading

Use Django ORM relationship-loading techniques where appropriate:

- `select_related()` for foreign-key and one-to-one relationships.
- `prefetch_related()` for many-to-many and reverse relationships.

This helps reduce unnecessary database queries when retrieving related ticket information.

### 12.2 Server-Side Pagination

Pagination is handled at the backend to avoid loading the entire ticket dataset into the frontend.

This improves response size and supports larger datasets.

### 12.3 Filtering and Sorting

Filtering and sorting are performed through backend querysets rather than relying solely on frontend processing.

This reduces unnecessary data transfer.

### 12.4 Database Indexing

Frequently queried fields can benefit from database indexes.

Potential indexing candidates include:

- Ticket status.
- Department.
- Assigned worker.
- Client.
- Facility.
- Creation timestamp.

Indexes should be selected based on actual query patterns and database performance.

### 12.5 Efficient Querysets

Querysets should retrieve only the necessary information and avoid repeated database access inside loops.

These practices help maintain predictable API performance as the dataset grows.

---

## 13. Celery and Redis Asynchronous Processing

Celery is used for background task execution, with Redis serving as the message broker.

This separates background processing from the main HTTP request-response lifecycle.

### Processing Flow

1. An application event triggers a background task.
2. The task is submitted to Redis through Celery.
3. Redis queues the task.
4. The Celery worker retrieves the task.
5. The worker executes the task asynchronously.
6. Failed tasks can be retried according to the configured retry policy.

### Why Celery and Redis?

- Avoid blocking application requests with longer-running operations.
- Improve responsiveness.
- Support asynchronous execution.
- Provide retry handling for transient failures.
- Separate background processing from web server responsibilities.

### Reliability Considerations

The background processing design considers:

- Task retries.
- Failure handling.
- Duplicate execution.
- Idempotent task behavior.
- Logging and monitoring.

Idempotency is important because distributed task systems may execute a task more than once under certain failure conditions.

Operations should therefore be designed to avoid unintended duplicate side effects.

---

## 14. Assumptions and Limitations

### Assumptions

- Each user has a defined application role.
- Users can perform only the operations permitted by their role.
- Workers are assigned to departments.
- Department POCs manage tickets belonging to their departments.
- Clients can track tickets associated with their accounts.
- Ticket status transitions are controlled by backend business logic.
- Sample data is provided to demonstrate the complete workflow.

### Limitations

- The application is currently designed as a take-home assignment and local Docker-based deployment.
- Production infrastructure and AWS deployment are proposed rather than part of the local execution setup.
- Email/SMS notification integrations and production monitoring can be extended in future iterations.
- Production-scale performance would require workload-specific benchmarking and infrastructure tuning.

---

## 15. AWS Production Deployment Approach

For production deployment, the application can be hosted using AWS managed infrastructure.

The proposed architecture separates application hosting, database persistence, background processing, and static asset delivery.

### Proposed AWS Architecture

```text
                  USERS
                    |
                    v
              ROUTE 53
                    |
                    v
             AWS CLOUDFRONT
                    |
              +-----+-----+
              |           |
              v           v
          S3 BUCKET    APPLICATION
          (FRONTEND)   LOAD BALANCER
                          |
                          v
                     ECS / FARGATE
                          |
                  +-------+-------+
                  |               |
                  v               v
             DJANGO API      CELERY WORKER
                  |               |
                  |               |
                  v               v
             RDS POSTGRESQL    ELASTICACHE
                  |             (REDIS)
                  |
                  v
              PERSISTENT
                STORAGE

              CLOUDWATCH
          LOGGING & MONITORING
```

### AWS Service Responsibilities

| AWS Service | Responsibility |
|---|---|
| Route 53 | DNS management |
| CloudFront | Content delivery |
| S3 | Frontend static hosting |
| Application Load Balancer | Traffic distribution |
| ECS / Fargate | Containerized backend and worker deployment |
| RDS PostgreSQL | Managed relational database |
| ElastiCache Redis | Managed Redis infrastructure |
| CloudWatch | Logging and monitoring |
| Secrets Manager | Secure application credentials |

### Deployment Strategy

1. Build frontend and backend Docker images.
2. Push container images to Amazon ECR.
3. Deploy Django API containers using ECS Fargate.
4. Deploy Celery workers as separate ECS services.
5. Configure Amazon RDS PostgreSQL.
6. Configure ElastiCache Redis.
7. Host frontend build assets in S3.
8. Configure CloudFront and Route 53.
9. Store secrets securely using AWS Secrets Manager.
10. Configure CloudWatch monitoring and application logs.

### Scalability and Reliability

- Scale backend containers independently.
- Scale Celery workers based on background task volume.
- Use managed PostgreSQL backups.
- Configure health checks and service recovery.
- Use HTTPS for secure communication.
- Monitor application errors, resource utilization, and task failures.

This architecture provides a foundation for scaling the application while keeping application services independently manageable.

---

## 16. Time Spent and Future Improvements

The assignment involved designing and implementing the application across frontend, backend, database, containerization, and asynchronous processing layers.

### Potential Future Improvements

- Real-time ticket updates using WebSockets.
- Email and SMS notifications.
- Advanced dashboard analytics.
- Audit logs for ticket status and assignment changes.
- Enhanced reporting and export functionality.
- CI/CD pipeline integration.
- Production monitoring and alerting.
- Performance benchmarking under concurrent workloads.
- Expanded integration and end-to-end test coverage.

---

## 17. AI-Assisted Development Disclosure

AI-assisted development tools were used during the development process to support:

- Understanding implementation approaches.
- Debugging and troubleshooting.
- Reviewing code structure and potential improvements.
- Exploring architecture and design alternatives.
- Improving documentation.

All implementation decisions, integration, debugging, and application validation were reviewed as part of the development process.

AI assistance was used as a development aid rather than a replacement for understanding or validating the application.

---

## Conclusion

The Ticket Management System demonstrates a complete full-stack workflow for facility issue management, covering role-based access control, ticket assignment, department coordination, worker assessment, and client closure.

The project combines React, Django REST Framework, PostgreSQL, Redis, Celery, and Docker to provide a modular and extensible application architecture.

The implementation emphasizes maintainability, authorization, structured workflows, asynchronous processing, and reproducible application setup.
