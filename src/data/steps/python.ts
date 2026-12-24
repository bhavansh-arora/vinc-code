/**
 * Questions and "change this program" tasks for the Python lessons that print or return something.
 * q: the first question is the level's predict step; the others come back later in daily practice.
 * Each question is [code, options, why, typed-in answers]. The FIRST option is the right one (they are shuffled for students).
 * 'An error' means the program stops with an error. `npm run check:steps` runs all of this in real Python.
 */
export type PyQuestion = [code: string, options: string[], why: string, inputs?: (string | number)[]];
export interface PyChange { say: string; sol: string; expected?: string; cases?: { inputs: (string | number)[]; expected: string }[]; tests?: string; uses?: string[]; defines?: string[] }
export const AN_ERROR = 'An error';

export const PY_STEPS: Record<string, { q: PyQuestion[]; change?: PyChange }> = {
  '5-L8': {
    q: [
      ['sunny = False\nwarm = True\nprint(sunny and warm)\nprint(sunny or warm)', ['False\nTrue', 'True\nFalse', 'False\nFalse', 'True\nTrue'], '`and` needs both to be True. `or` needs only one.'],
      ['hungry = True\nprint(not hungry)', ['False', 'True', 'not hungry', 'not True'], '`not` turns True into False, and False into True.'],
      ['a = True\nb = False\nprint(a and not b)', ['True', 'False', 'a', 'An error'], '`not b` is True, and `a` is True too, so both sides are True.']
    ],
    change: { say: 'Now make it print False, True, False. You may change `raining` and `cold`, but not the print lines.', sol: 'raining = False\ncold = True\nprint(raining and cold)\nprint(raining or cold)\nprint(not cold)\n', expected: 'False\nTrue\nFalse' }
  },
  '6-L1': {
    q: [
      ['print("Vinc")\nprint("is")\nprint("here")', ['Vinc\nis\nhere', 'Vinc is here', 'Vincishere', 'here\nis\nVinc'], 'Every print starts on a new line.'],
      ['print("2 + 3")', ['2 + 3', '5', '"2 + 3"', 'An error'], 'Text inside quotes is printed exactly as it is. Python does no sums in it.'],
      ['print("Hi")\nprint()\nprint("Bye")', ['Hi\n\nBye', 'Hi\nBye', 'HiBye', 'An error'], 'An empty print() gives an empty line.']
    ],
    change: { say: 'Keep your two lines and add a third one: Let us play!', sol: 'print("Hello, Vinc!")\nprint("I can code!")\nprint("Let us play!")\n', expected: 'Hello, Vinc!\nI can code!\nLet us play!' }
  },
  '6-L2': {
    q: [
      ['apples = 4\napples = 7\nprint(apples)', ['7', '4', '11', '4\n7'], 'A variable keeps only the last value you put in it.'],
      ['red = 2\nblue = 6\nblue = red\nprint(blue)', ['2', '6', '8', 'red'], '`blue = red` copies the value of red into blue.'],
      ['pens = 5\nprint("pens")', ['pens', '5', 'pens 5', 'An error'], 'With quotes it is just the word pens. Without quotes it would be the value.']
    ],
    change: { say: 'Vinc also found 4 moons. Make a variable `moons` and add it to `total`, so the program prints Total: 12.', sol: 'sparks = 3\nstars = 5\nmoons = 4\ntotal = sparks + stars + moons\nprint("Total:", total)\n', expected: 'Total: 12', uses: ['variable'] }
  },
  '6-L3': {
    q: [
      ['n = 10\nfor i in range(3):\n    n = n + 1\nprint(n)', ['13', '11\n12\n13', '10', '30'], 'The loop adds 1 three times. The print is outside the loop, so it runs once.'],
      ['for i in range(4):\n    print(i)', ['0\n1\n2\n3', '1\n2\n3\n4', '0\n1\n2\n3\n4', '4'], 'range(4) starts at 0 and stops before 4.'],
      ['n = 0\nfor i in range(2):\n    n = n + 5\n    print(n)', ['5\n10', '10', '5\n5', '0\n5'], 'The print is inside the loop, so it shows n after every turn.']
    ],
    change: { say: 'Now count in twos: print 2, 4 and 6.', sol: 'sparks = 0\nfor i in range(3):\n    sparks = sparks + 2\n    print(sparks)\n', expected: '2\n4\n6', uses: ['for', 'variable'] }
  },
  '6-L4': {
    q: [
      ['a = "2"\nb = "3"\nprint(a + b)', ['23', '5', '2 3', 'An error'], 'In quotes, 2 and 3 are text. Adding text joins it.'],
      ['age = 9\nprint("Age: " + age)', ['An error', 'Age: 9', 'Age: age', 'Age:9'], 'You cannot add text and a number. Use str(age) or an f-string.'],
      ['pet = "cat"\nprint(f"My {pet} is 3")', ['My cat is 3', 'My {pet} is 3', 'My pet is 3', 'An error'], 'In an f-string, {pet} is replaced by the value of pet.']
    ],
    change: { say: 'Add a second line that doubles the sparks: Tomorrow: 24 sparks. Let Python work out the 24.', sol: 'name = "Vinc"\nsparks = 12\nprint(f"{name} has {sparks} sparks")\nprint(f"Tomorrow: {sparks * 2} sparks")\n', expected: 'Vinc has 12 sparks\nTomorrow: 24 sparks' }
  },
  '6-L5': {
    q: [
      ['print(14 // 4)\nprint(14 % 4)', ['3\n2', '3.5\n2', '2\n3', '4\n2'], '14 ÷ 4 is 3 full groups, with 2 left over.'],
      ['print(20 % 5)', ['0', '4', '5', '20'], '20 divides by 5 exactly, so nothing is left over.'],
      ['print(7 // 10)', ['0', '0.7', '7', '1'], 'Not even one full group of 10 fits in 7.']
    ],
    change: { say: 'Now 23 sparks are shared by 4 friends. Change only the numbers.', sol: 'sparks = 23\nfriends = 4\neach = sparks // friends\nprint("Each friend gets", each)\nprint("Left over:", sparks % friends)\n', expected: 'Each friend gets 5\nLeft over: 3' }
  },
  '6-L6': {
    q: [
      ['coins = 2\nfor i in range(3):\n    coins = coins + 2\nprint(coins)', ['8', '6', '5', '2'], 'It starts at 2, not 0, and then adds 2 three times.'],
      ['total = 0\nfor i in range(3):\n    total = 5\nprint(total)', ['5', '15', '0', '3'], '`total = 5` replaces the value each time. It does not add.'],
      ['n = 6\nfor i in range(2):\n    n = n - 1\nprint(n)', ['4', '5', '6', '8'], 'The loop takes 1 away two times.']
    ],
    change: { say: 'Vinc now finishes 3 levels every day. Keep the 4-day loop and print 12.', sol: 'levels_done = 0\nfor i in range(4):\n    levels_done = levels_done + 3\nprint(levels_done)\n', expected: '12', uses: ['for'] }
  },
  '6-L7': {
    q: [
      ['n = input()\nprint(n + n)', ['44', '8', 'nn', 'An error'], 'input() always gives text, so + joins 4 and 4.', [4]],
      ['n = int(input())\nprint(n + n)', ['8', '44', 'n + n', 'An error'], 'int() turns the text into a number, so + really adds.', [4]],
      ['name = input()\nprint("Hi name")', ['Hi name', 'Hi Asha', 'Asha', 'An error'], 'name is inside the quotes, so it is printed as a word.', ['Asha']]
    ],
    change: {
      say: 'Do not talk about next year. Say how old they were last year: Last year you were 8',
      sol: 'name = input("What is your name? ")\nprint("Hi " + name + "! I am Vinc.")\nage = int(input("How old are you? "))\nprint("Last year you were", age - 1)\n',
      cases: [{ inputs: ['Aarav', 9], expected: 'What is your name? Aarav\nHi Aarav! I am Vinc.\nHow old are you? 9\nLast year you were 8' }, { inputs: ['Diya', 11], expected: 'What is your name? Diya\nHi Diya! I am Vinc.\nHow old are you? 11\nLast year you were 10' }]
    }
  },
  '6-L8': {
    q: [
      ['score = 5\nif score > 5:\n    print("Win")\nelse:\n    print("Play again")', ['Play again', 'Win', 'Win\nPlay again', 'An error'], '5 is not more than 5. Use >= if 5 should win too.'],
      ['x = 8\nif x > 3:\n    print("A")\nif x > 6:\n    print("B")', ['A\nB', 'A', 'B', 'An error'], 'These are two separate ifs, so both are checked.'],
      ['x = 2\nif x > 3:\n    print("Big")\nprint("Done")', ['Done', 'Big\nDone', 'Big', 'An error'], '"Done" is outside the if, so it is always printed.']
    ],
    change: {
      say: 'Add a third answer: when the fuel is 10 or more, print Full tank! instead.',
      sol: 'fuel = int(input("Fuel? "))\nif fuel >= 10:\n    print("Full tank!")\nelif fuel >= 5:\n    print("Ready for launch!")\nelse:\n    print("Need more fuel")\n',
      cases: [{ inputs: [12], expected: 'Fuel? 12\nFull tank!' }, { inputs: [10], expected: 'Fuel? 10\nFull tank!' }, { inputs: [7], expected: 'Fuel? 7\nReady for launch!' }, { inputs: [2], expected: 'Fuel? 2\nNeed more fuel' }], uses: ['if']
    }
  },
  '6-L9': {
    q: [
      ['n = 3\nwhile n > 0:\n    n = n - 1\n    print(n)', ['2\n1\n0', '3\n2\n1', '3\n2\n1\n0', '2\n1'], 'n gets smaller before it is printed.'],
      ['n = 1\nwhile n < 20:\n    n = n * 3\nprint(n)', ['27', '9', '20', '3\n9\n27'], '1, 3, 9 are all less than 20, so it goes on once more to 27 and stops.'],
      ['n = 0\nwhile n > 0:\n    print("Go")\nprint("Stop")', ['Stop', 'Go\nStop', 'Go', 'It never stops'], '0 is not more than 0, so the loop never starts.']
    ],
    change: {
      say: 'Count down in twos. From 6 it prints 6, 4, 2 and then Lift off!',
      sol: 'n = int(input("Start from? "))\nwhile n > 0:\n    print(n)\n    n = n - 2\nprint("Lift off!")\n',
      cases: [{ inputs: [6], expected: 'Start from? 6\n6\n4\n2\nLift off!' }, { inputs: [5], expected: 'Start from? 5\n5\n3\n1\nLift off!' }], uses: ['while']
    }
  },
  '6-L11': {
    q: [
      ['print("Start")\nprint(scor)\nprint("End")', ['Start\nthen an error', 'Start\nEnd', 'Start\nscor\nEnd', 'Nothing at all'], 'Python runs line by line. It stops at line 2, because scor was never made.'],
      ['x = 4\nif x == 4:\n    print("Yes")\nprint("No")', ['Yes\nNo', 'Yes', 'No', 'An error'], '"No" is not inside the if and there is no else, so it is always printed.'],
      ['Print("Hello")', ['An error', 'Hello', 'Print', '"Hello"'], 'Python cares about capital letters: print, not Print.']
    ],
    change: { say: 'Set the score to 3 and add an else, so the program prints Keep trying! and then Score: 3.', sol: 'score = 3\nif score > 5:\n    print("Great job!")\nelse:\n    print("Keep trying!")\nprint("Score: " + str(score))\n', expected: 'Keep trying!\nScore: 3', uses: ['if', 'else'] }
  },
  '6-L12': {
    q: [
      ['km = 6\nif km <= 5:\n    fare = 30\nelse:\n    fare = 30 + (km - 5) * 10\nprint(fare)', ['40', '30', '90', '60'], 'One kilometre is over the first 5, so it costs 30 + 1 × 10.'],
      ['n = 4\nprice = 20\nif n >= 4:\n    price = 15\nprint(n * price)', ['60', '80', '15', '75'], 'With 4 or more, the price drops to 15. 4 × 15 is 60.'],
      ['t = 35\nif t > 30:\n    print("Hot")\nelif t > 20:\n    print("Warm")\nelse:\n    print("Cold")', ['Hot', 'Hot\nWarm', 'Warm', 'Cold'], 'Only the first true part runs. After "Hot", the rest is skipped.']
    ],
    change: {
      say: 'New fares! Up to 3 stations cost ₹15. Every station after that costs ₹4 more.',
      sol: 'stations = int(input("Stations? "))\nif stations <= 3:\n    fare = 15\nelse:\n    fare = 15 + (stations - 3) * 4\nprint("Fare: ₹" + str(fare))\n',
      cases: [{ inputs: [1], expected: 'Stations? 1\nFare: ₹15' }, { inputs: [3], expected: 'Stations? 3\nFare: ₹15' }, { inputs: [5], expected: 'Stations? 5\nFare: ₹23' }, { inputs: [10], expected: 'Stations? 10\nFare: ₹43' }], uses: ['if']
    }
  },
  '7-L1': {
    q: [
      ['def hello():\n    print("Hi")\n\nprint("Start")\nhello()', ['Start\nHi', 'Hi\nStart', 'Hi\nStart\nHi', 'Start'], 'def only teaches the move. It runs when you call hello().'],
      ['def beep():\n    print("Beep")\n\nprint("Ready")', ['Ready', 'Beep\nReady', 'Ready\nBeep', 'An error'], 'beep() is never called, so it never runs.'],
      ['def clap():\n    print("Clap")\n    print("Clap")\n\nclap()\nclap()', ['Clap\nClap\nClap\nClap', 'Clap\nClap', 'Clap', 'An error'], 'Two prints in each call, and two calls: four lines.']
    ],
    change: { say: 'Make `greet` print a second line, Nice to meet you! Keep both calls.', sol: 'def greet():\n    print("Hi, I am Vinc!")\n    print("Nice to meet you!")\n\ngreet()\ngreet()\n', expected: 'Hi, I am Vinc!\nNice to meet you!\nHi, I am Vinc!\nNice to meet you!', defines: ['greet'] }
  },
  '7-L4': {
    q: [
      ['def add_one(n):\n    return n + 1\n\nx = add_one(5)\nprint(x * 2)', ['12', '10', '6', '11'], 'add_one(5) gives back 6. Then 6 × 2 is 12.'],
      ['def triple(n):\n    return n * 3\n\ntriple(4)\nprint("Done")', ['Done', '12\nDone', '12', 'An error'], 'return gives the value back, but nobody prints it.'],
      ['def show(n):\n    print(n * 3)\n\nx = show(2)\nprint(x)', ['6\nNone', '6\n6', '6', 'None'], 'show prints, but returns nothing. Python calls that None.']
    ],
    change: { say: 'Add a function `quadruple(n)` that returns the number times 4. Let it use `double` two times.', sol: 'def double(n):\n    return n * 2\n\ndef quadruple(n):\n    return double(double(n))\n', tests: 'assert double(3) == 6, "Keep double(n) working"\nfor n, want in [(3, 12), (0, 0), (-2, -8)]:\n    got = quadruple(n)\n    assert got == want, f"quadruple({n}) should return {want}, but it returned {got}"', uses: ['return'], defines: ['double', 'quadruple'] }
  },
  '7-L6': {
    q: [
      ['def hop(n=2):\n    return n * 10\n\nprint(hop())\nprint(hop(3))', ['20\n30', '20\n20', '30\n30', 'An error'], 'With nothing in the brackets, n is 2. With 3 in the brackets, n is 3.'],
      ['def greet(name="friend"):\n    print("Hi " + name)\n\ngreet("Tara")', ['Hi Tara', 'Hi friend', 'Hi name', 'Hi friend Tara'], 'The default is used only when you give no name.'],
      ['print("ha" * 3)', ['hahaha', 'ha3', 'ha ha ha', 'An error'], 'Text times 3 repeats the text, without spaces.']
    ],
    change: { say: 'Give `stars_text` a second default: `ch="★"`. Then stars_text(2, "✦") returns "✦✦".', sol: 'def stars_text(n=3, ch="★"):\n    return ch * n\n', tests: 'assert stars_text() == "★★★", "stars_text() should still return 3 stars"\nassert stars_text(5) == "★★★★★", "stars_text(5) should return 5 stars"\nassert stars_text(2, "✦") == "✦✦", "stars_text(2, \\"✦\\") should return ✦✦"', defines: ['stars_text'] }
  },
  '7-L7': {
    q: [
      ['def square(n):\n    return n * n\n\ndef both(a, b):\n    return square(a) + square(b)\n\nprint(both(2, 3))', ['13', '25', '10', '5'], 'square(2) is 4 and square(3) is 9. Together 13.'],
      ['def half(n):\n    return n // 2\n\nprint(half(half(20)))', ['5', '10', '20', '2'], 'The inside call goes first: half(20) is 10, then half(10) is 5.'],
      ['def box(w, h):\n    return f"{w} by {h}"\n\nprint(box(2, 6))', ['2 by 6', '6 by 2', 'w by h', '12'], 'The first value goes to w and the second to h.']
    ],
    change: {
      say: 'When both sides are the same, `describe` should add " (a square)" at the end: "5x5: area 25, perimeter 20 (a square)".',
      sol: 'def area(w, h):\n    return w * h\n\ndef perimeter(w, h):\n    return 2 * (w + h)\n\ndef describe(w, h):\n    text = f"{w}x{h}: area {area(w, h)}, perimeter {perimeter(w, h)}"\n    if w == h:\n        text = text + " (a square)"\n    return text\n',
      tests: 'assert describe(3, 4) == "3x4: area 12, perimeter 14", f"describe(3, 4) returned {describe(3, 4)!r}"\nassert describe(5, 5) == "5x5: area 25, perimeter 20 (a square)", f"describe(5, 5) returned {describe(5, 5)!r}"', defines: ['area', 'perimeter', 'describe']
    }
  },
  '7-L8': {
    q: [
      ['def minus(a, b):\n    return a - b\n\nprint(minus(3, 10))', ['-7', '7', '13', 'An error'], 'The order matters: a is 3 and b is 10, so it is 3 − 10.'],
      ['def tag(first, last):\n    print(last, first)\n\ntag("Ravi", "Das")', ['Das Ravi', 'Ravi Das', 'last first', 'An error'], 'first is "Ravi" and last is "Das". The print shows last before first.'],
      ['def share(total, people):\n    return total // people\n\nprint(share(12, 3))', ['4', '0', '36', '9'], 'total is 12 and people is 3, so each gets 4.']
    ],
    change: { say: 'Now the book costs ₹45 and you pay with a ₹100 note. Also print it as text: Change: 55', sol: 'def change(paid, price):\n    return paid - price\n\nprint("Change:", change(100, 45))\n', expected: 'Change: 55' }
  },
  '7-L9': {
    q: [
      ['for i in range(1, 4):\n    print("*" * i)', ['*\n**\n***', '***\n***\n***', '*\n**\n***\n****', '1\n2\n3'], 'i is 1, then 2, then 3. The star is repeated that many times.'],
      ['for i in range(2, 5):\n    print(i)', ['2\n3\n4', '2\n3\n4\n5', '0\n1\n2\n3\n4', '2\n5'], 'range(2, 5) starts at 2 and stops before 5.'],
      ['def line(n):\n    print("-" * n)\n\nline(2)\nline(4)', ['--\n----', '------', '2\n4', '- -\n- - - -'], 'Each call prints its own line of n dashes.']
    ],
    change: { say: 'Turn the triangle upside down: 4 first, then 3, 2 and 1.', sol: 'def row(n, ch):\n    print(ch * n)\n\nfor i in range(4, 0, -1):\n    row(i, "✦")\n', expected: '✦✦✦✦\n✦✦✦\n✦✦\n✦', uses: ['for'], defines: ['row'] }
  },
  '7-L10': {
    q: [
      ['x = 1\ndef change():\n    x = 99\n\nchange()\nprint(x)', ['1', '99', '100', 'An error'], 'The x inside the function is a different box. The outside x stays 1.'],
      ['def pack():\n    books = 3\n    return books\n\nprint(pack() + 1)', ['4', '3', 'books', 'An error'], 'return hands the 3 out of the function.'],
      ['def pack():\n    books = 3\n\npack()\nprint(books)', ['An error', '3', 'books', 'None'], 'books lives only inside pack. Outside, Python does not know it.']
    ],
    change: { say: 'Let `make_tea(guests)` return one cup more than the number of guests. With 4 guests the program prints Cups: 5.', sol: 'def make_tea(guests):\n    cups = guests + 1\n    return cups\n\ncups = make_tea(4)\nprint("Cups:", cups)\n', expected: 'Cups: 5', uses: ['return'] }
  },
  '7-L12': {
    q: [
      ['print("a-b-a-c".count("a"))', ['2', '1', '3', 'a'], 'count tells how many times "a" is in the text.'],
      ['def odd(n):\n    return n % 2 == 1\n\nprint(odd(6))', ['False', 'True', '0', '6'], '6 % 2 is 0, and 0 is not equal to 1.'],
      ['print(max(4, 9, 7) - min(4, 9, 7))', ['5', '9', '4', '2'], 'The biggest is 9 and the smallest is 4.']
    ],
    change: {
      say: 'Add a fourth tool: `smallest(a, b, c)` returns the smallest number.',
      sol: 'def is_even(n):\n    return n % 2 == 0\n\ndef biggest(a, b, c):\n    return max(a, b, c)\n\ndef count_sparks(text):\n    return text.count("*")\n\ndef smallest(a, b, c):\n    return min(a, b, c)\n',
      tests: 'assert is_even(4) and biggest(3, 9, 2) == 9 and count_sparks("*.*") == 2, "Keep the first three tools working"\nassert smallest(3, 9, 2) == 2 and smallest(-1, -5, -3) == -5 and smallest(4, 4, 6) == 4, "smallest is not right"', defines: ['is_even', 'biggest', 'count_sparks', 'smallest']
    }
  },
  '8-L1': {
    q: [
      ['pets = ["cat", "dog", "cow"]\nprint(pets[1])', ['dog', 'cat', 'cow', 'pets'], 'Counting starts at 0, so [1] is the second item.'],
      ['n = [10, 20, 30, 40]\nprint(n[-1] - n[0])', ['30', '40', '10', '20'], '[-1] is the last item, 40. [0] is the first, 10.'],
      ['n = [5, 6]\nprint(n[2])', ['An error', '6', '5', '2'], 'There are items 0 and 1. Item 2 does not exist.']
    ],
    change: { say: 'Now print the second spark count, and then how many counts are in the list.', sol: 'sparks = [4, 7, 1]\nprint(sparks[1])\nprint(len(sparks))\n', expected: '7\n3', uses: ['list'] }
  },
  '8-L2': {
    q: [
      ['total = 0\nfor n in [2, 3, 4]:\n    total = total + n\n    print(total)', ['2\n5\n9', '9', '2\n3\n4', '0\n2\n5'], 'The print is inside the loop, so you see the total grow.'],
      ['for w in ["go", "stop"]:\n    print(w * 2)', ['gogo\nstopstop', 'go\nstop', 'go go\nstop stop', 'go\ngo\nstop\nstop'], 'w is "go" first and "stop" next. Text times 2 repeats it.'],
      ['big = 0\nfor n in [3, 8, 5]:\n    if n > big:\n        big = n\nprint(big)', ['8', '5', '3', '16'], 'big changes only when a larger number comes, so it ends with the largest.']
    ],
    change: { say: 'Add only the scores that are 8 or more. The program prints Total: 18.', sol: 'scores = [5, 8, 10]\ntotal = 0\nfor s in scores:\n    if s >= 8:\n        total = total + s\nprint("Total:", total)\n', expected: 'Total: 18', uses: ['for', 'if'] }
  },
  '8-L3': {
    q: [
      ['bag = ["pen"]\nbag.append("book")\nprint(len(bag))', ['2', '1', 'book', "['pen', 'book']"], 'append adds one item, so there are two.'],
      ['n = [1, 2]\nn.append(3)\nprint(n[0], n[-1])', ['1 3', '1 2', '2 3', '1 -1'], 'append puts the new item at the end, so it is now the last one.'],
      ['a = []\nfor i in range(3):\n    a.append(i)\nprint(a)', ['[0, 1, 2]', '[1, 2, 3]', '[3]', '[]'], 'i is 0, 1 and 2, and each is added to the end.']
    ],
    change: { say: 'Vinc found gears too. Append them last, so the program prints 4 and gears.', sol: 'parts = []\nparts.append("wheels")\nparts.append("spring legs")\nparts.append("antenna")\nparts.append("gears")\nprint(len(parts))\nprint(parts[-1])\n', expected: '4\ngears' }
  },
  '8-L4': {
    q: [
      ['a = [7, 8, 9]\nfor i in range(len(a) - 1):\n    print(a[i])', ['7\n8', '7\n8\n9', '8\n9', '0\n1'], 'len(a) − 1 is 2, so i is only 0 and 1. The last item is missed.'],
      ['a = [7, 8, 9]\nprint(len(a), a[len(a) - 1])', ['3 9', '3 8', '2 9', 'An error'], 'There are 3 items, and the last one is at place 2.'],
      ['a = [4, 5, 6]\nfor i in range(0, 3, 2):\n    print(a[i])', ['4\n6', '4\n5\n6', '5', '4\n5'], 'The 2 at the end means: go up in twos. So i is 0, then 2.']
    ],
    change: { say: 'Print the spark counts backwards: 8, 2, 6, 3.', sol: 'sparks = [3, 6, 2, 8]\nfor i in range(len(sparks) - 1, -1, -1):\n    print(sparks[i])\n', expected: '8\n2\n6\n3', uses: ['for'] }
  },
  '8-L5': {
    q: [
      ['print(sorted([4, 1, 3])[0])', ['1', '4', '3', '0'], 'sorted puts the smallest first, and [0] is the first item.'],
      ['n = [9, 7, 5, 3]\nprint(n[:2])', ['[9, 7]', '[9, 7, 5]', '[5, 3]', '5'], '[:2] takes the items before place 2: places 0 and 1.'],
      ['n = [2, 6, 4]\nprint(sorted(n, reverse=True))', ['[6, 4, 2]', '[2, 4, 6]', '[4, 6, 2]', '[2, 6, 4]'], 'reverse=True sorts from big to small.']
    ],
    change: {
      say: 'Let the caller choose how many: `top_three(scores, n=3)` returns the n highest scores.',
      sol: 'def top_three(scores, n=3):\n    return sorted(scores, reverse=True)[:n]\n',
      tests: 'assert top_three([5, 9, 1, 7, 3]) == [9, 7, 5], "Without n, it should still return three scores"\nassert top_three([5, 9, 1, 7, 3], 2) == [9, 7], f"top_three(..., 2) returned {top_three([5, 9, 1, 7, 3], 2)}"\nassert top_three([4, 8], 1) == [8], "With n = 1, only the highest score"', defines: ['top_three']
    }
  },
  '8-L6': {
    q: [
      ['ages = {"Asha": 12, "Ravi": 13}\nprint(ages["Ravi"])', ['13', '12', 'Ravi', 'ages'], 'You look up the key "Ravi" and get its value.'],
      ['d = {"a": 1}\nprint(d.get("b", 0))', ['0', '1', 'b', 'An error'], 'There is no key "b", so get gives the default, 0.'],
      ['d = {"tea": 10}\nd["tea"] = 15\nd["milk"] = 20\nprint(len(d))', ['2', '3', '1', '45'], '"tea" is changed, not added twice. So there are two keys.']
    ],
    change: {
      say: 'Teach Vinc to answer "thanks" with "You are welcome!", and make unknown messages get "Tell me more!".',
      sol: 'replies = {"hi": "Hello!", "name": "I am Vinc.", "bye": "See you soon!", "thanks": "You are welcome!"}\n\ndef reply(message):\n    return replies.get(message.lower().strip(), "Tell me more!")\n',
      tests: 'assert reply("hi") == "Hello!" and reply("bye") == "See you soon!", "Keep the old replies"\nassert reply(" Thanks ") == "You are welcome!", "Add a reply for thanks"\nassert reply("pizza?") == "Tell me more!", "Change the answer for unknown messages"', uses: ['dict'], defines: ['reply']
    }
  },
  '8-L7': {
    q: [
      ['def on_key(key):\n    if key == "up":\n        print("Hop")\n    else:\n        print("Rest")\n\non_key("up")\non_key("down")', ['Hop\nRest', 'Hop\nHop', 'Rest\nRest', 'Hop'], '"up" runs the first part. Every other key runs the else.'],
      ['def on_key(key):\n    if key == "left":\n        print("Turn")\n\nfor k in ["up", "left", "left"]:\n    on_key(k)', ['Turn\nTurn', 'Turn', 'Turn\nTurn\nTurn', 'up\nTurn\nTurn'], 'Only "left" does something, and it comes twice.'],
      ['def on_click(times):\n    print("Pop" * times)\n\non_click(1)\non_click(2)', ['Pop\nPopPop', 'Pop\nPop', 'PopPopPop', 'Pop 1\nPop 2'], 'Every event calls the function with its own value.']
    ]
  },
  '8-L8': {
    q: [
      ['print(abs(3 - 10))', ['7', '-7', '13', '3'], 'abs gives the distance, which is never below zero.'],
      ['best = 999\nfor gap in [40, 15, 60]:\n    if gap < best:\n        best = gap\nprint(best)', ['15', '40', '60', '999'], 'best keeps the smallest gap seen so far.'],
      ['data = [(10, "cold"), (90, "hot")]\nfor value, label in data:\n    print(label)', ['cold\nhot', '10\n90', '(10, "cold")\n(90, "hot")', 'hot'], 'Each pair is opened into value and label. Only label is printed.']
    ],
    change: {
      say: 'Teach Vinc a third colour. Add two "yellow" examples, near 140 and 150, so classify(145) returns "yellow".',
      sol: 'training = [(250, "red"), (230, "red"), (40, "green"), (60, "green"), (140, "yellow"), (150, "yellow")]\n\ndef classify(redness):\n    best_label = None\n    best_gap = 999\n    for value, label in training:\n        gap = abs(value - redness)\n        if gap < best_gap:\n            best_gap = gap\n            best_label = label\n    return best_label\n',
      tests: 'assert len(training) >= 6, "Keep the old examples and add two new ones"\nfor v, want in [(240, "red"), (50, "green"), (145, "yellow"), (155, "yellow"), (130, "yellow")]:\n    got = classify(v)\n    assert got == want, f"classify({v}) should be {want!r}, but it was {got!r}"', uses: ['for'], defines: ['classify']
    }
  },
  '8-L9': {
    q: [
      ['right = 0\nfor g, a in zip(["x", "y", "x"], ["x", "x", "x"]):\n    if g == a:\n        right = right + 1\nprint(right)', ['2', '3', '1', '0'], 'zip puts the lists side by side. The first and third pairs match.'],
      ['print(3 / 4 * 100)', ['75.0', '75', '0.75', '34'], 'The / sign always gives a decimal number, so it is 75.0.'],
      ['tests = 5\nwrong = 1\nprint((tests - wrong) / tests)', ['0.8', '0.2', '4', '80'], '4 of the 5 are right, and 4 ÷ 5 is 0.8.']
    ],
    change: {
      say: 'Add `mistakes(guesses, answers)`, which returns how many guesses are wrong. Keep `accuracy`.',
      sol: 'def accuracy(guesses, answers):\n    right = 0\n    for g, a in zip(guesses, answers):\n        if g == a:\n            right = right + 1\n    return right / len(answers) * 100\n\ndef mistakes(guesses, answers):\n    wrong = 0\n    for g, a in zip(guesses, answers):\n        if g != a:\n            wrong = wrong + 1\n    return wrong\n',
      tests: 'assert accuracy(["a", "b"], ["a", "a"]) == 50, "Keep accuracy working"\nassert mistakes(["a", "b"], ["a", "a"]) == 1, "One guess is wrong here"\nassert mistakes(["x"] * 4, ["x"] * 4) == 0, "Nothing is wrong here"\nassert mistakes(["p", "q", "r"], ["q", "r", "p"]) == 3, "All three are wrong here"', defines: ['accuracy', 'mistakes']
    }
  },
  '8-L10': {
    q: [
      ['data = [(1, "low"), (2, "low"), (9, "low")]\nprint(data[2][1])', ['low', '9', 'high', '2'], 'data[2] is (9, "low"), and [1] is its label. The program uses the label it was given, right or wrong.'],
      ['best = None\nprint(best)', ['None', '0', 'best', 'An error'], 'None is Python\u2019s way to say "nothing yet".'],
      ['a, b = 3, 8\na, b = b, a\nprint(a, b)', ['8 3', '3 8', '8 8', '3 3'], 'Both values are swapped at the same moment.']
    ],
    change: {
      say: 'A careful AI says when it does not know. If the closest example is more than 50 away, return "not sure".',
      sol: 'training = [(250, "red"), (230, "red"), (40, "green"), (60, "green"), (220, "red"), (70, "green")]\n\ndef classify(redness):\n    best_label, best_gap = None, 999\n    for value, label in training:\n        if abs(value - redness) < best_gap:\n            best_gap, best_label = abs(value - redness), label\n    if best_gap > 50:\n        return "not sure"\n    return best_label\n',
      tests: 'for v, want in [(235, "red"), (65, "green"), (200, "red"), (145, "not sure"), (110, "green")]:\n    got = classify(v)\n    assert got == want, f"classify({v}) gave {got!r}, should be {want!r}"', defines: ['classify']
    }
  },
  '8-L11': {
    q: [
      ['print("box" in "lunch boxes")', ['True', 'False', 'box', '1'], '"boxes" contains the letters b, o, x, so "box" is found.'],
      ['bins = {"wet": ["peel"], "dry": ["paper", "can"]}\nfor name, words in bins.items():\n    print(name, len(words))', ['wet 1\ndry 2', 'peel 1\npaper 2', 'wet\ndry', '1\n2'], 'items() gives each key with its list. len counts the list.'],
      ['def find(n):\n    for x in [1, 2, 3]:\n        if x == n:\n            return "yes"\n    return "no"\n\nprint(find(2))', ['yes', 'no', 'yes\nno', '2'], 'return ends the function at once, so "no" is never reached.']
    ],
    change: {
      say: 'Add a new bin, "e-waste", for battery, charger and phone.',
      sol: 'BINS = {\n    "plastic": ["bottle", "wrapper", "plastic"],\n    "paper": ["newspaper", "box"],\n    "food": ["peel", "rice"],\n    "e-waste": ["battery", "charger", "phone"],\n}\n\ndef sort_waste(item):\n    for bin_name, words in BINS.items():\n        for word in words:\n            if word in item.lower():\n                return bin_name\n    return "ask a teacher"\n',
      tests: 'cases = {"Plastic bottle": "plastic", "banana peel": "food", "Old phone": "e-waste", "dead battery": "e-waste", "phone charger": "e-waste", "old shoe": "ask a teacher"}\nfor item, want in cases.items():\n    got = sort_waste(item)\n    assert got == want, f"sort_waste({item!r}) gave {got!r}, should be {want!r}"', uses: ['for'], defines: ['sort_waste']
    }
  },
  '8-L12': {
    q: [
      ['need = ["a", "b", "c"]\nhave = ["b"]\nfor x in need:\n    if x not in have:\n        print(x)', ['a\nc', 'b', 'a\nb\nc', 'c'], 'It prints the needed items that are not in the have list.'],
      ['def ready(parts):\n    return len(parts) == 0\n\nprint(ready(["gear"]))', ['False', 'True', '1', 'gear'], 'The list has 1 item, and 1 is not equal to 0.'],
      ['out = []\nfor n in [1, 2, 3, 4]:\n    if n % 2 == 0:\n        out.append(n)\nprint(out)', ['[2, 4]', '[1, 3]', '[1, 2, 3, 4]', '2'], 'Only the even numbers are added to the list.']
    ],
    change: {
      say: 'Add `progress(parts)`, which returns text like "2 of 6 parts".',
      sol: 'NEEDED = ["wheels", "spring legs", "antenna", "memory chip", "gears", "ai brain"]\n\ndef missing(parts):\n    result = []\n    for p in NEEDED:\n        if p not in parts:\n            result.append(p)\n    return result\n\ndef ready(parts):\n    return len(missing(parts)) == 0\n\ndef progress(parts):\n    have = len(NEEDED) - len(missing(parts))\n    return f"{have} of {len(NEEDED)} parts"\n',
      tests: 'assert ready(list(NEEDED)) is True and ready(["wheels"]) is False, "Keep ready working"\nassert progress(["wheels", "gears"]) == "2 of 6 parts", f"progress gave {progress([\'wheels\', \'gears\'])!r}"\nassert progress([]) == "0 of 6 parts" and progress(NEEDED) == "6 of 6 parts", "Check no parts and all parts"\nassert progress(["shoe"]) == "0 of 6 parts", "Count only parts that are needed"', defines: ['missing', 'ready', 'progress']
    }
  }
};
