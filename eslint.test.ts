import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ESLint } from 'eslint';
import { afterAll, describe, expect, it } from 'vitest';
import { preset } from './eslint.js';

// Each test lints one module in a project of its own, a temporary directory with a tsconfig.json, since the
// type-checked rules need a file on disk that a project includes.
const project = mkdtempSync(path.join(tmpdir(), 'ts-preset-ianf-strict-2-'));
writeFileSync(
  path.join(project, 'tsconfig.json'),
  JSON.stringify({ compilerOptions: { strict: true, module: 'nodenext', target: 'es2024', noEmit: true }, include: ['*.ts'] }),
);

afterAll(() => {
  rmSync(project, { recursive: true, force: true });
});

const result = `
type Result<T, E> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };
export declare function parse(text: string): Result<number, 'bad'>;
`;

async function ruleIdsFor(name: string, code: string): Promise<ReadonlyArray<string | null>> {
  const file = path.join(project, `${name}.ts`);
  writeFileSync(file, code);
  const eslint = new ESLint({ cwd: project, overrideConfigFile: true, overrideConfig: preset(project) });
  const results = await eslint.lintFiles([file]);
  return results.flatMap((each) => each.messages.map((message) => message.ruleId));
}

describe('the preset ESLint config', () => {
  it('reports a Result a caller drops', async () => {
    expect(await ruleIdsFor('dropped', `${result}parse('1');\n`)).toContain('ts-ianf-strict-baseline/no-unused-result');
  });

  it('lets no eslint-disable comment turn a rule off', async () => {
    const ruleIds = await ruleIdsFor(
      'disabled',
      `${result}// eslint-disable-next-line ts-ianf-strict-baseline/no-unused-result\nparse('1');\n`,
    );

    expect(ruleIds).toContain('ts-ianf-strict-baseline/no-unused-result');
  });

  it('reports a ts-expect-error comment, even with a description', async () => {
    const code = `// @ts-expect-error -- a reason\nexport const count: number = 'one';\n`;

    expect(await ruleIdsFor('expectError', code)).toContain('@typescript-eslint/ban-ts-comment');
  });

  it('reports a switch over a union that handles a variant in a default arm', async () => {
    const code = `export function name(kind: 'a' | 'b'): string {\n  switch (kind) {\n    case 'a':\n      return 'A';\n    default:\n      return 'other';\n  }\n}\n`;

    expect(await ruleIdsFor('defaultArm', code)).toContain('@typescript-eslint/switch-exhaustiveness-check');
  });

  it('allows an empty private constructor, which keeps a class with no fields to its factory method', async () => {
    const code = `export class Blank {\n  declare private readonly brand: never;\n\n  private constructor() {}\n\n  static create(): Blank {\n    return new Blank();\n  }\n}\n`;

    expect(await ruleIdsFor('privateConstructor', code)).not.toContain('@typescript-eslint/no-empty-function');
  });

  it('reports any other empty function', async () => {
    expect(await ruleIdsFor('emptyFunction', `export function nothing(): void {}\n`)).toContain('@typescript-eslint/no-empty-function');
  });
});
