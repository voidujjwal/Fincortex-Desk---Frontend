import type { Analysis, Decision, RiskLevel } from './types';
import { DEMO_ANALYSES } from './demo-data';

const TECHNICAL_MD = `## Technical Analysis — AAPL

**Trend:** Uptrend confirmed across multiple timeframes.

### Key Indicators
| Indicator | Value | Signal |
|-----------|-------|--------|
| RSI (14) | 62.3 | Bullish, not overbought |
| MACD | +1.42 | Bullish crossover |
| 50-day SMA | $182.40 | Price above (support) |
| 200-day SMA | $171.20 | Golden cross intact |
| Bollinger Bands | Mid-upper | Expanding upward |

### Chart Patterns
- **Bull flag** forming on the 4H chart with a measured move target of ~$198
- Volume rising on up-days, declining on down-days — healthy accumulation
- Breakout above $188 resistance confirmed with above-average volume

### Support & Resistance
- **Support:** $182 (50 SMA), $175 (prior consolidation)
- **Resistance:** $192 (round number), $198 (flag target)

**Verdict:** Technicals favor a continued move higher with a $198 target.`;

const FUNDAMENTAL_MD = `## Fundamental Analysis — AAPL

**Rating:** Strong fundamentals, fairly valued with upside.

### Financial Highlights (Latest Quarter)
- **Revenue:** $94.9B (+6% YoY)
- **EPS:** $1.64 (beat by $0.04)
- **Gross Margin:** 46.2% (expanding)
- **Free Cash Flow:** $26.8B
- **Net Cash:** $162B on balance sheet

### Valuation
| Metric | AAPL | Sector Avg |
|--------|------|------------|
| P/E (TTM) | 29.4 | 27.1 |
| Forward P/E | 26.8 | 25.0 |
| PEG | 2.1 | 2.3 |
| EV/EBITDA | 22.1 | 19.5 |

### Growth Drivers
1. Services revenue accelerating (25%+ margin)
2. AI integration across product ecosystem
3. Share buybacks reducing float ~3% annually

**Concerns:** iPhone upgrade cycle lengthening; China revenue softness.

**Verdict:** Fundamentals support a BUY with a 12-month target of $205.`;

const NEWS_MD = `## News Analysis — AAPL

**Sentiment:** Moderately positive (7/10)

### Recent Headlines
1. **Apple announces expanded AI features for iOS 19** — Positive, positions for upgrade cycle
2. **Q2 earnings beat expectations** — Revenue and EPS above consensus
3. **Regulatory scrutiny in EU on App Store** — Moderate overhang, already priced in
4. **New Vision Pro 2 expected Q3** — Catalyst for hardware segment
5. **Warren Buffett trims position slightly** — Notable but small percentage

### Key Upcoming Events
- WWDC 2025 (June) — AI roadmap reveal
- Q3 earnings (July) — Watch Services growth
- New product launch event (September)

**Verdict:** News flow is net positive with upcoming catalysts.`;

const SOCIAL_MD = `## Social Sentiment — AAPL

**Social Score:** 68/100 (Bullish)

### Platform Breakdown
- **Reddit (r/wallstreetbets, r/stocks):** Moderate bullish mentions, +12% comment volume WoW
- **X/Twitter:** Positive sentiment from analysts, trending on earnings day
- **StockTwits:** 62% bullish / 38% bearish mentions

### Trending Topics
- AI integration narrative gaining traction
- "Buy the dip" sentiment prevalent below $185
- Options flow showing call buyers at $190 and $195 strikes

**Verdict:** Social sentiment aligned with bullish technical and fundamental picture.`;

const SENTIMENT_MD = `## Aggregate Sentiment — AAPL

### Fear & Greed Index: 71 (Greed)

| Source | Score | Signal |
|--------|-------|--------|
| Technical | 75 | Greed |
| Fundamental | 70 | Greed |
| News | 65 | Greed |
| Social | 68 | Greed |
| **Composite** | **70** | **Greed** |

### Interpretation
Sentiment is bullish but not euphoric. The composite score of 70 suggests room for further upside before reaching extreme greed levels that typically precede corrections.

**Verdict:** Sentiment supports a constructive stance.`;

