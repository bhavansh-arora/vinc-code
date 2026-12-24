import { R, art, board, cells, chapter, cubes, filled, flip, frontView, lcm, m, mir, n, o, only, perms, pic, rot, seq, table, topView, walk } from './kit';

const line = (names: string[], ok: (at: (x: string) => number) => boolean) => only(perms(names), p => ok(x => p.indexOf(x)));
const DIRS = ['North', 'East', 'South', 'West'];

export const CLASS5 = [
  chapter(5, 1, 'We the Travellers – I', [
    n('abstract', 'Three digits are covered with the same sticker ★ in 4★★★. The digits of the number add up to 25. Which digit is ★?', only(R(0, 9), d => 4 + 3 * d === 25), 'Take the 4 away from 25 first.', '25 − 4 = 21, shared by three stickers: 7. The number is 4777.', seq(4, '★', '★', '★')),
    n('pattern', 'The kilometre stones on a road show these numbers. Which one is next?', 5130, 'Look at the difference between two stones.', 'Each stone is 35 less. 5165 − 35 = 5130.', seq(5270, 5235, 5200, 5165, '?')),
    m('decompose', 'A, B and C travel by train, bus and boat. A does not like water. B goes by road. How does C travel?', 'By boat', ['By train', 'By bus', 'We cannot tell'], 'Which one goes by road? Then who is left for the boat?', 'B takes the bus. A will not take the boat, so A takes the train. C travels By boat.'),
    n('algorithm', 'A taxi charges ₹50 for the first 2 km. After that, every km costs ₹18. How many rupees is a 9 km ride?', 50 + (9 - 2) * 18, 'How many km are left after the first 2?', '7 km × ₹18 = 126. 126 + 50 = 176.')
  ]),
  chapter(5, 2, 'Fractions', [
    m('abstract', 'Which picture shows the same fraction as this one?', pic(only(['####|##..|....', '####|#...|....', '####|####|....', '##..|##..|....'], p => filled(p) === 6)), [pic('####|#...|....'), pic('####|####|....'), pic('##..|##..|....')], 'What fraction is shaded here? Find the same for 12 parts.', 'Here 2 of 4 parts are shaded, which is one half. Half of 12 parts is 6.', cells('##|..')),
    m('pattern', 'What comes next?', '5/6', ['4/6', '5/5', '6/5'], 'Look at the top numbers, then the bottom numbers.', 'Both numbers go up by 1 each time. After 4/5 comes 5/6.', seq('1/2', '2/3', '3/4', '4/5', '?')),
    n('decompose', 'Meher has 60 stickers. She gives 1/3 to her brother. Then she gives 1/4 of what is left to her friend. How many stickers does she have now?', (60 - 20) * 3 / 4, 'The second fraction is of what is left, not of 60.', '1/3 of 60 is 20, so 40 are left. 1/4 of 40 is 10. She has 30.'),
    o('algorithm', 'Put these fractions in order, smallest first.', ['1/8', '1/4', '3/8', '1/2', '3/4'], 'Turn them all into eighths.', 'In eighths: 1, 2, 3, 4 and 6. So 1/8, 1/4, 3/8, 1/2, 3/4.')
  ]),
  chapter(5, 3, 'Angles as Turns', [
    m('abstract', 'Vinc faces North. Behind him is the river. He turns right twice and then left once. What is behind him now?', DIRS[(0 + 2 - 1 + 2) % 4], ['East', 'South', 'North'], 'Find where he faces first. Behind is the opposite.', 'Right twice: South. Left once: East. Behind him is West.'),
    m('pattern', 'The arrow turns by the same angle each time. What comes next?', '↙', ['↓', '←', '↘'], 'How much of a full turn is one step?', 'It turns one eighth of a full turn clockwise. After ↓ comes ↙', seq('↑', '↗', '→', '↘', '↓', '?')),
    n('decompose', 'How many right angles does the minute hand turn through from 2:00 to 3:30?', 6, 'How many right angles are there in one hour?', 'One hour is a full turn: 4 right angles. Half an hour more is 2. In all 6.'),
    m('algorithm', 'Vinc faces East and follows: turn right, turn right, turn right, turn right, turn right. Which way does he face?', DIRS[(1 + 5) % 4], ['East', 'West', 'North'], 'Four right turns bring you back to the start.', 'After 4 turns he faces East again. One more right turn makes him face South.')
  ]),
  chapter(5, 4, 'We the Travellers – II', [
    n('abstract', 'The covered numbers are the same: ▒ + ▒ + ▒ + 130 = 1000. What is ▒?', (1000 - 130) / 3, 'What do the three covered numbers make together?', '1000 − 130 = 870. 870 ÷ 3 = 290.'),
    n('pattern', 'A train stops, and passengers change like this. How many are there next?', 415, 'Look at every second change: up, down, up, down.', 'It goes +40, −15, +40, −15, +40, ... 430 − 15 = 415.', seq(340, 380, 365, 405, 390, 430, '?')),
    n('decompose', 'A bus trip for 46 people needs mini-buses with 12 seats. Each mini-bus costs ₹900. How many rupees will the mini-buses cost?', Math.ceil(46 / 12) * 900, 'Can 3 mini-buses carry everyone?', '3 mini-buses carry 36, so 4 are needed. 4 × 900 = 3600.'),
    o('algorithm', 'Clues: Riya reached after Dev. Zoya reached before Dev. Parth was last. Put them in the order they reached.', line(['Zoya', 'Dev', 'Riya', 'Parth'], at => at('Riya') > at('Dev') && at('Zoya') < at('Dev') && at('Parth') === 3), 'Put Dev in the middle and place the others around him.', 'Zoya, Dev, Riya, Parth.')
  ]),
  chapter(5, 5, 'Far and Near', [
    n('abstract', 'On a map 1 cm stands for 5 km. Two towns are 7 cm apart on the map. How many km apart are they?', 35, 'Each centimetre on paper is really 5 km.', '7 × 5 = 35 km.', art('🏠 ─1─2─3─4─5─6─7─ 🏠')),
    n('pattern', 'Poles stand along the road at these distances (in m). What is the next one?', 162, 'Try multiplying instead of adding.', 'Each number is 3 times the one before. 54 × 3 = 162.', seq(2, 6, 18, 54, '?')),
    n('decompose', 'Hoot flies 2 km 400 m to school, and then 850 m to the library. How many metres is that in all?', 2400 + 850, 'Change everything to metres first.', '2 km 400 m is 2400 m. 2400 + 850 = 3250.'),
    n('algorithm', 'A rope is 1 m long. Cut it in half and throw one half away. Do this again and again until the piece is shorter than 10 cm. How many cuts did you make?', (() => { let x = 100, k = 0; while (x >= 10) { x /= 2; k++; } return k; })(), 'Start with 100 cm and keep halving.', '100 → 50 → 25 → 12.5 → 6.25. That is 4 cuts.')
  ]),
  chapter(5, 6, 'The Dairy Farm', [
    n('abstract', 'Each milk can holds the same amount. 6 full cans and 4 extra litres make 100 litres. How many litres does one can hold?', (100 - 4) / 6, 'Put the extra litres aside.', '100 − 4 = 96. 96 ÷ 6 = 16 litres.'),
    n('pattern', 'Find the rule in the table. How many litres do 9 cows give?', 9 * 12, 'Divide the litres by the cows in each column.', 'Each cow gives 12 litres. 9 × 12 = 108.', table(['Cows', 2, 3, 5, 9], ['Litres', 24, 36, 60, '?'])),
    n('decompose', 'A farm fills 240 packets of milk in the morning and 180 in the evening. They are packed in crates of 20. A van takes 7 crates in one trip. How many trips are needed?', Math.ceil((240 + 180) / 20 / 7), 'Packets → crates → trips. One step at a time.', '420 packets make 21 crates. 21 ÷ 7 = 3 trips.'),
    n('algorithm', 'A curd rule: use 1 spoon of curd for every 500 mL of milk, and 1 extra spoon if it is winter. How many spoons for 3 litres of milk in winter?', 3000 / 500 + 1, 'How many 500 mL are there in 3 litres?', '3 litres has six 500 mL parts, so 6 spoons. Winter adds 1: 7 spoons.')
  ]),
  chapter(5, 7, 'Shapes and Patterns', [
    m('abstract', 'Look at the building from the front. Which is the front view?', pic(frontView([[1, 3, 2], [2, 1, 0]])), [pic(topView([[1, 3, 2], [2, 1, 0]])), pic(mir(frontView([[1, 3, 2], [1, 1, 0]]))), pic('.#.|.##|###')], 'For every column, find the tallest pile.', 'The tallest piles, left to right, are 2, 3 and 2 blocks.', cubes([[1, 3, 2], [2, 1, 0]])),
    n('pattern', 'Matchstick squares share sides. 1 square needs 4 sticks, 2 squares need 7, 3 squares need 10. How many sticks for 10 squares?', 3 * 10 + 1, 'How many new sticks does each extra square need?', 'Start with 1 stick and add 3 for every square: 1 + 30 = 31.', table(['Squares', 1, 2, 3, 10], ['Sticks', 4, 7, 10, '?'])),
    n('decompose', 'How many squares of any size are there in a 3 by 3 grid?', 9 + 4 + 1, 'Count the 1 × 1 squares, then 2 × 2, then 3 × 3.', '9 small, 4 of size 2 × 2 and 1 big one: 14.', cells('###|###|###')),
    m('algorithm', 'Tile rule: tile 1 is red. If a tile is red, the next is blue. If it is blue, the next is green. If it is green, the next is red. What colour is tile 20?', ['red', 'blue', 'green'][(20 - 1) % 3], ['red', 'green', 'yellow'], 'The colours repeat every 3 tiles.', 'Tile 18 is green (6 groups of 3). Tile 19 is red and tile 20 is blue.')
  ]),
  chapter(5, 8, 'Weight and Capacity', [
    n('abstract', 'Both balances are level. How many grams is one pear?', 500 - 150 * 2, 'Find the weight of one apple first.', '4 apples are 600 g, so one is 150 g. 2 apples are 300 g. 500 − 300 = 200 g.', table(['🍎 🍎 🍎 🍎', '= 600 g'], ['🍎 🍎 🍐', '= 500 g'])),
    n('pattern', 'A tank fills up like this. How many litres are in it at minute 6?', 180, 'How many litres go in each minute?', '30 litres go in each minute: 30, 60, 90, 120, 150, 180.', table(['Minute', 1, 2, 3, 6], ['Litres', 30, 60, 90, '?'])),
    n('decompose', 'A box has 24 bars of soap. Each bar weighs 125 g. The empty box weighs 500 g. How many grams does the full box weigh?', 24 * 125 + 500, 'Find the soap first, then add the box.', '24 × 125 = 3000 g. 3000 + 500 = 3500 g.'),
    o('algorithm', 'You have a 7-litre can and a 4-litre can. Put the steps in order to get exactly 3 litres.', ['Fill the 7-litre can', 'Pour from it to fill the 4-litre can', 'Empty the 4-litre can', 'Keep the 3 litres left in the 7-litre can'], '7 − 4 = ?', 'Fill 7, pour out 4, empty the small can, and 3 litres are left.')
  ]),
  chapter(5, 9, 'Coconut Farm', [
    n('abstract', 'A farmer packs coconuts in sacks of 15. He fills some sacks and 8 coconuts are left. He started with 128. How many full sacks are there?', (128 - 8) / 15, 'Take the left-over coconuts away first.', '128 − 8 = 120. 120 ÷ 15 = 8 sacks.'),
    n('pattern', 'What number is missing?', 4096 / 4, 'Divide a number by the one before it.', 'Each number is 4 times the one before: 256 × 4 = 1024.', seq(16, 64, 256, '?', 4096)),
    n('decompose', 'The farm has 12 rows with 18 trees each. Every tree gives 5 coconuts a week. 80 coconuts are kept for the farm. How many are sold each week?', 12 * 18 * 5 - 80, 'Trees → coconuts → what is left.', '12 × 18 = 216 trees. 216 × 5 = 1080. 1080 − 80 = 1000.'),
    n('algorithm', 'Sharing machine: if the number is even, halve it. If it is odd, add 1. Start with 50. How many turns until you get to 1?', (() => { let x = 50, k = 0; while (x !== 1) { x = x % 2 ? x + 1 : x / 2; k++; } return k; })(), 'Write each number down. Check: even or odd?', '50 → 25 → 26 → 13 → 14 → 7 → 8 → 4 → 2 → 1. That is 9 turns.')
  ]),
  chapter(5, 10, 'Symmetrical Designs', [
    m('abstract', 'This design is seen in the water of a still lake below it. What does the water show?', pic(flip('.#.|##.|#.#')), [pic(rot('.#.|##.|#.#')), pic('.#.|##.|#.#'), pic('#.#|.##|.#.')], 'In water, top and bottom swap. Left and right stay.', 'The picture is turned upside down: the top row is now at the bottom.', cells('.#.|##.|#.#')),
    n('pattern', 'Shapes with equal sides have these many lines of symmetry. How many for a shape with 8 equal sides and angles?', 8, 'Compare the number of sides with the number of lines.', 'The lines are as many as the sides. 8 sides have 8 lines.', table(['Sides', 3, 4, 5, 6, 8], ['Lines of symmetry', 3, 4, 5, 6, '?'])),
    n('decompose', 'A rangoli looks the same on all four sides. In one quarter there are 7 dots, and there is 1 more dot in the centre. How many dots are there in all?', 4 * 7 + 1, 'Work out the four quarters, then the centre.', '4 × 7 = 28, and 1 in the centre makes 29.'),
    m('algorithm', 'Fold a paper in half, and in half again. Punch one hole through all the layers. Open it. How many holes are there?', 4, [1, 2, 8], 'How many layers are there after two folds?', 'Two folds make 4 layers. One punch makes 4 holes.')
  ]),
  chapter(5, 11, 'Grandmother’s Quilt', [
    n('abstract', 'A square quilt is made of small squares, all the same size. Part of it is under a blanket. The quilt has 6 squares along one edge. How many small squares does the whole quilt have?', 36, 'You do not need to see them all. How many rows are there?', '6 rows of 6 squares: 36.', cells('######|######|##????|##????|##????|##????')),
    n('pattern', 'Each new quilt has one more row and one more column. How many patches does quilt 4 have?', 4 * 5, 'Quilt 1 is 1 × 2. Quilt 2 is 2 × 3.', '1 × 2, 2 × 3, 3 × 4, then 4 × 5 = 20.', seq(2, 6, 12, '?')),
    n('decompose', 'A quilt is 8 patches long and 6 patches wide. The patches along the border are red. The rest are yellow. How many are yellow?', (8 - 2) * (6 - 2), 'Take away the border from both ends of the length and the width.', 'Inside, it is 6 by 4. 6 × 4 = 24 yellow patches.'),
    n('algorithm', 'Grandmother joins 2 strips into 1 with one seam. How many seams does she need to join 16 strips into one quilt?', 15, 'Each seam makes one strip less.', 'She starts with 16 pieces and ends with 1. Each seam takes away one, so 15 seams.')
  ]),
  chapter(5, 12, 'Racing Seconds', [
    m('abstract', 'A timer counts down. It shows 02:15 left from a 5 minute race. How much time has passed?', '2 min 45 s', ['3 min 15 s', '2 min 15 s', '3 min 45 s'], 'Count up from 2:15 to 5:00.', 'From 2:15 to 3:00 is 45 seconds, and 2 more minutes to 5:00. That is 2 min 45 s.'),
    n('pattern', 'Ira gets faster in each practice run. How many seconds will the next run take?', 58, 'By how much does her time go down?', 'She is 4 seconds faster each time. 62 − 4 = 58.', seq(74, 70, 66, 62, '?')),
    n('decompose', 'Four runners take 58 s, 61 s, 57 s and 64 s in a relay. How many seconds is that in all?', 58 + 61 + 57 + 64, 'Make easy pairs: 58 + 57 and 61 + 64.', '58 + 57 = 115 and 61 + 64 = 125. In all 240 seconds.'),
    o('algorithm', 'Put the runners in order from first to last. Diya took 1 min 5 s. Advik took 59 s. Sara took 1 min 12 s. Krish took 63 s.', ['Advik (59 s)', 'Krish (63 s)', 'Diya (1 min 5 s)', 'Sara (1 min 12 s)'], 'Change all the times to seconds. The smallest time wins.', '59 s, 63 s, 65 s, 72 s: Advik, Krish, Diya, Sara.')
  ]),
  chapter(5, 13, 'Animal Jumps', [
    n('abstract', 'A frog and a rabbit jump on the same number line from 0. The frog jumps 6 at a time and the rabbit jumps 8. What is the first number where both land?', lcm(6, 8), 'List the numbers for the rabbit. Which one is in the 6 times table?', 'The rabbit lands on 8, 16, 24. The frog lands on 24 too.'),
    n('pattern', 'A kangaroo lands on these numbers. Where does it land next?', 52, 'How big is each jump?', 'Each jump is 11. 41 + 11 = 52.', seq(8, 19, 30, 41, '?')),
    n('decompose', 'A grasshopper jumps 7 at a time from 0. How many jumps does it need to pass 100?', only(R(1, 100), k => 7 * k > 100 && 7 * (k - 1) <= 100), '7 × 14 = 98. Is that enough?', '14 jumps reach 98. The next jump passes 100, so 15 jumps.'),
    n('algorithm', 'A snail climbs 5 m up a well each day and slips back 2 m each night. The well is 14 m deep. On which day does it get out?', (() => { let h = 0, d = 0; for (;;) { d++; h += 5; if (h >= 14) return d; h -= 2; } })(), 'On the last day it does not slip back.', 'It starts the days at 0, 3, 6 and 9 m. On day 4 it climbs from 9 to 14 m and gets out.')
  ]),
  chapter(5, 14, 'Maps and Locations', [
    m('abstract', 'You hold the map with North at the top. The temple is to the right of the school. You turn the map so that East is at the top. Where is the temple now, as you look at the map?', 'Above the school', ['Below the school', 'Left of the school', 'Right of the school'], 'The temple is East of the school. Where is East now?', 'The temple is East of the school, and East is now at the top. So it is Above the school.'),
    m('pattern', 'A robot visits A1, B2, C3, D4... Which square is next?', 'E5', ['E4', 'D5', 'F6'], 'The letter and the number both change.', 'Letter and number both go up by one: E5.', seq('A1', 'B2', 'C3', 'D4', '?')),
    n('decompose', 'You can only move right or down. How many different shortest ways are there from S to E?', 6, 'You need 2 moves right and 2 moves down. List the orders.', 'RRDD, RDRD, RDDR, DRRD, DRDR, DDRR: 6 ways.', art('S · ·', '· · ·', '· · E')),
    m('algorithm', 'Start at ▶ and follow: forward 2, right turn, forward 2, left turn, forward 2. Where are you?', walk('>....|.....|.....|.....', 'FFRFFLFF'), ['C3', 'E4', 'D3'], 'Move your finger, and turn it when Vinc turns.', 'To C1, down to C3, then right to E3.', board('>....|.....|.....|.....', 'FFRFFLFF'))
  ]),
  chapter(5, 15, 'Data Through Pictures', [
    n('abstract', 'In this picture chart ☀ = 4 books and ◐ = 2 books. How many books did the class read?', 8 * 4 + 2 * 2, 'Count the full suns and the half suns separately.', '8 full suns are 32 books. 2 half suns are 4 books. In all 36.', art('Mon ☀ ☀ ☀', 'Tue ☀ ☀ ◐', 'Wed ☀ ☀ ☀ ◐')),
    m('pattern', 'The chart shows visitors to the library. What is the best guess for Friday?', 'About 50', ['About 10', 'About 25', 'About 200'], 'How does the number change each day?', 'It grows by about 10 each day, so About 50 is the best guess.', table(['Day', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ['Visitors', 11, 20, 31, 40, '?'])),
    n('decompose', '120 children voted. Half chose cricket. A quarter chose kabaddi. The rest chose badminton or chess, with twice as many for badminton. How many chose badminton?', 20, 'Find cricket and kabaddi first. What is left?', 'Cricket 60 and kabaddi 30 leave 30. Badminton is two parts of three: 20.'),
    m('algorithm', 'Which question should you ask first when you read a chart?', 'What does the chart show, and what does one picture stand for?', ['Which bar is the prettiest?', 'Who drew the chart?', 'How many colours are used?'], 'Without this you cannot read any number.', 'First ask: What does the chart show, and what does one picture stand for? Only then can you read the numbers.')
  ])
];
