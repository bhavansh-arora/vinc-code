/**
 * Interdisciplinary projects for Classes 6 to 8. The CBSE framework asks for two a year, 20 hours each.
 * Stages follow its AI project cycle. The briefs and the rubric are VINC's own.
 */
export interface Stage { key: 'define' | 'collect' | 'make' | 'reflect'; title: string; hours: number; tasks: string[]; write: { id: string; label: string }[] }
export interface Project {
  id: string; grade: number; n: number; title: string; icon: string; subjects: string[]; question: string; story: string;
  stages: Stage[]; product: string; care: string; tools: { label: string; href: string }[]; lookFor: string[];
}
const STAGE = { define: ['Define the problem', 3], collect: ['Collect data', 5], make: ['Build and test', 8], reflect: ['Reflect, improve and share', 4] } as const;
type W = [string, string][];
const st = (key: Stage['key'], tasks: string[], write: W): Stage => ({ key, title: STAGE[key][0], hours: STAGE[key][1], tasks, write: write.map(([id, label]) => ({ id: `${key}-${id}`, label })) });
const pr = (grade: number, n: number, d: Omit<Project, 'id' | 'grade' | 'n'>): Project => ({ ...d, id: `pr-${grade}-${n}`, grade, n });

export const PROJECTS: Project[] = [
  pr(6, 1, {
    title: 'The Water Detectives', icon: '💧', subjects: ['Mathematics', 'Science', 'Social Science'], question: 'Where does our school waste water, and how much could we save?',
    story: 'Some taps drip all night. Nobody knows how much water that is. Be the detectives who find out, with numbers.',
    stages: [
      st('define', ['Walk around the school and list every tap, tank and cooler.', 'Choose the three places where you think most water is wasted.', 'Write one question that you can answer by measuring.'], [['problem', 'Our question, and who has this problem'], ['plan', 'What we will measure, where and when']]),
      st('collect', ['Catch the drips of one tap for 10 minutes in a measuring jar.', 'Measure three taps, twice each, on two different days.', 'Put everything in one table with the same units.'], [['data', 'Our table: place, time, millilitres'], ['odd', 'Anything strange in our numbers?']]),
      st('make', ['Work out the litres wasted in one hour, one day and one month.', 'Draw a bar chart in the Chart studio.', 'Write an if–then rule for the caretaker: "If a tap drips more than … , then …".', 'Try your rule on two taps that you have not measured before.'], [['sums', 'Our calculation, step by step'], ['rule', 'Our if–then rule, and how the test went']]),
      st('reflect', ['Make a poster or a two-minute talk for the assembly.', 'Give the principal one suggestion with a number in it.', 'Think: what would you do differently next time?'], [['learn', 'What we found out, in three sentences'], ['improve', 'What we would change']])
    ],
    product: 'A one-page report with a table, a chart and one suggestion for the principal', care: 'Pour the water you collected on plants. Be careful on wet floors.', tools: [{ label: 'Chart studio', href: '/learn/ai/ai-6-2' }, { label: 'Rule lab', href: '/learn/ai/ai-6-3' }], lookFor: ['The same tap measured more than once', 'Units changed correctly from millilitres to litres', 'A suggestion that follows from the data']
  }),
  pr(6, 2, {
    title: 'Our Class in Data', icon: '📊', subjects: ['Mathematics', 'English', 'Art'], question: 'What is really true about our class, and what do we only think is true?',
    story: '"Everyone loves cricket!" Is that so? Test five things that people say about your class.',
    stages: [
      st('define', ['Collect ten things that people say about your class.', 'Choose five that can be checked by asking or counting.', 'Guess the answer to each one before you begin.'], [['problem', 'Our five statements and our guesses'], ['ask', 'How we will ask politely, and what we will not ask']]),
      st('collect', ['Write short, clear questions with answers to choose from.', 'Tell everyone what it is for. Anyone may say no.', 'Ask at least 25 people without writing down their names.'], [['data', 'Our tally table'], ['who', 'Who did we ask? Who is missing?']]),
      st('make', ['Draw the best kind of chart for each question.', 'Mark each statement as true, false or not sure, and give the number.', 'Look for a pattern between two answers.', 'Ask another group to check your counting.'], [['charts', 'Which charts we chose, and why'], ['pattern', 'One pattern that we found']]),
      st('reflect', ['Make a wall display: "We thought … but the data says …".', 'Write headlines that are honest.', 'Delete or tear up the raw answers.'], [['learn', 'Which guess surprised us the most?'], ['improve', 'How could our questions be better?']])
    ],
    product: 'A wall display with five charts and honest headlines', care: 'No names, no marks, no questions about money, health or religion.', tools: [{ label: 'Chart studio', href: '/learn/ai/ai-6-2' }], lookFor: ['Questions that do not push people to one answer', 'The right chart for each question', 'Privacy respected']
  }),
  pr(6, 3, {
    title: 'Vinc’s Treasure Trail', icon: '🗺️', subjects: ['Mathematics', 'Geography', 'English'], question: 'Can you write directions so clear that a robot, or a new student, never gets lost?',
    story: 'A new student is lost on the first day. Build a treasure trail that teaches everyone their way around the school.',
    stages: [
      st('define', ['Choose eight places that every new student must know.', 'Decide where the trail starts and ends.', 'Say how you will know that the directions are clear.'], [['problem', 'Who gets lost, and where?'], ['plan', 'Our eight places']]),
      st('collect', ['Measure the distances in steps or metres.', 'Draw a map on squared paper with a scale and a north arrow.', 'Note the landmarks that a stranger would see.'], [['data', 'Our distances and landmarks'], ['scale', 'Our scale, and how we chose it']]),
      st('make', ['Write the directions using only: forward, turn left, turn right, repeat.', 'Find the shortest trail through all eight places. Try at least three orders.', 'Let someone follow your directions without help. Mark where they get stuck.', 'Fix the directions and test again.'], [['steps', 'Our final directions'], ['test', 'Where did testers get stuck? What did we change?']]),
      st('reflect', ['Write a riddle for every stop.', 'Run the trail for a younger class.', 'Compare your trail with that of another group.'], [['learn', 'What makes an instruction clear?'], ['improve', 'What we would change']])
    ],
    product: 'A map, tested directions and eight riddles', care: 'Stay in places where students are allowed, and tell a teacher where you are.', tools: [{ label: 'Adventure game', href: '/play?track=adventure' }], lookFor: ['Directions tested on a real person', 'More than one route compared', 'A map with a scale and a north arrow']
  }),
  pr(7, 1, {
    title: 'Weather Watchers', icon: '🌦️', subjects: ['Geography', 'Mathematics', 'Science'], question: 'Can we predict tomorrow better than a guess?',
    story: 'Weather offices predict with data. Collect two weeks of your own weather, and see if you can beat a lucky guess.',
    stages: [
      st('define', ['Decide what to predict: the highest temperature, or rain or no rain.', 'Is that regression or classification?', 'Choose how you will score a prediction.'], [['problem', 'What we predict, and why it matters'], ['type', 'Regression or classification? How do we know?']]),
      st('collect', ['Record the temperature and the clouds at the same time every day for ten days.', 'Add the official figures from a newspaper or a weather website.', 'Keep the last three days aside for testing.'], [['data', 'Our table'], ['fair', 'How did we keep the measuring fair?']]),
      st('make', ['Plot the days and draw a line that fits well.', 'Write a rule such as "tomorrow = today + …" or "if it is cloudy at 9 then …".', 'Predict the three days you kept aside.', 'Compare with a guess made by someone without data.'], [['model', 'Our rule or line'], ['score', 'Our errors, next to those of the guesser']]),
      st('reflect', ['Present a two-minute weather bulletin.', 'Explain one day that you got wrong.', 'Say what more data you would want.'], [['learn', 'What made some days hard to predict?'], ['improve', 'What we would add']])
    ],
    product: 'A weather bulletin with a chart and your scores', care: 'Do not look at the sun, and stay indoors during lightning.', tools: [{ label: 'Prediction lab', href: '/learn/ai/ai-7-1' }, { label: 'Chart studio', href: '/learn/ai/ai-7-3' }], lookFor: ['Test days really kept aside', 'Prediction compared with a simple guess', 'Mistakes explained honestly']
  }),
  pr(7, 2, {
    title: 'Safer Way to School', icon: '🚸', subjects: ['Social Science', 'Mathematics', 'English'], question: 'When and where is the road outside our school most dangerous, and what would help?',
    story: 'The bell rings, and the gate fills with cars, cycles and children. Bring the town the data it needs.',
    stages: [
      st('define', ['Watch the gate for ten minutes with a teacher.', 'List what makes it unsafe, and choose one thing to study.', 'Write a problem statement: who, what, where, when.'], [['problem', 'Our problem statement'], ['people', 'Who is affected the most?']]),
      st('collect', ['Count vehicles and people in 5-minute blocks, from a safe place inside the gate.', 'Do it on three days, before and after school.', 'Ask ten students and two drivers what they think.'], [['data', 'Our counts'], ['voices', 'What people told us']]),
      st('make', ['Draw a line graph of the busiest minutes.', 'Think of three solutions. Score each one for cost, time and safety.', 'Make a model or a map of the best one.', 'Test it on paper with your real numbers.'], [['chart', 'What does our chart show?'], ['choice', 'Our solutions, their scores and our choice']]),
      st('reflect', ['Write a polite letter to the principal or the ward office.', 'Practise answering three hard questions.', 'Say who might not like your solution, and why.'], [['learn', 'What changed our minds?'], ['improve', 'What we would do next']])
    ],
    product: 'A letter with a chart and a map of your solution', care: 'Always count from inside the gate with an adult. Never step onto the road. Do not record number plates or faces.', tools: [{ label: 'Chart studio', href: '/learn/ai/ai-7-3' }], lookFor: ['Counts taken on more than one day', 'More than one solution compared fairly', 'A respectful, clear letter']
  }),
  pr(7, 3, {
    title: 'The Fair Playground', icon: '⚖️', subjects: ['Social Science', 'Mathematics', 'Physical Education'], question: 'Does everyone in our school get a fair turn?',
    story: 'Some students always have the ball. Some never do. Use data to find out, and design a fairer rule.',
    stages: [
      st('define', ['Decide what "fair" means in your playground. It is harder than it sounds!', 'Choose one thing to study: space, equipment or time.', 'Say which groups you will compare, and why.'], [['problem', 'What we mean by fair'], ['groups', 'Which groups, and how do we stay respectful?']]),
      st('collect', ['Watch four breaks and count how many from each group use the space.', 'Compare with the size of each group in the school.', 'Do not write any names.'], [['data', 'Our counts'], ['missing', 'Whom did we not see?']]),
      st('make', ['Work out the share of each group in percent.', 'Design a rule or a timetable that is fairer.', 'Try it on your data: what would change?', 'Look for someone your new rule treats unfairly.'], [['numbers', 'Our percentages'], ['rule', 'Our new rule, and whom it may leave out']]),
      st('reflect', ['Try the rule for a week, if your teacher agrees.', 'Ask three people how it felt.', 'Present: before, rule, after.'], [['learn', 'Is "the same for everyone" always fair?'], ['improve', 'How would we change the rule?']])
    ],
    product: 'A fairer timetable with the numbers behind it', care: 'Talk about groups, never about one person. Nobody should feel blamed.', tools: [{ label: 'Unfair mango machine', href: '/learn/ai/ai-7-4' }], lookFor: ['A clear meaning of "fair"', 'Shares compared with the size of each group', 'The new rule tested for new unfairness']
  }),
  pr(8, 1, {
    title: 'Smart Waste Sorter', icon: '♻️', subjects: ['Science', 'Mathematics', 'Computer Science'], question: 'Can a machine learn to put our waste in the right bin?',
    story: 'VINC Lab’s GreenBin sorts waste. Now it is your turn: train a sorter, find out what fools it, and make it better.',
    stages: [
      st('define', ['Look into three bins (with gloves) and list what is in the wrong one.', 'Choose two kinds of waste that people mix up the most.', 'Say how good your sorter must be before anyone may use it.'], [['problem', 'What goes wrong today?'], ['goal', 'How good is good enough, and why?']]),
      st('collect', ['Draw simple outlines of at least ten items of each kind.', 'Give each one a label. Let two people label them separately.', 'Keep a quarter of them aside for testing.'], [['data', 'How many of each kind, and how we labelled them'], ['disagree', 'Where did the two labellers disagree?']]),
      st('make', ['Train the "Teach Vinc to see" lab with your outlines.', 'Test it with the ones you kept aside. Make a table of right and wrong.', 'Write the same sorter as a Python program that uses keywords (lesson "GreenBin sorter").', 'Compare: which one is better, and for what?'], [['results', 'Our table of right and wrong'], ['compare', 'AI or keywords: which would we use?']]),
      st('reflect', ['Improve the weaker one and test again.', 'Show a live demo to another class.', 'Write a label for your sorter: what it can do, and what it cannot.'], [['learn', 'What fooled our sorter?'], ['improve', 'Before and after, in numbers']])
    ],
    product: 'A live demo and an honest label for your sorter', care: 'Wear gloves and wash your hands. Leave out anything sharp or medical.', tools: [{ label: 'Teach Vinc to see', href: '/learn/ai/ai-8-2' }, { label: 'GreenBin lesson', href: '/play/8-L11' }], lookFor: ['Test items never used in training', 'Two methods compared with numbers', 'Limits stated honestly']
  }),
  pr(8, 2, {
    title: 'Truth Squad', icon: '🔎', subjects: ['English', 'Social Science', 'Computer Science'], question: 'How can our school stop false news before it spreads?',
    story: 'A shocking message reaches 200 phones by lunch. Is it true? Build a checklist that works, and prove that it does.',
    stages: [
      st('define', ['Collect five false or doubtful messages with the help of an adult. Remove all names.', 'What makes people forward them?', 'Decide whom your checklist is for.'], [['problem', 'Why do people forward false news?'], ['who', 'Who will use our checklist?']]),
      st('collect', ['Find ten true and ten false claims from sources you can name.', 'Note the clues in each: source, date, picture, strong feelings, hurry.', 'Put them in a table.'], [['data', 'Our table of claims and clues'], ['source', 'How do we know which ones are true?']]),
      st('make', ['Turn the clues into a score or a decision tree.', 'Test it on six new claims.', 'Give it to ten people. Compare them with ten people who do not have it.', 'Fix the clue that misled people.'], [['tree', 'Our decision tree or score'], ['test', 'With the checklist and without it: how many were right?']]),
      st('reflect', ['Make a bookmark or a poster of the checklist.', 'Teach it to a younger class or to your grandparents.', 'Say what your checklist cannot catch.'], [['learn', 'Which clue helped the most?'], ['improve', 'What still fools people?']])
    ],
    product: 'A tested checklist on a poster or a bookmark', care: 'Do not spread the false messages while you study them. Avoid claims about a religion or a community.', tools: [{ label: 'Ethics module', href: '/learn/ai/ai-8-4' }], lookFor: ['Sources named for true and false claims', 'The checklist tested with real people', 'Limits of the checklist explained']
  }),
  pr(8, 3, {
    title: 'Healthy Crop Helper', icon: '🌱', subjects: ['Science', 'Geography', 'Mathematics'], question: 'Can we tell early that a plant is in trouble?',
    story: 'A farmer sees a yellow leaf too late. Grow your own data, find the early signs, and design a helper that works for farmers without smartphones too.',
    stages: [
      st('define', ['Talk to a gardener or a farmer about how they notice a sick plant.', 'Choose one problem: too little water, too much water, or too little light.', 'Write the question you will answer with your plants.'], [['problem', 'What the gardener told us'], ['question', 'Our question']]),
      st('collect', ['Grow six quick plants, such as moong. Treat two of them differently.', 'Measure height and leaf colour (0 to 5) every second day for two weeks.', 'Draw or photograph the plants from the same place each time.'], [['data', 'Our table'], ['fair', 'What did we keep the same for all the plants?']]),
      st('make', ['Draw line graphs of the healthy plants and the others.', 'Find the first day on which you can tell them apart.', 'Write a rule or train the drawing lab to spot trouble.', 'Test it on another group’s plants.'], [['sign', 'The earliest sign that we found'], ['test', 'How well did our helper do on other plants?']]),
      st('reflect', ['Design the helper for someone without a smartphone: a card, a call or a visit.', 'List the benefits and the risks if it is wrong.', 'Present it to the gardener and listen to the reply.'], [['learn', 'What did the gardener think?'], ['improve', 'What we would do with a full season']])
    ],
    product: 'A helper card for growers, with the graph behind it', care: 'Ask before you use anyone’s plants. Do not handle pesticides.', tools: [{ label: 'Chart studio', href: '/learn/ai/ai-7-3' }, { label: 'Teach Vinc to see', href: '/learn/ai/ai-8-2' }], lookFor: ['Only one thing changed between the plants', 'An early sign backed by the graph', 'A design that includes people without smartphones']
  })
];
export const projectsForGrade = (g: number) => PROJECTS.filter(p => p.grade === g);
export const projectById = (id: string) => PROJECTS.find(p => p.id === id);
export const PROJECTS_A_YEAR = 2;
export const projectHours = (p: Project) => p.stages.reduce((t, s) => t + s.hours, 0);

