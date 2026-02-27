export const pillarInfo = {
  P1: {
    title: 'Process Discipline',
    icon: 'ClipboardCheck',
    colorClass: 'blue',
    what: 'Checks if core business processes are documented and consistently followed',
    bullets: [
      'Order-to-cash flow with clear approval rules',
      'Month-end close checklist with owners',
      'Standard procedures for rework/scrap recording'
    ],
    good: 'Teams follow documented processes without Excel workarounds'
  },
  P2: {
    title: 'Planning Excellence',
    icon: 'TrendingUp',
    colorClass: 'green',
    what: 'Validates planning data quality and material planning discipline',
    bullets: [
      'BOM and routing accuracy above 95%',
      'Lead times current and reviewed monthly',
      'MRP exceptions reviewed and actioned daily'
    ],
    good: 'Planning generates reliable schedules with minimal expediting'
  },
  P3: {
    title: 'Inventory Control',
    icon: 'Boxes',
    colorClass: 'purple',
    what: 'Measures inventory accuracy and traceability discipline',
    bullets: [
      'Cycle counting with 95%+ accuracy',
      'Bin locations mandatory for all movements',
      'Lot/serial tracking for regulated items'
    ],
    good: 'Inventory records match physical with full traceability'
  },
  P4: {
    title: 'Finance & Costing',
    icon: 'Calculator',
    colorClass: 'orange',
    what: 'Assesses financial controls and cost accounting practices',
    bullets: [
      'GL reconciles cleanly with sub-ledgers monthly',
      'Standard costs updated at least annually',
      'Job costing captures actual vs estimate'
    ],
    good: 'Financial close is fast with accurate margins and variances'
  },
  P5: {
    title: 'Master Data Quality',
    icon: 'Database',
    colorClass: 'indigo',
    what: 'Evaluates master data governance and quality',
    bullets: [
      'Data owner assigned with naming standards',
      'Duplicate prevention active at creation',
      'Critical fields complete (UOM, lead time, cost)'
    ],
    good: 'Master data is clean, complete, and trusted'
  },
  P6: {
    title: 'Shopfloor & Operations',
    icon: 'Factory',
    colorClass: 'red',
    what: 'Reviews production execution and data capture reliability',
    bullets: [
      'Labor and quantity reported same-shift',
      'Quality holds follow defined process',
      'Downtime tracked with reason codes'
    ],
    good: 'Real-time visibility into production with reliable WIP'
  },
  P7: {
    title: 'Technical Readiness',
    icon: 'Gauge',
    colorClass: 'teal',
    what: 'Checks system customizations and technical controls',
    bullets: [
      'Customization register with owners',
      'Code changes version controlled',
      'DEV/UAT/PROD separation enforced'
    ],
    good: 'Technical debt is managed and upgrade risk is known'
  },
  P8: {
    title: 'Reporting & Analytics',
    icon: 'BarChart3',
    colorClass: 'pink',
    what: 'Validates KPI definition and report reliability',
    bullets: [
      'Operational KPIs agreed and consistent',
      'Reports trusted without Excel fixes',
      'Exception reports used daily'
    ],
    good: 'Decisions are data-driven with trusted reports'
  },
  P9: {
    title: 'Integration Health',
    icon: 'PlugZap',
    colorClass: 'yellow',
    what: 'Measures integration monitoring and automation maturity',
    bullets: [
      'Interfaces monitored with error alerts',
      'Critical integrations have retry logic',
      'Automation opportunities identified'
    ],
    good: 'Integrations are reliable with proactive monitoring'
  },
  P10: {
    title: 'Security & Controls',
    icon: 'Lock',
    colorClass: 'gray',
    what: 'Assesses access controls and audit compliance',
    bullets: [
      'User access reviewed quarterly',
      'Segregation of duties enforced',
      'Audit logs enabled for sensitive transactions'
    ],
    good: 'Strong controls with clean audit results'
  }
};

export const colorClasses = {
  blue: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-900',
    accent: 'text-blue-600'
  },
  green: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-900',
    accent: 'text-green-600'
  },
  purple: {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    text: 'text-purple-900',
    accent: 'text-purple-600'
  },
  orange: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-900',
    accent: 'text-orange-600'
  },
  indigo: {
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
    text: 'text-indigo-900',
    accent: 'text-indigo-600'
  },
  red: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-900',
    accent: 'text-red-600'
  },
  teal: {
    bg: 'bg-teal-50',
    border: 'border-teal-200',
    text: 'text-teal-900',
    accent: 'text-teal-600'
  },
  pink: {
    bg: 'bg-pink-50',
    border: 'border-pink-200',
    text: 'text-pink-900',
    accent: 'text-pink-600'
  },
  yellow: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-900',
    accent: 'text-yellow-600'
  },
  gray: {
    bg: 'bg-gray-50',
    border: 'border-gray-200',
    text: 'text-gray-900',
    accent: 'text-gray-600'
  }
};
