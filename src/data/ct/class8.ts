import { R, board, cells, chapter, digits, dsum, m, n, o, only, perms, seq, sum, table, walk } from './kit';

const line = (names: string[], ok: (at: (x: string) => number) => boolean) => only(perms(names), p => ok(x => p.indexOf(x)));

export const CLASS8 = [
  chapter(8, 1, 'A Square and a Cube', [
    n('abstract', 'A 3 × 3 × 3 cube is painted red on the outside and then cut into 27 small cubes. How many small cubes have exactly 2 red faces?', 12, 'Think of corners, edges, faces and the inside.', 'They sit in the middle of the edges. A cube has 12 edges, so 12.'),
    n('pattern', 'Look at the sums of cubes. What is 1³ + 2³ + 3³ + 4³ + 5³?', sum(R(1, 5).map(x => x ** 3)), '1, 9, 36, 100: these are squares of 1, 3, 6, 10.', 'The next one is 15 × 15 = 225.', seq('1³ = 1', '1³+2³ = 9', '…+3³ = 36', '…+4³ = 100', '?')),
    n('decompose', 'What is the smallest number you must multiply 72 by to get a perfect square?', only(R(1, 10), k => Number.isInteger(Math.sqrt(72 * k)) && !R(1, k - 1).some(j => Number.isInteger(Math.sqrt(72 * j)))), 'Split 72 into prime factors and look for one without a partner.', '72 = 2 × 2 × 2 × 3 × 3. One 2 has no partner. 72 × 2 = 144 = 12².'),
    n('algorithm', '100 lockers are closed. Student k changes every k-th locker, for k = 1 to 100. How many lockers are open at the end?', R(1, 100).filter(x => Number.isInteger(Math.sqrt(x))).length, 'A locker changed an odd number of times ends open.', 'Those are the square numbers up to 100: 1, 4, 9, ..., 100. There are 10.'),
    n('decompose', 'Find the 4-digit perfect square whose first two digits are the same and whose last two digits are the same.', only(R(32, 99).map(x => x * x), s => { const d = digits(s); return d[0] === d[1] && d[2] === d[3]; }), 'A number like aabb can always be divided by 11.', '88 × 88 = 7744.')
  ]),
  chapter(8, 2, 'Power Play', [
    n('abstract', 'A secret code uses powers of 2: ●○●● means 8 + 0 + 2 + 1. What number is ●●○●?', 0b1101, 'The places are worth 8, 4, 2 and 1.', '8 + 4 + 0 + 1 = 13.', table(['8', '4', '2', '1'], ['●', '●', '○', '●'])),
    n('pattern', 'The last digits of 7¹, 7², 7³, 7⁴, 7⁵ are 7, 9, 3, 1, 7. What is the last digit of 7²⁰²⁶?', Number(7n ** 2026n % 10n), 'The pattern repeats every 4 powers. What is left when you divide 2026 by 4?', '2026 ÷ 4 leaves 2, so it is the second in the pattern: 9.', seq(7, 9, 3, 1, 7, 9, '…')),
    n('decompose', 'Write 32 × 125 × 4 ÷ 8 as a power of 2 times a power of 5. The answer is 2ᵃ × 5ᵇ. What is a + b?', 5 + 2 - 3 + 3, '32 = 2⁵, 4 = 2², 8 = 2³, 125 = 5³.', 'a = 5 + 2 − 3 = 4 and b = 3. a + b = 7.'),
    n('algorithm', 'A message is sent like this: every minute, each person who has it tells 2 new people. At minute 0 one person knows it. How many know it after 5 minutes?', 3 ** 5, 'After one minute there are 3 people. What happens to the number each minute?', 'The number becomes 3 times as big each minute: 1, 3, 9, 27, 81, 243.'),
    o('algorithm', 'Put these in order, smallest first.', ['5²', '3³', '2⁵', '6²', '4³'], 'Work each one out.', '25, 27, 32, 36, 64.')
  ]),
  chapter(8, 3, 'A Story of Numbers', [
    n('abstract', 'In a base-5 counting system the places are worth 25, 5 and 1. What is the base-5 number 243 in our usual numbers?', 2 * 25 + 4 * 5 + 3, 'How many 25s, 5s and 1s?', '2 × 25 + 4 × 5 + 3 = 73.', table(['25', '5', '1'], [2, 4, 3])),
    m('pattern', 'What comes next?', 'XXV', ['XXVI', 'XXIV', 'XXX'], 'Turn the Roman numbers into our numbers.', '9, 13, 17, 21 go up by 4. Next is 25, which is XXV.', seq('IX', 'XIII', 'XVII', 'XXI', '?')),
    n('decompose', 'What year is MCMXLVII in our numbers?', 1947, 'Split it: M, CM, XL, VII.', '1000 + 900 + 40 + 7 = 1947, the year of Independence.'),
    o('algorithm', 'Put the steps in order to write 13 in binary.', ['13 ÷ 2 = 6, remainder 1', '6 ÷ 2 = 3, remainder 0', '3 ÷ 2 = 1, remainder 1', '1 ÷ 2 = 0, remainder 1', 'Read the remainders from bottom to top: 1101'], 'Keep dividing the answer by 2 until it is 0.', 'Divide by 2 again and again, then read the remainders upwards: 1101.'),
    n('algorithm', 'You have one weight each of 1, 3 and 9 kg and a two-pan balance. You may put weights on both pans. How many different whole-kg loads, from 1 kg up, can you weigh?', new Set(R(0, 26).map(i => Math.abs((Math.floor(i / 9) - 1) * 9 + (Math.floor(i / 3) % 3 - 1) * 3 + (i % 3 - 1))).filter(Boolean)).size, 'For 2 kg, put 3 on one side and 1 with the load.', 'Every load from 1 to 13 kg works, so 13.')
  ]),
  chapter(8, 4, 'Quadrilaterals', [
    m('abstract', 'Its diagonals are equal and cut each other in half, but they do not cross at right angles. What is it?', 'A rectangle that is not a square', ['A square', 'A rhombus', 'A kite'], 'Which shapes have equal diagonals?', 'Equal diagonals that halve each other make a rectangle. No right angle at the crossing means A rectangle that is not a square.'),
    n('pattern', 'How many rectangles of any size are in a strip of 6 equal boxes in a row?', 21, 'Try strips of 1, 2 and 3 boxes first.', '1, 3, 6, 10, 15, 21: for 6 boxes there are 21.', cells('######')),
    n('decompose', 'In a parallelogram one angle is 30° more than the angle next to it. How many degrees is the larger angle?', 105, 'Neighbouring angles add up to 180°.', 'a + a + 30 = 180, so a = 75. The larger is 105.'),
    m('algorithm', 'Follow the decision tree. Are all sides equal? If no: are opposite sides equal? If yes: is one angle 90°? Where does a shape with sides 6, 4, 6, 4 and all angles 90° end up?', 'All sides equal: no → opposite sides equal: yes → 90°: yes → rectangle', ['All sides equal: yes → square', 'All sides equal: no → opposite sides equal: no → kite', 'All sides equal: no → opposite sides equal: yes → 90°: no → parallelogram'], 'Answer one question at a time.', 'All sides equal: no → opposite sides equal: yes → 90°: yes → rectangle.'),
    n('decompose', 'Four identical right-angled triangles with short sides 3 cm and 4 cm are placed around a small square to make a big square with side 5 cm. What is the area of the small square in square cm?', 25 - 4 * 6, 'Find the area of the big square and of the four triangles.', 'Big square 25, triangles 4 × 6 = 24. 25 − 24 = 1.')
  ]),
  chapter(8, 5, 'Number Play', [
    m('abstract', 'n is a whole number. Which of these can always be divided by 3?', 'n + (n + 1) + (n + 2)', ['n + (n + 1)', 'n × n + 1', '2n + 1'], 'Write the sum with one n.', 'n + (n + 1) + (n + 2) = 3n + 3 = 3 × (n + 1). It can always be divided by 3.'),
    n('pattern', 'What is the remainder when 1 + 11 + 111 + 1111 + 11111 is divided by 9?', (1 + 11 + 111 + 1111 + 11111) % 9, 'The remainder by 9 is the same as for the digit sum.', 'The digit sums are 1 + 2 + 3 + 4 + 5 = 15, and 15 = 9 + 6. The remainder is 6.'),
    n('decompose', 'The number 4▒72 can be divided by 9. Which digit is ▒?', only(R(1, 9), d => (4 + d + 7 + 2) % 9 === 0), 'Add the digits you can see.', '4 + 7 + 2 = 13. We need 5 more to reach 18. ▒ is 5.'),
    n('algorithm', 'Reverse and add: take a number, write it backwards and add. Repeat until the result reads the same both ways. Start with 87. How many additions do you need?', (() => { const r = (x: number) => +String(x).split('').reverse().join(''); let x = 87, k = 0; while (k === 0 || x !== r(x)) { x += r(x); k++; } return k; })(), '87 + 78 = 165. Is it the same both ways?', '165, 165 + 561 = 726, 726 + 627 = 1353, 1353 + 3531 = 4884. That is 4 additions.'),
    n('decompose', 'Find the 3-digit number: it is divisible by 11, its digits add up to 16, its middle digit is 8, and its first digit is as small as possible.', Math.min(...R(100, 999).filter(x => x % 11 === 0 && dsum(x) === 16 && digits(x)[1] === 8)), 'What do the first and last digits add up to? Which first digit can you try first?', 'With 8 in the middle, the ends add to 8. The smallest first digit is 1, so the number is 187.')
  ]),
  chapter(8, 6, 'We Distribute Yet Things Multiply', [
    n('abstract', 'A square of side 23 is cut into pieces of 20 × 20, 20 × 3, 3 × 20 and ▒. What is the area of the piece ▒?', 9, 'Draw the square with sides 20 + 3.', '(20 + 3)² has the pieces 400, 60, 60 and 3 × 3 = 9.', table(['', '20', '3'], ['20', '400', '60'], ['3', '60', '▒'])),
    n('pattern', 'Multiply neighbours of a number: 9 × 11 = 99, 19 × 21 = 399, 29 × 31 = 899. What is 49 × 51?', 49 * 51, 'Compare 99 with 10², and 399 with 20².', 'It is always one less than the square in the middle: 50² − 1 = 2499.', seq('9×11 = 99', '19×21 = 399', '29×31 = 899', '…')),
    n('decompose', 'Work out 98 × 47 in your head by splitting 98 into 100 − 2. What do you get?', 98 * 47, '100 × 47, and then take away 2 × 47.', '4700 − 94 = 4606.'),
    n('algorithm', 'Fast rule for squares of numbers that end in 5: take the first part, multiply it by the next number, write 25 after it. What is 85²?', 85 * 85, 'The first part is 8. The next number is 9.', '8 × 9 = 72, then write 25: 7225.'),
    n('decompose', 'A garden is 30 m by 20 m. A path 2 m wide runs around the outside. How many square metres is the path?', 34 * 24 - 600, 'Find the outer rectangle first. The path adds 2 m on every side.', 'Outer: 34 × 24 = 816. Garden: 600. The path is 216.')
  ]),
  chapter(8, 7, 'Proportional Reasoning', [
    m('abstract', 'Which drink tastes the most of lemon?', '3 lemons in 4 glasses of water', ['2 lemons in 3 glasses of water', '5 lemons in 8 glasses of water', '1 lemon in 2 glasses of water'], 'Find the lemon for one glass of water in each drink.', '0.75 for each glass, against 0.67, 0.63 and 0.5. So it is 3 lemons in 4 glasses of water.'),
    n('pattern', 'Which number completes the table?', 35, 'What do you multiply the top by to get the bottom?', 'The bottom is always 2.5 times the top: 14 × 2.5 = 35.', table(['Cups of rice', 2, 4, 6, 14], ['Cups of water', 5, 10, 15, '?'])),
    n('decompose', 'A, B and C share ₹1,800 in the ratio 2 : 3 : 4. How many rupees does C get more than A?', 1800 / 9 * 2, 'How many equal parts are there?', '9 parts of 200. C has 2 parts more than A: 400.'),
    m('algorithm', 'A map robot follows: forward 2, turn right, forward 3, turn right, forward 1. Where does it stop?', walk('......|......|......|^.....', 'FFRFFFRF'), ['D2', 'C3', 'E3'], 'Keep track of the direction after each turn.', 'Up to A2, right to D2, down to D3.', board('......|......|......|^.....', 'FFRFFFRF')),
    o('abstract', 'Clues about four phones: Q is dearer than P. S is the cheapest. R is dearer than Q. Put them in order from cheapest to dearest.', line(['S', 'P', 'Q', 'R'], at => at('Q') > at('P') && at('S') === 0 && at('R') > at('Q')), 'Fix the one you are sure of.', 'S, P, Q, R.')
  ])
];
