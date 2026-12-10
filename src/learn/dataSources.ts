/**
 * Market data people can practise on with their own free account. Every one of
 * these is licensed for personal use only, so Markov links to them rather than
 * showing their data. Checked 2026-12-10; free tiers change, so keep wording loose.
 */
export interface DataSource {
  name: string
  url: string
  /** What it's good for. */
  for: string
  /** What you get for free. */
  free: string
  /** Anything to watch out for. */
  note?: string
}

export const DATA_SOURCES: DataSource[] = [
  {
    name: 'Massive (formerly Polygon.io)',
    url: 'https://massive.com/',
    for: 'US stocks, options, indices, FX and futures through a clean API. Good for daily returns, Sharpe, beta and drawdowns.',
    free: 'Free plan: 5 requests a minute, 2 years of end-of-day and minute bars.',
  },
  {
    name: 'Databento',
    url: 'https://databento.com/',
    for: 'Raw exchange feeds, including full order-book messages: every order added, changed and cancelled. Rare and great for rebuilding an order book.',
    free: '$125 of credits at sign-up, then pay as you go.',
  },
  {
    name: 'London Strategic Edge',
    url: 'https://londonstrategicedge.com/data',
    for: 'Wide coverage (stocks, FX, crypto, futures, options, macro, fundamentals) as CSV or Parquet downloads or an API.',
    free: 'Free personal plan, with limits.',
    note: 'A newer provider whose prices are derived by its own algorithms, not raw exchange data. Cross-check before relying on it.',
  },
  {
    name: 'FRED (St. Louis Fed)',
    url: 'https://fred.stlouisfed.org/',
    for: 'Hundreds of thousands of economic series: rates, yields, inflation, jobs, GDP. Ideal for yield-curve and recession studies.',
    free: 'Completely free, with a free API key.',
  },
  {
    name: 'SEC EDGAR full-text search',
    url: 'https://www.sec.gov/edgar/search/',
    for: 'Every US company filing: annual and quarterly reports, insider trades, ownership. The source for fundamentals.',
    free: 'Completely free.',
  },
]
