export type AeoPriority = 'standard' | 'accelerated' | 'enterprise';

export type AeoBrief = {
  company: string;
  website: string;
  targetQuestions: string[];
  markets: string[];
  currentStack?: string;
  conversionGoal?: string;
};

export type ContentAsset = {
  id: string;
  title: string;
  body: string;
  url?: string;
  schemaTypes?: string[];
  updatedAt?: string;
};

export type AeoCoverageGap = {
  question: string;
  coverageScore: number;
  missingKeywords: string[];
  recommendedAsset: string;
};

export type AeoServicePlan = {
  priority: AeoPriority;
  readinessScore: number;
  answerAssets: string[];
  technicalTasks: string[];
  successMetrics: string[];
  schemaRecommendations: string[];
  gaps: AeoCoverageGap[];
  backlog: AeoBacklogItem[];
};

export type AeoBacklogItem = {
  id: string;
  lane: 'content' | 'schema' | 'measurement' | 'integration';
  title: string;
  impact: 'medium' | 'high' | 'critical';
  effort: 'small' | 'medium' | 'large';
};

const stopWords = new Set(['what', 'why', 'when', 'where', 'which', 'does', 'with', 'from', 'that', 'this', 'your', 'about']);
const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

function keywords(value: string): string[] {
  return Array.from(
    new Set(
      value
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length > 3 && !stopWords.has(word)),
    ),
  );
}

function assetHaystack(asset: ContentAsset): string {
  return `${asset.title} ${asset.body} ${(asset.schemaTypes || []).join(' ')}`.toLowerCase();
}

export function analyzeQuestionCoverage(brief: AeoBrief, assets: ContentAsset[] = []): AeoCoverageGap[] {
  return brief.targetQuestions.map((question) => {
    const required = keywords(question);
    const bestCoverage = assets.reduce(
      (best, asset) => {
        const haystack = assetHaystack(asset);
        const matched = required.filter((word) => haystack.includes(word));
        const score = required.length ? (matched.length / required.length) * 100 : 0;
        return score > best.score ? { score, matched } : best;
      },
      { score: 0, matched: [] as string[] },
    );
    const missingKeywords = required.filter((word) => !bestCoverage.matched.includes(word));
    return {
      question,
      coverageScore: clamp(bestCoverage.score),
      missingKeywords,
      recommendedAsset: missingKeywords.length
        ? `Create an answer block covering: ${missingKeywords.slice(0, 6).join(', ')}`
        : 'Strengthen proof, citation, and conversion CTA for this answer.',
    };
  });
}

export function recommendSchemaTypes(brief: AeoBrief, assets: ContentAsset[] = []): string[] {
  const existing = new Set(assets.flatMap((asset) => asset.schemaTypes || []));
  const recommendations = ['Organization', 'WebSite'];
  if (brief.targetQuestions.length) recommendations.push('FAQPage');
  if (/commerce|shop|product|pricing|nft|brand/i.test(`${brief.conversionGoal || ''} ${brief.targetQuestions.join(' ')}`)) {
    recommendations.push('Product', 'Offer');
  }
  if (brief.markets.length > 1) recommendations.push('DefinedRegion');
  return recommendations.filter((schema) => !existing.has(schema));
}

export function estimateAeoPriority(brief: AeoBrief): AeoPriority {
  const questionCount = brief.targetQuestions.length;
  const marketCount = brief.markets.length;
  if (questionCount > 20 || marketCount > 5) return 'enterprise';
  if (questionCount > 8 || marketCount > 2) return 'accelerated';
  return 'standard';
}

export function buildAeoBacklog(brief: AeoBrief, gaps: AeoCoverageGap[], schemaRecommendations: string[]): AeoBacklogItem[] {
  const criticalGaps = gaps.filter((gap) => gap.coverageScore < 40);
  const items: AeoBacklogItem[] = criticalGaps.slice(0, 8).map((gap, index) => ({
    id: `content-${index + 1}`,
    lane: 'content',
    title: `Write answer surface for: ${gap.question}`,
    impact: gap.coverageScore < 20 ? 'critical' : 'high',
    effort: gap.missingKeywords.length > 6 ? 'large' : 'medium',
  }));

  schemaRecommendations.forEach((schema, index) => {
    items.push({
      id: `schema-${index + 1}`,
      lane: 'schema',
      title: `Implement ${schema} schema and validate structured data output`,
      impact: schema === 'FAQPage' || schema === 'Product' ? 'high' : 'medium',
      effort: 'small',
    });
  });

  items.push(
    {
      id: 'measurement-1',
      lane: 'measurement',
      title: 'Track answer coverage, citation quality, and lead conversion by question cluster',
      impact: 'high',
      effort: 'medium',
    },
    {
      id: 'integration-1',
      lane: 'integration',
      title: `Align ${brief.currentStack || 'current stack'} rendering, metadata, and sitemap output with answer-engine indexing requirements`,
      impact: 'high',
      effort: 'medium',
    },
  );

  return items;
}

export function generateAeoServicePlan(brief: AeoBrief, assets: ContentAsset[] = []): AeoServicePlan {
  const gaps = analyzeQuestionCoverage(brief, assets);
  const schemaRecommendations = recommendSchemaTypes(brief, assets);
  const averageCoverage = gaps.length
    ? gaps.reduce((sum, gap) => sum + gap.coverageScore, 0) / gaps.length
    : 50;
  const schemaScore = Math.max(0, 100 - schemaRecommendations.length * 12);
  const readinessScore = clamp(averageCoverage * 0.62 + schemaScore * 0.24 + (brief.conversionGoal ? 14 : 6));
  const backlog = buildAeoBacklog(brief, gaps, schemaRecommendations);

  return {
    priority: estimateAeoPriority(brief),
    readinessScore,
    answerAssets: [
      'Question-to-answer content map by market and buying intent',
      'Entity profile and product proof blocks with source-backed claims',
      'Structured FAQ, comparison, pricing, and implementation pages',
      'Measurement dashboard for indexed answer coverage and lead conversion',
    ],
    technicalTasks: [
      'Audit crawlability, structured data, canonical tags, sitemap freshness, and answer block rendering.',
      `Align ${brief.currentStack || 'current web stack'} with server-rendered metadata and schema output.`,
      'Create answer snippets with clear claims, updated dates, authorship, and conversion routes.',
    ],
    successMetrics: [
      'Answer coverage by target question',
      'Citation consistency across AI surfaces',
      'Conversion from answer page to qualified lead or purchase',
      'Schema validation pass rate and indexed page freshness',
    ],
    schemaRecommendations,
    gaps,
    backlog,
  };
}

export function summarizeAeoPlan(plan: AeoServicePlan): string {
  const critical = plan.backlog.filter((item) => item.impact === 'critical').length;
  return `AEO readiness ${plan.readinessScore}/100. Priority: ${plan.priority}. ${plan.gaps.length} question cluster(s), ${critical} critical backlog item(s), ${plan.schemaRecommendations.length} schema upgrade(s).`;
}
