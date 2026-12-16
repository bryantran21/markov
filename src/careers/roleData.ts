import type { DrillId } from '../tabs'
import type { LineColor, Resource } from '../learn/types'

/**
 * The three quant jobs trading firms hire for. Each skill points at the Learn
 * topics (stop ids, any pathway) and drills that build it, so the Roles page is
 * a map into the rest of the site rather than a second copy of the content.
 */

export interface Skill {
  name: string
  why: string
  /** Core skills get tested in nearly every interview for the role; the rest help. */
  core: boolean
  stops: string[]
  drills: DrillId[]
}

export interface Role {
  id: 'trader' | 'researcher' | 'developer'
  title: string
  /** Track id of this role's branch on the Quant interviews pathway. */
  track: string
  color: LineColor
  oneLine: string
  job: string
  day: string[]
  /** Degrees and backgrounds the role usually hires from. */
  backgrounds: string
  /** Where the career tends to go, including exits. */
  path: string
  skills: Skill[]
  interviews: { round: string; what: string }[]
  resources: Resource[]
}

export const ROLES: Role[] = [
  {
    id: 'trader',
    title: 'Quant trader',
    track: 'trader',
    color: 'red',
    oneLine: 'Prices things fast, takes calculated risk, and runs a live book.',
    job: "Traders manage the firm's positions in live markets. At a market maker that means quoting prices all day, deciding how much risk to hold, and adjusting when the market or your position moves. The job rewards quick, calm probability thinking far more than advanced maths.",
    day: [
      'Arrive well before the open to read the news and review overnight risk',
      'Quote prices, manage inventory and hedge through the session',
      'Cut risk before the close, especially on options about to expire',
      "Review the day's trades with researchers to find what to improve",
    ],
    backgrounds:
      'Any quantitative degree: maths, physics, engineering, computer science or economics. Firms hire straight from undergrad and care most about fast, accurate thinking under pressure.',
    path: 'Progress is closely tied to your P&L, which makes it the most merit-based of the three. Exits are mostly to other trading firms or your own fund; the skills carry over less directly outside finance than coding or ML do.',
    skills: [
      {
        name: 'Probability and expected value',
        why: "Every trade is a bet; expected value tells you whether it's a good one.",
        core: true,
        stops: ['expected-value', 'conditional-probability-and-bayes', 'counting', 'optimal-stopping'],
        drills: ['prob', 'like'],
      },
      {
        name: 'Mental maths',
        why: 'Assessments and trading desks both reward getting numbers right in seconds.',
        core: true,
        stops: ['mental-math-and-estimation'],
        drills: ['arith', 'seq'],
      },
      {
        name: 'Making markets',
        why: "Quoting a bid and ask, and reading what other traders' orders tell you.",
        core: true,
        stops: ['making-a-market', 'adverse-selection-and-updating', 'inventory-and-skew'],
        drills: ['ob'],
      },
      {
        name: 'Risk and bet sizing',
        why: 'How much to bet matters as much as which way.',
        core: true,
        stops: ['bet-sizing-and-kelly', 'volatility-drag', 'variance-and-the-bell-curve', 'risk-limits-and-var'],
        drills: ['intv'],
      },
      {
        name: 'Options and derivatives',
        why: 'Much market making is in options, and the Greeks are the language of the desk.',
        core: false,
        stops: ['options', 'option-strategies', 'options-intuition', 'gamma-and-theta', 'implied-volatility', 'option-bounds', 'black-scholes-and-parity', 'futures', 'swaps'],
        drills: [],
      },
      {
        name: 'Game theory and puzzles',
        why: 'Interviews love brainteasers and betting games; trading is a game against other smart players.',
        core: false,
        stops: ['brainteasers-and-logic', 'game-theory-and-auctions'],
        drills: [],
      },
      {
        name: 'Markets and macro',
        why: 'Rates, data releases and news move everything you trade.',
        core: false,
        stops: ['how-a-trade-happens', 'central-banks', 'fiscal-policy', 'yield-curve'],
        drills: [],
      },
      {
        name: 'Focus under pressure',
        why: 'Switching between tasks without mistakes, hour after hour.',
        core: false,
        stops: ['working-a-problem'],
        drills: ['zap'],
      },
    ],
    interviews: [
      { round: 'Online assessment', what: 'Timed mental maths, number sequences and probability. Speed counts as much as accuracy.' },
      { round: 'Probability and brainteasers', what: 'Dice, cards and expected-value puzzles, worked out loud.' },
      { round: 'Market-making game', what: 'You quote on an unknown quantity while the interviewer trades against you and drops hints.' },
      { round: 'Coding and data', what: 'Some firms add a short coding or data-analysis round, in any language you like.' },
      { round: 'Behavioural', what: 'How you make decisions, handle losses and work with a team.' },
    ],
    resources: [
      { name: 'Jane Street trading mock interview', url: 'https://www.youtube.com/watch?v=NT_I1MjckaU', for: 'Watch a trader work a dice game out loud' },
      { name: 'Jane Street Probability & Markets', url: 'https://www.janestreet.com/probability-markets/', for: 'Probability, EV and making markets' },
      { name: 'Zetamac', url: 'https://arithmetic.zetamac.com/', for: '2-minute arithmetic sprints' },
      { name: 'Akuna Capital Options 101', url: 'https://akunacapital.teachable.com/', for: 'Free options course: payoffs, spreads and Greeks' },
      { name: 'TraderMath free guides', url: 'https://www.tradermath.org/articles/make-me-a-market-guide', for: 'Make Me a Market walkthrough' },
      { name: 'Practice Market Making', url: 'https://www.practicemarketmaking.com/', for: 'Free browser game for quoting a two-sided market' },
      { name: 'Brainstellar', url: 'https://brainstellar.com/', for: 'Classic puzzles by difficulty' },
    ],
  },
  {
    id: 'researcher',
    title: 'Quant researcher',
    track: 'research',
    color: 'blue',
    oneLine: "Finds patterns that predict prices, and proves they're real.",
    job: 'Researchers look for signals in data, from prices and order flow to company results, and turn the ones that survive honest testing into strategies. Day to day it looks like applied statistics with a P&L attached. Many hold a master’s or PhD in a quantitative subject, but strong undergraduates get hired too.',
    day: [
      'Clean and explore datasets in Python',
      'Turn an idea into features and a model, then backtest it',
      'Test it on data the model never saw before trusting it',
      'Work with traders and developers to put strategies into production',
    ],
    backgrounds:
      'Maths, statistics, physics or computer science, often at master’s or PhD level; statistics PhDs with machine-learning depth are especially sought after. Strong undergraduates who code well get hired too.',
    path: 'The big step is becoming a portfolio manager with your own capital, which usually takes years and a clear track record. Exits include tech and data science, where statistics and ML carry over well.',
    skills: [
      {
        name: 'Probability and statistics',
        why: 'Everything rests on telling signal from noise.',
        core: true,
        stops: [
          'conditional-probability-and-bayes',
          'common-distributions',
          'markov-chains',
          'estimation-and-confidence',
          'hypothesis-testing',
          'maximum-likelihood',
          'bayesian-inference',
        ],
        drills: ['prob'],
      },
      {
        name: 'Linear algebra and regression',
        why: 'Regressions, factor models and PCA are all matrix maths.',
        core: true,
        stops: ['vectors-and-matrices', 'linear-algebra', 'linear-regression', 'regression-and-beta'],
        drills: [],
      },
      {
        name: 'Honest backtesting',
        why: 'Most promising strategies are overfit; catching that early is the job.',
        core: true,
        stops: ['overfitting-and-honest-testing', 'signals-sharpe-and-breadth'],
        drills: [],
      },
      {
        name: 'Time series',
        why: "Market data is ordered in time, and many textbook tools assume it isn't.",
        core: true,
        stops: ['time-series-and-mean-reversion', 'kalman-and-regimes', 'volatility-models'],
        drills: [],
      },
      {
        name: 'Python and data',
        why: 'pandas and numpy are where research actually happens.',
        core: true,
        stops: ['python-for-data', 'sql-for-market-data', 'exploring-data'],
        drills: [],
      },
      {
        name: 'Machine learning',
        why: 'Flexible models find patterns; knowing their failure modes keeps you honest.',
        core: true,
        stops: ['machine-learning-basics', 'classification-and-evaluation', 'neural-networks', 'features-and-combining-signals', 'reinforcement-learning'],
        drills: [],
      },
      {
        name: 'Calculus and stochastic calculus',
        why: 'Optimisation, Greeks and continuous-time models all rest on it; derivatives desks test it hard.',
        core: false,
        stops: ['optimisation', 'partial-derivatives', 'differential-equations', 'random-walks-and-martingales', 'stochastic-calculus-intro'],
        drills: [],
      },
      {
        name: 'Portfolio construction',
        why: 'Turning many weak signals into one strategy with controlled risk.',
        core: false,
        stops: ['portfolios-and-diversification', 'diversification'],
        drills: [],
      },
      {
        name: 'Pricing and derivatives',
        why: 'Needed on options and fixed-income desks.',
        core: false,
        stops: ['no-arbitrage-pricing', 'black-scholes-and-parity', 'monte-carlo-simulation', 'exotic-options', 'implied-volatility', 'duration'],
        drills: [],
      },
    ],
    interviews: [
      { round: 'Probability and statistics', what: 'Expectation, conditioning, distributions and estimation, often deeper than for traders.' },
      { round: 'Coding', what: 'Python or C++ problems, often about handling data.' },
      { round: 'Modelling case', what: "Given a dataset or idea, explain how you'd test it and what could fool you." },
      { round: 'Data analysis', what: 'Explore a messy dataset: check its quality, build features and reason about the statistics.' },
      { round: 'Machine learning', what: 'At ML-heavy firms, train and debug a model in code, explaining each choice of loss and settings.' },
      { round: 'Research talk', what: 'PhD candidates often present past work and defend its methods.' },
    ],
    resources: [
      { name: 'Python Charmers: QuantFinance notebooks', url: 'https://github.com/CharmersTraining/QuantFinance', for: 'Self-study notebooks: regression, PCA, ARIMA, GARCH, Kalman filters' },
      { name: 'Jane Street ML research interview guide', url: 'https://www.janestreet.com/join-jane-street/ml-research-interviews/', for: 'What deep-learning interviews test' },
      { name: 'QuantEcon lectures', url: 'https://python.quantecon.org/', for: 'Free Python lectures on Markov chains, Kalman filters and dynamic programming' },
      { name: 'OpenQuant Study Guide', url: 'https://openquant.co/guide', for: 'Probability, statistics, regression and finance' },
      { name: 'An Introduction to Statistical Learning', url: 'https://www.statlearning.com/', for: 'Regression, validation and ML; free PDF' },
      { name: 'MIT OCW 18.05 Probability and Statistics', url: 'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/', for: 'Probability and statistics foundations' },
      { name: 'MIT OCW 18.06 Linear Algebra', url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/', for: "Gilbert Strang's full lecture course" },
      { name: 'Python for Data Analysis', url: 'https://wesmckinney.com/book/', for: 'pandas from its creator; free online edition' },
    ],
  },
  {
    id: 'developer',
    title: 'Quant developer',
    track: 'dev',
    color: 'green',
    oneLine: 'Builds the fast, reliable systems that do the trading.',
    job: 'Developers build and speed up everything the firm trades with: exchange connections, order books, pricing engines, risk checks and research tools. Correctness comes first, then latency. Some roles sit right next to traders and researchers; others are pure infrastructure.',
    day: [
      'Check that overnight jobs ran cleanly and triage alerts',
      'Write and profile C++ on the trading path (OCaml at Jane Street)',
      'Build tools and data pipelines in Python',
      'Track down a latency spike or a rare production bug',
    ],
    backgrounds:
      'Computer science or computer engineering is the usual route. Electrical and computer engineers are sought after for low-latency hardware work such as FPGAs and networking.',
    path: 'An engineering ladder from junior to staff and head of engineering, or a move towards research or trading. The skills carry over to big tech and fintech more easily than either other role’s.',
    skills: [
      {
        name: 'Data structures and algorithms',
        why: 'The coding round decides most developer interviews.',
        core: true,
        stops: ['data-structures-and-algorithms', 'coding-round'],
        drills: [],
      },
      {
        name: 'Modern C++ and memory',
        why: 'The language of most low-latency systems, and the cache is where the time goes.',
        core: true,
        stops: ['cpp-that-runs-fast', 'memory-and-allocators'],
        drills: [],
      },
      {
        name: 'Concurrency',
        why: 'Market data, strategies and risk checks run in parallel without stepping on each other.',
        core: true,
        stops: ['concurrency'],
        drills: [],
      },
      {
        name: 'Systems and networking',
        why: 'Latency lives in the operating system, the network card and the cache.',
        core: true,
        stops: ['systems-and-latency', 'networking-basics'],
        drills: [],
      },
      {
        name: 'Market structure',
        why: "You can't build an order book without knowing how one works.",
        core: false,
        stops: ['order-books', 'order-types-and-matching', 'how-a-trade-happens'],
        drills: ['ob'],
      },
      {
        name: 'Python and data',
        why: 'Research tooling, testing and analysis.',
        core: false,
        stops: ['python-for-data', 'sql-for-market-data'],
        drills: [],
      },
      {
        name: 'Enough probability',
        why: 'Many firms still ask developers a few probability questions.',
        core: false,
        stops: ['expected-value'],
        drills: ['prob'],
      },
    ],
    interviews: [
      { round: 'Coding', what: 'LeetCode-style problems, sometimes with a trading twist such as a VWAP or an order book. Clear, correct code beats clever code.' },
      { round: 'C++ deep dive', what: 'Memory, templates, move semantics and what the compiler does with your code.' },
      { round: 'System design', what: 'Design a low-latency component, such as a market-data handler or a matching engine.' },
      { round: 'Probability', what: 'At many firms, a lighter round than traders get.' },
    ],
    resources: [
      { name: 'Jane Street software engineering mock interview', url: 'https://www.youtube.com/watch?v=V8DGdPkBBxg', for: 'A full coding interview, then what they look for' },
      { name: 'SQLBolt', url: 'https://sqlbolt.com/', for: 'Free interactive SQL lessons' },
      { name: 'learncpp.com', url: 'https://www.learncpp.com/', for: 'Modern C++ from scratch' },
      { name: 'Coding Jesus: C++ order book', url: 'https://github.com/Tzadiko/Orderbook', for: 'Small open-source order book with tests for each order type' },
      { name: 'NeetCode roadmap', url: 'https://neetcode.io/roadmap', for: 'Coding-round patterns in order' },
      { name: "Beej's Guide to Network Programming", url: 'https://beej.us/guide/bgnet/', for: 'Sockets and networking, free online' },
      { name: 'Python for Data Analysis', url: 'https://wesmckinney.com/book/', for: 'pandas and numpy; free online edition' },
    ],
  },
]

/** Advice that applies to every quant role, shown on the Roles page. */
export const GETTING_HIRED: { title: string; text: string }[] = [
  { title: 'Show one thing you built', text: 'A backtest, a pricing model or an order book you wrote yourself says more than a list of courses. Expect to be asked about it in depth.' },
  { title: 'Only list what you can explain', text: 'Anything on your CV is fair game. Write “Monte Carlo” and be ready to explain random walks, correlated draws and the standard error.' },
  { title: 'Know which job and why', text: 'Say which role or desk you want and what draws you to it. Interest in everything reads as interest in nothing.' },
  { title: 'Use your network, and apply widely', text: 'A referral from an alum or a professor gets your CV read. Most new-grad roles are also posted publicly, so apply to many.' },
  { title: 'Internships help but aren’t required', text: 'Firms can teach you the business. They can’t easily teach probability, statistics or clean code, so show those.' },
  { title: 'Skills beat certificates', text: 'Trading and research firms rarely ask for the CFA or FRM. Clear communication matters as much as the maths.' },
]

export const findRole = (id: string | null): Role | undefined => ROLES.find((r) => r.id === id)
