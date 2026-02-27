'use client';

import { useState } from 'react';
import {
  HelpCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  AlertCircle,
  BookOpen
} from 'lucide-react';
import { questionHelpContent } from '@/lib/question-help-content';

export default function QuestionHelpPanel({ questionId, question = null, className = '' }) {
  const [expandedSection, setExpandedSection] = useState('help');
  
  // Use passed question object or fallback to static content
  const staticContent = questionHelpContent[questionId];
  const hasExtendedDetails = question && (question.helpText || question.howToScore || question.proTip || question.commonMistakes);

  if (!staticContent && !hasExtendedDetails) {
    return (
      <div className={`bg-gray-50 rounded-xl p-6 ${className}`}>
        <div className="text-center text-gray-500">
          <HelpCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Help content coming soon for this question.</p>
        </div>
      </div>
    );
  }

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const Section = ({ id, icon: Icon, title, children }) => {
    const isExpanded = expandedSection === id;

    return (
      <div className="border-b border-gray-100 last:border-b-0">
        <button
          onClick={() => toggleSection(id)}
          className="w-full flex items-center justify-between py-3 px-1 hover:bg-gray-50 transition-colors rounded"
        >
          <div className="flex items-center gap-2">
            <Icon className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-gray-900 text-sm">{title}</span>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          )}
        </button>
        {isExpanded && (
          <div className="pb-4 pl-7 pr-2 animate-in slide-in-from-top-2 duration-200">
            {children}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden ${className}`}>
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold text-gray-900">Guidance & Tips</h3>
        </div>
        <p className="text-xs text-gray-500 mt-1">Support for {questionId}</p>
      </div>

      <div className="p-3">
        <div className="space-y-1">
          {/* Help Text from v2 */}
          {question?.helpText && (
            <Section id="help" icon={BookOpen} title="How to Check">
              <p className="text-sm text-gray-700 leading-relaxed">{question.helpText}</p>
            </Section>
          )}

          {/* Evidence to Check */}
          {question?.evidenceToCheck && (
            <Section id="evidence" icon={CheckCircle2} title="Evidence to Check">
              <p className="text-sm text-gray-700 leading-relaxed">{question.evidenceToCheck}</p>
            </Section>
          )}

          {/* Pro Tip */}
          {question?.proTip && (
            <Section id="protip" icon={Lightbulb} title="Pro Tip">
              <p className="text-sm text-amber-700 leading-relaxed bg-amber-50 p-2 rounded">{question.proTip}</p>
            </Section>
          )}

          {/* Common Mistakes */}
          {question?.commonMistakes && (
            <Section id="mistakes" icon={AlertCircle} title="Common Mistakes">
              <p className="text-sm text-red-700 leading-relaxed">{question.commonMistakes}</p>
            </Section>
          )}

          {/* How to Score */}
          {staticContent?.howToScore ? (
            <Section id="scoring" icon={CheckCircle2} title="How to Score (0-4)">
              <div className="space-y-2">
                {Object.entries(staticContent.howToScore).map(([score, description]) => {
                  const scoreNum = parseInt(score);
                  const bgColor = scoreNum <= 1 ? 'bg-red-50 border-red-200' :
                    scoreNum === 2 ? 'bg-orange-50 border-orange-200' :
                      'bg-green-50 border-green-200';
                  const textColor = scoreNum <= 1 ? 'text-red-700' :
                    scoreNum === 2 ? 'text-orange-700' :
                      'text-green-700';
                  const badgeColor = scoreNum <= 1 ? 'bg-red-500' :
                    scoreNum === 2 ? 'bg-orange-500' :
                      'bg-green-500';

                  return (
                    <div key={score} className={`p-2.5 rounded-lg border ${bgColor}`}>
                      <div className="flex items-start gap-2">
                        <span className={`${badgeColor} text-white text-xs font-bold px-2 py-0.5 rounded flex-shrink-0`}>
                          {score}
                        </span>
                        <p className={`text-sm ${textColor} leading-relaxed`}>{description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Section>
          ) : (
            <Section id="scoring" icon={CheckCircle2} title="Scoring Guide">
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>0:</strong> Not in place / Major issues</p>
                <p><strong>1:</strong> Partially defined / Frequent problems</p>
                <p><strong>2:</strong> Defined but inconsistent</p>
                <p><strong>3:</strong> Working well / Minor gaps</p>
                <p><strong>4:</strong> Excellent / Best practice</p>
              </div>
            </Section>
          )}

          {/* Process Flow */}
          {question?.processFlow && (
            <Section id="flow" icon={BookOpen} title="Process Flow">
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{question.processFlow}</p>
            </Section>
          )}
        </div>
      </div>

      <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
        <p className="text-xs text-gray-500 text-center">
          When in doubt, score lower. Unknown = Risk.
        </p>
      </div>
    </div>
  );
}
