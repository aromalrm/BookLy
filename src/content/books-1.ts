import type { Summary } from './types';

export const BOOKS_1: Summary[] = [
  {
    id: 'meditations',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    year: 'c. 180',
    category: 'philosophy',
    gutenbergId: 2680,
    source: 'bookly',
    hook: 'The private journal of a Roman emperor on staying calm, kind and clear-headed under pressure.',
    about:
      'Marcus Aurelius ruled the Roman Empire through war and plague, and every night he wrote notes to himself. Never meant for publication, Meditations is a working manual of Stoic philosophy: short reminders about what is in our control, how to treat difficult people, and how to do our duty without being shaken by events.',
    forWho: ['Anyone who feels overwhelmed by things they cannot control', 'Leaders who want a steadier mind', 'Readers curious about Stoicism, straight from the source'],
    ideas: [
      {
        title: 'Separate what you control from what you don’t',
        body: [
          'The core Stoic move is a sorting exercise. Other people’s opinions, the weather, the economy, your reputation and even your body are ultimately outside your command. Your judgments, intentions and actions are yours. Marcus returns to this split again and again because nearly all suffering, in his view, comes from mixing the two up.',
          'When something upsets you, ask which side of the line it sits on. If it is outside your control, let it be and respond as well as you can. If it is inside, act. Energy spent fighting reality is energy taken from the part of life you can actually shape.',
        ],
        line: 'Spend your energy only where your will actually reaches.',
      },
      {
        title: 'It’s your judgment that hurts you, not the event',
        body: [
          'Marcus argues that things themselves do not disturb us. An insult is only sound until we decide it is an injury. A setback is only a fact until we label it a disaster. Between what happens and how we feel sits a judgment, and that judgment is ours to examine.',
          'This is not about pretending pain doesn’t exist. It is about noticing the extra story we add. “He was rude” is an event. “My day is ruined and people never respect me” is a judgment. Drop the second, and most of the sting goes with it.',
        ],
        line: 'Remove the story you add, and the harm mostly disappears.',
      },
      {
        title: 'Prepare for difficult people every morning',
        body: [
          'One of the most famous passages starts the day with a warning: today you will meet people who are meddling, ungrateful, arrogant and dishonest. Marcus is not being cynical. He is rehearsing, so that rudeness does not catch him off guard.',
          'He then reminds himself that such people act from ignorance of what is good, that they are his kin, and that we are made to work together like hands and feet. Expecting friction makes patience easier; remembering our shared nature makes anger feel pointless.',
        ],
        line: 'Expect friction in the morning so you can meet it with patience.',
      },
      {
        title: 'Remember that everything is brief',
        body: [
          'Marcus constantly zooms out. Emperors before him, the famous and the forgotten, have all vanished. Fame is an echo that fades, and the people who will praise you will soon be gone too. Time is a river carrying everything away.',
          'This sounds grim, but it is freeing. If nothing lasts, there is no point clinging to status or fearing loss. What remains is the present moment, the only thing anyone truly possesses. Use it well, and stop worrying about posterity.',
        ],
        line: 'Since nothing lasts, put your whole self into this moment.',
      },
      {
        title: 'Do your work as if it were your last act',
        body: [
          'Marcus pushes himself to perform each task with full attention, free of vanity and complaint, as though it were the final thing he would ever do. He even scolds himself for wanting to stay in bed: were you born to feel pleasant, or to act?',
          'Duty in the Stoic sense is not grim obligation. It is doing what a good human being is for: being useful, honest and fair. Work done that way becomes its own reward, regardless of who notices.',
        ],
        line: 'Do each task fully, as if it were the last thing you do.',
      },
      {
        title: 'Retreat into yourself',
        body: [
          'People long for holidays at the beach or in the mountains, Marcus writes, but you can retreat anytime into your own mind. A few simple principles, kept close at hand, are enough to refresh you and send you back without resentment.',
          'The inner citadel is built from short reminders: this will pass, my judgment is my own, others are doing their best with what they know. Repeat them often enough and they become a calm place you can reach in seconds.',
        ],
        line: 'Calm is a place you can build inside your own head.',
      },
    ],
    takeaways: [
      'Before reacting, ask: is this in my control? If not, let it go.',
      'Write your own short evening reflection on how you acted today.',
      'Start the day by expecting difficult moments and choosing patience in advance.',
    ],
  },
  {
    id: 'art-of-war',
    title: 'The Art of War',
    author: 'Sun Tzu',
    year: 'c. 500 BC',
    category: 'leadership',
    gutenbergId: 132,
    source: 'bookly',
    hook: 'An ancient guide to strategy that is really about winning without wasting effort.',
    about:
      'Written as advice for generals in ancient China, The Art of War is thirteen short chapters on planning, positioning and timing. Its lasting appeal is that it treats conflict as a problem of information and preparation rather than brute force, which is why it is read today by founders, negotiators and athletes as much as soldiers.',
    forWho: ['Founders and managers in competitive markets', 'Negotiators and strategists', 'Anyone who wants to think a few moves ahead'],
    quote: 'All warfare is based on deception.',
    ideas: [
      {
        title: 'The best victory needs no battle',
        body: [
          'Sun Tzu’s highest form of success is to break the opponent’s resistance without fighting at all. Fighting is costly even when you win: it burns resources, people and time. The supreme skill is to arrange things so that the contest is decided before it starts.',
          'In modern terms, that might mean a better product that makes a competitor irrelevant, or a negotiation framed so that agreement is the obvious choice. Look for routes to your goal that avoid head-on collision.',
        ],
        line: 'Win by making the fight unnecessary.',
      },
      {
        title: 'Know the enemy and know yourself',
        body: [
          'If you know both your opponent and yourself, Sun Tzu says, you need not fear the result of a hundred battles. Know only yourself, and every victory comes with a defeat. Know neither, and you lose every time.',
          'This is a call for honest intelligence gathering in both directions. Most people study competitors but flatter themselves, or obsess over their own plans and ignore the landscape. Clear strategy needs an unsentimental view of strengths and weaknesses on both sides.',
        ],
        line: 'Clear strategy starts with honest information about both sides.',
      },
      {
        title: 'Plan before you move',
        body: [
          'The book opens with calculation. Before acting, the wise general weighs factors like morale, leadership, terrain, timing and discipline, then compares them with the enemy’s. The side that calculates more thoroughly in the temple usually wins in the field.',
          'Preparation is where outcomes are decided. Rushing into action with enthusiasm but no analysis is how resources are wasted. Do the thinking early, when it is cheap.',
        ],
        line: 'Battles are mostly won in the planning room.',
      },
      {
        title: 'Strike where they are weak',
        body: [
          'Water flows around high ground and pools in the low places. Sun Tzu wants strategy to move the same way: avoid the enemy’s strength and concentrate on their weakness. Attacking a fortified position directly is the worst option.',
          'Focus is the companion idea. Spread your forces everywhere and you are weak everywhere. Choose a point, concentrate there, and you can be stronger locally even when you are smaller overall.',
        ],
        line: 'Be like water: flow around strength, pour into weakness.',
      },
      {
        title: 'Speed and surprise multiply force',
        body: [
          'Sun Tzu prizes momentum. A rolling boulder or a released crossbow does damage because of timing and energy, not mass alone. Long campaigns drain a state; quick, decisive action preserves it.',
          'Surprise comes from appearing where you are not expected and keeping your intentions hard to read. Predictability is a weakness that lets opponents prepare.',
        ],
        line: 'Timing and momentum can beat sheer size.',
      },
      {
        title: 'Lead with discipline and care',
        body: [
          'A good general treats soldiers like his own children, so they will follow him into deep valleys. Yet he must also be firm: kindness without discipline produces spoiled troops who cannot be used.',
          'Leadership in this view is a balance of clear rules, fair consequences and genuine concern. People commit fully when they trust both the leader’s competence and their goodwill.',
        ],
        line: 'People follow leaders who are both fair and firm.',
      },
    ],
    takeaways: [
      'Before any competitive move, list your strengths and weaknesses next to your rival’s.',
      'Look for the path that achieves the goal without direct conflict.',
      'Concentrate your effort on one weak point instead of spreading thin.',
    ],
  },
  {
    id: 'walden',
    title: 'Walden',
    author: 'Henry David Thoreau',
    year: '1854',
    category: 'mindfulness',
    gutenbergId: 205,
    source: 'bookly',
    hook: 'Two years in a cabin by a pond, and what it taught about living deliberately.',
    about:
      'In 1845 Thoreau built a small cabin near Walden Pond in Massachusetts and lived there simply for two years. Walden is his account of that experiment: part economics, part nature writing, part sermon on attention. Its question is still urgent: how much of what we chase do we actually need?',
    forWho: ['Anyone feeling busy but unfulfilled', 'Minimalists and nature lovers', 'People reconsidering work, money and time'],
    quote: 'I went to the woods because I wished to live deliberately, to front only the essential facts of life.',
    ideas: [
      {
        title: 'Count the real cost of things',
        body: [
          'Thoreau begins with accounting. He lists what his cabin cost, down to the nails, and argues that the price of anything is the amount of life you exchange for it. A big house, fine clothes and a fashionable lifestyle demand years of labour to pay for.',
          'Seen this way, many comforts are expensive traps. Before buying or committing, he suggests asking how many hours of your one life it will consume, and whether it is worth that.',
        ],
        line: 'The price of a thing is the life you trade for it.',
      },
      {
        title: 'Simplify, simplify',
        body: [
          'Our lives are frittered away by detail, Thoreau writes. He wants fewer possessions, fewer obligations and fewer distractions, not as deprivation but to clear space for what matters.',
          'Simplicity in Walden is active. By removing the unnecessary, he has time to read, think, walk and observe. The point is not owning less for its own sake; it is to live more fully with what remains.',
        ],
        line: 'Remove the unnecessary to make room for the essential.',
      },
      {
        title: 'Live deliberately',
        body: [
          'Thoreau went to the woods so that, when he came to die, he would not discover that he had not lived. Deliberate living means choosing how you spend each day rather than drifting along with custom.',
          'He criticises the “quiet desperation” of people who follow routines they never chose. The remedy is to question assumptions about work, success and comfort, and to design a life on purpose.',
        ],
        line: 'Choose your days on purpose, or custom will choose them for you.',
      },
      {
        title: 'Pay attention to nature',
        body: [
          'Long chapters of Walden describe the pond’s colours, ice, animals and seasons with loving precision. Thoreau treats close observation as a spiritual practice: the more carefully you look, the more alive the world becomes.',
          'Nature also offers perspective. Watching ice melt or ants battle reminds him that human worries are small, and that renewal arrives every spring.',
        ],
        line: 'Careful attention turns ordinary days into rich ones.',
      },
      {
        title: 'Solitude is not loneliness',
        body: [
          'People asked Thoreau if he was lonely. He replied that he had never found a companion so companionable as solitude. Time alone, for him, was where thinking and self-knowledge happened.',
          'He still had visitors and walked into town often. The lesson is balance: deliberate solitude restores the mind that constant company and news exhaust.',
        ],
        line: 'Time alone is where you meet your own mind.',
      },
      {
        title: 'Follow your own drum',
        body: [
          'If a person does not keep pace with companions, Thoreau writes, perhaps he hears a different drummer. Let him step to the music he hears, however measured or far away.',
          'Walden ends with encouragement to pursue your own dreams with confidence. You will meet success unexpected in common hours, he promises, if you advance in the direction you imagine.',
        ],
        line: 'Walk to the rhythm you actually hear.',
      },
    ],
    takeaways: [
      'Before a purchase, convert its price into hours of your working life.',
      'Pick one obligation or possession to remove this week.',
      'Take a phone-free walk and notice five specific details.',
    ],
  },
  {
    id: 'shortness-of-life',
    title: 'On the Shortness of Life',
    author: 'Seneca',
    year: 'c. 49',
    category: 'productivity',
    source: 'bookly',
    hook: 'Life isn’t short. We just waste most of it. A 2,000-year-old essay on time.',
    about:
      'In this letter to his friend Paulinus, the Stoic philosopher Seneca argues that people complain about life being short while squandering huge amounts of it on busyness, ambition and other people’s demands. It is one of the most direct essays ever written about time management, and it is less about efficiency than about what deserves our hours.',
    forWho: ['Busy professionals who feel time slipping away', 'Anyone with a long “someday” list', 'Readers new to Stoic thought'],
    ideas: [
      {
        title: 'Life is long if you know how to use it',
        body: [
          'Seneca opens by overturning a common complaint. Life is long enough, he says, and generously given for great achievements, if it were all well invested. The trouble is that we let it leak away in luxury, carelessness and pointless activity.',
          'We would never let strangers take our money, yet we hand our time to anyone who asks. Treat time as the most precious thing you own, because unlike money it can never be earned back.',
        ],
        line: 'Life isn’t short; it’s leaky.',
      },
      {
        title: 'Busyness is not living',
        body: [
          'Seneca has sharp words for the “preoccupied”: people rushing between appointments, chasing favours, collecting status. They are always busy and rarely living. Nobody is less able to live, he says, than a busy person.',
          'Activity can be a way of avoiding ourselves. A full calendar feels important, but if none of it reflects your own priorities, the days are spent on someone else’s life.',
        ],
        line: 'A full calendar can be an empty life.',
      },
      {
        title: 'Stop postponing your life',
        body: [
          'Many people plan to live later: after the promotion, after the children grow, after retirement. Seneca finds this absurd. Who promised you those years? Postponement is the greatest waste of life, because it trades the certain present for an uncertain future.',
          'Begin now with what matters most. Waiting for perfect conditions means waiting forever.',
        ],
        line: 'The present is the only time you’re guaranteed.',
      },
      {
        title: 'Guard your time from others',
        body: [
          'People are stingy with property but extravagant with time, the one thing where stinginess is a virtue. Seneca notices how easily we give hours to visitors, requests and obligations we would never accept if they were priced in coins.',
          'Protecting time is not selfish. It is the precondition for doing anything worthwhile, including helping others well.',
        ],
        line: 'Be generous with money and stingy with your hours.',
      },
      {
        title: 'Learning from the past is truly living',
        body: [
          'The only people really at leisure, Seneca says, are those who make time for philosophy and learning. By reading the great thinkers, you add their lifetimes to your own and can converse with Socrates or Epicurus whenever you like.',
          'Study turns time into something cumulative. The hours spent learning are not lost; they become part of who you are.',
        ],
        line: 'Reading borrows the lifetimes of others.',
      },
    ],
    takeaways: [
      'Track one ordinary day hour by hour and mark which hours were truly yours.',
      'Pick one “someday” goal and take its first step this week.',
      'Say no to one request that doesn’t align with your priorities.',
    ],
  },
  {
    id: 'franklin-autobiography',
    title: 'The Autobiography of Benjamin Franklin',
    author: 'Benjamin Franklin',
    year: '1791',
    category: 'biography',
    gutenbergId: 20203,
    source: 'bookly',
    hook: 'How a runaway printer’s apprentice built habits, networks and a remarkable life.',
    about:
      'Franklin wrote this memoir for his son, describing his rise from a modest Boston childhood to printer, inventor, civic organiser and diplomat. Beyond the story, it is a practical book on self-improvement: Franklin shares his systems for learning, building reputation and practising virtue, warts and all.',
    forWho: ['Self-improvement fans who like concrete systems', 'Entrepreneurs and community builders', 'History lovers'],
    ideas: [
      {
        title: 'The 13 virtues experiment',
        body: [
          'As a young man Franklin set out to achieve moral perfection. He listed thirteen virtues, including temperance, order, resolution, frugality, industry, sincerity and humility, each with a short definition.',
          'He did not try to master them all at once. He focused on one per week, kept a small chart, and marked each day’s failures with a dot. He never reached perfection, but he wrote that he became a better and happier man for the attempt.',
        ],
        line: 'Track one habit at a time and let small marks add up.',
      },
      {
        title: 'Teach yourself relentlessly',
        body: [
          'Franklin had only two years of formal schooling. He educated himself by reading everything he could borrow, then practising. To learn to write, he took essays he admired, made notes, set them aside, rewrote them from his notes and compared the results with the originals.',
          'This was deliberate practice centuries before the term existed: imitate, test against a model, correct, repeat.',
        ],
        line: 'Copy the best, compare, correct, repeat.',
      },
      {
        title: 'Build a circle that improves you',
        body: [
          'At twenty-one Franklin founded the Junto, a club of tradesmen who met weekly to discuss ideas, help each other’s businesses and improve the city. Members answered set questions, like what new knowledge they had found or who needed help.',
          'The Junto went on to start a lending library, a fire company and more. A small group committed to mutual improvement can change both its members and its community.',
        ],
        line: 'Surround yourself with people who make you better.',
      },
      {
        title: 'Win people over gently',
        body: [
          'Franklin learned early that direct contradiction made people dig in. He stopped saying “certainly” and “undoubtedly” and began offering views with “I conceive” or “it appears to me”. People listened more, and he persuaded more.',
          'He also noticed that asking someone for a small favour, like borrowing a rare book, could turn a rival into a friend. People tend to like those they have helped.',
        ],
        line: 'Soft words and small favours make allies.',
      },
      {
        title: 'Order your day',
        body: [
          'Franklin included a daily schedule in the book. He rose at five and asked, “What good shall I do this day?” He blocked time for work, reading and meals, and ended by asking, “What good have I done today?”',
          'He admitted that order was the virtue he struggled with most. Still, the morning and evening questions show a powerful habit: start with intention, end with review.',
        ],
        line: 'Begin each day with an intention and end it with a review.',
      },
      {
        title: 'Reputation is built in public',
        body: [
          'Franklin took care not only to be industrious but to be seen as industrious. He wheeled his own paper through the streets and avoided idle diversions in public. Credit and opportunity followed.',
          'This is not about faking it. Consistent, visible reliability gives people the confidence to trust you with bigger things.',
        ],
        line: 'Make your reliability visible.',
      },
    ],
    takeaways: [
      'Choose one virtue or habit to focus on for a week, and track it daily.',
      'Ask each morning: what good shall I do today? Ask each night what you did.',
      'Start or join a small group that meets regularly to learn and help each other.',
    ],
  },
];
