# Power Development Guide

This document contains essential information for agentic coding agents working on the Power project.

## Project Overview

Power is a React-based solar power planner built with TypeScript, Vite, and Tailwind CSS. The planner features usage charting, solar panel impact visualisation, cost calculation and ROI projection.

## Build Commands

### Development

```bash
npm run dev              # Start development server on port 8080
npm run build            # Production build
npm run build:dev        # Development build
npm run preview          # Preview production build
```

### Quality Assurance

```bash
npm run lint             # Run ESLint
npm run test             # Run all tests (vitest run)
npm run test:watch       # Run tests in watch mode
```

### Single Test Execution

```bash
# Run a specific test file
npx vitest run src/utils/coordinateTransforms.test.ts

# Run tests matching a pattern
npx vitest run --grep "coordinateTransforms"
npx vitest run --grep "screenToWorld"

# Run with coverage for a specific file
npx vitest run src/utils/coordinateTransforms.test.ts --coverage
```

## Code Style Guidelines

### TypeScript Configuration

- **Strict Mode**: Disabled (`noImplicitAny: false`, `strictNullChecks: false`)
- **Path Aliases**: Use `@/` prefix for imports from `src/` directory
- **Module System**: ES modules (`"type": "module"`)
- **Unused Variables**: Disabled in linting rules

### Import Organization

```typescript
// 1. External libraries (sorted alphabetically)
import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

// 2. Internal modules (using @ alias)
import { Ship, ShipDirection } from "@/hooks/useGameTypes";
import { loadSavedGames } from "@/lib/savedGames";
```

### Component Patterns

#### Functional Components

```typescript
// Use explicit function declarations for components
export default function ComponentName({ prop1, prop2 }: ComponentProps) {
  // Component logic
  return <div>...</div>;
}

// Interface definitions above component
interface ComponentProps {
  prop1: string;
  prop2: number;
}
```

#### Custom Hooks

```typescript
// Custom hooks should be prefixed with "use"
export function useCustomHook(param: string): ReturnType {
  const [state, setState] = useState(initialValue);

  // Hook logic

  return state;
}
```

### File and Directory Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Shadcn/ui components
│   └── *.tsx           # Custom components
├── pages/              # Route-level components
├── hooks/              # Custom React hooks
├── lib/                # Utility functions and configurations (NO React imports - must work without React)
├── utils/              # Pure utility functions
└── test/               # Test setup and global test utilities
```

### Testing Patterns

#### Test File Naming

- Test files should be co-located with source files or in `__tests__/` directories
- Use `.test.ts` or `.spec.ts` suffixes
- Example: `coordinateTransforms.test.ts`

#### Test Structure

```typescript
import { describe, it, expect } from "vitest";
import { functionToTest } from './module';

describe('module name', () => {
  describe('functionToTest', () => {
    test('should do expected behavior', () => {
      // Arrange
      const input = { ... };

      // Act
      const result = functionToTest(input);

      // Assert
      expect(result).toEqual(expected);
    });
  });
});
```

### Naming Conventions

#### Variables and Functions

- **camelCase**: `const screenToWorld = () => {}`
- **Descriptive names**: `screenPosition`, `viewportData`, `hexCoordinates`

#### Types and Interfaces

- **PascalCase**: `interface MousePosition`, `type ShipDirection`
- **Use descriptive names**: `ViewPortData` not `ViewportData` (project uses this pattern)

#### Constants

- **UPPER_SNAKE_CASE**: `HEX_SIZE`, `DEFAULT_ZOOM`
- Export at module level: `export const HEX_SIZE = 32;`

### UI Component Patterns

#### Shadcn/ui Integration

- Import from `@/components/ui/` for shadcn components
- Use the composable patterns established by shadcn/ui
- Follow existing custom styling patterns (e.g., `brass-border`, `panel-shadow`)

#### Tailwind CSS Classes

- Use utility-first approach
- Consistent spacing and layout patterns
- Responsive design with mobile-first approach

### Error Handling

#### Validation and Safety

- Use Zod for runtime validation when handling external data
- Implement proper error boundaries for React components
- Validate props and state with TypeScript interfaces

## Development Workflow

### Before Committing

1. Run `npm run lint` - Fix any ESLint errors
2. Run `npm run test` - Ensure all tests pass
3. Test manually in development server
4. Check TypeScript compilation (no `tsc` errors)

### Code Review Guidelines

- Follow existing component patterns
- Maintain consistent naming conventions
- Add appropriate tests for new functionality
- Ensure proper TypeScript types are defined

## Technology Stack

### Core Technologies

- **React 18** with TypeScript
- **Vite** as build tool and dev server
- **Tailwind CSS** for styling
- **Vitest** for unit testing
- **React Router** for navigation
- **React Query** for state management
- **React Hook Form** with Zod validation

### UI Libraries

- **Shadcn/ui** for component library
- **Radix UI** primitives
- **Lucide React** for icons
- **Recharts** for data visualization

### Testing Setup

- **Vitest** as test runner
- **jsdom** environment for DOM testing
- **Testing Library** for React component testing
- Global test setup in `src/test/setup.ts`

## Important Notes

- Local storage is used for saving workspaces