const BULL_MD = `## Bull Case — AAPL

The bull thesis rests on three pillars:

1. **AI-driven supercycle:** Apple's AI integration across iOS, iPadOS, and macOS creates a compelling upgrade narrative. With 2+ billion active devices, even a modest 3% acceleration in replacement cycle translates to billions in incremental revenue.

2. **Services flywheel:** Services revenue is growing 15%+ with margins north of 70%. As the installed base grows, this high-margin segment will continue expanding the overall margin profile — pushing EPS growth above revenue growth.

3. **Capital returns:** With $162B in net cash and a $110B annual buyback program, Apple is effectively returning ~3.5% of market cap to shareholders annually. This provides a strong floor under the stock.

**Confidence:** 85%`;

const BEAR_MD = `## Bear Case — AAPL

The bear thesis highlights three risks:

1. **Valuation stretched:** At 29x trailing earnings vs. a sector average of 27x, Apple trades at a premium that leaves little room for disappointment. Any miss on Services growth or iPhone units could trigger a de-rating.

2. **China dependency:** ~17% of revenue comes from China, where local competitors (Huawei, Xiaomi) are regaining share and regulatory headwinds persist. A 10% decline in China revenue would meaningfully impact the overall growth rate.

3. **AI execution risk:** The AI narrative is largely forward-looking. If Apple's AI features fail to meaningfully differentiate from competitors or drive upgrade behavior, the stock's AI premium could unwind.

**Confidence:** 55%`;

