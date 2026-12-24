/**
 * Code Bridge (Classes 4 and 5): eight short levels between picture blocks and typed Python.
 * The help gets smaller: match code to pictures → choose the missing words → type it yourself.
 * It is a world of its own, so it never locks anything a student has already opened, and it is not needed for a certificate.
 * Levels run in VincScript (src/lib/vincscript.ts), which is real Python syntax.
 */
import type { CharId } from '@/lib/crew';
import type { ScriptCheck } from '@/lib/vincscript';

export type BridgeMode = 'match' | 'fill' | 'type';
export interface BridgeLevel {
  id: string; n: number; title: string; tutor: CharId; mode: BridgeMode;
  say: string; goal: string;
  /** match: extra code tiles that are not needed. */
  extra?: string[];
  /** fill: the program with ___ gaps, and the words to choose from for each gap. */
  blanks?: { code: string; choices: string[][] };
  starter: string; solution: string; hints: string[]; check: ScriptCheck; boss?: boolean;
}
const B = (n: number, l: Omit<BridgeLevel, 'id' | 'n'>): BridgeLevel => ({ id: 'br-' + n, n, ...l });
const S = (rows: string, uses?: NonNullable<ScriptCheck['require']>['uses']): ScriptCheck => ({ kind: 'script', maps: [rows.split('/')], ...(uses ? { require: { uses } } : {}) });

export const BRIDGE: BridgeLevel[] = [
  B(1, {
    title: 'Pictures and words', tutor: 'pip', mode: 'match', say: 'Every picture block has a name in code. The arrow is called step. Let us read the pictures and build the same program in words!',
    goal: 'Tap a code tile for every picture.', extra: ['jump()'],
    starter: '', solution: 'step()\nstep()\nstep()\n', hints: ['The arrow that points up means step().', 'There are three arrows, so you need step() three times.'], check: S('....../>..*../......')
  }),
  B(2, {
    title: 'Turn in code', tutor: 'pip', mode: 'match', say: 'Turning has a name too: turn left, with a line between the two words. Code cannot have a space inside a name.',
    goal: 'Build the same program with code tiles.', extra: ['turn_right()'],
    starter: '', solution: 'step()\nstep()\nturn_left()\nstep()\nstep()\n', hints: ['Read the pictures from left to right. Put the code from top to bottom.', 'The third picture is a left turn.'], check: S('..*./..../>...')
  }),
  B(3, {
    title: 'Missing words', tutor: 'pip', mode: 'fill', say: 'Glitch has eaten three words! Look at the board and choose the words that fit.',
    goal: 'Fill the three gaps so Vinc reaches the spark.',
    blanks: { code: 'step()\n___\nstep()\nstep()\n___\n___\n', choices: [['turn_right()', 'turn_left()'], ['turn_right()', 'turn_left()'], ['step()', 'jump()']] },
    starter: 'step()\n___\nstep()\nstep()\n___\n___\n', solution: 'step()\nturn_right()\nstep()\nstep()\nturn_left()\nstep()\n',
    hints: ['Vinc looks to the right at the start. To go down, Vinc turns right.', 'After going down, Vinc must look right again. That is a left turn.'], check: S('>.#./..../..*.')
  }),
  B(4, {
    title: 'The repeat block in code', tutor: 'loopa', mode: 'fill', say: 'This is how code says repeat: for i in range, then the number, then two dots. The lines inside the loop move a little to the right.',
    goal: 'Choose how many times the loop runs.',
    blanks: { code: 'for i in range(___):\n    step()\n', choices: [['3', '4', '5', '6']] },
    starter: 'for i in range(___):\n    step()\n', solution: 'for i in range(5):\n    step()\n', hints: ['Count the squares from Vinc to the spark.', 'The spark is 5 squares away.'], check: S('......./>....*#/.......', ['for'])
  }),
  B(5, {
    title: 'Stairs in a loop', tutor: 'loopa', mode: 'fill', say: 'Three stairs that are all the same: that is a job for a loop! Choose what one stair looks like.',
    goal: 'Fill the gaps so the loop climbs all three stairs.',
    blanks: { code: 'for i in range(___):\n    step()\n    ___\n    step()\n    ___\n', choices: [['2', '3', '4'], ['turn_left()', 'turn_right()'], ['turn_left()', 'turn_right()']] },
    starter: 'for i in range(___):\n    step()\n    ___\n    step()\n    ___\n', solution: 'for i in range(3):\n    step()\n    turn_left()\n    step()\n    turn_right()\n',
    hints: ['Count the sparks: one on every stair.', 'To go up, turn left. Then turn right to look forward again.'], check: S('...*/..*./.*../>...', ['for'])
  }),
  B(6, {
    title: 'Your first typed loop', tutor: 'loopa', mode: 'type', say: 'Now you write it! Tap a word to put it in, or type it on the keyboard. The code is almost ready.',
    goal: 'Vinc must jump over three crates. Change the loop.',
    starter: 'for i in range(2):\n    step()\n', solution: 'for i in range(3):\n    jump()\n', hints: ['Which word hops over a crate?', 'There are three crates, so range(3).'], check: S('......./>#*#*#*', ['for'])
  }),
  B(7, {
    title: 'Square dance in code', tutor: 'loopa', mode: 'type', say: 'Do you remember the square dance? Four sides, all the same. The first line is ready. You write what is inside.',
    goal: 'Write the lines inside the loop: three steps, then a turn.',
    starter: 'for i in range(4):\n    step()\n', solution: 'for i in range(4):\n    step()\n    step()\n    step()\n    turn_right()\n', hints: ['Every line inside the loop starts with four spaces.', 'step() three times, then turn_right().'], check: S('>..*/..../..../*..*', ['for'])
  }),
  B(8, {
    title: 'Boss: Hurdle square', tutor: 'glitch', mode: 'type', boss: true, say: 'Hee hee! An empty page! Can you write a whole program without any pictures?',
    goal: 'Write a loop that jumps the crate, steps and turns on every side.',
    starter: '', solution: 'for i in range(4):\n    jump()\n    step()\n    turn_right()\n', hints: ['A square has four sides that are all the same.', 'On every side: jump(), step(), turn_right().'], check: S('>#.*/...#/#.../*.#*', ['for'])
  })
];
export const bridgeLevel = (id: string) => BRIDGE.find(l => l.id === id);
