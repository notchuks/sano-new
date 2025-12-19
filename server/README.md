<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

**Sano Healthcare API** - A production-ready, industry-standard NestJS REST API for a comprehensive healthcare management system. This application provides role-based access control with different user levels (Patient, Doctor, Admin), appointment scheduling, prescription management, and medical records tracking.

### Features

- 🔐 **Role-Based Access Control (RBAC)** - Patient, Doctor, and Admin roles with granular permissions
- 👥 **User Management** - Complete CRUD operations for user profiles
- 📅 **Appointment Scheduling** - Patients can book appointments, doctors can review and manage them
- 💊 **Prescription Management** - Doctors can prescribe medications with detailed instructions
- 📋 **Medical Records** - Comprehensive medical record management with vital signs, diagnoses, and treatment plans
- ✅ **Input Validation** - Class-validator DTOs with comprehensive validation
- 🛡️ **Error Handling** - Custom exception filters and error responses
- 📚 **API Documentation** - Swagger/OpenAPI documentation at `/api/docs`
- 🧪 **Testing** - Unit and E2E tests for all modules
- 🗄️ **Database** - TypeORM with PostgreSQL for robust data persistence
- 🔒 **Authentication** - Better-auth integration for secure authentication

## Project setup

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- pnpm package manager

### Installation

```bash
# Install dependencies
$ pnpm install

# Create .env file from example
$ cp .env.example .env

# Update .env with your database credentials
```

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=sano_db

# Application Configuration
PORT=3000
NODE_ENV=development

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:4200

# Better Auth Configuration
BETTER_AUTH_SECRET=your-secret-key-here
BETTER_AUTH_URL=http://localhost:3000
```

## Compile and run the project

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## API Structure

### Modules

1. **Auth Module** (`/api/auth`)
   - Login endpoint
   - Better-auth integration

2. **Users Module** (`/api/users`)
   - User CRUD operations
   - Role management (Patient, Doctor, Admin)
   - Profile management

3. **Appointments Module** (`/api/appointments`)
   - Book appointments (Patients)
   - Review and manage appointments (Doctors)
   - Appointment status tracking
   - Upcoming appointments view

4. **Prescriptions Module** (`/api/prescriptions`)
   - Create prescriptions (Doctors)
   - View active prescriptions (Patients)
   - Prescription status management

5. **Medical Records Module** (`/api/medical-records`)
   - Create medical records (Doctors)
   - View patient medical history
   - Vital signs tracking
   - Lab results storage

### Role Permissions

**Patient:**
- View own profile
- Book appointments
- View own appointments
- View own prescriptions
- View own medical records

**Doctor:**
- View own profile
- View assigned appointments
- Update appointment status and notes
- Create prescriptions
- Create and update medical records
- View patient information

**Admin:**
- Full access to all resources
- User management
- System-wide data access

### API Documentation

Once the application is running, visit:
- **Swagger UI**: `http://localhost:3000/api/docs`

## Run tests

```bash
# unit tests
$ pnpm run test

# e2e tests
$ pnpm run test:e2e

# test coverage
$ pnpm run test:cov

# watch mode
$ pnpm run test:watch
```

## Database Migrations

The application uses TypeORM with synchronize enabled in development. For production, use migrations:

```bash
# Generate migration
$ pnpm run typeorm migration:generate -- -n MigrationName

# Run migrations
$ pnpm run typeorm migration:run

# Revert migration
$ pnpm run typeorm migration:revert
```

## Best Practices Implemented

- ✅ **SOLID Principles** - Single Responsibility, Dependency Injection
- ✅ **DRY** - Reusable common modules and utilities
- ✅ **Error Handling** - Custom exceptions and global exception filters
- ✅ **Input Validation** - DTO validation with class-validator
- ✅ **Security** - Password hashing, RBAC, authentication guards
- ✅ **Testing** - Unit tests and E2E tests
- ✅ **Documentation** - Swagger/OpenAPI documentation
- ✅ **Code Organization** - Modular structure following NestJS best practices
- ✅ **Type Safety** - Full TypeScript implementation

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ pnpm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
