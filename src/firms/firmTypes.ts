/**
 * The kinds of firm that hire quants, written in our own words. Categories are
 * rough: many firms do several things, so each is filed under what it is best
 * known for. Firm names are listed to orient people, not ranked.
 */

export type FirmTypeId = 'hft' | 'market-maker' | 'multi-manager' | 'systematic' | 'discretionary' | 'asset-manager' | 'bank'

export interface FirmType {
  id: FirmTypeId
  name: string
  /** Short tag for firm cards. */
  tag: string
  /** Typical holding period. */
  speed: string
  what: string
  skills: string
  roles: string
  pay: string
  big: string[]
  others: string[]
}

export const FIRM_TYPES: FirmType[] = [
  {
    id: 'hft',
    name: 'High-frequency trading',
    tag: 'HFT',
    speed: 'Microseconds to minutes',
    what: 'Trade enormous numbers of small positions, very fast, mostly through automated market making and short-lived signals. Each trade earns very little, so speed and infrastructure decide who wins. Returns are steady, but the strategies can only absorb a limited amount of money.',
    skills: 'C++, low-latency systems, networking, statistics',
    roles: 'Developers are central; researchers and traders work right alongside them.',
    pay: 'Bonus closely tied to firm and team results.',
    big: ['Hudson River Trading', 'Jump Trading', 'Tower Research Capital', 'Virtu Financial'],
    others: ['Headlands Technologies', 'Quantlab', 'XTX Markets'],
  },
  {
    id: 'market-maker',
    name: 'Proprietary trading and market making',
    tag: 'Market maker',
    speed: 'Seconds to days',
    what: 'Trade only the firm’s own money, mostly by quoting both a buy and a sell price (often in options and ETFs) and managing the risk that builds up. They provide liquidity to everyone else and earn the spread. No outside clients.',
    skills: 'Probability, mental maths, options, decisions under pressure',
    roles: 'The classic home of the quant trader, with strong developer and researcher teams.',
    pay: 'Bonus tied to firm and desk P&L; graduate pay is among the highest anywhere.',
    big: ['Jane Street', 'Citadel Securities', 'Optiver', 'IMC Trading', 'Susquehanna (SIG)', 'DRW', 'Akuna Capital', 'Five Rings'],
    others: ['Flow Traders', 'Old Mission', 'Volant Trading', 'GTS', 'TransMarket Group'],
  },
  {
    id: 'multi-manager',
    name: 'Multi-manager hedge funds',
    tag: 'Multi-manager',
    speed: 'Days to months',
    what: 'Split capital across many small, independent teams ("pods"), each run by a portfolio manager and paid a share of its own profits. Teams that lose past a set limit have their capital cut or are let go. Pods compete rather than share ideas.',
    skills: 'Alpha research, statistics, strict risk discipline',
    roles: 'Researchers and portfolio managers; developers support pods or the central platform.',
    pay: 'Strongly performance-linked: pods keep a cut of what they make.',
    big: ['Citadel', 'Millennium', 'Point72 (Cubist)', 'Balyasny', 'ExodusPoint', 'WorldQuant'],
    others: ['Schonfeld', 'Verition', 'Walleye', 'Engineers Gate', 'GSA Capital'],
  },
  {
    id: 'systematic',
    name: 'Systematic hedge funds',
    tag: 'Systematic fund',
    speed: 'Days to months',
    what: 'Run one shared, model-driven portfolio built from many researchers’ signals. Pay depends on both your contribution and the whole fund’s results, so people are encouraged to collaborate. Often feels like a research lab or a tech company.',
    skills: 'Statistics, machine learning, research, large-scale data engineering',
    roles: 'Researchers and software engineers in roughly equal measure.',
    pay: 'A formula mixing your contribution and the fund’s performance.',
    big: ['D. E. Shaw', 'Two Sigma', 'Renaissance Technologies', 'PDT Partners', 'Squarepoint', 'G-Research'],
    others: ['Qube Research & Technologies', 'Voleon', 'TGS Management', 'Aquatic Capital'],
  },
  {
    id: 'discretionary',
    name: 'Fundamental and macro hedge funds',
    tag: 'Discretionary fund',
    speed: 'Weeks to years',
    what: 'Make human-driven bets based on company analysis or economic views. Quants build the data, risk and execution tools, or run "quantamental" strategies that turn analysts’ research into systematic signals.',
    skills: 'Finance, accounting, macro, data analysis',
    roles: 'Smaller quant teams supporting portfolio managers and analysts.',
    pay: 'Tied to fund performance.',
    big: ['Bridgewater', 'Brevan Howard', 'Marshall Wace', 'Coatue', 'Third Point', 'Tudor'],
    others: ['Maverick Capital', 'Laurion', 'Quadrature'],
  },
  {
    id: 'asset-manager',
    name: 'Asset managers',
    tag: 'Asset manager',
    speed: 'Months to years',
    what: 'Manage clients’ money in funds and ETFs, from index trackers to factor and quant strategies. The goal is a product that suits clients; beating the market by a wide margin matters less than at hedge funds. Some are very academic and publish research.',
    skills: 'Factor models, portfolio construction, risk',
    roles: 'Quant researchers and portfolio engineers, with steadier careers and titles.',
    pay: 'Mostly salary plus a discretionary bonus; calmer hours.',
    big: ['BlackRock', 'Vanguard', 'Fidelity', 'PIMCO', 'State Street', 'Invesco'],
    others: ['AQR', 'Man Group', 'Acadian', 'Winton', 'PanAgora', 'AllianceBernstein'],
  },
  {
    id: 'bank',
    name: 'Investment banks',
    tag: 'Bank',
    speed: 'All speeds',
    what: 'The "sell side": they serve clients by making markets for them, structuring and pricing derivatives, and running electronic trading. Quants (often called strats) build pricing models, risk systems and trading tools for the desks.',
    skills: 'Derivatives pricing, stochastic calculus, C++ and Python',
    roles: 'Strats, desk quants, model validation and electronic trading.',
    pay: 'Salary-heavy with a bonus; a clear title ladder from analyst to managing director.',
    big: ['Goldman Sachs', 'Morgan Stanley', 'J.P. Morgan', 'Bank of America', 'Citi', 'Barclays', 'Deutsche Bank', 'UBS'],
    others: ['BNP Paribas', 'Société Générale', 'Nomura', 'HSBC', 'Wells Fargo'],
  },
]

/** Words that come up when people describe the industry. */
export const INDUSTRY_TERMS: { term: string; def: string }[] = [
  { term: 'Buy side vs sell side', def: 'Buy-side firms invest money (funds, prop shops); the sell side (banks, brokers) serves them.' },
  { term: 'Prop trading', def: 'Trading the firm’s own capital rather than clients’ money.' },
  { term: 'Liquidity provider vs taker', def: 'Providers post prices and wait to be traded with; takers trade on those prices because they want the position now.' },
  { term: 'Alpha', def: 'Return beyond what simple market exposure would give: the edge.' },
  { term: 'Capacity', def: 'How much money a strategy can run before its own trading erodes the edge. Faster strategies usually have less.' },
  { term: 'Pod and PM', def: 'A pod is a small team at a multi-manager fund; the PM (portfolio manager) runs its capital.' },
  { term: 'Active vs passive', def: 'Active managers try to beat the market; passive ones track an index as cheaply as possible.' },
]

export const firmType = (id: FirmTypeId): FirmType => FIRM_TYPES.find((t) => t.id === id)!