export function getDemoAnalysis(jobId: string): Analysis | null {
  const row = DEMO_ANALYSES.find((a) => a.id === jobId);
  if (!row) return null;

  const isAapl = row.ticker === 'AAPL';

  return {
    ...row,
    user_id: 'demo-user',
    notes: null,
    model_selection: {
      fundamental: 'GLM-5.1',
      technical: 'DeepSeek-R2',
      news: 'Gemini-Flash',
      social: 'Grok-3',
      sentiment: 'GPT-5',
      debate_bull: 'Claude-Sonnet',
      debate_bear: 'Claude-Sonnet',
      trader: 'GPT-5',
      risk_manager: 'Claude-Sonnet',
    },
    risk_score:
      row.risk_level === 'Low'
        ? 25
        : row.risk_level === 'Medium'
        ? 50
        : row.risk_level === 'High'
        ? 75
        : null,
    agent_outputs: {
      technical: {
        status: 'completed',
        model: 'DeepSeek-R2',
        content: isAapl ? TECHNICAL_MD : `## Technical Analysis — ${row.ticker}\n\nAnalysis completed. See full output in the terminal panels.`,
        progress: 100,
        startedAt: new Date(Date.now() - 180000).toISOString(),
        completedAt: new Date(Date.now() - 120000).toISOString(),
      },
      fundamental: {
        status: 'completed',
        model: 'GLM-5.1',
        content: isAapl ? FUNDAMENTAL_MD : `## Fundamental Analysis — ${row.ticker}\n\nAnalysis completed.`,
        progress: 100,
        startedAt: new Date(Date.now() - 170000).toISOString(),
        completedAt: new Date(Date.now() - 110000).toISOString(),
      },
      news: {
        status: 'completed',
        model: 'Gemini-Flash',
        content: isAapl ? NEWS_MD : `## News Analysis — ${row.ticker}\n\nAnalysis completed.`,
        progress: 100,
        startedAt: new Date(Date.now() - 160000).toISOString(),
        completedAt: new Date(Date.now() - 100000).toISOString(),
      },
      social: {
        status: 'completed',
        model: 'Grok-3',
        content: isAapl ? SOCIAL_MD : `## Social Analysis — ${row.ticker}\n\nAnalysis completed.`,
        progress: 100,
        startedAt: new Date(Date.now() - 150000).toISOString(),
        completedAt: new Date(Date.now() - 90000).toISOString(),
      },
      sentiment: {
        status: 'completed',
        model: 'GPT-5',
        content: isAapl ? SENTIMENT_MD : `## Sentiment Analysis — ${row.ticker}\n\nAnalysis completed.`,
        progress: 100,
        startedAt: new Date(Date.now() - 140000).toISOString(),
        completedAt: new Date(Date.now() - 80000).toISOString(),
      },
      debate_bull: {
        status: 'completed',
        model: 'Claude-Sonnet',
        content: isAapl ? BULL_MD : `## Bull Case — ${row.ticker}\n\nBull arguments assembled.`,
        progress: 100,
        startedAt: new Date(Date.now() - 70000).toISOString(),
        completedAt: new Date(Date.now() - 40000).toISOString(),
      },
      debate_bear: {
        status: 'completed',
        model: 'Claude-Sonnet',
        content: isAapl ? BEAR_MD : `## Bear Case — ${row.ticker}\n\nBear arguments assembled.`,
        progress: 100,
        startedAt: new Date(Date.now() - 70000).toISOString(),
        completedAt: new Date(Date.now() - 40000).toISOString(),
      },
      trader: {
        status: 'completed',
        model: 'GPT-5',
        content: '',
        progress: 100,
        startedAt: new Date(Date.now() - 30000).toISOString(),
        completedAt: new Date(Date.now() - 10000).toISOString(),
      },
      risk_manager: {
        status: 'completed',
        model: 'Claude-Sonnet',
        content: '',
        progress: 100,
        startedAt: new Date(Date.now() - 20000).toISOString(),
        completedAt: new Date(Date.now() - 5000).toISOString(),
      },
    },
    debate: {
      bull: {
        status: 'completed',
        model: 'Claude-Sonnet',
        content: isAapl ? BULL_MD : `## Bull Case — ${row.ticker}\n\nBull arguments assembled.`,
        arguments: [],
        confidence: isAapl ? 85 : 70,
      },
      bear: {
        status: 'completed',
        model: 'Claude-Sonnet',
        content: isAapl ? BEAR_MD : `## Bear Case — ${row.ticker}\n\nBear arguments assembled.`,
        arguments: [],
        confidence: isAapl ? 55 : 45,
      },
      winner: 'bull',
      summary: isAapl
        ? 'The bull case prevails. AI-driven upgrade cycle, expanding Services margins, and aggressive capital returns outweigh valuation and China concerns. The risk/reward skews favorable with a $198-205 target range.'
        : 'Bull case prevails based on multi-agent analysis.',
    },
    trader: {
      decision: (row.decision ?? 'HOLD') as Decision,
      confidence: row.confidence || 70,
      reasoning: isAapl
        ? `**Recommendation: BUY**\n\nSynthesizing all analyst inputs, the composite signal is strongly bullish. Technicals confirm an uptrend with a $198 flag target. Fundamentals support a $205 12-month target. News flow is positive with upcoming catalysts (WWDC, Q3 earnings). Sentiment is greedy but not euphoric.\n\n**Entry:** Current levels ($188-190) on pullbacks to $185 (50 SMA)\n**Target:** $198 (flag), $205 (fundamental)\n**Stop:** $178 (below 50 SMA and prior consolidation)`
        : `**Recommendation: ${row.decision || 'HOLD'}**\n\nBased on multi-agent analysis, the composite signal supports this decision.`,
      riskReward: '1:2.5',
      timeHorizon: row.investment_horizon,
      entryPrice: isAapl ? 188 : undefined,
      targetPrice: isAapl ? 198 : undefined,
      stopLoss: isAapl ? 178 : undefined,
    },
    risk_manager: {
      riskScore:
        row.risk_level === 'Low'
          ? 25
          : row.risk_level === 'Medium'
          ? 50
          : row.risk_level === 'High'
          ? 75
          : 50,
      riskLevel: (row.risk_level ?? 'Medium') as RiskLevel,
      portfolioRecommendation: isAapl
        ? 'Allocate 3-5% of portfolio. Apple is a core large-cap holding suitable as a foundational position in a diversified equity portfolio.'
        : 'Allocate 2-4% of portfolio based on risk tolerance.',
      positionSizeSuggestion: isAapl
        ? 'For a $100K portfolio: 15-25 shares (~$2,800-$4,700). Scale in two tranches — 60% now, 40% on pullback to $185.'
        : 'Position size at 2-4% of total portfolio value.',
      warnings: isAapl
        ? [
            'Earnings in 45 days — consider volatility around the event',
            'Watch China revenue closely in next quarterly report',
            'RSI approaching overbought territory — avoid chasing above $192',
          ]
        : ['Monitor position and set appropriate stop-loss levels.'],
    },
    verdict: {
      decision: (row.decision ?? 'HOLD') as Decision,
      confidence: row.confidence || 70,
      riskLevel: (row.risk_level ?? 'Medium') as RiskLevel,
      summary: isAapl
        ? 'Seven agents converge on a BUY. Technicals, fundamentals, news, and sentiment all align bullish. The bull won the debate 85% to 55%. Risk is medium — manage position size and watch earnings.'
        : `Multi-agent analysis complete. Final verdict: ${row.decision}.`,
      bullScore: isAapl ? 85 : 70,
      bearScore: isAapl ? 55 : 45,
    },
    completed_at: new Date(Date.now() - 5000).toISOString(),
    error_message: null,
  };
}
