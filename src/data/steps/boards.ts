/**
 * "Change this program" for every level played on a board: the old program no longer fits, so the student edits it.
 * Rows of a board are separated by "/", several boards by ";". `npm run check:steps` proves that each new solution
 * works and that the level's own solution does not. PREDICT overrides the program shown in the predict step
 * (by default that is the level's starter, which never gives the answer away).
 */
export interface BoardChange { say: string; maps: string[][]; sol: string; events?: string[][]; outputs?: string[]; uses?: string[] }
const M = (s: string) => s.split(';').map(b => b.trim().split('/'));
const C = (say: string, maps: string, sol: string, more: Partial<BoardChange> = {}): BoardChange => ({ say, maps: M(maps), sol: sol.replace(/\|/g, '\n'), ...more });

export const BOARD_CHANGES: Record<string, BoardChange> = {
  /* Class 3 · blocks */
  '3-L1': C('The spark rolled one square further. Change your blocks to reach it.', '...../>...*/.....', 'step()|step()|step()|step()'),
  '3-L2': C('The sparks moved apart. Collect both.', '....../>*...*/......', 'step()|step()|step()|step()|step()'),
  '3-L3': C('Now the spark is below Vinc. Which way must Vinc turn?', '>.../..../*...', 'turnRight()|step()|step()'),
  '3-L4': C('The spark went up! Change one block.', '..*/.../>..', 'step()|step()|turnLeft()|step()|step()'),
  '3-L5': C('The spark moved. Walk further, then climb less.', '..../...*/>...', 'step()|step()|step()|turnLeft()|step()'),
  '3-L6': C('The way over the top is closed. Go under the crate.', '##../>#.*/....', 'turnRight()|step()|turnLeft()|step()|step()|turnLeft()|step()|turnRight()|step()'),
  '3-L7': C('The sparks go down first now, then along.', '>.../*.../*.**', 'turnRight()|step()|step()|turnLeft()|step()|step()|step()'),
  '3-L8': C('The top spark moved closer. Make the path shorter.', '..*./..../.*../>...', 'step()|turnLeft()|step()|turnRight()|step()|turnLeft()|step()|step()'),
  '3-L9': C('Glitch pushed the crate right next to Vinc!', '>#../..../...*', 'turnRight()|step()|step()|turnLeft()|step()|step()|step()'),
  '3-L10': C('Two new rooms. One plan must still work in both.', '>#./.../..*;>../.#./*.*', 'turnRight()|step()|step()|turnLeft()|step()|step()'),
  '3-L11': C('Vinc starts in the other corner. Walk the other way round.', '*..*/..../..../*..^', 'step()|step()|step()|turnLeft()|step()|step()|step()|turnLeft()|step()|step()|step()'),
  '3-L12': C('The crates moved. Find the new way to both sparks.', '>#.../..#../#.*.*', 'turnRight()|step()|turnLeft()|step()|turnRight()|step()|turnLeft()|step()|step()|step()'),
  /* Class 4 · blocks with loops and jumps */
  '4-L1': C('The spark is closer now, with a crate behind it. Change one number.', '......../>....*#./........', 'repeat 5:|  step()'),
  '4-L2': C('The tower grew two floors. Change one number.', '.*./.../.*./.../.*./.../.../.^.', 'repeat 7:|  step()'),
  '4-L3': C('A smaller square, and Vinc walks it the other way round.', '*.*/.../>.*', 'repeat 4:|  step()|  step()|  turnLeft()'),
  '4-L4': C('These stairs go down.', '>.../.*../..*./...*', 'repeat 3:|  step()|  turnRight()|  step()|  turnLeft()'),
  '4-L5': C('The path has a corner now. Put a turn in the loop.', '>**/..*/..*', 'repeat 2:|  step()|  step()|  turnRight()'),
  '4-L6': C('One more crate, one more spark. How little can you change?', '........../>.#*.#*.#*', 'repeat 3:|  step()|  turnLeft()|  step()|  turnRight()|  step()|  step()|  turnRight()|  step()|  turnLeft()'),
  '4-L7': C('Two crates on this road.', '......./>..#.#*', 'step()|step()|jump()|jump()'),
  '4-L8': C('Now the crate comes first.', '........../>#.*#.*#.*', 'repeat 3:|  jump()|  step()'),
  '4-L9': C('Twice as many crates!', '........./>#*#*#*#*', 'repeat 4:|  jump()'),
  '4-L10': C('A smaller garden. Vinc starts at the bottom, so which way are the turns?', '*..*/..../..../>..*', 'repeat 4:|  repeat 3:|    step()|  turnLeft()'),
  '4-L11': C('The hurdles moved to the start of every side.', '>#..*/....#/...../#..../*..#*', 'repeat 4:|  jump()|  step()|  step()|  turnRight()'),
  '4-L12': C('Now the hurdle stairs go down.', '>#...../..*#.../....*#./......*/.......', 'repeat 3:|  jump()|  turnRight()|  step()|  turnLeft()'),
  /* Adventure 1 · steps and turns */
  'adv-1-1': C('The spark is closer, and a crate is behind it. Change the number.', '......./>..*#../.......', 'step(3)'),
  'adv-1-2': C('A longer road. Measure again.', '........../>........*/..........', 'step(9)'),
  'adv-1-3': C('Turn sooner, climb higher.', '...*../....../....../>.....', 'step(3)|turn_left()|step(3)'),
  'adv-1-4': C('The crate moved closer.', '>.#../...../.*...', 'step(1)|turn_right()|step(2)'),
  'adv-1-5': C('Now the zig zag goes up.', '.*..*./....../>.#...', 'step(1)|turn_left()|step(2)|turn_right()|step(3)'),
  'adv-1-6': C('A longer road before the crate.', '>.....#/......./.....*.', 'step(5)|turn_right()|step(2)'),
  'adv-1-7': C('There is a crate behind the first spark now. Fix both numbers.', '........./.#*.<...*/.........', 'step(2)|turn_left()|turn_left()|step(6)'),
  'adv-1-8': C('A new treasure map with three sparks.', '>...#./....#./...*.*/....../....../..*...', 'step(3)|turn_right()|step(2)|turn_left()|step(2)|turn_right()|step(3)|turn_right()|step(3)'),
  /* Adventure 2 · loops */
  'adv-2-1': C('The spark is further away.', '........./>.......*/.........', 'for i in range(8):|    step()'),
  'adv-2-2': C('A bigger pool to swim around.', '>...*/...../...../...../*...*', 'for i in range(4):|    step(4)|    turn_right()'),
  'adv-2-3': C('These stairs go down, and there is one more.', '>...../.*..../..*.../...*../....*./.....*', 'for i in range(5):|    step()|    turn_right()|    step()|    turn_left()'),
  'adv-2-4': C('The gaps are wider, and there are fewer sparks. Change two numbers.', '........../>..*..*..*', 'for i in range(3):|    step(3)'),
  'adv-2-5': C('More sparks, closer together.', '.........../>.*.*.*.*.*', 'for i in range(5):|    step(2)'),
  'adv-2-6': C('Now there is a free square before every crate.', '........../>.#*.#*.#*', 'for i in range(3):|    step()|    jump()'),
  'adv-2-7': C('Vinc starts at the bottom now. Which way are the turns?', '*...*/...../...../...../>...*', 'for side in range(4):|    for i in range(4):|        step()|    turn_left()'),
  'adv-2-8': C('A narrower garden: only 3 squares wide.', '>**/***/***/***/***', 'for i in range(2):|    step(2)|    turn_right()|    step()|    turn_right()|    step(2)|    turn_left()|    step()|    turn_left()|step(2)'),
  /* Adventure 3 · sensors */
  'adv-3-1': C('The spark is behind Vinc!', '*..>.;*.....>.', 'turn_left()|turn_left()|while not at_spark():|    step()'),
  'adv-3-2': C('There are two sparks on each road. Use sparks_left() to keep going until none are left.', '>.#*..*;>*.#.*', 'while sparks_left() > 0:|    if crate_ahead():|        jump()|    else:|        step()'),
  'adv-3-3': C('There are two sparks on each board now. Use sparks_left() so Vinc does not stop at the first one.', '>..*/..../*..*;>.*#/..../..*.', 'while sparks_left() > 0:|    if blocked():|        turn_right()|    else:|        step()'),
  'adv-3-4': C('A crate on every second square. Do not step: jump!', '>#.#*;>#.#.#*', 'while not at_spark():|    jump()'),
  'adv-3-5': C('Sparks on both sides. Reach the first one, turn around, then collect the rest.', '*..>.*;*.>...*', 'while not at_spark():|    step()|turn_left()|turn_left()|while sparks_left() > 0:|    step()'),
  'adv-3-6': C('The same spiral, upside down.', '..*../.###./...*./####./>....', 'while sparks_left() > 0:|    if blocked():|        turn_left()|    else:|        step()'),
  'adv-3-7': C('These crates stand at the edge, so a jump would land outside the board! Turn at them instead.', '>..#/..../..../*...;>.#/.../*..', 'while sparks_left() > 0:|    if blocked():|        turn_right()|    else:|        step()'),
  'adv-3-8': C('Below the wall there are two crates in a row, and no jump can help. Which way must Vinc turn now?', '*...*/...../>.#*./....#/....#;..*./#.../>#.*/...#/...#', 'while sparks_left() > 0:|    if crate_ahead():|        jump()|    elif blocked():|        turn_left()|    else:|        step()'),
  /* Adventure 4 · functions */
  'adv-4-1': C('Vinc starts somewhere else. The recipe is fine. Change how you use it.', '......../*....<.*/........', 'def turn_around():|    turn_left()|    turn_left()||step(5)|turn_around()|step(7)'),
  'adv-4-2': C('Four stairs, and they go down. Change the recipe.', '>..../.*.../..*../...*./....*', 'def stair():|    step()|    turn_right()|    step()|    turn_left()||for i in range(4):|    stair()'),
  'adv-4-3': C('A smaller spiral. Keep the recipe and change the numbers.', '>..*/*.*./..../*..*', 'def walk(n):|    step(n)|    turn_right()||walk(3)|walk(3)|walk(3)|walk(2)|walk(2)'),
  'adv-4-4': C('Vinc now walks to the left. Fix the recipe for these stairs.', '...</..*./.*../*...', 'def stair():|    step()|    turn_left()|    step()|    turn_right()||for i in range(3):|    stair()'),
  'adv-4-5': C('Longer sides with two hurdles each.', '>.#.#.*/......./#.....#/......./#.....#/......./*.#.#.*', 'def side():|    step()|    jump()|    jump()|    step()|    turn_right()||for i in range(4):|    side()'),
  'adv-4-6': C('The sparks are 3 squares away now.', '...*.../......./......./*..^..*/......./......./...*...', 'def turn_around():|    turn_left()|    turn_left()||def go_and_back():|    step(3)|    turn_around()|    step(3)|    turn_around()||for i in range(4):|    go_and_back()|    turn_right()'),
  'adv-4-7': C('A smaller garden: 4 squares wide.', '>***/****/****/****', 'def walk(n):|    step(n)|    turn_right()||walk(3)|n = 3|for i in range(3):|    walk(n)|    walk(n)|    n = n - 1'),
  'adv-4-8': C('Two crates in a row block the way down. Change one line of the recipe.', '*..#..*/......./>.#*.#./......#/......#;*...*/...../>#*../....#/....#', 'def move():|    if crate_ahead():|        jump()|    elif blocked():|        turn_left()|    else:|        step()||while sparks_left() > 0:|    move()'),
  /* Code Bridge */
  'br-1': C('The spark is one square further.', '....../>...*./......', 'step()|step()|step()|step()'),
  'br-2': C('Now the spark is below. Change one word.', '>.../..../..*.', 'step()|step()|turn_right()|step()|step()'),
  'br-3': C('The path goes up this time.', '..*./..../>.#.', 'step()|turn_left()|step()|step()|turn_right()|step()'),
  'br-4': C('Change one number to reach the spark.', '......./>..*#../.......', 'for i in range(3):|    step()'),
  'br-5': C('These stairs go down.', '>.../.*../..*./...*', 'for i in range(3):|    step()|    turn_right()|    step()|    turn_left()'),
  'br-6': C('Now there is a free square before every crate.', '......./>.#*.#*', 'for i in range(2):|    step()|    jump()'),
  'br-7': C('A smaller square, the other way round.', '*.*/.../>.*', 'for i in range(4):|    step()|    step()|    turn_left()'),
  'br-8': C('Now the free square comes first.', '>.#*/#.../...#/*#.*', 'for i in range(4):|    step()|    jump()|    turn_right()'),
  /* Python lessons on a board */
  '5-L1': C('Now Vinc must turn right when something is in the way.', '>..*/..../..../....;>#../..../..../*...', 'if blocked():|    turn_right()|step()|step()|step()'),
  '5-L2': C('The sparks swapped sides. Swap your turns.', '...../..#../*.^../.....;...../...../..^.*/.....', 'if blocked():|    turn_left()|else:|    turn_right()|step()|step()'),
  '5-L3': C('The spark is behind Vinc on every road.', '*.>;*....>', 'turn_left()|turn_left()|while not at_spark():|    step()'),
  '5-L4': C('A crate closes the upper path, so turning left goes round and round forever. Turn the other way.', '...../>..../#..../*....;..../>.../#.../..*.', 'while not at_spark():|    if blocked():|        turn_right()|    else:|        step()'),
  '5-L5': C('Another spark is hiding 2 squares to the right of the first one. Add code after the loop.', '..*.*/...../>..#.;.*.*/..../>.#.', 'while not at_spark():|    if blocked():|        turn_left()|    else:|        step()|turn_right()|step()|step()'),
  '5-L6': C('Two sparks on each road. Keep going while sparks_left() is more than 0.', '>*#.#*;>.#*.*', 'while sparks_left() > 0:|    if blocked():|        jump()|    else:|        step()'),
  '5-L7': C('Glitch painted the red tiles green! Green means turn left now.', '....../...b.*/....../....../>..g..;....../.*..g./....../>...g.', 'while not at_spark():|    if tile() == "green":|        turn_left()|    elif tile() == "blue":|        turn_right()|    step()'),
  '5-L9': C('Two sparks on each board. Do not stop at the first one.', '>..*/..../*...;>.*#./...../*....', 'while sparks_left() > 0:|    if blocked():|        turn_right()|    else:|        step()'),
  '5-L10': C('Two sparks in each maze. Do not stop at the first one.', '*...../#####./>..*..;*...#/###.#/>.*.#', 'while sparks_left() > 0:|    turn_right()|    while blocked():|        turn_left()|    step()'),
  '5-L11': C('Two crates in a row block the way up. Which turn must change?', '....#/....#/>.#../...../....*;...#/...#/>#../..../..*.', 'while not at_spark():|    if crate_ahead():|        jump()|    elif blocked():|        turn_right()|    else:|        step()'),
  '5-L12': C('The same kind of maze, with a new job: count every step, and print the number at the end.', '*...*./#####./>.*...;*...#/###.#/>..*#', 'steps = 0|while sparks_left() > 0:|    turn_right()|    while blocked():|        turn_left()|    step()|    steps = steps + 1|print(steps)', { outputs: ['12', '8'] }),
  '6-L10': C('Vinc must also walk home. Print There and back: and twice the number of steps.', '>..*;>.....*', 'steps = 0|while not at_spark():|    step()|    steps = steps + 1|print("There and back:", steps * 2)', { outputs: ['There and back: 6', 'There and back: 12'] }),
  '7-L2': C('Four stairs going down. Change your move, then the loop.', '>..../.*.../..*../...*./....*', 'def stair():|    step()|    turn_right()|    step()|    turn_left()||for i in range(4):|    stair()'),
  '7-L3': C('A new road: 4 along, then 3 down. Keep your walk(n).', '>..../...../...../....*', 'def walk(n):|    for i in range(n):|        step()||walk(4)|turn_right()|walk(3)'),
  '7-L5': C('Home is behind Vinc. Turn around before you call go_home().', '*..>;*.>.', 'def go_home():|    while not at_spark():|        step()||turn_left()|turn_left()|go_home()'),
  '7-L11': C('A smaller tour with four sparks. Keep walk(n).', '*..*/..../*.../..../>..*', 'def walk(n):|    for i in range(n):|        step()||walk(3)|turn_left()|walk(2)|turn_left()|walk(3)|turn_right()|walk(2)|turn_right()|walk(3)'),
  '8-L7': C('Give the remote a new key: "jump" makes Vinc jump.', '>#.*;..*/.../>#.', 'def on_key(key):|    if key == "up":|        step()|    elif key == "left":|        turn_left()|    elif key == "right":|        turn_right()|    elif key == "jump":|        jump()', { events: [['jump', 'up'], ['jump', 'left', 'up', 'up']] })
};

