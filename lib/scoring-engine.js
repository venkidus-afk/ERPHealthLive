import { defaultWeights, gateNames } from './seed-questions-v2';

function getAnswerForQuestion(answers, question) {
  const keys = [question?.id, question?.qid].filter(Boolean);
  if (!keys.length) return null;

  return answers.find((answer) => keys.includes(answer.questionId)) || null;
}

function normalizeScore(score) {
  const numericScore = Number(score);
  if (!Number.isFinite(numericScore)) return 0;
  return Math.max(0, Math.min(4, numericScore));
}

export function calculateScores(answers, questions, weights = defaultWeights) {
  // Group answers by pillar
  const pillarScores = {};
  const pillarQuestions = {};
  const gateScores = {};
  const gateQuestions = {};
  
  // Initialize
  Object.keys(weights).forEach(pillar => {
    pillarScores[pillar] = [];
    pillarQuestions[pillar] = [];
  });
  
  Object.keys(gateNames).forEach(gate => {
    gateScores[gate] = [];
    gateQuestions[gate] = [];
  });

  // Collect scores
  questions.forEach(q => {
    const answer = getAnswerForQuestion(answers, q);
    const score = normalizeScore(answer?.score);
    
    // Pillar scores
    if (q.pillar && pillarScores[q.pillar]) {
      pillarScores[q.pillar].push(score);
      pillarQuestions[q.pillar].push({ ...q, score });
    }
    
    // Gate scores
    if (q.gate && gateScores[q.gate]) {
      gateScores[q.gate].push(score);
      gateQuestions[q.gate].push({ ...q, score });
    }
  });

  // Calculate pillar percentages and weighted scores
  const pillarResults = {};
  let overallScore = 0;
  let totalWeightUsed = 0;

  Object.keys(weights).forEach(pillar => {
    const scores = pillarScores[pillar];

    if (scores.length > 0) {
      const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
      const percentage = (avgScore / 4) * 100;
      const weighted = (percentage / 100) * weights[pillar];

      // Determine RAG status
      let rag = 'Red';
      if (avgScore >= 3.0) rag = 'Green';
      else if (avgScore >= 2.0) rag = 'Amber';

      pillarResults[pillar] = {
        avgScore: avgScore.toFixed(2),
        percentage: Math.round(percentage),
        weighted: Math.round(weighted),
        rag
      };

      overallScore += weighted;
      totalWeightUsed += weights[pillar];
    }
  });

if (totalWeightUsed > 0) {
  overallScore = (overallScore / totalWeightUsed) * 100;
}

  // Calculate gate results
  const gateResults = {};
  Object.keys(gateNames).forEach(gate => {
    const scores = gateScores[gate];
    if (scores.length > 0) {
      const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
      let status = 'FAIL';
      if (avgScore >= 3.0) status = 'PASS';
      else if (avgScore >= 2.5) status = 'CONDITIONAL';
      
      gateResults[gate] = {
        name: gateNames[gate],
        avgScore: avgScore.toFixed(2),
        status,
        questions: gateQuestions[gate].length
      };
    }
  });

  // Calculate risks (score 0 or 1)
  const risks = [];
  questions.forEach(q => {
    const answer = getAnswerForQuestion(answers, q);
    const score = normalizeScore(answer?.score);
    
    if (score <= 1) {
      const pillarWeight = weights[q.pillar] || 0;
      const riskScore = (4 - score) * pillarWeight;
      risks.push({
        questionId: q.id,
        qid: q.qid,
        text: q.text,
        pillar: q.pillar,
        score,
        riskScore,
        riskText: q.riskText,
        fixHint: q.fixHint,
        effort: q.effort
      });
    }
  });
  
  // Sort risks by risk score descending
  risks.sort((a, b) => b.riskScore - a.riskScore);
  const topRisks = risks.slice(0, 10);

  // Quick wins (low effort risks)
  const quickWins = risks
    .filter(r => r.effort === 'L')
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 10);

  // Cloud decision
  const failedGates = Object.values(gateResults).filter(g => g.status === 'FAIL');
  const conditionalGates = Object.values(gateResults).filter(g => g.status === 'CONDITIONAL');
  
  let decision = 'GO';
  if (failedGates.length > 0) {
    decision = 'NO-GO';
  } else if (conditionalGates.length >= 2) {
    decision = 'GO with conditions';
  }

  // Generate 90-day roadmap
  const roadmap = generateRoadmap(topRisks, quickWins);

  return {
    overallScore: Math.round(overallScore),
    pillarResults,
    gateResults,
    topRisks,
    quickWins,
    decision,
    roadmap
  };
}

function generateRoadmap(topRisks, quickWins) {
  const workstreams = [];
  
  // Quick wins workstream (0-30 days)
  if (quickWins.length > 0) {
    workstreams.push({
      name: 'Quick Wins (0-30 days)',
      owner: 'Process Owners',
      effort: 'Low',
      items: quickWins.slice(0, 5).map(qw => qw.fixHint)
    });
  }
  
  // High priority fixes (30-60 days)
  const highPriorityRisks = topRisks.filter(r => r.effort === 'H').slice(0, 3);
  if (highPriorityRisks.length > 0) {
    workstreams.push({
      name: 'Critical Fixes (30-60 days)',
      owner: 'IT + Function Leads',
      effort: 'High',
      items: highPriorityRisks.map(r => r.fixHint)
    });
  }
  
  // Medium priority (60-90 days)
  const mediumPriorityRisks = topRisks.filter(r => r.effort === 'M').slice(0, 3);
  if (mediumPriorityRisks.length > 0) {
    workstreams.push({
      name: 'Foundation Building (60-90 days)',
      owner: 'Function Leads',
      effort: 'Medium',
      items: mediumPriorityRisks.map(r => r.fixHint)
    });
  }

  return workstreams;
}