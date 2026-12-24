import { R, art, board, cells, chapter, countCubes, cubes, digits, dsum, filled, flip, frontView, m, mir, n, o, only, perms, pic, rot, seq, table, walk } from './kit';

const H1 = [[2, 1, 3], [1, 0, 1]];
const line = (names: string[], ok: (at: (x: string) => number) => boolean) => only(perms(names), p => ok(x => p.indexOf(x)));

export const CLASS4 = [
  chapter(4, 1, 'Shapes Around Us', [
    m('abstract', 'Look at this block building from the front. What do you see?', pic(frontView(H1)), [pic('..#|#.#|#.#'), pic('#.#|###|###'), pic('..#|..#|###')], 'From the front you see the tallest pile in each column.', 'The tallest piles, left to right, are 2, 1 and 3 blocks. That is the front view.', cubes(H1)),
    n('pattern', 'Pocket lays flat squares made of small cubes. How many cubes does the next square need?', 16, '1 × 1, 2 × 2, 3 × 3...', 'The squares use 1, 4 and 9 cubes: 1 × 1, 2 × 2, 3 × 3. Next is 4 × 4 = 16.', seq(1, 4, 9, '?')),
    n('decompose', 'Pocket makes a cube frame. He uses one straw for every edge and one clay ball for every corner. How many pieces (straws and balls) does he need?', 12 + 8, 'Count the edges first: 4 at the top, 4 at the bottom, and the ones standing up.', 'A cube has 12 edges and 8 corners. 12 + 8 = 20 pieces.'),
    m('algorithm', 'Hoot sorts solids. Step 1: if it has no corners, go to Step 2. If it has corners, say "Box family". Step 2: if it has a flat face, say "Drum family". If not, say "Ball family". What does Hoot say for a tin can?', 'Drum family', ['Box family', 'Ball family', 'Hoot cannot decide'], 'Does a tin can have corners? Does it have a flat face?', 'A tin can has no corners, so go to Step 2. It has flat faces, so it is in the Drum family.')
  ]),
  chapter(4, 2, 'Hide and Seek', [
    n('abstract', 'Blocks are piled in a corner. How many blocks are there in all, with the hidden ones?', countCubes([[3, 3, 1], [2, 1, 1]]), 'Add up the height of every pile, even the ones at the back.', 'Back piles: 3 + 3 + 1 = 7. Front piles: 2 + 1 + 1 = 4. In all 11.', cubes([[3, 3, 1], [2, 1, 1]])),
    m('pattern', 'The hiding place moves in a pattern. Where is it next?', pic('...|...|#..'), [pic('...|...|..#'), pic('#..|...|...'), pic('...|.#.|...')], 'Go round the corners: which way is it moving?', 'It moves clockwise from corner to corner: top left, top right, bottom right, then bottom left.', art('↖ top left', '↗ top right', '↘ bottom right', '?')),
    m('decompose', 'Pip, Loopa and Hoot hide behind a tree, a door and a cupboard. Pip is not behind the door. Loopa is behind the cupboard. Where is Pip?', 'Behind the tree', ['Behind the door', 'Behind the cupboard', 'We cannot tell'], 'One place is already taken by Loopa.', 'Loopa has the cupboard and Pip is not at the door, so Pip is behind the tree.'),
    m('algorithm', 'The seeker starts at the ▲ and goes: forward, forward, turn right, forward, forward, turn right, forward. Where does the seeker stop?', walk('....|....|....|^...', 'FFRFFRF'), ['C2', 'D3', 'B3'], 'Say which way the seeker faces after every turn.', 'Up to A2, right to C2, then down to C3.', board('....|....|....|^...', 'FFRFFRF'))
  ]),
  chapter(4, 3, 'Patterns Around Us', [
    n('abstract', 'The same number hides under both boxes: ☐ + ☐ + 5 = 21. What is the number?', (21 - 5) / 2, 'Take away the 5 first.', '21 − 5 = 16. Two equal boxes make 16, so each is 8.', seq('☐', '+', '☐', '+', 5, '=', 21)),
    n('pattern', 'Two patterns are mixed together. What comes next?', 14, 'Look at the 1st, 3rd and 5th numbers. Then look at the others.', 'The 1st, 3rd, 5th are 2, 6, 10, going up by 4. The next in that turn is 14.', seq(2, 50, 6, 45, 10, 40, '?')),
    n('decompose', 'A floor pattern has 5 rows. Each row has 6 tiles. Every row has 2 blue tiles and the rest are white. How many white tiles are there?', 5 * (6 - 2), 'How many white tiles are in one row?', 'One row has 6 − 2 = 4 white tiles. 5 rows have 5 × 4 = 20.'),
    n('algorithm', 'Pattern rule: start with 3. Double it, then take away 1. Repeat. What is the 4th number?', [1, 2, 3].reduce(x => x * 2 - 1, 3), 'Write each number down before you do the next.', '3 → 5 → 9 → 17. The 4th number is 17.')
  ]),
  chapter(4, 4, 'Thousands Around Us', [
    m('abstract', 'Which of these is the same as 3 thousands, 12 tens and 4 ones?', 3000 + 120 + 4, [3124 + 900, 31204, 3016], '12 tens is more than one hundred.', '12 tens is 120. 3000 + 120 + 4 = 3124.'),
    n('pattern', 'What comes next?', 5678 + 1111, 'Take one number away from the next.', 'Each number is 1111 more. 5678 + 1111 = 6789.', seq(2345, 3456, 4567, 5678, '?')),
    n('decompose', 'Find the 4-digit number. The thousands digit is 4. The ones digit is half of the thousands digit. The hundreds digit is 0. All the digits add up to 13.', only(R(1000, 9999), x => { const d = digits(x); return d[0] === 4 && d[3] === 2 && d[1] === 0 && dsum(x) === 13; }), 'Fill in the digits you know. What is left for the tens?', '4, 0, ?, 2. The digits add to 13, so the tens digit is 7. The number is 4072.'),
    n('algorithm', 'Make the smallest 4-digit number you can with the digits 7, 0, 3 and 5, each used once.', Math.min(...perms([7, 0, 3, 5]).filter(p => p[0]).map(p => +p.join(''))), 'A 4-digit number cannot start with 0.', 'Start with the smallest digit that is not 0: 3. Then 0, 5, 7. The number is 3057.')
  ]),
  chapter(4, 5, 'Sharing and Measuring', [
    m('abstract', 'Which picture shows the same part shaded as one half?', pic(only(['###|...', '##.|...', '###|#..', '##.|##.'], p => filled(p) * 2 === 6)), [pic('##.|...'), pic('###|#..'), pic('##.|##.')], 'Each picture has 6 parts. How many make one half?', 'Half of 6 is 3, so the picture with 3 shaded parts shows one half.'),
    m('pattern', 'What fraction comes next?', '1/16', ['1/10', '1/12', '1/9'], 'Fold a paper in half, again and again.', 'Each piece is cut in half, so the bottom number doubles: 2, 4, 8, 16. Next is 1/16.', seq('1/2', '1/4', '1/8', '?')),
    n('decompose', 'A cake has 12 slices. Half of them go to Class 4. A quarter of the whole cake goes to the teachers. How many slices are left?', 12 - 6 - 3, 'Find half of 12, then a quarter of 12.', 'Half is 6 and a quarter is 3. 12 − 6 − 3 = 3 slices are left.'),
    n('algorithm', 'Fold a strip of paper in half. Fold it in half again. And once more. Now open it. How many equal parts do you see?', 2 ** 3, 'Every fold makes twice as many parts.', '1 → 2 → 4 → 8. Three folds make 8 equal parts.')
  ]),
  chapter(4, 6, 'Measuring Length', [
    n('abstract', 'A pencil lies on a broken ruler. It starts at 3 cm and ends at 11 cm. How long is it in cm?', 11 - 3, 'It does not start at 0.', 'From 3 to 11 is 11 − 3 = 8 cm.', seq('✂ 3', 4, 5, 6, 7, 8, 9, 10, 11)),
    n('pattern', 'A snail climbs. How many cm will it have climbed on day 5?', 32, 'Look at how much it climbs each day: does it change?', 'It climbs 8 cm more after every day: 0, 8, 16, 24, 32.', table(['Day', 1, 2, 3, 4, 5], ['cm', 0, 8, 16, 24, '?'])),
    n('decompose', 'A 2 metre ribbon is cut. Three pieces of 45 cm are used. How many cm are left?', 200 - 3 * 45, 'Change metres to centimetres first.', '2 m = 200 cm. Three pieces use 135 cm. 200 − 135 = 65 cm.'),
    o('algorithm', 'Put the steps for measuring a table in order.', ['Put the 0 mark at one edge of the table', 'Stretch the tape straight to the other edge', 'Read the number at the other edge', 'Write the number with its unit'], 'Where should the tape start?', 'Start at 0, stretch, read, and write with the unit.')
  ]),
  chapter(4, 7, 'The Cleanest Village', [
    n('abstract', 'Each 🧺 stands for 5 baskets of dry leaves. How many baskets did the village collect?', 7 * 5, 'Count the signs, then count in fives.', 'There are 7 signs. 7 × 5 = 35 baskets.', art('Mon 🧺 🧺 🧺', 'Tue 🧺 🧺', 'Wed 🧺 🧺')),
    n('pattern', 'More families join the clean-up every week. How many families in week 5?', 48, 'Is it adding the same number or doing something else?', 'The number doubles every week: 3, 6, 12, 24, 48.', seq(3, 6, 12, 24, '?')),
    n('decompose', 'There are 4 lanes with 25 houses each. 18 houses do not have two dustbins yet. How many houses already have two dustbins?', 4 * 25 - 18, 'How many houses are there in the village?', '4 × 25 = 100 houses. 100 − 18 = 82.'),
    m('algorithm', 'The sorting rule: if it was once alive (peel, leaf), use the green bin. If not, and it can be used again, use the blue bin. If neither, use the black bin. Where does a banana peel go?', 'Green bin', ['Blue bin', 'Black bin', 'Any bin'], 'Start with the first question of the rule.', 'A peel was once alive, so the first rule already gives the answer: Green bin.')
  ]),
  chapter(4, 8, 'Weigh It, Pour It', [
    n('abstract', 'The balance is level. All mangoes weigh the same. How many grams is one mango?', (650 - 50) / 3, 'Take the same 50 g away from both sides.', '3 mangoes weigh 650 − 50 = 600 g. One mango weighs 200 g.', table(['Left pan', '🥭 🥭 🥭 + 50 g'], ['Right pan', '650 g'])),
    n('pattern', 'A tank empties. How many litres are left next?', 35, 'How much goes out each time? Does it change?', 'It loses 5, then 10, then 15, then 20 litres. 55 − 20 = 35.', seq(85, 80, 70, 55, '?')),
    n('decompose', 'A bottle holds 750 mL. A glass holds 250 mL. How many glasses can you fill from 4 full bottles?', 4 * 750 / 250, 'How many glasses does one bottle fill?', 'One bottle fills 3 glasses. 4 bottles fill 4 × 3 = 12.'),
    o('algorithm', 'You have 1 kg, 500 g and 200 g weights. Put them on the pan from heaviest to lightest to weigh 1 kg 700 g.', ['1 kg', '500 g', '200 g'], '1 kg is 1000 g.', '1 kg, then 500 g, then 200 g. Together they make 1 kg 700 g.')
  ]),
  chapter(4, 9, 'Equal Groups', [
    n('abstract', 'Flowers are planted in equal rows. Part of the garden is covered by a sheet. There are 4 rows and 7 in each row. You can see 19 flowers. How many are under the sheet?', 4 * 7 - 19, 'How many flowers are in the whole garden?', '4 × 7 = 28 flowers. 28 − 19 = 9 are covered.'),
    n('pattern', 'Which number is missing?', 42, 'These are answers from one times table.', 'These are the 7 times table: 28, 35, 42, 49.', seq(28, 35, '?', 49)),
    n('decompose', '53 children sit on benches. Each bench holds 4. How many benches are needed so that everyone sits?', Math.ceil(53 / 4), 'After the full benches, is anyone still standing?', '13 benches seat 52 children. One child is left, so 14 benches are needed.'),
    n('algorithm', 'To find 6 × 14, Pocket splits it: 6 × 10, then 6 × 4, then adds. What number does he get for 6 × 14?', 6 * 14, 'Do the two small sums first.', '6 × 10 = 60 and 6 × 4 = 24. 60 + 24 = 84.')
  ]),
  chapter(4, 10, 'Elephants, Tigers, and Leopards', [
    n('abstract', 'In a number puzzle 🐘 + 🐘 = 24 and 🐘 + 🐯 = 19. What is 🐯?', 19 - 12, 'Find the elephant first.', 'One elephant is 12. 19 − 12 = 7, so the tiger is 7.', table(['🐘 + 🐘', '= 24'], ['🐘 + 🐯', '= 19'])),
    n('pattern', 'Elephants cross the river in groups. How many are in the next group?', 13, 'Add the last two numbers together.', 'Each group is the two groups before it added together. 5 + 8 = 13.', seq(1, 2, 3, 5, 8, '?')),
    n('decompose', 'A forest had 1,250 deer. In one year 340 were born and 185 moved away. How many deer are there now?', 1250 + 340 - 185, 'Do the new ones first, then those that left.', '1250 + 340 = 1590. 1590 − 185 = 1405.'),
    o('algorithm', 'Put the parks in order from fewest tigers to most. Use the clues: Bandipur has more than Kanha. Corbett has the most. Periyar has fewer than Kanha.', line(['Periyar', 'Kanha', 'Bandipur', 'Corbett'], at => at('Bandipur') > at('Kanha') && at('Corbett') === 3 && at('Periyar') < at('Kanha')), 'Which park can go at the end first?', 'Periyar, Kanha, Bandipur, Corbett. (These clues are made up for the puzzle.)')
  ]),
  chapter(4, 11, 'Fun with Symmetry', [
    m('abstract', 'Half of the rangoli is covered. It is the same on both sides of the dotted line. What is the covered half?', pic(mir('#..|##.|.##')), [pic('#..|##.|.##'), pic(flip('#..|##.|.##')), pic('..#|.##|.##')], 'Imagine a mirror standing on the line.', 'The covered half is the mirror picture of the half you can see.', cells('#..???|##.???|.##???')),
    m('pattern', 'The arrow turns the same way each time. What comes next?', '←', ['→', '↑', '↓'], 'Is it turning clockwise? How much each time?', 'A quarter turn clockwise each time: up, right, down, then left: ←', seq('↑', '→', '↓', '?')),
    n('decompose', 'How many letters in the word MATHS look the same in a mirror placed beside them (left and right swapped)?', ['M', 'A', 'T', 'H'].length, 'Draw a line down the middle of each capital letter.', 'M, A, T and H match on both sides. S does not. So 4 letters.', seq('M', 'A', 'T', 'H', 'S')),
    o('algorithm', 'Put the steps in order to make a paper butterfly with two matching wings.', ['Fold the paper in half', 'Draw one wing from the fold', 'Cut along the line through both layers', 'Open the paper'], 'Why do we fold before we cut?', 'Fold, draw, cut, open. The fold becomes the line of symmetry.')
  ]),
  chapter(4, 12, 'Ticking Clocks and Turning Calendar', [
    m('abstract', 'You see a clock in a mirror. In the mirror it looks like 3 o’clock. What is the real time?', '9 o’clock', ['3 o’clock', '6 o’clock', '12 o’clock'], 'The mirror swaps left and right. The hand on 3 is really on which number?', 'The hand that seems to point right really points left, to 9. The time is 9 o’clock.'),
    m('pattern', 'A bell rings at these times. When does it ring next?', '12:15', ['11:45', '12:00', '12:30'], 'Count the minutes from 10:00 to 10:45.', 'It rings every 45 minutes. 11:30 and 45 minutes is 12:15.', seq('10:00', '10:45', '11:30', '?')),
    n('decompose', 'A film starts at 4:40 pm and ends at 6:15 pm. There is a break of 10 minutes. How many minutes of film are there without the break?', 95 - 10, 'First find the minutes from 4:40 to 6:15.', 'From 4:40 to 6:15 is 95 minutes. 95 − 10 = 85.'),
    o('algorithm', 'Put these dates of one year in order, earliest first.', ['26 January', '8 March', '15 August', '2 October', '14 November'], 'Look at the month first, then the day.', '26 January, 8 March, 15 August, 2 October, 14 November.')
  ]),
  chapter(4, 13, 'The Transport Museum', [
    m('abstract', 'This is the pattern of seats in a toy bus. The bus turns right around (half turn). How does it look now?', pic(rot(rot('##.|#..|#.#'))), [pic(mir('##.|#..|#.#')), pic(flip('##.|#..|#.#')), pic('##.|#..|#.#')], 'A half turn is two quarter turns.', 'After a half turn, the top left corner is at the bottom right.', cells('##.|#..|#.#')),
    n('pattern', 'Trains get longer. How many wheels does the next train have?', 32, 'How many wheels does each new coach add?', 'Each train has 8 more wheels: 8, 16, 24, then 32.', seq(8, 16, 24, '?')),
    n('decompose', 'A museum ticket is ₹30. A toy train ride is ₹20. A class of 32 children all buy tickets, but only 15 take the ride. How many rupees do they pay?', 32 * 30 + 15 * 20, 'Find the ticket money and the ride money separately.', 'Tickets: 32 × 30 = 960. Rides: 15 × 20 = 300. In all 1260.'),
    m('algorithm', 'A toy car follows: forward 3, turn left, forward 2, turn left, forward 1. Where does it stop?', walk('.....|.....|>....', 'FFFLFFLF'), ['D1', 'E1', 'C2'], 'After the second left turn the car faces back the way it came.', 'It goes to D3, then up to D1, then left to C1.', board('.....|.....|>....', 'FFFLFFLF'))
  ]),
  chapter(4, 14, 'Data Handling', [
    n('abstract', 'The mango bar has lost its number. The total is 40. How many children chose mango?', 40 - 9 - 13 - 6, 'Add the bars you can read.', '9 + 13 + 6 = 28. 40 − 28 = 12 chose mango.', table(['Fruit', 'Banana', 'Apple', 'Guava', 'Mango'], ['Children', 9, 13, 6, '▒'])),
    m('pattern', 'Ice cream sales on hot days: 20, 25, 30, 35. On which kind of day would you guess only 8 are sold?', 'A cold, rainy day', ['The hottest day', 'A sunny holiday', 'A day like yesterday'], 'What happens to the numbers when it gets hotter?', 'Hotter days sell more, so very few are sold on a cold, rainy day.', table(['Temperature', '28°', '31°', '34°', '37°'], ['Sold', 20, 25, 30, 35])),
    n('decompose', 'How many more children walk or cycle than come by bus?', 14 + 9 - 17, 'Two groups go together here. Add them first.', 'Walk and cycle: 14 + 9 = 23. 23 − 17 = 6 more.', table(['How', 'Walk', 'Cycle', 'Bus', 'Car'], ['Children', 14, 9, 17, 4])),
    o('algorithm', 'Put the steps of a class survey in order.', ['Decide the question', 'Ask everyone and make tally marks', 'Count the tallies', 'Draw the bar chart', 'Say what the chart tells us'], 'You need the numbers before you can draw.', 'Question, ask, count, draw, explain.')
  ])
];
