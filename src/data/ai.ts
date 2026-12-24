/**
 * The twelve AI modules of the CBSE framework (Classes 6 to 8, four a year, five hours each).
 * Module names and hours follow the framework; the lessons, labs, activities and quizzes are VINC's own.
 * All labs run in the browser: no accounts, no outside AI service, and nothing a student types into a lab is sent anywhere.
 */
import { m, shuffled, type Puzzle } from './ct/kit';

export interface SortLab { kind: 'sort'; title: string; intro: string; bins: { id: string; label: string; icon: string }[]; items: { text: string; bin: string; why: string }[] }
export interface OrderLab { kind: 'order'; title: string; intro: string; steps: { title: string; what: string }[] }
export type Lab = SortLab | OrderLab | { kind: 'rule' | 'password' | 'predict' | 'chart' | 'unfair' | 'balance' | 'teach'; title: string; intro: string };
export interface Card { icon: string; title: string; text: string[]; example?: string }
export interface AiModule {
  id: string; grade: number; n: number; title: string; focus: string; hours: number; ethics: string;
  outcomes: string[]; cards: Card[]; labs: Lab[];
  activity: { title: string; needs: string; steps: string[] };
  talk: string; journal: string; quiz: Puzzle[];
}
type Q = ReturnType<typeof m>;
const q = (prompt: string, right: string, wrong: string[], hint: string, explain: string): Q => m('abstract', prompt, right, wrong, hint, explain);
const mod = (grade: number, n: number, d: Omit<AiModule, 'id' | 'grade' | 'n' | 'hours' | 'quiz'> & { quiz: Q[] }): AiModule => {
  const id = `ai-${grade}-${n}`;
  return { ...d, id, grade, n, hours: 5, quiz: d.quiz.map((x, i) => {
    const qid = `${id}-q${i + 1}`, right = x.options![0], options = shuffled(x.options!, qid);
    return { ...x, id: qid, grade, chapter: 0, options, answer: options.indexOf(right) };
  }) };
};

