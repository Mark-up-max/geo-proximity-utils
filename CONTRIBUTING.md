# Contributing

Thanks for taking the time to contribute!

## Getting started

```bash
git clone <repository-url>
cd geo-proximity-utils
npm install
```

## Scripts

| Command                 | Description                           |
| ----------------------- | ------------------------------------- |
| `npm run typecheck`     | Type-check without emitting.          |
| `npm run lint`          | Run ESLint.                           |
| `npm run lint:fix`      | Run ESLint with autofix.              |
| `npm run format`        | Format the codebase with Prettier.    |
| `npm run format:check`  | Check formatting.                     |
| `npm run test`          | Run the test suite once.              |
| `npm run test:watch`    | Run tests in watch mode.              |
| `npm run test:coverage` | Run tests with coverage thresholds.   |
| `npm run build`         | Build ESM, CJS and type declarations. |

## Guidelines

- Keep the library **zero-dependency** at runtime.
- Every new function must be typed, documented with JSDoc, and covered by tests.
- Validate inputs and throw explicit `TypeError` / `RangeError` errors.
- Never mutate caller-provided data.
- Update `README.md` and `CHANGELOG.md` with user-facing changes.
- Make sure `npm run lint && npm run typecheck && npm run test:coverage && npm run build` passes before opening a pull request.

## Pull requests

1. Fork the repository and create a feature branch.
2. Write tests for your change.
3. Keep commits focused and use clear messages.
4. Open a pull request describing the motivation and the change.

## License

By contributing, you agree that your contributions are licensed under the MIT
License.
