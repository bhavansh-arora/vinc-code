'use client';
import { runPython, type PyResult } from '@/components/lessons/python';
import { checkBlocks, parseBlocks, type BlockRequire, type BoardRun } from '@/lib/blocks';
import { checkScript, type ScriptCheck } from '@/lib/vincscript';
import type { ChangeStep, Gem, OrderStep } from '@/lib/steps-kit';

export interface StepRun { passed: boolean; runs: BoardRun[]; out: string | null; message: string | null; line: number | null }
/** Runs a program for a build or change step in the right engine. */
export async function runStep(step: OrderStep | ChangeStep, code: string): Promise<StepRun> {
  if (step.lang === 'python') {
    const r: PyResult = await runPython(code, step.check!), board = step.check!.kind === 'vinc';
    return { passed: r.passed, runs: board ? r.runs : [], out: board && !r.stdout ? null : r.stdout, message: r.passed ? null : r.error ?? r.missing?.[0] ?? 'Not yet!', line: r.line };
  }
  try {
    const r = step.lang === 'blocks' ? checkBlocks({ kind: 'blocks', maps: step.maps, require: step.require as BlockRequire }, parseBlocks(code)) : checkScript({ kind: 'script', maps: step.maps, require: step.require as ScriptCheck['require'] }, code);
    return { passed: r.passed, runs: r.runs, out: null, message: r.passed ? null : r.runs.find(x => !x.ok)?.error ?? r.error ?? r.missing[0] ?? 'Not yet!', line: r.line };
  } catch (e) { return { passed: false, runs: [], out: null, message: e instanceof Error ? e.message : 'Not yet!', line: null }; }
}
export interface StepReply { right: boolean; xp: number; answer?: number | [number, number]; why?: string }
export async function sendStep(body: { id: string; step: Gem; answer?: unknown; code?: string; passed?: boolean; helped?: boolean }): Promise<StepReply | null> {
  try { const r = await fetch('/api/play/steps', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return r.ok ? await r.json() : null; } catch { return null; }
}