/** The program (and board) shown in the predict step, when the level's starter would not make a good question. */
export const PREDICT: Record<string, { code: string; map?: string[] }> = {
  'adv-3-7': { code: 'for i in range(3):\n    if crate_ahead():\n        jump()\n    else:\n        step()' },
  'adv-4-5': { code: 'def side():\n    step()\n    jump()\n\nside()\nturn_right()\nstep()' },
  'br-1': { code: 'step()\nstep()' }, 'br-2': { code: 'turn_left()\nstep()\nstep()' }, 'br-3': { code: 'step()\nturn_right()\nstep()' },
  'br-4': { code: 'for i in range(2):\n    step()' }, 'br-5': { code: 'step()\nturn_left()\nstep()\nstep()' }, 'br-6': { code: 'jump()\njump()' },
  'br-7': { code: 'step()\nstep()\nstep()\nturn_right()\nstep()' }, 'br-8': { code: 'jump()\nstep()\nturn_right()' },
  '5-L1': { code: 'if blocked():\n    turn_left()\nstep()', map: ['....', '....', '>#..'] },
  '5-L2': { code: 'if blocked():\n    turn_right()\nelse:\n    turn_left()\nstep()' },
  '5-L3': { code: 'while not at_spark():\n    step()\nstep()', map: ['......', '>..*..', '......'] },
  '5-L10': { code: 'turn_right()\nwhile blocked():\n    turn_left()\nstep()' },
  '5-L11': { code: 'while not at_spark():\n    step()', map: ['...*.', '...#.', '.....', '>....'] },
  '7-L2': { code: 'def stair():\n    step()\n    turn_left()\n    step()\n\nstair()' },
  '7-L11': { code: 'def walk(n):\n    for i in range(n):\n        step()\n\nwalk(2)\nturn_left()\nwalk(1)' }
};
