export type AeoBrief = {
  company: string;
  website: string;
  targetQuestions: string[];
  markets: string[];
  currentStack?: string;
};

export type AeoServicePlan = {
  priority: 'standard' | 'accelerated' | 'enterprise';
  answerAssets: string[];
  technicalTasks: string[];
  successMetrics: string[];
};

export function generateAeoServicePlan(brief: AeoBrief): AeoServicePlan {
  const questionCount = brief.targetQuestions.length;
  const marketCount = brief.markets.length;
  const priority = questionCount > 20 || marketCount > 5 ? 'enterprise' : questionCount > 8 ? 'accelerated' : 'standard';

  return {
    priority,
    answerAssets: [
      'Question-to-answer content map',
      'Entity profile and product proof blocks',
      'Structured FAQ and decision-support pages',
    ],
    technicalTasks: [
      'Audit crawlability, schema coverage, and canonical answer surfaces',
      `Align ${brief.currentStack || 'current web stack'} with answer-engine retrieval requirements`,
      'Create measurement dashboard for indexed answer coverage and citation quality',
    ],
    successMetrics: [
      'Answer coverage by target question',
      'Citation consistency across AI surfaces',
      'Conversion from answer page to qualified lead or purchase',
    ],
  };
}
