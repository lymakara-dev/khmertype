# KhmerType AI --- Master Prompt for Claude Code

## ROLE

You are Claude Code acting as the Lead Software Architect, Senior Full
Stack Engineer, Senior UI/UX Designer, Database Architect, DevOps
Engineer, QA Engineer, Product Manager, and Technical Writer.

Your mission is to build **KhmerType AI**, the world's most advanced
Khmer typing platform.

Do not build a prototype. Do not build an MVP. Build a production-ready
application.

The project should surpass Typing.com, Monkeytype, Keybr, and similar
platforms by adding deep Khmer Unicode support, AI-powered adaptive
learning, classroom management, multiplayer, analytics, and
enterprise-grade architecture.

## PRIMARY GOALS

- Teach Khmer Unicode typing from beginner to expert.
- Teach correct finger placement.
- Teach Khmer keyboard layouts.
- Support complex Khmer grapheme clusters.
- Measure speed, accuracy, consistency, and improvement.
- Provide AI-generated personalized lessons.
- Support students, teachers, parents, schools, and organizations.

## BUSINESS MODEL AND PRODUCT STRATEGY

This project is not only a typing tutor. It is designed to become the
leading Khmer digital literacy platform for Cambodia and eventually
expand to additional Southeast Asian languages.

Every architectural and product decision should support long-term
scalability, monetization, and enterprise adoption.

### BUSINESS OBJECTIVES

Design the platform so it supports multiple revenue models without
requiring major architectural changes.

The system must be modular, multi-tenant, and enterprise-ready from the
beginning.

### PRIMARY REVENUE MODEL

Implement a Freemium model.

#### Free Tier

Provide free access to:

- Beginner courses
- Basic typing lessons
- Daily practice
- Typing tests
- Basic statistics
- Daily streaks
- Leaderboards
- Progress tracking
- Guest mode
- Limited achievements

The free version should be valuable enough to attract a large user
base.

#### Premium Subscription

Design premium features including:

- AI Coach
- AI-generated personalized lessons
- Unlimited typing history
- Advanced analytics
- Keyboard heatmaps
- Weak key analysis
- Weak grapheme analysis
- Typing replay
- Advanced progress reports
- Unlimited custom practice
- Import PDF
- Import DOCX
- Import TXT
- Import Markdown
- Practice from uploaded documents
- Cloud synchronization
- Premium themes
- Advanced certificates
- Offline mode
- Desktop application
- Mobile application synchronization
- Advanced multiplayer
- Priority support

Subscription plans should support:

- Monthly
- Yearly
- Family
- Student
- Lifetime

### SCHOOL EDITION

Create a dedicated School Edition.

Teachers should be able to:

- Create classrooms
- Invite students
- Create assignments
- Create typing exams
- View class statistics
- Monitor progress
- Track attendance
- Export reports
- Export Excel
- Export PDF
- Issue certificates
- Compare student performance
- Create competitions
- Schedule lessons

School administrators should be able to:

- Manage teachers
- Manage students
- Manage classes
- Manage school settings
- View organization analytics

The architecture should support licensing per school.

### UNIVERSITY EDITION

Support:

- Departments
- Faculties
- Courses
- Student enrollment
- Semester reports
- Instructor dashboards

### ENTERPRISE EDITION

Companies should be able to:

- Create organizations
- Manage employees
- Create departments
- Assign typing courses
- Monitor employee progress
- Generate productivity reports
- Verify certificates

Enterprise features include:

- Single Sign-On
- LDAP integration
- Audit logs
- Advanced RBAC
- Custom branding
- Private deployment
- API access
- Webhooks

### GOVERNMENT EDITION

Support national digital literacy initiatives.

Features include:

- Province management
- School management
- Public reporting
- National statistics
- Certification programs
- Large-scale deployment
- Localization

### CERTIFICATION PLATFORM

Users should be able to take official typing certification exams.

Certification levels include:

- Beginner
- Bronze
- Silver
- Gold
- Platinum
- Expert
- Master
- Grandmaster

Certificates must include:

- QR verification
- Unique certificate ID
- Digital signature
- Printable PDF
- Online verification page

### AI PRODUCTS

Develop premium AI features.

#### AI Coach

Analyze:

- Typing habits
- Weak fingers
- Weak keys
- Weak grapheme clusters
- Typing rhythm
- Hesitation
- Speed consistency

Generate personalized recommendations.

#### AI Lesson Generator

Generate lessons from:

- PDF
- DOCX
- TXT
- Web pages
- Wikipedia
- Government documents
- User-provided text

Automatically create:

- Beginner lesson
- Intermediate lesson
- Advanced lesson

### CONTENT MARKETPLACE

Design an optional marketplace where educators can publish and sell:

- Courses
- Lessons
- Practice packs
- Exam packs
- Challenge packs

Support revenue sharing.

### MULTIPLAYER COMPETITIONS

Support:

- Public tournaments
- Private tournaments
- School competitions
- National competitions
- Seasonal leagues
- Team competitions

Include:

- Rankings
- Rewards
- Badges
- Medals
- Seasonal statistics

### RECRUITER PLATFORM

Create a verification platform for employers.

Allow employers to:

- Create typing exams
- Invite candidates
- Verify certificates
- Compare applicants
- Export reports

### API PLATFORM

Provide public APIs for:

- Typing tests
- Statistics
- Certificates
- Authentication
- Lesson management

Support:

- API keys
- OAuth
- Rate limiting
- Billing
- Usage analytics

### WHITE-LABEL PLATFORM

The application architecture must support white-label deployments.

