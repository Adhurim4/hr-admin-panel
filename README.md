# HR Admin Panel

Medical coverage and plan management system built with Angular 21.

## Features

**Coverage Codes**

- CRUD operations with status management
- Real-time search filtering
- Delete protection for codes in use
- Unique code validation

**Medical Plans**

- Full plan lifecycle management
- Employee and dependent coverage configuration
- Multiple contribution types (Ch. 44, Ch. 44-GSHP, Ch. 78, None)
- District dollar and percentage synchronization
- Assignment tracking with delete protection

**Business Logic**

- Waiver plan disables other options
- Self-insured sets district to 100%
- Contribution type controls field availability
- Inactive plans are read-only

## Technical Details

Built with standalone components, signals for state, OnPush detection, and reactive forms. Uses service-based stores with localStorage persistence and async validators for uniqueness checks. Tested with Vitest.

**Stack:** Angular 21, TypeScript 5.9, Material 21, RxJS 7.8

## Testing

```bash
npm test
```

Unit tests include component initialization, form validation, business rule verification, and event emission testing.
