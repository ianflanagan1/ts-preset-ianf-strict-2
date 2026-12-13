import type { Linter } from 'eslint';

// The types of eslint.js, for projects that import it from node_modules, where TypeScript reads no JavaScript.
export declare function preset(tsconfigRootDir: string): Linter.Config[];
