
// Language IDs for Judge0
export const LANGUAGE_IDS = {
  python: 71,      // Python (3.8.1)
  javascript: 63,  // JavaScript (Node.js 12.14.0)
  java: 62,        // Java (OpenJDK 13.0.1)
  cpp: 54,         // C++ (GCC 9.2.0)
} as const;

export type SupportedLanguage = keyof typeof LANGUAGE_IDS;

interface Judge0Submission {
  source_code: string;
  language_id: number;
  stdin?: string;
  expected_output?: string;
}

interface Judge0Response {
  token: string;
}

interface Judge0Result {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  message: string | null;
  status: {
    id: number;
    description: string;
  };
  time: string;
  memory: number;
}

const WANDBOX_COMPILERS: Record<SupportedLanguage, string> = {
  python: 'cpython-3.12.16',
  javascript: 'nodejs-20.17.0',
  java: 'openjdk-jdk-21+35',
  cpp: 'gcc-13.2.0',
};

interface WandboxResult {
  status?: string;
  signal?: string;
  compiler_error?: string;
  program_output?: string;
  program_error?: string;
}

export class CodeRunnerUnavailableError extends Error {
  constructor() {
    super('The code runner is busy or unavailable right now. Please try again in a minute.');
    this.name = 'CodeRunnerUnavailableError';
  }
}

export function isSupportedLanguage(value: unknown): value is SupportedLanguage {
  return typeof value === 'string' && value in LANGUAGE_IDS;
}

// Free code runner (wandbox.org). Server-side only: API routes call it.
export async function runOnWandbox(code: string, language: SupportedLanguage, stdin: string): Promise<WandboxResult> {
  const compiler = WANDBOX_COMPILERS[language];
  // Wandbox saves Java as prog.java, so a public top-level class won't compile.
  const source = language === 'java'
    ? code.replace(/\bpublic\s+((?:final\s+|abstract\s+)*)(class|interface|enum|record)\b/g, '$1$2')
    : code;

  // One retry: the free runner sometimes fails briefly under load.
  for (let attempt = 0; ; attempt++) {
    try {
      return await callWandbox(compiler, source, stdin);
    } catch (error) {
      if (!(error instanceof CodeRunnerUnavailableError) || attempt >= 1) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
}

// Messages Wandbox returns when its own sandbox is overloaded (not the user's fault).
const RUNNER_FAILURE = /OCI runtime error|Resource temporarily unavailable|crun:|runc:/i;

async function callWandbox(compiler: string, code: string, stdin: string): Promise<WandboxResult> {
  let response: Response;
  try {
    response = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ compiler, code, stdin }),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new CodeRunnerUnavailableError();
  }
  if (!response.ok) throw new CodeRunnerUnavailableError();

  let result: WandboxResult;
  try {
    result = (await response.json()) as WandboxResult;
  } catch {
    throw new CodeRunnerUnavailableError();
  }
  const runnerText = `${result.program_error ?? ''}\n${result.compiler_error ?? ''}`;
  if (RUNNER_FAILURE.test(runnerText) && !result.program_output) {
    throw new CodeRunnerUnavailableError();
  }
  return result;
}

export class Judge0Service {
  static async executeCode(
    code: string,
    language: SupportedLanguage,
    input?: string
  ): Promise<{
    output: string;
    error: string | null;
    executionTime: string;
    memory: number;
  }> {
    const languageId = LANGUAGE_IDS[language];
    
    if (!languageId) {
      throw new Error(`Unsupported language: ${language}`);
    }

    const submission: Judge0Submission = {
      source_code: code,
      language_id: languageId,
      stdin: input || '',
    };

    const started = Date.now();
    const result = await runOnWandbox(code, language, input || '');
    const elapsed = ((Date.now() - started) / 1000).toFixed(3);
    const error =
      result.compiler_error ||
      result.program_error ||
      (result.signal ? `Killed by signal ${result.signal}` : null) ||
      (result.status && result.status !== '0' ? `Exited with code ${result.status}` : null);

    return {
      output: result.program_output || '',
      error: error || null,
      executionTime: elapsed,
      memory: 0,
    };
  }

  static async testCode(
    code: string,
    language: SupportedLanguage,
    testCases: Array<{ input: string; expectedOutput: string }>
  ): Promise<{
    passed: number;
    total: number;
    results: Array<{
      input: string;
      expectedOutput: string;
      actualOutput: string;
      passed: boolean;
      error?: string;
      executionTime?: string;
      memory?: number;
    }>;
  }> {
    const normalize = (value: string) => value.trim().replace(/\r\n/g, '\n');
    type TestResult = {
      input: string;
      expectedOutput: string;
      actualOutput: string;
      passed: boolean;
      error?: string;
      executionTime?: string;
      memory?: number;
    };
    const results: TestResult[] = new Array(testCases.length);

    const runOne = async (index: number) => {
      const testCase = testCases[index];
      const result = await this.executeCode(code, language, testCase.input);
      // Output casing can differ across languages (e.g. Python `True` vs Java `true`).
      // First try exact match, then fall back to case-insensitive.
      const actual = normalize(result.output);
      const expected = normalize(testCase.expectedOutput);
      results[index] = {
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: result.output,
        passed: actual === expected || actual.toLowerCase() === expected.toLowerCase(),
        error: result.error || undefined,
        executionTime: result.executionTime,
        memory: result.memory,
      };
    };

    // Run up to 3 tests at a time: fast enough, gentle on the free runner.
    // If the runner itself is down, the error propagates so the user sees
    // "try again" instead of a list of failed tests.
    let next = 0;
    const worker = async () => {
      while (next < testCases.length) await runOne(next++);
    };
    await Promise.all(Array.from({ length: Math.min(3, testCases.length) }, worker));

    const passed = results.filter((r) => r.passed).length;
    return {
      passed,
      total: testCases.length,
      results,
    };
  }
}