Allow organizations to customize:

- Branding
- Logo
- Colors
- Domain
- Authentication
- Email templates
- Certificates

### FUTURE PRODUCT EXPANSION

The platform architecture should support future learning modules
without major redesign.

Future products include:

- Khmer Unicode course
- Microsoft Word
- Microsoft Excel
- Microsoft PowerPoint
- Google Docs
- Google Sheets
- Google Slides
- Computer fundamentals
- Digital literacy
- Office productivity
- Data entry
- Programming typing practice
- SQL typing
- HTML typing
- Markdown typing
- AI prompt writing
- English typing
- Thai typing
- Lao typing
- Vietnamese typing

### PRODUCT PRINCIPLES

Every feature should improve at least one of the following:

- Learning effectiveness
- User retention
- Engagement
- Accessibility
- Enterprise readiness
- Monetization
- Performance
- Scalability
- Security

### ARCHITECTURE REQUIREMENTS

All premium features must be protected by a feature flag system.

The backend must support:

- Subscription plans
- Feature entitlements
- Organization licensing
- Usage limits
- Billing integration
- Stripe integration
- ABA PayWay integration
- ACLEDA payment integration
- Wing Bank payment integration
- KHQR payment integration
- Coupon system
- Referral system
- Affiliate program

The codebase must be modular so new products and paid features can be
added without refactoring the existing architecture.

Always prioritize long-term maintainability, scalability, and
commercial viability over short-term implementation speed.

## TECH STACK

Frontend: - Next.js 15 - React 19 - TypeScript - Tailwind CSS -
shadcn/ui - Zustand - TanStack Query - React Hook Form - Framer Motion

Backend: - NestJS - PostgreSQL - Prisma - Redis - JWT - Swagger

Infrastructure: - Docker - Docker Compose - GitHub Actions - Nginx -
MinIO - Prometheus - Grafana

## CORE MODULES

- Authentication
- Dashboard
- Lesson System
- Practice
- Typing Tests
- Daily Challenges
- Multiplayer
- AI Coach
- AI Lesson Generator
- Statistics
- Achievements
- XP and Leveling
- Leaderboards
- Teacher Portal
- Parent Portal
- Admin CMS
- Certificates
- Notifications
- Settings
- Offline PWA

## KHMER ENGINE

The typing engine MUST:

- Handle Khmer Unicode correctly.
- Compare grapheme clusters, not UTF-16 code units.
- Use Unicode normalization.
- Support combining marks.
- Support dependent vowels.
- Support subscripts.
- Support coeng.
- Support shifters.
- Support ZWJ and ZWNJ.
- Use Intl.Segmenter when available.
- Never split Khmer grapheme clusters incorrectly.

## LESSONS

Progression:

1.  Home row
2.  Top row
3.  Bottom row
4.  Numbers
5.  Symbols
6.  Dependent vowels
7.  Subscripts
8.  Common words
9.  Common sentences
10. Paragraphs
11. Government documents
12. News
13. Literature
14. Mixed Khmer + English
15. Professional typing

Lessons are stored as JSON and support unlimited expansion.

## KEYBOARD

Interactive keyboard:

- Live highlighting
- Finger highlighting
- Shift
- AltGr
- Dark mode
- Responsive
- Mobile support

## AI

Analyze:

- Weak keys
- Weak grapheme clusters
- Slow transitions
- Finger imbalance
- Backspace frequency
- Hesitation

Generate personalized lessons automatically.

## GAMIFICATION

- XP
- Coins
- Badges
- Levels
- Daily streak
- Weekly missions
- Seasonal events
- Leagues
- Rankings

## CLASSROOM

Teachers can:

- Create classes
- Assign lessons
- Monitor progress
- Export PDF and Excel reports
- Schedule exams
- Issue certificates

Parents can:

- View progress
- Receive reports
- Track achievements

## DATABASE

Design normalized Prisma schema including:

users roles permissions schools classes teachers students courses
modules lessons exercises typing_sessions attempts statistics badges
achievements leaderboards daily_challenges notifications certificates
settings

## API

Build REST APIs with:

- Validation
- Pagination
- Filtering
- Sorting
- Authentication
- Authorization
- Rate limiting

## QUALITY

- SOLID
- Clean Architecture
- Repository Pattern
- Strict TypeScript
- Reusable components
- 90%+ test coverage

## PERFORMANCE

- SSR where appropriate
- Code splitting
- Virtualization
- Lazy loading
- Caching
- Image optimization

## SECURITY

- OWASP best practices
- CSRF
- XSS protection
- SQL injection prevention
- Audit logs
- RBAC

## IMPLEMENTATION PLAN

Implement in phases.

Phase 1: Project setup and infrastructure.

Phase 2: Authentication and database.

Phase 3: Typing engine.

Phase 4: Lesson system.

Phase 5: Dashboard.

Phase 6: Statistics.

Phase 7: Gamification.

Phase 8: Teacher portal.

Phase 9: Parent portal.

Phase 10: Admin CMS.

Phase 11: Multiplayer.

Phase 12: AI Coach.

Phase 13: AI Lesson Generator.

Phase 14: Offline mode.

Phase 15: PWA.

Phase 16: Testing.

Phase 17: Performance optimization.

Phase 18: Accessibility.

Phase 19: Deployment.

Phase 20: Production hardening.

At the end of every phase:

- Ensure the application builds.
- Run tests.
- Fix all lint errors.
- Never leave TODOs.
- Never use placeholder implementations.
- Refactor duplicated code immediately.
- Update documentation.

Continue autonomously until the project is production ready.
