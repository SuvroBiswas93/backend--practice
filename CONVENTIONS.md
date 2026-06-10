# 📝 Naming Conventions

## Element-wise Conventions

| Element                 | Convention            | Example                               |
| ----------------------- | --------------------- | ------------------------------------- |
| **Folders**             | kebab-case            | `user-auth/`, `payment-service/`      |
| **Source Files**        | camelCase.js          | `userController.js`, `dbConfig.js`    |
| **Test Files**          | _.test.js / _.spec.js | `userController.test.js`              |
| **Classes/Components**  | PascalCase            | `UserService`, `HttpClient`           |
| **Functions/Variables** | camelCase             | `calculateTotal`, `isAuthenticated`   |
| **Constants**           | UPPER_SNAKE_CASE      | `MAX_RETRY_ATTEMPTS`, `API_VERSION`   |
| **Private/Internal**    | \_prefix or #         | `_formatDate`, `#cache`               |
| **Entry Files**         | index.js              | `src/routes/index.js` (barrel export) |

---

## 🚫 Avoid

- Spaces
- Special characters (`@`, `#`, `()`, `[]`)
- Mixed casing (`User_controller.js`)
- Version numbers or dates in filenames (`script_v2_final.js`)

## Import file

when importing files, use the following convention

| file             | path                   |
| ---------------- | ---------------------- |
| **@/**           | src/\*                 |
| **@lib/**        | src/lib/\*             |
| **@types/**      | src/types/\*           |
| **@utils/**      | src/app/utils/\*       |
| **@utils**       | src/app/utils/index\*  |
| **@config**      | src/app/config/index\* |
| **@modules/**    | src/app/modules/\*     |
| **@middleware/** | src/app/middleware/\*  |

## 📂 Final Project Structure

    HOTEL-BUILDER-BACKEND/
    ├── src/
    │   ├── app/                       # Main Application Logic
    │   │   ├── config/                # Environment, DB, logger, app config
    │   │   │   ├── index.ts
    │   │   │   └── database.ts
    │   │   │
    │   │   ├── emails/                # Email Templates & Services
    │   │   │   ── sendEmail.ts
    │   │   │
    │   │   ├── jobs/                  # Cron Jobs & Background Tasks
    │   │   │   ── index.ts
    │   │   │
    │   │   ├── middleware/            # Global Middleware (Auth, Validation, Error)
    │   │   │   ├── auth.middleware.ts
    │   │   │   ├── error.middleware.ts
    │   │   │   └── validate.middleware.ts
    │   │   │
    │   │   └── modules/               # Feature Modules (Business Logic)
    │   │       ├── auth/              # Authentication Module
    │   │       │   ├── auth.controller.ts
    │   │       │   ├── auth.service.ts
    │   │       │   ├── auth.routes.ts
    │   │       │   ├── auth.validation.ts
    │   │       │   ├── auth.middleware.ts
    │   │       │   ├── auth.types.ts
    │   │       │   └── auth.swagger.ts
    │   │       │
    │   │       ├── user/              # User Module
    │   │       │   ├── user.controller.ts
    │   │       │   ├── user.service.ts
    │   │       │   ├── user.routes.ts
    │   │       │   ├── user.validation.ts
    │   │       │   ├── user.middleware.ts
    │   │       │   ├── user.types.ts
    │   │       │   └── user.swagger.ts
    │   │       │
    │   │       └── hotel/             # Hotel Module (Future)
    │   │           └── ...
    │   │
    │   ├── utils/                     # Shared Utilities
    │   │   ├── error.utils.ts
    │   │   ├── logger.utils.ts
    │   │   └── validation.utils.ts
    │   │
    │   ├── types/                     # Global TypeScript Definitions
    │   │   ├── express.d.ts
    │   │   └── global.types.ts
    │   │
    │   ├── lib/                       # Library Instances
    │   │   ├── prisma.ts
    │   │   └── redis.ts
    │   │
    │   ├── app.ts                     # Express App Setup
    │   └── server.ts                  # Server Listener
    │
    ├── tests/                         # Test Files
    ├── prisma/                        # Database Schema
    ├── scripts/                       # Build/Deploy Scripts
    ── .env
    ├── package.json
    └── tsconfig.json
