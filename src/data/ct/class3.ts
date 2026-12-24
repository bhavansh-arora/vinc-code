import { R, art, board, cells, chapter, countCubes, cubes, digits, dsum, filled, m, mir, n, o, only, pic, rot, seq, table, topView, walk } from './kit';

const TOYS = ['⚽', '🎲', '🧸'], FLAGS = ['red', 'blue', 'blue', 'green'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const swap = (at: number, s: [number, number][]) => s.reduce((p, [a, b]) => (p === a ? b : p === b ? a : p), at);

export const CLASS3 = [
  chapter(3, 1, "What's in a Name?", [
    m('abstract', 'Glitch covered two letters of a number name. Which number is it?', 'Five', ['Nine', 'Four', 'Six'], 'Say each name slowly. Which one has I and then V in the middle?', 'F-I-V-E has I and V in the middle, so it is Five.', seq('▒', 'I', 'V', '▒')),
    m('pattern', 'Look at how long each word is. Which word comes next?', only(['JUPITER', 'MARS', 'VENUS', 'SATURN'], w => w.length === 7), ['MARS', 'VENUS', 'SATURN'], 'Count the letters: 3, 4, 5, 6 and then?', 'The words have 3, 4, 5 and 6 letters. The next one needs 7 letters: JUPITER.', seq('SUN', 'MOON', 'EARTH', 'PLANET', '?')),
    m('decompose', 'My name has 5 letters. I am an even number. Who am I?', 'EIGHT', ['SEVEN', 'THREE', 'FOUR'], 'Use one clue at a time. First cross out names that do not have 5 letters.', 'THREE, SEVEN and EIGHT have 5 letters. Only EIGHT is even.'),
    o('algorithm', "Put the names in the order they come in the teacher's register (A to Z).", ['Aarav', 'Diya', 'Kabir', 'Meera', 'Tara'], 'Look at the first letter of each name.', 'By first letter: Aarav, Diya, Kabir, Meera, Tara.')
  ]),
  chapter(3, 2, 'Toy Joy', [
    m('abstract', 'Hoot flies over this block tower and looks straight down. What does Hoot see?', pic(topView([[2, 1], [1, 0]])), [pic('##|##'), pic('#.|##'), pic('.#|##')], 'From the top you cannot tell how tall a pile is. You only see where the blocks stand.', 'There are blocks at the back left, the back right and the front left. The front right is empty.', cubes([[2, 1], [1, 0]])),
    m('pattern', 'The toys keep repeating in the same way. Which toy is number 11?', TOYS[10 % 3], [TOYS[0], TOYS[2], '🪁'], 'The same three toys repeat. Count in threes: 3, 6, 9...', 'Toys 1 to 9 are three full groups. Toy 10 is ⚽ and toy 11 is 🎲.', seq('⚽', '🎲', '🧸', '⚽', '🎲', '🧸', '⚽', '…')),
    m('decompose', 'My toy has 6 flat faces. All its faces are the same size. It has 8 corners. What is it?', 'A dice', ['A ball', 'A birthday cap', 'A brick'], 'Check every clue for each toy. A brick has 6 faces too, but are they all the same?', 'A dice has 6 equal square faces and 8 corners. The faces of a brick are not all the same size.'),
    n('algorithm', 'Pocket sorts toys with one rule: if it can roll, put it in the red basket. If not, put it in the blue basket. How many go in the red basket?', ['ball', 'marble'].length, 'Try the rule on each toy, one at a time.', 'Only the ball and the marble can roll. So 2 toys go in the red basket.', art('ball · eraser · marble · book · brick'))
  ]),
  chapter(3, 3, 'Double Century', [
    n('abstract', 'One digit is covered: 1▒9. The number is more than 160 and less than 175. Which digit is covered?', only(R(0, 9), d => 100 + d * 10 + 9 > 160 && 100 + d * 10 + 9 < 175), 'Try each digit: 159, 169, 179. Which one is in between?', '169 is between 160 and 175. The covered digit is 6.', seq(1, '▒', 9)),
    n('pattern', 'What number comes next?', 95 + 15 * 4, 'How much bigger does the number get each time?', 'Each number is 15 more. 140 + 15 = 155.', seq(95, 110, 125, 140, '?')),
    n('decompose', 'Find my number. It has 1 hundred. Its ones digit is 4 more than its tens digit. Its three digits add up to 9.', only(R(100, 199), x => digits(x)[2] === digits(x)[1] + 4 && dsum(x) === 9), 'The tens and ones together make 8. Which two digits make 8 and are 4 apart?', '2 and 6 make 8, and 6 is 4 more than 2. The number is 126.'),
    n('algorithm', 'Vinc starts at 100. He jumps +10 three times. Then he steps back 1, two times. Where is he now?', 100 + 30 - 2, 'Do the big jumps first, then the small steps back.', '100 → 110 → 120 → 130 → 129 → 128. Vinc is at 128.')
  ]),
  chapter(3, 4, 'Vacation with My Nani Maa', [
    n('abstract', 'Both plates hold the same number of laddoos. How many laddoos are under the cloth?', 65 - 47, 'First find how many are on the second plate altogether.', 'The second plate has 60 + 5 = 65. So 47 + 18 = 65, and 18 are under the cloth.', table(['Plate 1', '47 + 🧺'], ['Plate 2', '60 + 5'])),
    n('pattern', 'Nani gives more stories every day. How many stories on day 6?', 17, 'Look at the gaps: 1 more, 2 more, 3 more...', 'The gaps grow: +1, +2, +3, +4, then +5. 12 + 5 = 17.', seq(2, 3, 5, 8, 12, '?')),
    n('decompose', 'The bus to Nani’s village has 28 people. At the first stop 6 get down and 9 get in. At the next stop 4 get down. How many are on the bus now?', 28 - 6 + 9 - 4, 'Take it one stop at a time.', 'After the first stop: 28 − 6 + 9 = 31. After the next: 31 − 4 = 27.'),
    o('algorithm', 'Use the clues to put the day in order. We picked mangoes first thing. We swam before lunch. Stories came after lunch.', ['Pick mangoes', 'Swim in the pond', 'Eat lunch', 'Listen to stories'], 'Which clue tells you what came first?', 'Mangoes first, then the swim, then lunch, then stories.')
  ]),
  chapter(3, 5, 'Fun with Shapes', [
    m('abstract', 'Pip paints this and folds the paper to the right while the paint is wet. What print does it make on the other side?', pic(mir('##.|#..|###')), [pic('##.|#..|###'), pic(rot('##.|#..|###')), pic('.#.|###|.#.')], 'A fold works like a mirror. Left becomes right.', 'The print is the mirror picture: what was on the left is now on the right.', cells('##.|#..|###')),
    m('pattern', 'Count the sides of each shape. What comes next?', 'A shape with 6 sides', ['A shape with 5 sides', 'A circle', 'A shape with 3 sides'], '3 sides, 4 sides, 5 sides...', 'Each shape has one more side: 3, 4, 5. Next is a shape with 6 sides.', seq('▲', '■', '⬟', '?')),
    n('decompose', 'Tadka makes 4 triangles and 3 squares with matchsticks. No stick is shared. How many sticks are needed?', 4 * 3 + 3 * 4, 'Find the sticks for the triangles, then for the squares.', 'Triangles: 4 × 3 = 12. Squares: 3 × 4 = 12. Together 24 sticks.'),
    m('algorithm', 'Vinc follows the arrows: forward, forward, turn right, forward. Where does he stop?', walk('>....|.....|.....', 'FFRF'), ['D1', 'B2', 'C3'], 'Put your finger on Vinc and do one instruction at a time.', 'Two steps take him to C1. He turns to face down and steps to C2.', board('>....|.....|.....', 'FFRF'))
  ]),
  chapter(3, 6, 'House of Hundreds – I', [
    n('abstract', 'In Nova’s code ▲ is 100, ● is 10 and ★ is 1. What number is this?', 324, 'Count each kind of sign first.', '3 hundreds, 2 tens and 4 ones make 324.', art('▲ ▲ ▲ ● ● ★ ★ ★ ★')),
    n('pattern', 'Which number is missing?', 300, 'How big is the jump from 150 to 200?', 'The numbers go up by 50. After 250 comes 300.', seq(150, 200, 250, '?', 350)),
    n('decompose', 'Use the digits 2, 5 and 8 once each. How many different 3-digit numbers can you make?', 6, 'Keep 2 in front and list them. Then keep 5 in front, then 8.', '258, 285, 528, 582, 825, 852. That is 6 numbers.'),
    n('algorithm', 'The number machine has a rule: if the number is less than 500, add 100. If not, take away 50. Put in 420 and use the machine two times. What comes out?', [1, 2].reduce(x => (x < 500 ? x + 100 : x - 50), 420), 'Check the rule again before the second turn.', '420 is less than 500, so it becomes 520. 520 is not, so it becomes 470.')
  ]),
  chapter(3, 7, 'Raksha Bandhan', [
    n('abstract', 'There are 5 covered thalis with the same number of rakhis in each. There are 20 rakhis in all. How many are under one cover?', 20 / 5, 'Share 20 equally between 5 thalis.', '5 groups of 4 make 20. There are 4 rakhis under each cover.', art('🍽️ 🍽️ 🍽️ 🍽️ 🍽️')),
    n('pattern', 'A rakhi thread repeats: red, red, yellow. It has 15 beads. How many are yellow?', R(1, 15).filter(i => i % 3 === 0).length, 'There is one yellow bead in every group of 3.', '15 beads make 5 groups of 3. Each group has one yellow, so 5 are yellow.', seq('🔴', '🔴', '🟡', '🔴', '🔴', '🟡', '…')),
    n('decompose', 'There are 3 brothers and 4 sisters. Every sister ties one rakhi to every brother. How many rakhis are tied?', 3 * 4, 'How many rakhis does just one sister tie?', 'One sister ties 3 rakhis. Four sisters tie 4 × 3 = 12.'),
    n('algorithm', 'To make a rakhi: take 1 thread, put on 3 beads, tie a knot. Repeat. Loopa has 20 beads and lots of thread. How many full rakhis can she make?', Math.floor(20 / 3), 'Keep taking away 3 beads until you cannot.', '6 rakhis use 18 beads. 2 beads are left, which is not enough. So 6 rakhis.')
  ]),
  chapter(3, 8, 'Fair Share', [
    m('abstract', 'Which chocolate bar is exactly half brown?', pic(only(['##..|##..', '###.|##..', '#...|##..', '####|##..'], p => filled(p) === 4)), [pic('###.|##..'), pic('#...|##..'), pic('####|##..')], 'Each bar has 8 pieces. Half of 8 is?', 'Half of 8 pieces is 4. The bar with 4 brown pieces is half brown.'),
    n('pattern', 'The same laddoos are shared by more and more friends. How many does each get when there are 6 friends?', 24 / 6, 'Multiply friends × laddoos in each column. What do you notice?', 'Friends × laddoos is always 24. For 6 friends, 24 ÷ 6 = 4.', table(['Friends', 2, 3, 4, 6], ['Laddoos each', 12, 8, 6, '?'])),
    n('decompose', 'Nani makes 3 rotis and cuts each into 4 equal pieces. Pip eats 5 pieces and Loopa eats 4. How many pieces are left?', 3 * 4 - 5 - 4, 'First find how many pieces there are altogether.', '3 × 4 = 12 pieces. 12 − 5 − 4 = 3 pieces are left.'),
    o('algorithm', 'Put the steps for a fair share in order.', ['Put out one plate for each friend', 'Put one laddoo on every plate', 'Go round again until no laddoos are left', 'Check that every plate has the same number'], 'What must be ready before you give out any laddoos?', 'Plates first, then one each, then repeat, and check at the end.')
  ]),
  chapter(3, 9, 'House of Hundreds – II', [
    n('abstract', 'A rope from 400 to 500 has 4 equal jumps. Which number is hidden at the ?', 400 + 25 * 3, '100 shared into 4 equal jumps. How big is one jump?', 'Each jump is 25: 400, 425, 450, 475, 500. The hidden number is 475.', seq(400, '·', '·', '?', 500)),
    n('pattern', 'What comes next?', 456, 'Look at each digit, one at a time.', 'Every digit goes up by 1 each time. After 345 comes 456.', seq(123, 234, 345, '?')),
    n('decompose', 'My 3-digit number reads the same forwards and backwards. Its middle digit is 4. Its digits add up to 10. What is it?', only(R(100, 999), x => digits(x)[0] === digits(x)[2] && digits(x)[1] === 4 && dsum(x) === 10), 'Take 4 away from 10. The two end digits share what is left.', '10 − 4 = 6, so each end digit is 3. The number is 343.'),
    n('algorithm', 'Follow the steps. Start at 600. Take away 150. Add 25. Take away 100. Where do you stop?', 600 - 150 + 25 - 100, 'Write the answer after every step.', '600 → 450 → 475 → 375. You stop at 375.')
  ]),
  chapter(3, 10, 'Fun at Class Party!', [
    n('abstract', 'The gift boxes are piled in a corner. Some are hidden behind others. How many boxes are there in all?', countCubes([[3, 2], [1, 1]]), 'Count each pile from top to bottom, and add the piles.', 'The back piles have 3 and 2 boxes. The front piles have 1 and 1. Altogether 7.', cubes([[3, 2], [1, 1]])),
    m('pattern', 'The party flags repeat: red, blue, blue, green. What colour is flag 14?', FLAGS[13 % 4], ['red', 'green', 'yellow'], 'Flags 4, 8 and 12 end a group. What are flags 13 and 14?', 'Flag 12 ends the third group. Flag 13 is red and flag 14 is blue.', seq('🟥', '🟦', '🟦', '🟩', '🟥', '🟦', '…')),
    n('decompose', 'A samosa costs ₹12 and a juice costs ₹15. You buy 2 samosas and 1 juice. You pay with ₹50. How many rupees do you get back?', 50 - (2 * 12 + 15), 'Find the cost of the samosas first.', '2 samosas cost ₹24. With juice it is ₹39. 50 − 39 = 11.'),
    o('algorithm', 'Put the party plan in order.', ['Make a list of guests', 'Count the guests', 'Buy that many cups', 'Pour juice into every cup'], 'You cannot buy cups before you know how many.', 'List, count, buy, pour. Each step needs the one before it.')
  ]),
  chapter(3, 11, 'Filling and Lifting', [
    n('abstract', 'One melon weighs the same as 3 apples. One apple weighs the same as 4 lemons. How many lemons weigh the same as the melon?', 3 * 4, 'Swap each apple for lemons.', '3 apples, each worth 4 lemons: 3 × 4 = 12 lemons.', table(['🍈', '= 🍎 🍎 🍎'], ['🍎', '= 🍋 🍋 🍋 🍋'])),
    n('pattern', 'The tap drips more and more. How many drops come next?', 16, 'Look at how the gap grows: 1, 2, 3, 4...', 'The gaps are +1, +2, +3, +4, and next +5. 11 + 5 = 16.', seq(1, 2, 4, 7, 11, '?')),
    n('decompose', 'One jug fills 4 glasses. You have 3 full jugs and you fill 10 glasses. How many more glasses can you fill?', 3 * 4 - 10, 'How many glasses can 3 jugs fill?', '3 × 4 = 12 glasses. 12 − 10 = 2 more.'),
    o('algorithm', 'You have a 5-mug jar and a 3-mug jar. Put the steps in order to measure exactly 2 mugs.', ['Fill the 5-mug jar to the top', 'Pour from it into the empty 3-mug jar until that is full', 'Look at what is left in the 5-mug jar: 2 mugs'], 'What is 5 − 3?', 'Fill the big jar, pour out 3 mugs, and 2 mugs are left.')
  ]),
  chapter(3, 12, 'Give and Take', [
    n('abstract', 'One digit is covered: 5▒ − 27 = 29. Which digit is covered?', only(R(0, 9), d => 50 + d - 27 === 29), 'Turn it around: what is 29 + 27?', '29 + 27 = 56. The covered digit is 6.', seq('5▒', '−', 27, '=', 29)),
    n('pattern', 'What number comes next?', 54, 'Is it getting bigger or smaller? By how much?', 'Each number is 9 less. 63 − 9 = 54.', seq(90, 81, 72, 63, '?')),
    n('decompose', 'Pip has 30 beads and Loopa has 18. How many beads should Pip give Loopa so that both have the same?', only(R(0, 30), x => 30 - x === 18 + x), 'How many beads are there together? What is half of that?', 'Together 48 beads, so 24 each. Pip gives 30 − 24 = 6.'),
    n('algorithm', 'A spark is under cup 1. Glitch swaps cups 1 and 3, then cups 3 and 2. Which cup number is the spark under now?', swap(1, [[1, 3], [3, 2]]), 'Follow only the spark. Forget the empty cups.', 'The spark goes from place 1 to place 3, then from place 3 to place 2. It is under cup 2.', seq('🥤 1', '🥤 2', '🥤 3'))
  ]),
  chapter(3, 13, 'Time Goes On', [
    m('abstract', 'The numbers have fallen off the clock. The short hand is halfway between 4 and 5. The long hand points straight down. What time is it?', 'Half past 4', ['Half past 5', '5 o’clock', '6 o’clock'], 'When the long hand points straight down, half an hour has gone.', 'The hour is still 4, and half an hour has gone. It is half past 4.'),
    m('pattern', 'The school bus leaves again and again. When is the next bus?', '10:00', ['9:50', '9:60', '10:20'], 'How many minutes between two buses? There are 60 minutes in an hour.', 'A bus leaves every 20 minutes. 9:40 and 20 minutes more is 10:00.', seq('9:00', '9:20', '9:40', '?')),
    m('decompose', 'Today is Wednesday the 5th. What day is the 20th?', DAYS[(3 + 15) % 7], ['Wednesday', 'Friday', 'Tuesday'], 'The 12th and the 19th are Wednesdays too. Jump in weeks.', 'The 12th and the 19th are also Wednesdays. The 20th is one day later: Thursday.'),
    o('algorithm', 'Put Vinc’s day in order, earliest first.', ['Charge up at 6:30 am', 'School bell at 8:10 am', 'Lunch at 12:45 pm', 'Cricket at 5:00 pm'], 'Look at am and pm first.', 'The am times come first: 6:30 am, 8:10 am. Then 12:45 pm and 5:00 pm.')
  ]),
  chapter(3, 14, 'The Surajkund Fair', [
    m('abstract', 'This is the map of the fair stalls. Hoot turns the map a quarter turn to the right (clockwise). How does it look now?', pic(rot('###|#..|#..')), [pic(mir(rot('##.|#..|#..'))), pic('###|#..|#..'), pic('#..|#..|###')], 'Turn your head, or turn a piece of paper to try it.', 'The row along the top moves to the right side after a quarter turn.', cells('###|#..|#..')),
    n('pattern', 'The lights are put up in triangles. How many lights in the next one?', 15, 'How many lights are added each time?', 'We add 2, then 3, then 4, then 5. 10 + 5 = 15.', seq(1, 3, 6, 10, '?')),
    n('decompose', 'A ride costs ₹40 for an adult and ₹15 for a child. How many rupees do 2 adults and 3 children pay?', 2 * 40 + 3 * 15, 'Work out the adults and the children separately.', 'Adults: 80. Children: 45. Together ₹125.'),
    m('algorithm', 'Start at the gate and follow: forward, forward, turn left, forward, turn right, forward. Which stall do you reach?', walk('.....|.....|>....', 'FFLFRF'), ['C2', 'D3', 'E2'], 'After a left turn from facing right, you face up.', 'Two steps to C3, turn up and step to C2, turn right and step to D2.', board('.....|.....|>....', 'FFLFRF'))
  ])
];
