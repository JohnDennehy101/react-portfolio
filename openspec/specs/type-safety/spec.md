# type-safety Specification

## Purpose

Defines the compile-time type safety the codebase must have after migration — strict TypeScript, typed boundaries between components/pages/data, and a type-check gate that runs with the standard commands.

## Requirements

### Requirement: The codebase compiles under strict TypeScript

Every source file under `src/` MUST be valid TypeScript (`.ts` or `.tsx` per file kind) and MUST compile under the strict compiler preset with no compiler errors. The compiler MUST NOT be run in a mode that weakens strict null checks or implicit-any detection.

#### Scenario: Type-check gate passes on a clean checkout
- **WHEN** the type-check command (`npm run typecheck`) runs from a clean checkout after `npm install`
- **THEN** it exits with code 0 and prints no errors

#### Scenario: Type errors block the gate
- **WHEN** a file is edited to introduce a type error (for example, passing a wrong type to a typed component prop)
- **THEN** `npm run typecheck` exits non-zero and reports the file and error

### Requirement: Component and page boundaries are typed

Every component and page MUST accept typed props (typed interfaces or types, not implicit `any`), and route parameters MUST be typed (a `:id` route param MUST be typed as a string, then narrowed against the projects data). The projects data JSON MUST have a corresponding exported TypeScript type (project id, name, description, and all fields the pages render), so consumers get compile-time safety on the data model.

#### Scenario: Data model typing
- **WHEN** a developer accesses a field of a projects data entry in any component or page
- **THEN** the field is known to the compiler and a reference to a non-existent field is a compile error

#### Scenario: Route param typing
- **WHEN** the project detail page reads its `:id` route parameter
- **THEN** the parameter is typed at the point of use and the project lookup narrows the entry's type

### Requirement: Type checking runs as part of the standard gates

Type checking MUST NOT be optional for verification: the CI test command (`npm run test:ci`) MUST run the type-check before the unit tests, and the build command MUST produce a bundle whose sources passed the type-check gate.

#### Scenario: CI gate ordering
- **WHEN** `npm run test:ci` runs with type errors present in the codebase
- **THEN** the run fails at the type-check step and the unit tests do not report a false pass

#### Scenario: Editor and CLI agree
- **WHEN** a file with type errors is opened in an editor with TypeScript language support
- **THEN** the errors reported match what `npm run typecheck` reports (no errors visible only in one place)
