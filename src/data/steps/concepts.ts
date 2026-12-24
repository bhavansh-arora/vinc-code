/** The one coding idea each level is mostly about. Daily practice uses this to bring back the ideas a student finds hard. */
import { LESSONS } from '../lessons';
import { ADVENTURE } from '../adventure';
import { BRIDGE } from '../bridge';

export type Concept = 'steps' | 'turns' | 'plan' | 'debug' | 'loops' | 'jump' | 'nested' | 'choose' | 'while' | 'logic' | 'print' | 'variables' | 'text' | 'maths' | 'input'
  | 'functions' | 'params' | 'return' | 'lists' | 'dicts' | 'events' | 'data';
export const CONCEPTS: Record<Concept, { name: string; icon: string; tip: string }> = {
  steps: { name: 'Steps in order', icon: '👣', tip: 'Point at each square and say the step aloud.' },
  turns: { name: 'Left and right turns', icon: '↪️', tip: 'Stand up and turn the way Vinc turns.' },
  plan: { name: 'Planning a path', icon: '🗺️', tip: 'Draw the path with a finger before you code it.' },
  debug: { name: 'Finding mistakes', icon: '🐞', tip: 'Run the program one line at a time and stop at the first surprise.' },
  loops: { name: 'Loops', icon: '🔁', tip: 'Find the part that repeats, then count how many times.' },
  jump: { name: 'Jumps', icon: '🦘', tip: 'A jump lands two squares ahead.' },
  nested: { name: 'Loops inside loops', icon: '🌀', tip: 'The inside loop finishes completely every time the outside loop goes round.' },
  choose: { name: 'Choosing with if', icon: '🔀', tip: 'Ask the question first. Only one path runs.' },
  while: { name: 'while loops', icon: '⏳', tip: 'Check the question again after every turn of the loop.' },
  logic: { name: 'and, or, not', icon: '⚖️', tip: '`and` needs both. `or` needs only one.' },
  print: { name: 'Printing', icon: '🖨️', tip: 'Every print starts a new line.' },
  variables: { name: 'Variables', icon: '📦', tip: 'Write down each box and change its value as you read.' },
  text: { name: 'Text and numbers', icon: '🔤', tip: 'Anything in quotes is text, even "5".' },
  maths: { name: 'Sharing and left over', icon: '➗', tip: '`//` gives full groups. `%` gives what is left.' },
  input: { name: 'Asking questions', icon: '❓', tip: 'input() always gives text. Use int() for a number.' },
  functions: { name: 'Functions', icon: '🧑‍🍳', tip: 'def writes the recipe. Calling it does the cooking.' },
  params: { name: 'Values for functions', icon: '🎛️', tip: 'Match each value to its name, from left to right.' },
  return: { name: 'Return values', icon: '↩️', tip: 'return hands a value back. print only shows it.' },
  lists: { name: 'Lists', icon: '📋', tip: 'The first item is number 0.' },
  dicts: { name: 'Dictionaries', icon: '📖', tip: 'Look up the key to get its value.' },
  events: { name: 'Events', icon: '⚡', tip: 'Ask: what happened, and which code runs then?' },
  data: { name: 'Data and AI', icon: '🤖', tip: 'Follow one example through the program.' }
};
export const CONCEPT_LIST = Object.keys(CONCEPTS) as Concept[];

const OF = new Map<string, Concept>();
const tag = (c: Concept, ids: string) => ids.split(' ').forEach(id => OF.set(id, c));
tag('steps', '3-L1 3-L2 3-L7 adv-1-1 adv-1-2 br-1');
tag('turns', '3-L3 3-L4 3-L11 adv-1-3 adv-1-4 adv-1-7 br-2 br-3');
tag('plan', '3-L6 3-L8 3-L10 3-L12 adv-1-5 adv-1-8');
tag('loops', '4-L1 4-L2 4-L3 4-L4 4-L6 4-L12 adv-2-1 adv-2-2 adv-2-3 adv-2-4 br-4 br-5 br-7 6-L3');
tag('jump', '4-L7 4-L8 adv-2-6 br-6 br-8');
tag('nested', '4-L10 4-L11 adv-2-7 adv-2-8');
tag('choose', '5-L1 5-L2 5-L7 5-L11 adv-3-2 adv-3-3 adv-3-7 6-L8 6-L12');
tag('while', '5-L3 5-L4 5-L5 5-L6 5-L10 5-L12 adv-3-1 adv-3-5 adv-3-6 adv-3-8 6-L9 6-L10');
tag('logic', '5-L8'); tag('print', '6-L1'); tag('variables', '6-L2'); tag('text', '6-L4'); tag('maths', '6-L5'); tag('input', '6-L7');
tag('functions', '7-L1 7-L2 7-L5 7-L7 7-L12 adv-4-1 adv-4-2 adv-4-5 adv-4-6 adv-4-8');
tag('params', '7-L3 7-L6 7-L8 7-L9 7-L11 adv-4-3 adv-4-7'); tag('return', '7-L4 7-L10');
tag('lists', '8-L1 8-L2 8-L3 8-L5 8-L12'); tag('dicts', '8-L6 8-L11'); tag('events', '8-L7'); tag('data', '8-L8 8-L9');
tag('debug', [...LESSONS.filter(l => l.type === 'Catch Glitch').map(l => l.id), ...ADVENTURE.filter(l => l.debug).map(l => l.id)].join(' '));
export const conceptOf = (id: string): Concept | undefined => OF.get(id);
export const ALL_STEP_LEVELS = [...LESSONS, ...ADVENTURE, ...BRIDGE].map(l => l.id);
