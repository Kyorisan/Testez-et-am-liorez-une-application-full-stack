import { Provider } from '@angular/core';
import { TestBed, TestBedStatic } from '@angular/core/testing';

type CompilerOptions = Partial<{
  providers: Provider[];
  useJit: boolean;
  preserveWhitespaces: boolean;
}>;
export type ConfigureFn = (testBed: TestBedStatic) => void;

export const configureTests = (configure: ConfigureFn, compilerOptions: CompilerOptions = {}): Promise<TestBedStatic> => {
  const compilerConfig: CompilerOptions = {
    preserveWhitespaces: false,
    ...compilerOptions,
  };

  TestBed.configureCompiler(compilerConfig);

  configure(TestBed);

  return TestBed.compileComponents().then((): TestBedStatic => TestBed);
};