/** The rubric teachers mark with: five criteria, four levels, 20 marks. */
export const RUBRIC_LEVELS = ['Beginning', 'Developing', 'Proficient', 'Advanced'] as const;
export const RUBRIC: { id: string; name: string; levels: [string, string, string, string] }[] = [
  { id: 'problem', name: 'Problem and plan', levels: ['The question is not clear yet', 'The question is clear, but the plan has gaps', 'A clear question that can be tested, with a sensible plan', 'A sharp question, a complete plan and a clear sign of success'] },
  { id: 'data', name: 'Data', levels: ['Little data, or it does not fit the question', 'Some data, with mistakes or missing units', 'Enough neat data, collected fairly', 'Rich, fair data, checked and with its limits explained'] },
  { id: 'thinking', name: 'Thinking and solution', levels: ['The solution does not follow from the data', 'Part of the solution follows from the data', 'The solution follows from the data and was tested', 'Tested, compared with another way, and improved'] },
  { id: 'care', name: 'Fairness, privacy and safety', levels: ['Not considered', 'Mentioned, but not acted on', 'Consent, privacy and fairness were looked after', 'Found a possible harm and changed the design because of it'] },
  { id: 'share', name: 'Sharing and reflection', levels: ['Hard to follow, no reflection', 'Understandable, with a short reflection', 'Clear, with an honest reflection on what went wrong', 'Convincing, and shows how their thinking changed'] }
];
export const RUBRIC_MAX = RUBRIC.length * RUBRIC_LEVELS.length;
