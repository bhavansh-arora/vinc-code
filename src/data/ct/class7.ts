import { R, art, cells, chapter, cubes, digits, frontView, m, mir, n, o, only, perms, pic, rot, seq, sum, table } from './kit';

const line = (names: string[], ok: (at: (x: string) => number) => boolean) => only(perms(names), p => ok(x => p.indexOf(x)));
const T1 = [[1, 2, 0], [3, 1, 1]];

export const CLASS7 = [
  chapter(7, 1, 'Large Numbers Around Us', [
    m('abstract', 'Which of these is closest to one crore?', '99,50,000', ['1,10,00,000', '10,00,000', '90,00,000'], 'One crore is 1,00,00,000. Find each difference.', '99,50,000 is only 50,000 away from one crore.'),
    m('pattern', 'What comes next?', '1,00,00,000', ['10,00,00,000', '1,00,000', '99,00,000'], 'How many zeros are added each time?', 'Each number is 10 times the one before: after 10,00,000 comes 1,00,00,000.', seq('10,000', '1,00,000', '10,00,000', '?')),
    n('decompose', 'A password is a number made of: 14 thousands, 23 hundreds, 5 tens and 17 ones. What is the number?', 14000 + 2300 + 50 + 17, 'Write each part as a full number, then add.', '14000 + 2300 + 50 + 17 = 16367.'),
    n('algorithm', 'A calculator has only these buttons: +10000, +1000, +100, +10, +1. What is the smallest number of presses to show 32,041 from 0?', sum(digits(32041)), 'How many times do you need each button?', '3 + 2 + 0 + 4 + 1 = 10 presses.'),
    n('decompose', 'A water tanker holds 12,000 litres. A town of 45,000 people needs 8 litres each. How many full tankers are needed?', 45000 * 8 / 12000, 'Find the total water first.', '45,000 × 8 = 3,60,000 litres. Divide by 12,000: 30 tankers.')
  ]),
  chapter(7, 2, 'Arithmetic Expressions', [
    n('abstract', 'Without working out both sides fully, find ▒: 48 × 25 + 48 × 75 = 48 × ▒', 100, '48 is in both parts. Take it out.', '48 × (25 + 75) = 48 × 100. So ▒ is 100.'),
    n('pattern', 'Look at the lines. What is 12345 × 9 + 6?', 12345 * 9 + 6, 'Count the ones in every answer.', '12 × 9 + 3 = 111, 123 × 9 + 4 = 1111, 1234 × 9 + 5 = 11111, so the answer is 111111.', art('1 × 9 + 2 = 11', '12 × 9 + 3 = 111', '123 × 9 + 4 = 1111', '1234 × 9 + 5 = 11111')),
    n('decompose', 'Tickets cost ₹85 for adults and ₹40 for children. A family of 3 adults and 4 children has a ₹50 discount coupon. How many rupees do they pay?', 3 * 85 + 4 * 40 - 50, 'Write one expression with three parts.', '255 + 160 − 50 = 365.'),
    o('algorithm', 'Put the steps in order to work out 40 − 2 × (3 + 5) + 6.', ['Work out the brackets: 3 + 5 = 8', 'Multiply: 2 × 8 = 16', 'Subtract: 40 − 16 = 24', 'Add: 24 + 6 = 30'], 'Brackets first, then multiplication.', 'Brackets, multiply, then left to right: 30.'),
    n('algorithm', 'Put brackets in 6 + 4 × 5 − 2 to get the largest possible value. What is that value?', Math.max((6 + 4) * 5 - 2, 6 + 4 * (5 - 2), (6 + 4) * (5 - 2), 6 + 4 * 5 - 2, (6 + 4 * 5) - 2), 'Which sum makes the multiplication biggest?', '(6 + 4) × 5 − 2 = 50 − 2 = 48.')
  ]),
  chapter(7, 3, 'A Peek Beyond the Point', [
    n('abstract', 'The line from 3.2 to 3.3 is cut into 10 equal parts. What number is at the 7th mark after 3.2?', 3.27, 'Each part is one hundredth.', '3.2 is 3.20. Seven hundredths more is 3.27.', seq('3.20', '·', '·', '·', '·', '·', '·', '?', '·', '·', '3.30')),
    n('pattern', 'What comes next?', 0.0625, 'What happens to 1 to make 0.5?', 'Each number is half of the one before. Half of 0.125 is 0.0625.', seq(1, 0.5, 0.25, 0.125, '?')),
    n('decompose', 'Three ribbons are 2.45 m, 1.8 m and 0.75 m long. They are sewn into one ribbon and then cut into 10 equal pieces. How many metres is each piece?', (245 + 180 + 75) / 100 / 10, 'Add them carefully: line up the points.', '2.45 + 1.80 + 0.75 = 5.00 m. 5 ÷ 10 = 0.5 m.'),
    o('algorithm', 'Put these in order, smallest first.', ['0.09', '0.4', '0.45', '0.5', '0.507'], 'Compare tenths first, then hundredths, then thousandths.', '0.09 has no tenths. Then 0.4, 0.45, 0.5, 0.507.'),
    m('abstract', 'Tadka’s scale rounds every weight to one decimal place. It shows 2.4 kg. Which real weight is NOT possible?', '2.46 kg', ['2.38 kg', '2.41 kg', '2.44 kg'], 'Which numbers round to 2.4?', 'From 2.35 up to just below 2.45 rounds to 2.4. 2.46 kg rounds to 2.5.')
  ]),
  chapter(7, 4, 'Expressions using Letter-Numbers', [
    n('abstract', 'If 3 stickers and ₹4 cost the same as ₹31, one sticker costs s rupees. What is s?', (31 - 4) / 3, '3s + 4 = 31.', '3s = 27, so s = 9.', table(['3s + 4', '=', 31])),
    m('pattern', 'Which rule gives this table?', '4n + 1', ['5n', 'n + 4', '3n + 2'], 'Try n = 1, then test the rule with n = 2 and n = 3.', '5, 9, 13, 17 go up by 4 and start one more than 4: 4n + 1.', table(['n', 1, 2, 3, 4], ['Value', 5, 9, 13, 17])),
    n('decompose', 'A pen costs p rupees and a notebook costs 3 times as much. 2 pens and 2 notebooks cost ₹96. What is p?', 96 / 8, 'Write everything in pens.', '2p + 6p = 8p = 96, so p = 12.'),
    n('algorithm', 'Think of a number. Double it. Add 10. Halve it. Take away your first number. What number do you always get?', 5, 'Use n: 2n + 10, then half of it.', '(2n + 10) ÷ 2 = n + 5. Take away n and 5 is left.'),
    n('pattern', 'Calendar trick: take a 2 × 2 box in a month. The smallest date is a. The four dates add up to 76. What is a?', (76 - 16) / 4, 'The four dates are a, a + 1, a + 7 and a + 8.', 'They add up to 4a + 16 = 76. 4a = 60, so a = 15.', table(['a', 'a + 1'], ['a + 7', 'a + 8']))
  ]),
  chapter(7, 5, 'Parallel and Intersecting Lines', [
    n('abstract', 'Two lines cross. One of the four angles is 65°. What is the sum of the two larger angles in degrees?', 2 * 115, 'The angles on a straight line add up to 180°.', 'Each larger angle is 180 − 65 = 115. Two of them: 230.'),
    n('pattern', 'Lines cross each other as often as possible. 2 lines: 1 point. 3 lines: 3 points. 4 lines: 6 points. How many for 6 lines?', 15, 'A new line crosses all the lines before it.', '1 + 2 + 3 + 4 + 5 = 15.', table(['Lines', 2, 3, 4, 6], ['Points', 1, 3, 6, '?'])),
    m('decompose', 'Lines p and q are parallel. A third line cuts p at 72°. Which angle can NOT be found where it cuts q?', '118°', ['72°', '108°', 'Both 72° and 108°'], 'Find the partner of 72° on a straight line.', 'At q there are only angles of 72° and 108°. So 118° cannot be there.'),
    o('algorithm', 'Put the steps in order to draw a line through point P parallel to line l with paper folding.', ['Fold through P so that line l lands on itself', 'Open it: this crease is at right angles to l', 'Fold through P again so that the first crease lands on itself', 'Open it: the new crease is parallel to l'], 'Two right-angle folds, one after the other.', 'The first fold is at right angles to l. The second is at right angles to the first, so it is parallel to l.'),
    m('algorithm', 'A robot drives East, turns left 50°, drives, then turns right 50° and drives. How is its last path placed compared with its first?', 'Parallel to the first path', ['At right angles to the first path', 'It crosses the first path', 'Opposite to the first path'], 'Add up its turns.', 'Left 50° and right 50° cancel, so it drives East again: Parallel to the first path.')
  ]),
  chapter(7, 6, 'Number Play', [
    m('abstract', 'a and b are odd numbers. Which of these is always even?', 'a + b', ['a × b', 'a + b + 1', 'a × b + 2'], 'Try 3 and 5. Then think why.', 'Odd + odd makes pairs with nothing left over, so a + b is always even.'),
    n('pattern', 'Virahanka and Fibonacci: how many ways are there to climb 7 steps if you take 1 or 2 steps at a time?', (() => { let a = 1, b = 1; for (let i = 1; i < 7; i++) [a, b] = [b, a + b]; return b; })(), 'Work out 1, 2, 3 and 4 steps first. Look for a rule.', '1, 2, 3, 5, 8, 13, 21: each is the sum of the two before it. For 7 steps, 21.', table(['Steps', 1, 2, 3, 4, 5, 6, 7], ['Ways', 1, 2, 3, 5, 8, '?', '?'])),
    n('decompose', 'In this sum each letter is one digit: T + T + T = UT (a 2-digit number that ends in T). T is not 0. What is T?', only(R(1, 9), t => 3 * t >= 10 && (3 * t) % 10 === t), 'Three times T ends in T. Test the digits.', '3 × 5 = 15, which ends in 5. T is 5.'),
    n('algorithm', '20 bulbs are off. Child 1 flips every switch. Child 2 flips every 2nd switch, child 3 every 3rd, and so on up to child 20. How many bulbs are on at the end?', R(1, 20).filter(b => R(1, b).filter(d => b % d === 0).length % 2).length, 'A bulb is on if it was flipped an odd number of times.', 'Only square numbers have an odd number of factors: 1, 4, 9, 16. So 4 bulbs.'),
    o('decompose', 'Five children stand from shortest to tallest. Asha is taller than Bilal. Chirag is the shortest. Esha is taller than Asha. Dev is between Bilal and Asha. Put them in order.', line(['Chirag', 'Bilal', 'Dev', 'Asha', 'Esha'], at => at('Asha') > at('Bilal') && at('Chirag') === 0 && at('Esha') > at('Asha') && at('Dev') > at('Bilal') && at('Dev') < at('Asha')), 'Start with the one whose place is fixed.', 'Chirag, Bilal, Dev, Asha, Esha.')
  ]),
  chapter(7, 7, 'A Tale of Three Intersecting Lines', [
    m('abstract', 'Can you build a triangle with sticks of 3 cm, 4 cm and 8 cm?', 'No, the two short sticks do not meet', ['Yes, any three sticks work', 'Yes, but only a right-angled one', 'No, because 8 is even'], 'Lay the 8 cm stick down. Can the other two reach each other?', '3 + 4 = 7 is less than 8. No, the two short sticks do not meet.'),
    n('pattern', 'The angles inside a shape add up like this. What is the total in degrees for a 7-sided shape?', 5 * 180, 'What is added for every extra side?', '180° more for every side: 180, 360, 540, 720, 900.', table(['Sides', 3, 4, 5, 7], ['Total', '180°', '360°', '540°', '?'])),
    n('decompose', 'In a triangle, the second angle is twice the first. The third is 20° more than the first. How many degrees is the first angle?', 40, 'Write all three angles with the same letter.', 'a + 2a + a + 20 = 180. 4a = 160, so a = 40.'),
    o('algorithm', 'Put the steps in order to construct a triangle with sides 7 cm, 5 cm and 4 cm.', ['Draw AB = 7 cm', 'With centre A draw an arc of 5 cm', 'With centre B draw an arc of 4 cm', 'Join the crossing point to A and to B'], 'You need a base before you can use the compass.', 'Base, first arc, second arc, join.'),
    n('algorithm', 'Two sides of a triangle are 5 cm and 9 cm. The third side is a whole number of cm. How many different lengths are possible?', R(1, 30).filter(c => c < 14 && c > 4).length, 'It must be longer than the difference and shorter than the sum.', 'From 5 to 13 cm: 9 lengths.')
  ]),
  chapter(7, 8, 'Working with Fractions', [
    m('abstract', 'The picture shows 1/2 × 3/4 as the part shaded in both directions. What fraction of the whole is it?', '3/8', ['4/6', '1/4', '6/8'], 'Count the dark cells out of all the cells.', '3 of the 8 cells are dark, so 1/2 × 3/4 = 3/8.', cells('###.|....')),
    m('pattern', 'What comes next?', '16/81', ['8/81', '16/54', '10/36'], 'What do you multiply by each time?', 'Each fraction is 2/3 of the one before. 8/27 × 2/3 = 16/81.', seq('1', '2/3', '4/9', '8/27', '?')),
    n('decompose', 'A tap fills 1/3 of a tank in an hour. A second tap fills 1/6 of it in an hour. Both are open. How many hours do they need to fill the tank?', 2, 'How much do they fill together in one hour?', '1/3 + 1/6 = 1/2 of the tank each hour. So 2 hours.'),
    n('algorithm', 'Kiran had some marbles. He gave away half, then half of the rest, then half of the rest again. 3 marbles were left. How many did he start with?', 3 * 8, 'Work backwards.', '3 → 6 → 12 → 24. He started with 24.'),
    m('abstract', 'Look at this building from the front. Which view is right?', pic(frontView(T1)), [pic(mir(frontView(T1))), pic(rot(rot(frontView(T1)))), pic('#..|#..|###')], 'Take the tallest pile in each column.', 'The tallest piles, left to right, are 3, 2 and 1.', cubes(T1))
  ])
];