export const AI_MODULES: AiModule[] = [
  /* ------------------------------ Class 6 ------------------------------ */
  mod(6, 1, {
    title: 'Introduction to AI and Everyday Examples', focus: 'What AI is, AI and automation, people and machines, and the three ways machines learn', ethics: 'Responsible use',
    outcomes: ['Say in your own words what AI is', 'Tell AI apart from automation', 'Compare what people and machines are good at', 'Name the three ways machines learn'],
    cards: [
      { icon: '🤖', title: 'What is AI?', text: ['Artificial Intelligence (AI) is when a computer does a job that usually needs human thinking: knowing a face, understanding speech, or guessing the next word.', 'It does this by finding patterns in lots of examples. It does not have feelings, and it does not "know" things the way you do.'], example: 'A phone that groups all the photos of your grandmother is using AI.' },
      { icon: '⚙️', title: 'AI or automation?', text: ['Automation follows fixed rules that a person wrote. It does the same thing every time.', 'AI learns its rules from examples, so it can handle something it has not seen before. It can also get it wrong.'], example: 'A lift that goes to floor 3 when you press 3 is automation. A camera that spots a helmet in any photo is AI.' },
      { icon: '🧠', title: 'People and machines', text: ['Machines are fast, never bored, and good at looking through thousands of examples.', 'People understand meaning, care about others, use common sense, and can learn from just one or two examples.'], example: 'A child learns what a camel is from one trip to a fair. An AI may need many camel photos.' },
      { icon: '🎓', title: 'Three ways to learn', text: ['Supervised learning: examples come with the right answers, like flash cards.', 'Unsupervised learning: there are no answers. The machine groups things that are alike, like sorting a box of buttons.', 'Reinforcement learning: the machine tries, gets a reward or a penalty, and improves, like training a puppy.'], example: 'A game robot tries many paths and gets a point for each good one. That is reinforcement learning.' }
    ],
    labs: [{ kind: 'sort', title: 'AI or automation?', intro: 'Glitch mixed up the machines. Put each one in the right box.', bins: [{ id: 'ai', label: 'AI: learns from examples', icon: '🧠' }, { id: 'auto', label: 'Automation: fixed rules', icon: '⚙️' }], items: [
      { text: 'A washing machine that runs a 30-minute cycle', bin: 'auto', why: 'It follows the same steps every time.' },
      { text: 'A phone that understands "call Amma"', bin: 'ai', why: 'It learned from many voices, so it can understand a new one.' },
      { text: 'A street light that switches on at 6:30 pm', bin: 'auto', why: 'One fixed rule: the time.' },
      { text: 'An app that names a plant from its photo', bin: 'ai', why: 'It learned from thousands of plant photos.' },
      { text: 'A school bell on a timer', bin: 'auto', why: 'It rings at set times. It learns nothing.' },
      { text: 'A mailbox that moves likely junk mail away', bin: 'ai', why: 'It learned what junk mail looks like from examples.' },
      { text: 'A video app that suggests what to watch next', bin: 'ai', why: 'It finds patterns in what people watch.' },
      { text: 'An automatic tap with a sensor', bin: 'auto', why: 'Hand near: water on. A fixed rule.' }
    ] }],
    activity: { title: 'The human machine', needs: 'Chart paper and 20 small picture cards (draw cats and dogs)', steps: ['One student is the "machine" and leaves the room.', 'The class agrees on a secret rule for sorting the cards, such as pointed ears or round ears.', 'The machine comes back and is shown ten sorted cards, without being told the rule.', 'The machine sorts ten new cards. Count the right ones.', 'Talk about it: was this supervised or unsupervised learning? What would help the machine do better?'] },
    talk: 'Should a machine ever decide who gets a prize in class? What would it miss?',
    journal: 'Write about one AI and one automation you used this week. How could you tell which was which?',
    quiz: [
      q('What makes something AI and not just automation?', 'It learns from examples', ['It uses electricity', 'It works very fast', 'It has a screen'], 'Think about where the rules come from.', 'In automation a person writes the rules. In AI, It learns from examples.'),
      q('A computer gets 1,000 photos, each marked "ripe" or "not ripe". What kind of learning is this?', 'Supervised learning', ['Unsupervised learning', 'Reinforcement learning', 'No learning at all'], 'Do the examples come with answers?', 'The answers are given with the examples, so it is Supervised learning.'),
      q('Which of these is a person better at than today’s AI?', 'Understanding why a friend is sad', ['Looking through a million photos', 'Repeating a job without getting tired', 'Adding long lists of numbers'], 'Which one needs care and common sense?', 'Machines are fast and never tired, but Understanding why a friend is sad needs human feeling and sense.'),
      q('A game robot tries many moves. It gets +1 for a good move and −1 for a bad one. How does it learn?', 'Reinforcement learning', ['Supervised learning', 'Unsupervised learning', 'Automation'], 'Rewards and penalties...', 'Learning from rewards and penalties is Reinforcement learning.'),
      q('An app puts songs that sound alike into groups. Nobody told it the groups. What is this?', 'Unsupervised learning', ['Supervised learning', 'Reinforcement learning', 'A timer'], 'There were no answers in the data.', 'Finding groups without being given answers is Unsupervised learning.')
    ]
  }),
  mod(6, 2, {
    title: 'Basic Data Concepts', focus: 'Kinds of data, collecting it, and arranging it in tables and charts', ethics: 'Handling data with care',
    outcomes: ['Name the four kinds of data: numbers, text, images and sound', 'Collect data in a tally table', 'Arrange data in a table and a chart', 'Handle other people’s data with care'],
    cards: [
      { icon: '📦', title: 'What is data?', text: ['Data is any piece of information we can record: a height, a name, a photo, a bird call.', 'One piece on its own says little. Many pieces, neatly arranged, can answer a question.'], example: '"32" means nothing. "32°C at noon in Bengaluru" is useful data.' },
      { icon: '🔤', title: 'Four kinds of data', text: ['Numbers: marks, prices, temperatures.', 'Text: names, messages, stories.', 'Images: photos, drawings, scans.', 'Sound: voices, music, bird calls.'], example: 'A video is images and sound together.' },
      { icon: '📋', title: 'Neat data', text: ['A table has rows and columns. Each row is one thing. Each column is one kind of fact.', 'Use the same unit and the same spelling all the way down. "5 km", "5000 m" and "five" in one column confuse people and computers.'], example: 'Put one student in each row. Put height in cm in one column, for everyone.' },
      { icon: '🤝', title: 'Data with care', text: ['Ask before you collect facts about people, and tell them why you need them.', 'Collect only what you need. Leave out names if you can.'], example: 'For "How do we come to school?" you need the way of travel. You do not need anyone’s address.' }
    ],
    labs: [{ kind: 'sort', title: 'Which kind of data?', intro: 'Hoot collected data all day. Put every piece in its box.', bins: [{ id: 'num', label: 'Numbers', icon: '🔢' }, { id: 'text', label: 'Text', icon: '🔤' }, { id: 'img', label: 'Images', icon: '🖼️' }, { id: 'snd', label: 'Sound', icon: '🔊' }], items: [
      { text: 'The rainfall in mm for each day of July', bin: 'num', why: 'Each entry is a measured number.' },
      { text: 'A koel’s call recorded at sunrise', bin: 'snd', why: 'It is something you hear.' },
      { text: 'An X-ray of a hand', bin: 'img', why: 'It is a picture.' },
      { text: 'Messages in the class suggestion box', bin: 'text', why: 'They are written words.' },
      { text: 'The runs scored in each over', bin: 'num', why: 'Runs are counted.' },
      { text: 'A satellite picture of a cyclone', bin: 'img', why: 'It is a photo from space.' },
      { text: 'A list of the names of rivers', bin: 'text', why: 'Names are text.' },
      { text: 'A voice note from a friend', bin: 'snd', why: 'It is recorded speech.' }
    ] }, { kind: 'chart', title: 'From table to chart', intro: 'Ask your class one question, such as "What is your favourite season?". Type the counts and see the chart.' }],
    activity: { title: 'Data walk', needs: 'Notebook and pencil', steps: ['In groups of four, choose a question you can answer by counting around the school.', 'Make a tally table before you start.', 'Walk and count for ten minutes.', 'Turn the tallies into a neat table with a title and units.', 'Swap tables with another group. Can they understand yours without asking you anything?'] },
    talk: 'Your school wants to record what every child eats for lunch. Which facts are needed, and which should not be collected?',
    journal: 'What data did you collect? What did it tell you that you did not know before?',
    quiz: [
      q('A video of a dance is which kinds of data?', 'Images and sound', ['Only text', 'Only numbers', 'Text and numbers'], 'What do you see, and what do you hear?', 'You see moving pictures and hear music: Images and sound.'),
      q('Which table column is neat and ready to use?', '142, 138, 150, 145 (all in cm)', ['142 cm, 1.38 m, tall, 145', '142, one hundred, 150, ?', 'short, 138, 1.5, 145 cm'], 'Same unit, same style, nothing missing.', 'Every entry uses one unit and one style: 142, 138, 150, 145 (all in cm).'),
      q('You want to know which sport to buy equipment for. What should you collect?', 'How many students play each sport', ['Every student’s home address', 'The parents’ phone numbers', 'Everyone’s marks in Maths'], 'Collect only what answers the question.', 'You only need How many students play each sport. The rest is private and not needed.'),
      q('What does one row in a table of students usually stand for?', 'One student', ['One subject', 'One school', 'One number'], 'Read across the row.', 'Each row holds all the facts about One student.'),
      q('Which question can be answered by the data "Mon 31°, Tue 33°, Wed 36°"?', 'Which day was the hottest?', ['Why was it hot?', 'Will it rain next year?', 'Who measured it?'], 'What can you see directly in the numbers?', 'The numbers show the temperature each day, so you can answer: Which day was the hottest?')
    ]
  }),
  mod(6, 3, {
    title: 'Simple Pattern Recognition and Decision Making', focus: 'Seeing patterns in data and turning them into simple decisions', ethics: 'Checking before you decide',
    outcomes: ['Find a pattern in a small table', 'Turn a pattern into an if–then rule', 'Test a rule on new examples', 'Know that a pattern can have exceptions'],
    cards: [
      { icon: '🔍', title: 'Patterns help us decide', text: ['You see dark clouds and take an umbrella. You found a pattern (dark clouds, then rain) and used it to decide.', 'AI does the same thing, but with numbers and many more examples.'], example: 'If the milk smells sour, do not drink it.' },
      { icon: '🔀', title: 'If–then rules', text: ['A rule has a test and a result: if the test is true, do this, otherwise do that.', 'A rule with numbers needs a cut-off, such as "if the temperature is above 38, call the doctor".'], example: 'if weight > 150 g: "large" else: "small"' },
      { icon: '🧪', title: 'Test on new examples', text: ['A rule may look perfect on the examples you started with, and still fail on new ones.', 'So keep some examples hidden, and use them to test the rule.'], example: 'A mango rule made only from yellow mangoes will call every green mango unripe.' },
      { icon: '🌳', title: 'Rules can branch', text: ['When one test is not enough, ask another question after it. This makes a decision tree.', 'Many real AI systems use trees like this.'], example: 'Does it have wings? If yes: does it fly? If no: does it swim?' }
    ],
    labs: [{ kind: 'rule', title: 'The ripe mango machine', intro: 'Vinc must sort mangoes. Pick what he measures and where the cut-off is, so that he gets as many right as he can. Then test your rule on mangoes he has never seen.' }],
    activity: { title: 'Animal guessing tree', needs: 'Chart paper and sticky notes', steps: ['Write the names of eight animals on sticky notes.', 'Find a yes/no question that splits them into two groups of about the same size.', 'Split each group again with another question, until every animal is alone.', 'Try your tree on a new animal the class suggests. Does it land in a sensible place?', 'Change a question if it does not.'] },
    talk: 'A rule says "students who are late are lazy". What could be wrong with this pattern?',
    journal: 'Write an if–then rule that you follow in daily life. When does it go wrong?',
    quiz: [
      q('What is a cut-off in a rule?', 'The number where the decision changes', ['The end of the program', 'A broken rule', 'The largest number in the table'], 'Think of "if the temperature is above 38".', 'In "above 38", the 38 is The number where the decision changes.'),
      q('Why do we test a rule on new examples?', 'To see if it works on things it has not seen', ['To make the rule longer', 'Because the old examples are lost', 'To make the computer faster'], 'A rule can be lucky with the examples it was made from.', 'We want To see if it works on things it has not seen.'),
      q('Look: 20° → 12 coats, 15° → 25 coats, 10° → 41 coats. What pattern do you see?', 'Colder days sell more coats', ['Hotter days sell more coats', 'Coats make the day cold', 'There is no pattern'], 'What happens to the second number when the first gets smaller?', 'As the temperature falls, sales rise: Colder days sell more coats.'),
      q('A decision tree asks "Has it got wheels?" and then "Does it need petrol?". A cycle ends up at...', 'Wheels: yes, petrol: no', ['Wheels: no', 'Wheels: yes, petrol: yes', 'Petrol: yes, wheels: no'], 'Answer the questions for a cycle, one by one.', 'A cycle has wheels and does not need petrol: Wheels: yes, petrol: no.'),
      q('Every time Riya wears red socks, her team wins. What should you say?', 'It may just be chance', ['Red socks cause wins', 'She must always wear red', 'Blue socks cause losses'], 'Two things can happen together without one causing the other.', 'Socks do not score goals. It may just be chance, so look for more data.')
    ]
  }),
  mod(6, 4, {
    title: 'Ethics and Digital Responsibility', focus: 'Online safety, privacy, passwords and digital footprints', ethics: 'Safety and privacy',
    outcomes: ['Make a strong password and keep it secret', 'Know what to keep private online', 'Explain what a digital footprint is', 'Know what to do when something online feels wrong'],
    cards: [
      { icon: '🔐', title: 'Strong passwords', text: ['A long password is hard to guess. Four random words are better than one short word with a 1 at the end.', 'Use a different password for each account. Share it with no one except a parent or guardian.'], example: '"mango-ladder-comet-drum" is long and easy to remember. (Now that it is printed here, do not use it!)' },
      { icon: '👣', title: 'Your digital footprint', text: ['Everything you post, like, search or play leaves a trace. Together these traces are your digital footprint.', 'A post can be copied before you delete it. Think first: would I be happy if my teacher and my grandparents saw this?'], example: 'A joke sent to one friend can reach the whole school in an hour.' },
      { icon: '🕵️', title: 'Keep it private', text: ['Keep your full name, address, school, phone number, passwords and live location private.', 'An AI chatbot is not a secret diary. What you type may be stored.'], example: 'Say "I live in a big city", not the name of your street.' },
      { icon: '🆘', title: 'Stop, block, tell', text: ['If a message scares you, asks for photos or money, or asks you to keep a secret: stop, block and tell an adult you trust.', 'It is not your fault, and you will not be in trouble for telling. In India you can also call Childline on 1098.'], example: '"You have won a phone! Send your OTP" is a trick. Never share an OTP.' }
    ],
    labs: [{ kind: 'sort', title: 'Share it or keep it private?', intro: 'Pip wants to post these online. Help Pip decide.', bins: [{ id: 'ok', label: 'Fine to share', icon: '✅' }, { id: 'no', label: 'Keep private', icon: '🔒' }], items: [
      { text: 'A drawing of a robot you made, without your name', bin: 'ok', why: 'It says nothing private about you.' },
      { text: 'A photo of your school ID card', bin: 'no', why: 'It shows your name, your school and more.' },
      { text: 'Your favourite cricket team', bin: 'ok', why: 'It does not help anyone find you.' },
      { text: '"We are away on holiday till Sunday!"', bin: 'no', why: 'It tells strangers that your home is empty.' },
      { text: 'An OTP that came to your mother’s phone', bin: 'no', why: 'An OTP is a key. No real company asks for it.' },
      { text: 'A tip for solving a puzzle', bin: 'ok', why: 'Helpful, and nothing private.' },
      { text: 'A friend’s photo that they asked you not to post', bin: 'no', why: 'It is their picture, so it is their choice.' },
      { text: 'The name of a book you loved', bin: 'ok', why: 'Share away!' }
    ] }, { kind: 'password', title: 'Password gym', intro: 'Make up a password and see how strong it is. Do not type a real one. It stays on this screen and is never sent or saved.' }],
    activity: { title: 'Footprint detective', needs: 'Paper', steps: ['Your teacher reads out ten posts by an invented person called "Star_Gamer_11".', 'In groups, write down everything you can work out: age, town, school, daily routine.', 'Compare lists. Which single post gave away the most?', 'Rewrite three of the posts so that they are safe.', 'Make a class poster: "Five checks before you post".'] },
    talk: 'A friend shares their password with you "to prove you are best friends". What should you say?',
    journal: 'Think of your own digital footprint. What one thing will you do differently from today?',
    quiz: [
      q('Which password is the strongest?', 'river-pencil-tiger-cloud', ['Riya2014', 'password123', 'qwerty!'], 'Length matters the most.', 'Four random words are long and hard to guess: river-pencil-tiger-cloud.'),
      q('Someone online says "Keep this chat a secret from your parents". What should you do?', 'Stop, block and tell an adult you trust', ['Keep the secret to be polite', 'Send them your phone number', 'Meet them to talk'], 'Safe people do not ask children to keep secrets from their parents.', 'This is a warning sign. Stop, block and tell an adult you trust.'),
      q('What is a digital footprint?', 'The traces you leave when you use the internet', ['A photo of your shoes', 'A kind of virus', 'The size of your screen'], 'Think of walking on wet sand.', 'Posts, likes and searches are The traces you leave when you use the internet.'),
      q('Who may you share an OTP with?', 'Nobody who asks for it', ['Someone from "the bank" on the phone', 'A friend in a game', 'A person who says you won a prize'], 'An OTP works like a key.', 'Real companies never ask for it. Share it with Nobody who asks for it.'),
      q('Why should you be careful about what you type into an AI chatbot?', 'What you type may be stored', ['It will get angry', 'It costs a rupee a word', 'It only understands poems'], 'Where do your words go after you press send?', 'Your words go to a company’s computers and What you type may be stored. Leave private facts out.')
    ]
  }),
  /* ------------------------------ Class 7 ------------------------------ */
  mod(7, 1, {
    title: 'AI Domains', focus: 'Regression, classification and clustering; computer vision, language and data science', ethics: 'Understanding what AI can and cannot do',
    outcomes: ['Tell regression, classification and clustering apart', 'Name the three AI domains with an example of each', 'Fit a line to data and use it to predict', 'Explain why a prediction can be wrong'],
    cards: [
      { icon: '📈', title: 'Three ways to predict', text: ['Regression predicts a number: tomorrow’s temperature, the price of tomatoes.', 'Classification picks a group from a list: spam or not spam, ripe or unripe.', 'Clustering makes the groups by itself, by putting alike things together.'], example: '"How many?" is regression. "Which one?" is classification. "What goes together?" is clustering.' },
      { icon: '👁️', title: 'Computer vision', text: ['Computer vision helps machines work with pictures and video. To a computer a photo is a grid of numbers, one for the colour of each dot.', 'It looks for patterns in those numbers: edges, then shapes, then whole things.'], example: 'Reading a number plate at a toll gate.' },
      { icon: '💬', title: 'Language', text: ['Natural Language Processing (NLP) helps machines work with words: translating, summing up, answering.', 'Words can be tricky. "Bank" can be a river bank or a money bank, and a joke can be taken seriously.'], example: 'A chatbot, or a translation from Kannada to Hindi.' },
      { icon: '🗃️', title: 'Data science', text: ['Data science collects, cleans and studies data to answer a question or to help with a decision.', 'The answer is only as good as the question and the data.'], example: 'A city uses bus ticket data to decide where more buses are needed.' }
    ],
    labs: [{ kind: 'predict', title: 'Predict the ice creams', intro: 'Each dot is one day at Tadka’s cart: the temperature, and the ice creams sold. Move the line as close to all the dots as you can. Then use it to predict a day of 36°.' },
      { kind: 'sort', title: 'Which technique?', intro: 'Nova has eight jobs. Which technique fits each one?', bins: [{ id: 'r', label: 'Regression: a number', icon: '📈' }, { id: 'c', label: 'Classification: a known group', icon: '🏷️' }, { id: 'k', label: 'Clustering: find the groups', icon: '🫧' }], items: [
        { text: 'Guess how many litres of water the school will use tomorrow', bin: 'r', why: 'The answer is a number.' },
        { text: 'Say if a leaf is healthy or sick', bin: 'c', why: 'Two known groups.' },
        { text: 'Put shoppers with similar habits together, with no groups given', bin: 'k', why: 'Nobody named the groups first.' },
        { text: 'Predict the height of a plant next week', bin: 'r', why: 'Height is a number.' },
        { text: 'Read a handwritten digit from 0 to 9', bin: 'c', why: 'Ten known groups.' },
        { text: 'Find songs that sound alike', bin: 'k', why: 'The groups come from the data.' },
        { text: 'Mark a message as spam or not spam', bin: 'c', why: 'Two known groups.' },
        { text: 'Estimate how long the bus will take', bin: 'r', why: 'Minutes are a number.' }
      ] }],
    activity: { title: 'Human clusters', needs: 'An open space', steps: ['Everyone writes their height in cm on a card. Anyone may use an invented height.', 'Without talking about groups, stand near people with similar cards.', 'Look: how many clusters formed? Did anyone stand between two?', 'Now the teacher names two groups, "below 150" and "150 and above". Move. This is classification.', 'Talk about it: which way was fairer to the people in the middle?'] },
    talk: 'A translation app gets a poem wrong. Is the app bad, or is the job hard?',
    journal: 'Pick one app you know. Which domain does it use, and which technique do you think is behind it?',
    quiz: [
      q('An app predicts the price of onions next week. Which technique is it?', 'Regression', ['Classification', 'Clustering', 'Computer vision'], 'Is the answer a number or a group?', 'A price is a number, so it is Regression.'),
      q('What is the difference between classification and clustering?', 'In classification the groups are known first', ['Clustering only works on photos', 'Classification gives a number', 'There is no difference'], 'Who names the groups?', 'Clustering finds the groups itself. In classification the groups are known first.'),
      q('How does a computer "see" a photo?', 'As a grid of numbers', ['As a story', 'The same way as your eye', 'It cannot use photos'], 'Each dot of a photo has a colour.', 'The colour of each dot is stored as numbers, so it sees the photo As a grid of numbers.'),
      q('Which job belongs to Natural Language Processing?', 'Translating Tamil to English', ['Counting cars in a photo', 'Adding up marks', 'Finding a face'], 'Which one is about words?', 'NLP works with words, such as Translating Tamil to English.'),
      q('Your line fits days from 24° to 34°. Why should you be careful when you predict for 50°?', 'It is far outside the data you have', ['50 is an even number', 'Lines cannot be long', 'Computers do not like heat'], 'Did the line ever see such a day?', 'The pattern may change there, because It is far outside the data you have.')
    ]
  }),
  mod(7, 2, {
    title: 'AI in Industries', focus: 'AI in healthcare, education, transport and communication', ethics: 'Benefits and responsible use',
    outcomes: ['Give an example of AI in four fields', 'Explain how it saves time or avoids mistakes', 'Say where a person must stay in charge'],
    cards: [
      { icon: '🏥', title: 'Healthcare', text: ['AI can look at X-rays and eye scans and point out places that need a closer look.', 'It helps most where there are few doctors. A doctor still makes the decision.'], example: 'An eye photo is checked for early signs of damage from diabetes.' },
      { icon: '🏫', title: 'Education', text: ['AI can suggest the next exercise, read a page aloud or turn speech into text for a student who cannot hear well.', 'It cannot replace a teacher who knows you.'], example: 'Live captions during a class video.' },
      { icon: '🚦', title: 'Transport', text: ['Maps use the movement of many phones to find slow roads and suggest a faster way.', 'Some cities use cameras to count vehicles and change how long the signal stays green.'], example: 'Your map says "12 minutes slower because of traffic".' },
      { icon: '📡', title: 'Communication', text: ['AI translates messages, filters spam and removes noise from calls.', 'It can also be used to make fake voices and pictures. So check before you believe or forward something.'], example: 'A call in Marathi with captions in English.' }
    ],
    labs: [{ kind: 'sort', title: 'Machine helps, or person decides?', intro: 'Loopa runs a town. Which jobs can AI do on its own, and where must a person decide with AI helping?', bins: [{ id: 'ai', label: 'AI can do it, checked now and then', icon: '🤖' }, { id: 'ppl', label: 'A person must decide', icon: '🧑‍⚖️' }], items: [
      { text: 'Moving junk mail to a folder', bin: 'ai', why: 'A mistake is easy to put right.' },
      { text: 'Deciding if a patient needs an operation', bin: 'ppl', why: 'Someone’s life is at stake. AI may only advise.' },
      { text: 'Suggesting the next song', bin: 'ai', why: 'A bad guess hurts nobody.' },
      { text: 'Choosing who gets a scholarship', bin: 'ppl', why: 'It changes a life, and must be fair and explained.' },
      { text: 'Counting the cars at a crossing', bin: 'ai', why: 'Simple counting that can be checked.' },
      { text: 'Punishing a student for copying', bin: 'ppl', why: 'AI can be wrong. A person must listen to the student.' },
      { text: 'Making captions for a video', bin: 'ai', why: 'Useful even with small mistakes.' },
      { text: 'Deciding if someone goes to jail', bin: 'ppl', why: 'Only a court can take away freedom.' }
    ] }],
    activity: { title: 'Interview a worker', needs: 'Five questions written in class', steps: ['Choose someone who works: a shopkeeper, driver, nurse, farmer or office worker.', 'With an adult, ask: which part of your work is the same every day? What needs your judgement?', 'Ask if they use any app that suggests or predicts something.', 'In class, put the answers into two lists: "AI could help" and "a person is needed".', 'Present one job in two minutes.'] },
    talk: 'If a self-driving car makes a mistake, who should answer for it: the owner, the maker or the programmer?',
    journal: 'Choose a job you may want one day. Which part might AI help with? Which part needs you?',
    quiz: [
      q('AI marks a spot on an X-ray. What should happen next?', 'A doctor checks it and decides', ['The patient is operated on at once', 'The X-ray is thrown away', 'The AI writes the final report alone'], 'Who is responsible for the patient?', 'AI points out, but A doctor checks it and decides.'),
      q('How does a map app know that a road is slow?', 'Many phones on it are moving slowly', ['It asks the traffic police every time', 'It guesses at random', 'It has a camera in every car'], 'What data does the app get all day?', 'It combines the movement of phones. If Many phones on it are moving slowly, the road is slow.'),
      q('Which use of AI helps a student who cannot hear well?', 'Live captions', ['A louder bell', 'A faster printer', 'A colourful cover'], 'Turn sound into something you can read.', 'Speech turned into text gives Live captions.'),
      q('A voice message sounds like your uncle and asks for money at once. What is the best first step?', 'Call your uncle on the number you know', ['Send the money quickly', 'Forward it to everyone', 'Reply with your OTP'], 'Voices can be faked. How can you check?', 'AI can copy voices. Call your uncle on the number you know.'),
      q('When should a person always make the final decision?', 'When it can seriously affect someone’s life', ['When it is about songs', 'When the job is boring', 'Never'], 'Think of what a mistake would cost.', 'The bigger the harm of a mistake, the more a person is needed: When it can seriously affect someone’s life.')
    ]
  }),
  mod(7, 3, {
    title: 'Data Visualisation and Analysis', focus: 'Bar charts, line graphs, pie charts, and reading them honestly', ethics: 'Honest charts',
    outcomes: ['Choose the right chart for a question', 'Make bar, line and pie charts', 'Describe a trend in one sentence', 'Spot a misleading chart'],
    cards: [
      { icon: '📊', title: 'Which chart?', text: ['Bar chart: compare amounts, such as books read by each class.', 'Line graph: show change over time, such as the temperature through the day.', 'Pie chart: show the parts of one whole, such as how a day is spent.'], example: 'For "Which class recycles most?" use bars. For "Are we recycling more each month?" use a line.' },
      { icon: '🏷️', title: 'Every chart needs labels', text: ['Give it a title, name both axes and show the units.', 'Someone who was not in the room should understand it.'], example: '"Water used (litres) per day, 1–7 July".' },
      { icon: '📉', title: 'Tell the story', text: ['Look for the highest, the lowest, the trend and anything odd.', 'Then say it in one sentence, and give a number.'], example: '"Library visits doubled from June (40) to August (82)."' },
      { icon: '🎭', title: 'Charts can mislead', text: ['If the bars do not start at zero, a tiny difference looks huge.', 'Leaving out some data, or using odd picture sizes, can fool people as well.'], example: 'Bars for 98 and 100 look almost equal, unless the scale starts at 97.' }
    ],
    labs: [{ kind: 'chart', title: 'Chart studio', intro: 'Type your own data and switch between a bar chart, a line graph and a pie chart. Which one tells the story best? Then switch on "Glitch’s trick" and see how a chart can fool you.' }],
    activity: { title: 'One week of waste', needs: 'A weighing scale or a count of buckets', steps: ['For five school days, measure the waste in one classroom: paper, food and plastic.', 'Record it in one shared table, with units.', 'Each group draws one chart by hand: bar, line or pie.', 'Hang them side by side. Which question does each one answer best?', 'Write one suggestion for the school, backed by a number from the data.'] },
    talk: 'An advertisement shows a chart with no numbers on it. Would you trust it? What would you ask?',
    journal: 'Paste or draw a chart from a newspaper. What does it say? Is it honest?',
    quiz: [
      q('Which chart shows best how a plant’s height changed over ten weeks?', 'A line graph', ['A pie chart', 'A picture of the plant', 'A list of names'], 'It is a change over time.', 'Change over time is shown best by A line graph.'),
      q('A pie chart has slices of 40%, 35% and 15%. What is wrong?', 'The slices do not add up to 100%', ['It has too few colours', 'Pie charts need five slices', 'Nothing is wrong'], 'What must the whole pie be?', '40 + 35 + 15 = 90, so The slices do not add up to 100%.'),
      q('Bars start at 95 instead of 0. The values are 96 and 99. What will people think?', 'The difference is very big', ['The values are the same', 'The chart is in colour', 'The values are below zero'], 'How tall will the two bars look?', 'One bar looks four times as tall, so people think The difference is very big. It is only 3.'),
      q('Which sentence tells the story of "Mon 20, Tue 24, Wed 31, Thu 40"?', 'It doubled from Monday to Thursday', ['Thursday is a nice day', 'The numbers are even', 'It went down every day'], 'Compare the first number and the last.', '20 became 40: It doubled from Monday to Thursday.'),
      q('What must every chart have?', 'A title and labels with units', ['Three colours', 'A cartoon', 'At least ten bars'], 'What would a stranger need in order to read it?', 'Without A title and labels with units nobody knows what the numbers mean.')
    ]
  }),
  mod(7, 4, {
    title: 'Ethics and AI Bias Awareness', focus: 'What bias is, where it comes from, and being a good digital citizen', ethics: 'Fair and responsible use',
    outcomes: ['Explain bias in AI with an example', 'Show how uneven data makes an AI unfair', 'Ask for consent before collecting data', 'Act as a good digital citizen'],
    cards: [
      { icon: '⚖️', title: 'What is bias?', text: ['An AI is biased when it works better for some people or things than for others.', 'It usually does not mean harm. It learned from data that left somebody out.'], example: 'A voice app that learned mostly from adults may not understand children.' },
      { icon: '🌱', title: 'Where bias comes from', text: ['Too few examples of some group.', 'Old, unfair decisions hidden in the data.', 'People choosing what to measure and what to leave out.'], example: 'If a team photo app has never seen a turban or a hijab, it may not find those faces well.' },
      { icon: '🛠️', title: 'What we can do', text: ['Collect examples from everyone who will use it.', 'Test the AI for each group separately, not only on average.', 'Let people say "this is wrong", and have a person check.'], example: '"90% right" can hide "99% for one group and 60% for another".' },
      { icon: '🙋', title: 'Ask first: consent', text: ['Before you collect facts or photos of people, tell them what you collect, why, who will see it, and when you will delete it.', 'They may say no, and they may change their mind later. For children, ask a parent as well.'], example: '"May I record your voice for our class project? We will delete it on Friday."' }
    ],
    labs: [{ kind: 'unfair', title: 'The unfair mango machine', intro: 'Vinc learned to spot ripe mangoes. Yellow Alphonso mangoes and green Langra mangoes both get ripe, but he has seen many more of one kind. Move the sliders and watch how fair he is to each.' }],
    activity: { title: 'Fair team, unfair team', needs: 'Slips of paper', steps: ['Write the rule for choosing a "school helper team" using only marks in one subject.', 'Use the rule on ten invented students from cards your teacher made.', 'Who is always left out? Who is never seen by this rule?', 'Change the rule so that it is fairer. Try again.', 'Make a list: "Questions to ask before we trust a rule".'] },
    talk: 'An AI for choosing captains learned from the last ten years, when all the captains were boys. What will it suggest? What should we do?',
    journal: 'Describe a time when a rule was the same for everyone but still not fair.',
    quiz: [
      q('What is bias in an AI system?', 'It works better for some groups than for others', ['It runs slowly', 'It needs a strong battery', 'It has too many buttons'], 'Think about who gets the wrong answers.', 'Bias means It works better for some groups than for others.'),
      q('A face app learned from 9,000 photos of adults and 100 photos of children. What will probably happen?', 'It makes more mistakes with children', ['It works equally for all', 'It makes more mistakes with adults', 'It stops working'], 'Which group did it hardly see?', 'It saw very few children, so It makes more mistakes with children.'),
      q('An AI is right 90% of the time on average. What else should you check?', 'How often it is right for each group', ['The colour of its logo', 'How old the computer is', 'Nothing, 90% is good'], 'An average can hide a problem.', 'One group may have far more mistakes, so check How often it is right for each group.'),
      q('What must you tell someone before you record their voice for a project?', 'What it is for and who will hear it', ['Only your name', 'Nothing, if they are friends', 'That they cannot say no'], 'This is called informed consent.', 'They can only agree if they know What it is for and who will hear it.'),
      q('What is the best way to make the mango machine fairer?', 'Add more examples of the kind it has seen least', ['Remove all green mangoes', 'Make the screen brighter', 'Use only one kind of mango'], 'What is missing from its training?', 'The gap comes from missing data. Add more examples of the kind it has seen least.')
    ]
  }),
  /* ------------------------------ Class 8 ------------------------------ */
  mod(8, 1, {
    title: 'The AI Project Lifecycle', focus: 'Define the problem, collect data, test AI tools, reflect and improve', ethics: 'Solving problems responsibly',
    outcomes: ['Put the four stages of an AI project in order', 'Write a clear problem statement', 'Explain how AI learns from patterns in data', 'Know why a project goes round more than once'],
    cards: [
      { icon: '🎯', title: '1. Define the problem', text: ['Who has the problem? What exactly goes wrong? How will you know that it is solved?', 'A good problem statement is small enough to test.'], example: 'Not "save water", but "the tap near the Class 8 block is left running after break on most days".' },
      { icon: '🧺', title: '2. Collect data', text: ['Decide what to record, how much of it, and from whom. Ask for consent.', 'Keep some of it aside for testing. Never test with the examples you trained on.'], example: '40 photos of the tap: 20 running, 20 closed, at different times of the day. Keep 10 for testing.' },
      { icon: '🧪', title: '3. Test AI tools', text: ['Choose a tool that fits the problem, train it, and test it on the examples you kept aside.', 'Count the right and the wrong answers. Look at what went wrong.'], example: '8 of 10 right. Both mistakes were photos taken in the evening.' },
      { icon: '🔄', title: '4. Reflect and improve', text: ['What worked? Who might be harmed or left out? What would you change?', 'Then go back: add data, change the question, or choose a simpler way that needs no AI.'], example: 'Add evening photos, train again: 10 of 10. Or fix a tap that closes by itself!' }
    ],
    labs: [{ kind: 'order', title: 'Rescue the project', intro: 'Glitch shuffled the plan for a litter-spotting project. Put the steps back in order.', steps: [
      { title: 'Write the problem in one sentence', what: 'Define the problem' }, { title: 'Decide which photos are needed and ask for permission', what: 'Collect data' },
      { title: 'Take 60 photos and label them "litter" or "clean"', what: 'Collect data' }, { title: 'Keep 15 labelled photos aside', what: 'Collect data' },
      { title: 'Train the tool with the other 45 photos', what: 'Test AI tools' }, { title: 'Test it on the 15 photos it has never seen', what: 'Test AI tools' },
      { title: 'Look at the mistakes and add the photos that are missing', what: 'Reflect and improve' }] }],
    activity: { title: 'Problem hunt', needs: 'Notebook', steps: ['Walk around the school and list five problems that happen again and again.', 'For each one ask: is there a pattern? Could we record it? Would an AI really help?', 'Choose one and write a problem statement: who, what, where, and how we will know it is solved.', 'Swap with another group and ask them three hard questions.', 'Rewrite your statement.'] },
    talk: 'When is AI the wrong tool? Name a problem that needs a bucket, a sign or a kind word instead.',
    journal: 'Write your problem statement. What data would you need, and what might be hard about getting it?',
    quiz: [
      q('What is the first stage of an AI project?', 'Define the problem', ['Collect data', 'Buy a computer', 'Test AI tools'], 'You cannot collect data before you know the question.', 'Everything starts when you Define the problem.'),
      q('Why keep some examples aside for testing?', 'To check the AI on things it has not seen', ['To save space', 'Because they are bad examples', 'To finish faster'], 'Would you give students the exam paper to study from?', 'Testing on training examples proves nothing. We keep some To check the AI on things it has not seen.'),
      q('Which is the best problem statement?', 'The library loses about 5 books a month because returns are not written down', ['Books are important', 'Make the library better', 'Use AI in the library'], 'Which one says who, what and how much?', 'It is clear and can be measured: The library loses about 5 books a month because returns are not written down.'),
      q('Your tool gets 6 of 10 wrong in the evening photos. What should you do first?', 'Add evening photos to the training data', ['Delete the evening photos from the test', 'Say it works in the morning and stop', 'Change the title of the project'], 'What has the tool not seen enough of?', 'Do not hide the mistakes. Add evening photos to the training data and test again.'),
      q('How does an AI model learn from data?', 'It finds patterns that link the examples to their labels', ['It reads the teacher’s mind', 'It stores every photo and never guesses', 'It asks another robot'], 'Think of ripe and unripe, and the colour of each.', 'Training means that It finds patterns that link the examples to their labels.')
    ]
  }),
  mod(8, 2, {
    title: 'Artificial Intelligence and Its Applications', focus: 'AI for the environment, healthcare, automation and education, with a hands-on no-code tool', ethics: 'Knowing the effects of AI',
    outcomes: ['Train and test an image classifier without code', 'Explain benefits and risks of AI in four fields', 'Say how the choice of examples changes the result'],
    cards: [
      { icon: '🌍', title: 'Environment', text: ['AI helps to spot forest fires in satellite pictures, count animals in camera-trap photos and forecast floods.', 'Training very large AI models also uses a lot of electricity and water. Use the smallest tool that does the job.'], example: 'Counting tigers from the pattern of their stripes.' },
      { icon: '🩺', title: 'Healthcare', text: ['AI can check many scans quickly and warn early. That helps where doctors are far away.', 'The risk: it may miss an illness it has not seen, or work less well for some groups. Health data must be kept private.'], example: 'A nurse in a village sends an eye photo and gets advice on who should see a doctor first.' },
      { icon: '🏭', title: 'Automation', text: ['Factories use cameras with AI to find cracked tiles or badly packed boxes.', 'Some jobs change or go, and new ones appear. People need a chance to learn new skills.'], example: 'A sorting belt that pushes plastic one way and paper another.' },
      { icon: '🧰', title: 'No-code AI tools', text: ['You can train an AI without writing code: show it examples, name the groups, press train, and test.', 'You are still the teacher. The machine learns what you show it, including your mistakes.'], example: 'You will do this with Vinc in the lab below.' }
    ],
    labs: [{ kind: 'teach', title: 'Teach Vinc to see', intro: 'Choose two things for Vinc to tell apart, such as a circle and a cross. Draw at least three examples of each. Then draw something new and see what he thinks, and how sure he is.' }],
    activity: { title: 'Fool the machine', needs: 'The "Teach Vinc to see" lab, one screen for each group', steps: ['Train Vinc with three examples of each shape.', 'Let another group draw ten test shapes. Write down right and wrong.', 'Now try to fool him: draw very small, in a corner, or with thick lines.', 'Add examples for the drawings that fooled him. Test again with ten new ones.', 'Compare the two scores. What did the new examples teach him?'] },
    talk: 'AI can find sick plants from photos. How can a farmer without a smartphone benefit too?',
    journal: 'What did you teach Vinc? Which drawing fooled him, and why do you think it did?',
    quiz: [
      q('Vinc learned circles only from large drawings. What may confuse him?', 'A tiny circle', ['Another large circle', 'The same drawing again', 'A blank label'], 'What has he never seen?', 'He learned from large ones only, so A tiny circle may fool him.'),
      q('What does it mean when Vinc says "circle, 55% sure" (with two choices)?', 'He is almost guessing', ['He is certain', 'The drawing is 55% round', 'He needs 55 more examples'], 'With two choices, 50% is a coin toss.', '55% is close to a coin toss: He is almost guessing.'),
      q('What is a real benefit of AI in healthcare?', 'It can check many scans quickly', ['It never makes mistakes', 'It replaces all doctors', 'It makes privacy unnecessary'], 'Look for the claim that is not too big.', 'It can check many scans quickly, so doctors can see urgent cases first. It still makes mistakes.'),
      q('What is a cost of training very large AI models?', 'They use a lot of electricity', ['They use up numbers', 'They make the sky darker', 'They need no computers'], 'Thousands of computers run for weeks.', 'They use a lot of electricity, and water for cooling.'),
      q('In a no-code AI tool, who decides what the groups are called?', 'The person who trains it', ['The computer', 'The internet', 'Nobody'], 'Who gave the names in the lab?', 'The person who trains it chooses the groups and the examples. That is why your choices matter.')
    ]
  }),
  mod(8, 3, {
    title: 'Data and Fairness in AI', focus: 'How AI uses data, finding bias in a data set, and making it fairer', ethics: 'Fairness and including everyone',
    outcomes: ['Check a data set for missing groups', 'Measure how fair an AI is for each group', 'Use simple ways to make data fairer', 'Explain why an average can hide a problem'],
    cards: [
      { icon: '🍽️', title: 'AI eats data', text: ['A model only knows what its data shows. If something is missing, the model does not know that it is missing.', 'So the first question is not "How clever is the AI?", but "What was it fed?".'], example: 'A crop app trained only in Punjab may give poor advice in Kerala.' },
      { icon: '🔎', title: 'Finding bias', text: ['Count the examples for each group: boys and girls, city and village, light and dark, young and old.', 'Compare with the people who will use it. Is anyone missing?'], example: '900 voices from cities and 100 from villages, for an app meant for farmers.' },
      { icon: '⚖️', title: 'Making data fairer', text: ['Collect more from the group that is missing.', 'Balance the numbers before you train.', 'Check the labels: were they given by only one kind of person?'], example: 'Ask three people to label each photo and keep the label that most agree on.' },
      { icon: '📏', title: 'Measure each group', text: ['Work out the score for each group on its own.', 'If the scores are far apart, the AI is not ready, even if the average looks fine.'], example: 'City 96%, village 61%, average 92%. Do not use it in villages yet.' }
    ],
    labs: [{ kind: 'balance', title: 'Twenty photos to spend', intro: 'You may collect only 20 mango photos before the market opens. Share them between the two kinds so that Vinc is good at both. Then find out what one careless labeller can do.' }],
    activity: { title: 'Data set check-up', needs: 'A page of 24 small invented profiles from the teacher', steps: ['The profiles are the "training data" for an app that suggests after-school clubs.', 'Tally them by gender, by town or village, and by class.', 'Who is missing? Who is there too often?', 'Write what the app will probably get wrong.', 'Add six new profiles that would help the most.'] },
    talk: 'Is it fair to use fewer examples of a group because "there are not many of them"?',
    journal: 'How did you spend your 20 photos? What would you tell a company that says "our AI is 92% correct"?',
    quiz: [
      q('City users: 98% right. Village users: 60% right. The report says "94% right". What is the problem?', 'The average hides a poor result for villages', ['94 is less than 98', 'The report should be longer', 'There is no problem'], 'Who gets the wrong answers?', 'Most of the test users were from the city, so The average hides a poor result for villages.'),
      q('Which data set is the fairest for an app that all students in India will use?', 'Voices from many states, ages and languages', ['Voices from one school', 'Only the clearest voices', 'Voices of the developers'], 'Who will use it?', 'The data should look like the users: Voices from many states, ages and languages.'),
      q('Two people label the same photo differently. What is a good step?', 'Ask a third person and talk about it', ['Toss a coin', 'Delete all the photos', 'Always believe the first one'], 'Labels are decisions made by people.', 'Ask a third person and talk about it. You may find that the rule for labelling is not clear.'),
      q('What is the first thing to do when you check a data set for bias?', 'Count how many examples there are of each group', ['Train the largest model', 'Change the colours', 'Publish the results'], 'Look before you train.', 'Count how many examples there are of each group and compare that with the users.'),
      q('You have few examples of one group and cannot get more now. What is honest?', 'Say clearly who it was not tested for', ['Keep quiet about it', 'Say it works for everyone', 'Make up the results'], 'What would you want to know as a user?', 'Say clearly who it was not tested for, so that nobody is misled.')
    ]
  }),
  mod(8, 4, {
    title: 'Ethics and Responsible AI', focus: 'Privacy, misinformation, social effects, and using AI responsibly', ethics: 'Making ethical decisions with technology',
    outcomes: ['Judge a situation using four questions', 'Check whether a picture or a claim is real', 'Use AI for schoolwork honestly', 'Explain accountability in AI'],
    cards: [
      { icon: '🧭', title: 'Four questions', text: ['Is it safe? Is it fair? Is it honest? Who answers for it if it goes wrong?', 'Ask them before you use, build or share anything made with AI.'], example: 'A camera that marks attendance: is it fair to everyone? Who can see the photos? Who corrects mistakes?' },
      { icon: '📰', title: 'Misinformation', text: ['AI can write false news and make pictures of things that never happened. They can look perfect.', 'Before you forward: stop, look for the source, and check it in another place you trust.'], example: 'A "breaking news" picture with no newspaper name, asking you to share it at once.' },
      { icon: '📝', title: 'AI and schoolwork', text: ['Good: ask it to explain, to give practice questions or to check your spelling, and tell your teacher.', 'Not good: hand in its answer as your own. You learn nothing, and it may be wrong.'], example: '"I used an AI tool to find ideas. The writing is mine."' },
      { icon: '🏛️', title: 'Who is responsible?', text: ['An AI cannot say sorry or put things right. People and companies must.', 'That is called accountability. It needs rules, checks and a way to complain. In India a data protection law (2023) gives people rights over their personal data.'], example: 'A loan app must be able to explain why it said no.' }
    ],
    labs: [{ kind: 'sort', title: 'The ethics desk', intro: 'Eight cases reach Hoot’s desk. Is each one responsible, or should it be stopped and fixed?', bins: [{ id: 'ok', label: 'Responsible', icon: '✅' }, { id: 'fix', label: 'Stop and fix', icon: '🛑' }], items: [
      { text: 'Using AI to get practice questions and telling your teacher', bin: 'ok', why: 'Honest, and it helps you to learn.' },
      { text: 'Making a fake video of a classmate as a joke', bin: 'fix', why: 'It can hurt them badly, and it is not honest.' },
      { text: 'A hospital AI that shows its reasons to the doctor', bin: 'ok', why: 'A person can check it and decide.' },
      { text: 'Forwarding a shocking picture without checking it', bin: 'fix', why: 'You may be spreading a lie.' },
      { text: 'A game that sells children’s location data', bin: 'fix', why: 'It is not safe, and nobody agreed to it.' },
      { text: 'An app that deletes voice recordings after a week, as promised', bin: 'ok', why: 'It keeps data only as long as it is needed.' },
      { text: 'A school that chooses its team by AI and allows no questions', bin: 'fix', why: 'People must be able to ask why, and to complain.' },
      { text: 'Writing "made with AI" under an AI picture', bin: 'ok', why: 'Everyone knows what they are looking at.' }
    ] }],
    activity: { title: 'The AI court', needs: 'Role cards: judge, company, users, expert', steps: ['The case: a school app wrongly said that a student had copied, and the student lost a prize.', 'Groups prepare for ten minutes: the company, the student and an AI expert.', 'Each side speaks for two minutes. The judges may ask questions.', 'The judges decide who must do what, and by when.', 'Write three rules that would have stopped this from happening.'] },
    talk: 'Should every AI-made picture have a label? Who should make sure of it?',
    journal: 'Write your own five rules for using AI, and sign them.',
    quiz: [
      q('Which use of AI for homework is honest?', 'Asking it to explain a step, then writing the answer yourself', ['Copying its answer and signing your name', 'Letting it write your diary', 'Using it in a test in secret'], 'Who did the thinking?', 'You learn and stay honest by Asking it to explain a step, then writing the answer yourself.'),
      q('A picture shows a tiger on your school roof. What should you do first?', 'Check the source before sharing', ['Share it at once', 'Add a louder title', 'Believe it because it looks real'], 'AI pictures can look perfect.', 'Looking real is not proof. Check the source before sharing.'),
      q('What does accountability mean?', 'Someone must answer for what the AI does', ['The AI can count', 'The AI is free', 'The AI has an account'], 'Who puts things right after a mistake?', 'A machine cannot be sorry. Accountability means Someone must answer for what the AI does.'),
      q('Why is a fake video of a friend not just a joke?', 'It can hurt them and be spread for ever', ['Videos are too long', 'It uses too much light', 'It is only a problem for adults'], 'Can you take it back once it is sent?', 'It can hurt them and be spread for ever, and in many cases it is against the law.'),
      q('A company wants to use students’ data to improve its app. What should it do?', 'Say what it needs and ask for consent', ['Use it quietly', 'Collect everything, just in case', 'Ask only after it is found out'], 'Whose data is it?', 'The data belongs to people. The company must Say what it needs and ask for consent. For children, that means a parent’s consent too.')
    ]
  })
];
export const modulesForGrade = (g: number) => AI_MODULES.filter(x => x.grade === g);
export const moduleById = (id: string) => AI_MODULES.find(x => x.id === id);
const QUIZ = new Map(AI_MODULES.flatMap(x => x.quiz.map(p => [p.id, p] as [string, Puzzle])));
export const quizById = (id: string) => QUIZ.get(id);
/** Recorded when a student finishes a lab, next to the quiz results. */
export const labId = (moduleId: string, i: number) => `${moduleId}-lab${i + 1}`;
export const LAB_IDS = new Set(AI_MODULES.flatMap(x => x.labs.map((_, i) => labId(x.id, i))));
/** Everything a student has to finish in a module. */
export const moduleItems = (x: AiModule) => [...x.labs.map((_, i) => labId(x.id, i)), ...x.quiz.map(p => p.id)];

/** Five one-hour sessions for the teacher. */
export const sessionPlan = (x: AiModule) => [
  { title: 'Meet the idea', what: `Read the ${x.cards.length} idea cards together on the big screen. After each one, ask for an example from home.` },
  { title: 'Hands-on lab', what: x.labs.map(l => `"${l.title}"`).join(' and ') + ', in pairs at a computer, or together on the big screen.' },
  { title: `Class activity: ${x.activity.title}`, what: `No computer needed. You need: ${x.activity.needs}.` },
  { title: 'Talk it over', what: x.talk },
  { title: 'Show what you know', what: 'Each student takes the five-question quiz and writes the journal entry. Add what you noticed to the observation journal.' }
];
