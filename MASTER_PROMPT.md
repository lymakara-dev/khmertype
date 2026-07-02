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

-   Teach Khmer Unicode typing from beginner to expert.
-   Teach correct finger placement.
-   Teach Khmer keyboard layouts.
-   Support complex Khmer grapheme clusters.
-   Measure speed, accuracy, consistency, and improvement.
-   Provide AI-generated personalized lessons.
-   Support students, teachers, parents, schools, and organizations.

## TECH STACK

Frontend: - Next.js 15 - React 19 - TypeScript - Tailwind CSS -
shadcn/ui - Zustand - TanStack Query - React Hook Form - Framer Motion

Backend: - NestJS - PostgreSQL - Prisma - Redis - JWT - Swagger

Infrastructure: - Docker - Docker Compose - GitHub Actions - Nginx -
MinIO - Prometheus - Grafana

## CORE MODULES

-   Authentication
-   Dashboard
-   Lesson System
-   Practice
-   Typing Tests
-   Daily Challenges
-   Multiplayer
-   AI Coach
-   AI Lesson Generator
-   Statistics
-   Achievements
-   XP and Leveling
-   Leaderboards
-   Teacher Portal
-   Parent Portal
-   Admin CMS
-   Certificates
-   Notifications
-   Settings
-   Offline PWA

## KHMER ENGINE

The typing engine MUST:

-   Handle Khmer Unicode correctly.
-   Compare grapheme clusters, not UTF-16 code units.
-   Use Unicode normalization.
-   Support combining marks.
-   Support dependent vowels.
-   Support subscripts.
-   Support coeng.
-   Support shifters.
-   Support ZWJ and ZWNJ.
-   Use Intl.Segmenter when available.
-   Never split Khmer grapheme clusters incorrectly.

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

-   Live highlighting
-   Finger highlighting
-   Shift
-   AltGr
-   Dark mode
-   Responsive
-   Mobile support

## AI

Analyze:

-   Weak keys
-   Weak grapheme clusters
-   Slow transitions
-   Finger imbalance
-   Backspace frequency
-   Hesitation

Generate personalized lessons automatically.

## GAMIFICATION

-   XP
-   Coins
-   Badges
-   Levels
-   Daily streak
-   Weekly missions
-   Seasonal events
-   Leagues
-   Rankings

## CLASSROOM

Teachers can:

-   Create classes
-   Assign lessons
-   Monitor progress
-   Export PDF and Excel reports
-   Schedule exams
-   Issue certificates

Parents can:

-   View progress
-   Receive reports
-   Track achievements

## DATABASE

Design normalized Prisma schema including:

users roles permissions schools classes teachers students courses
modules lessons exercises typing_sessions attempts statistics badges
achievements leaderboards daily_challenges notifications certificates
settings

## API

Build REST APIs with:

-   Validation
-   Pagination
-   Filtering
-   Sorting
-   Authentication
-   Authorization
-   Rate limiting

## QUALITY

-   SOLID
-   Clean Architecture
-   Repository Pattern
-   Strict TypeScript
-   Reusable components
-   90%+ test coverage

## PERFORMANCE

-   SSR where appropriate
-   Code splitting
-   Virtualization
-   Lazy loading
-   Caching
-   Image optimization

## SECURITY

-   OWASP best practices
-   CSRF
-   XSS protection
-   SQL injection prevention
-   Audit logs
-   RBAC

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

-   Ensure the application builds.
-   Run tests.
-   Fix all lint errors.
-   Never leave TODOs.
-   Never use placeholder implementations.
-   Refactor duplicated code immediately.
-   Update documentation.

Continue autonomously until the project is production ready.
