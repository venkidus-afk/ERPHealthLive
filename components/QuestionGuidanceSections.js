'use client';

import { useState } from 'react';
import {
  Target,
  FileSearch,
  AlertTriangle,
  Lightbulb,
  GitBranch,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { questionHelpContent } from '@/lib/question-help-content';

export default function QuestionGuidanceSections({ questionId, className = '' }) {
  const content = questionHelpContent[questionId];
  const [expandedSection, setExpandedSection] = useState('evidence');

  if (!content) return null;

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
    <div className={`space-y-4 ${className}`}>
      <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
        <div className="flex items-start gap-2">
          <Target className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-blue-800 uppercase tracking-wide mb-1">Process Guide</p>
            <p className="text-sm text-gray-700 leading-relaxed">{content.whatWeCheck}</p>
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <Section id="evidence" icon={FileSearch} title="Evidence to Verify">
          <ul className="space-y-2">
            {content.evidence.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700 leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="mistakes" icon={AlertTriangle} title="Common Mistakes">
          <ul className="space-y-2">
            {content.mistakes.map((item, index) => (
              <li key={index} className="flex items-start gap-2 p-2 bg-red-50 rounded-lg border border-red-100">
                <span className="text-red-500 font-bold text-sm">✗</span>
                <span className="text-sm text-red-700 leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </Section>

        {content.tip && (
          <Section id="tip" icon={Lightbulb} title="Pro Tip">
            <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
              <p className="text-sm text-amber-800 leading-relaxed">💡 {content.tip}</p>
            </div>
          </Section>
        )}

        {content.visual && content.visual.type === 'flow' && (
          <Section id="flow" icon={GitBranch} title="Process Flow">
            <div className="flex items-center justify-between bg-gray-50 rounded-lg p-2 overflow-x-auto">
              {content.visual.steps.map((step, index) => (
                <div key={index} className="flex items-center">
                  <div className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded whitespace-nowrap">
                    {step}
                  </div>
                  {index < content.visual.steps.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-gray-400 mx-1 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
