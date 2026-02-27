// Question Help Content - Aligned to ERP Scorecard 25 Questions
// Structure: whatWeCheck, howToScore (0-4), evidence[], mistakes[], tip

export const questionHelpContent = {

  Q1: {
    whatWeCheck: "End-to-end O2C is documented with defined owners and exception handling. Not tribal knowledge.",
    howToScore: {
      0: "No documented process.",
      1: "Basic notes exist. Not followed.",
      2: "Process documented but exceptions missing.",
      3: "Process + exceptions documented and followed.",
      4: "KPIs tracked. Regular review and improvement."
    },
    evidence: [
      "O2C SOP",
      "Approval matrix",
      "Exception list",
      "Recent transaction samples"
    ],
    mistakes: [
      "Verbal approvals",
      "Exceptions handled in WhatsApp",
      "Outdated SOP"
    ],
    tip: "If you cannot show the flow on paper, it doesn’t exist."
  },

  Q2: {
    whatWeCheck: "All key sales steps executed inside ERP. No Excel or shadow trackers.",
    howToScore: {
      0: "ERP bypassed frequently.",
      1: "Major steps in Excel.",
      2: "Mostly ERP, some workarounds.",
      3: "ERP primary system.",
      4: "ERP-only enforced with audits."
    },
    evidence: [
      "Audit trail logs",
      "Shadow tracker list",
      "ERP transaction history"
    ],
    mistakes: [
      "Parallel Excel trackers",
      "Manual approval screenshots"
    ],
    tip: "Shadow systems kill control."
  },

  Q3: {
    whatWeCheck: "Discount/price overrides controlled with thresholds and approval trail.",
    howToScore: {
      0: "No control.",
      1: "Verbal approvals.",
      2: "Basic limits but weak tracking.",
      3: "Approval workflow active.",
      4: "Automated thresholds + audit review."
    },
    evidence: [
      "Override logs",
      "Workflow config",
      "Sample approved transactions"
    ],
    mistakes: [
      "No max discount %",
      "No audit of overrides"
    ],
    tip: "Override without audit = margin leak."
  },

  Q4: {
    whatWeCheck: "Quote-to-order conversion measurable with version history and win/loss reasons.",
    howToScore: {
      0: "No tracking.",
      1: "Basic quote tracking.",
      2: "Some history kept.",
      3: "Version control active.",
      4: "Conversion KPI tracked and reviewed."
    },
    evidence: [
      "Quote history",
      "Conversion report",
      "Win/loss field usage"
    ],
    mistakes: [
      "Deleting old quotes",
      "No reason codes"
    ],
    tip: "If you don’t track loss reasons, forecasting is guesswork."
  },

  Q5: {
    whatWeCheck: "Landed cost allocated correctly at SKU level with audit trail and revaluation.",
    howToScore: {
      0: "Flat % costing.",
      1: "Manual landed cost.",
      2: "Basic allocation.",
      3: "Configured landed cost categories.",
      4: "Automated allocation + revaluation proof."
    },
    evidence: [
      "Landed cost setup",
      "Allocation reports",
      "Revaluation entries"
    ],
    mistakes: [
      "No revaluation",
      "Manual Excel allocation"
    ],
    tip: "Wrong landed cost = fake margin."
  },

  Q6: {
    whatWeCheck: "BOM revision control with approvals and effective dates.",
    howToScore: {
      0: "No revision control.",
      1: "Manual change tracking.",
      2: "Basic ECO process.",
      3: "Revision control enforced.",
      4: "Full ECO governance with audit."
    },
    evidence: [
      "ECO log",
      "Revision history",
      "Approved changes"
    ],
    mistakes: [
      "Direct BOM edits",
      "No effective dates"
    ],
    tip: "Uncontrolled BOM = planning disaster."
  },

  Q7: {
    whatWeCheck: "Routings realistic and reviewed using actuals.",
    howToScore: {
      0: "No routings.",
      1: "Estimated only.",
      2: "Outdated times.",
      3: "Reviewed periodically.",
      4: "Validated by actual production data."
    },
    evidence: [
      "Routing audit",
      "Time study",
      "Planned vs actual report"
    ],
    mistakes: [
      "Never updated routings",
      "Ignoring setup times"
    ],
    tip: "Bad routing = wrong cost and bad schedule."
  },

  Q8: {
    whatWeCheck: "MRP exceptions reviewed on fixed cadence with ownership.",
    howToScore: {
      0: "Ignored.",
      1: "Irregular review.",
      2: "Reviewed but no action tracking.",
      3: "Weekly structured review.",
      4: "Daily review + KPI."
    },
    evidence: [
      "Exception dashboard",
      "Planner checklist",
      "Action log"
    ],
    mistakes: [
      "Filtering messages without fixing root cause"
    ],
    tip: "If exceptions grow monthly, MRP is broken."
  },

  Q9: {
    whatWeCheck: "Planned vs actual material consumption visible inside ERP.",
    howToScore: {
      0: "No variance visibility.",
      1: "Manual calculation.",
      2: "Basic variance report.",
      3: "Per job variance tracked.",
      4: "Batch/shift/line level analytics."
    },
    evidence: [
      "Consumption variance report",
      "Job/batch records"
    ],
    mistakes: [
      "Late month-end journals",
      "Backflush abuse"
    ],
    tip: "Variance hidden = wastage hidden."
  },

  Q10: {
    whatWeCheck: "Scrap/rework/NCR captured with cost impact at source.",
    howToScore: {
      0: "No capture.",
      1: "Bulk monthly entry.",
      2: "Captured without reason codes.",
      3: "Reason codes used.",
      4: "Root cause + KPI tracked."
    },
    evidence: [
      "NCR log",
      "Scrap reason codes",
      "Rework transactions"
    ],
    mistakes: [
      "Other as default reason"
    ],
    tip: "Late scrap entry distorts costing."
  },

  Q11: {
    whatWeCheck: "Active cycle count with accuracy KPI and RCA.",
    howToScore: {
      0: "No cycle count.",
      1: "Irregular counts.",
      2: "Accuracy <90%.",
      3: "ABC cycle count active.",
      4: ">95% accuracy + RCA."
    },
    evidence: [
      "Count schedule",
      "Accuracy report",
      "RCA tracker"
    ],
    mistakes: [
      "Adjusting without investigation"
    ],
    tip: "Inventory accuracy below 95% = risk."
  },

  Q12: {
    whatWeCheck: "Mandatory bin/location tracking enforced.",
    howToScore: {
      0: "No bins.",
      1: "Bins optional.",
      2: "Some enforcement.",
      3: "Mandatory bins.",
      4: "Directed putaway + barcode."
    },
    evidence: [
      "Bin setup",
      "Movement samples"
    ],
    mistakes: [
      "Floor bin dumping"
    ],
    tip: "If you can’t find stock fast, system control is weak."
  },

  Q13: {
    whatWeCheck: "Lot/serial traceability end-to-end in 3 clicks.",
    howToScore: {
      0: "No trace.",
      1: "Partial trace.",
      2: "Trace breaks in WIP.",
      3: "Forward/backward trace works.",
      4: "Recall simulation tested."
    },
    evidence: [
      "Trace report sample",
      "Recall drill proof"
    ],
    mistakes: [
      "Manual paper trace"
    ],
    tip: "Trace failure = compliance breach."
  },

  Q14: {
    whatWeCheck: "True cost-to-consume traceable end-to-end.",
    howToScore: {
      0: "No linkage.",
      1: "Excel dependent.",
      2: "Partial trace.",
      3: "Linked documents visible.",
      4: "Full cost breakdown drillable."
    },
    evidence: [
      "Cost breakdown",
      "Linked PO/Job/Invoice"
    ],
    mistakes: [
      "Unlinked landed cost"
    ],
    tip: "If you cannot prove cost, margin is fake."
  },

  Q15: {
    whatWeCheck: "Standard costs and rates refreshed with governance.",
    howToScore: {
      0: "Never updated.",
      1: "Ad-hoc updates.",
      2: "Annual only.",
      3: "Defined cadence.",
      4: "Approved + documented rollup."
    },
    evidence: [
      "Rate tables",
      "Approval records"
    ],
    mistakes: [
      "Same rates for years"
    ],
    tip: "Old standards distort financials."
  },

  Q16: {
    whatWeCheck: "Inventory/WIP/AP/AR reconcile to GL monthly.",
    howToScore: {
      0: "No reconciliation.",
      1: "Irregular reconciliation.",
      2: "Manual heavy process.",
      3: "Structured pack.",
      4: "Clean reconciliation + signoff."
    },
    evidence: [
      "Reconciliation pack",
      "Close checklist"
    ],
    mistakes: [
      "Suspense account hiding variance"
    ],
    tip: "Unexplained variance = control gap."
  },

  Q17: {
    whatWeCheck: "Manual journals measured and reduced.",
    howToScore: {
      0: "High manual JE %",
      1: "No tracking.",
      2: "Tracked but no action.",
      3: "Reduction plan active.",
      4: "Minimal manual JEs."
    },
    evidence: [
      "JE analysis report",
      "Reason code trend"
    ],
    mistakes: [
      "Using manual JEs to fix integration gaps"
    ],
    tip: "High manual JE = patched ERP."
  },

  Q18: {
    whatWeCheck: "UAE VAT return simulation system-driven.",
    howToScore: {
      0: "Excel based filing.",
      1: "Partial system support.",
      2: "System report used.",
      3: "Simulation tested.",
      4: "Fully automated preview."
    },
    evidence: [
      "VAT preview",
      "GL impact report"
    ],
    mistakes: [
      "Manual tax calculation"
    ],
    tip: "VAT errors = penalties."
  },

  Q19: {
    whatWeCheck: "Reverse charge and recoverability automated.",
    howToScore: {
      0: "Manual tax treatment.",
      1: "Incorrect mappings.",
      2: "Partial automation.",
      3: "Configured correctly.",
      4: "Scenario tested regularly."
    },
    evidence: [
      "Tax mapping",
      "VAT extract sample"
    ],
    mistakes: [
      "Hardcoded tax"
    ],
    tip: "Wrong VAT logic = compliance risk."
  },

  Q20: {
    whatWeCheck: "Intercompany AR/AP and VAT elimination automated.",
    howToScore: {
      0: "Manual IC entries.",
      1: "Partial mirror.",
      2: "Matching issues exist.",
      3: "Mirror posting works.",
      4: "Fully automated + reconciled."
    },
    evidence: [
      "IC setup",
      "Matching report"
    ],
    mistakes: [
      "Manual IC clearing"
    ],
    tip: "Manual IC = consolidation errors."
  },

  Q21: {
    whatWeCheck: "E-invoicing readiness with master data validation.",
    howToScore: {
      0: "No readiness.",
      1: "Manual validation.",
      2: "Basic checks.",
      3: "Schema validation active.",
      4: "Pre-invoice validation enforced."
    },
    evidence: [
      "Validation checklist",
      "Rejected invoice log"
    ],
    mistakes: [
      "Missing mandatory fields"
    ],
    tip: "Rejection at authority portal damages reputation."
  },

  Q22: {
    whatWeCheck: "Real-time P&L drillable by entity/segment.",
    howToScore: {
      0: "Excel only.",
      1: "Delayed reporting.",
      2: "Static ERP report.",
      3: "Drill-down enabled.",
      4: "Live dashboard trusted."
    },
    evidence: [
      "Live report demo",
      "KPI dictionary"
    ],
    mistakes: [
      "Multiple P&L versions"
    ],
    tip: "If numbers differ, trust is lost."
  },

  Q23: {
    whatWeCheck: "Least privilege + segregation of duties.",
    howToScore: {
      0: "Everyone admin.",
      1: "Basic roles.",
      2: "Some conflicts exist.",
      3: "SoD matrix active.",
      4: "Regular access review."
    },
    evidence: [
      "Role matrix",
      "SoD sheet",
      "Audit logs"
    ],
    mistakes: [
      "Shared accounts"
    ],
    tip: "Too many admins = fraud risk."
  },

  Q24: {
    whatWeCheck: "Integration inventory documented with monitoring.",
    howToScore: {
      0: "Unknown integrations.",
      1: "Partial list.",
      2: "Inventory exists.",
      3: "Owners assigned.",
      4: "Monitored + alerts active."
    },
    evidence: [
      "Integration register",
      "Dashboard",
      "Incident log"
    ],
    mistakes: [
      "FTP jobs undocumented"
    ],
    tip: "Unknown integration = silent failure."
  },

  Q25: {
    whatWeCheck: "Integrations use supported APIs and version control.",
    howToScore: {
      0: "Direct DB writes.",
      1: "Mixed approach.",
      2: "Mostly APIs.",
      3: "API enforced.",
      4: "Full SDLC + version control."
    },
    evidence: [
      "API logs",
      "Repo history",
      "Code review proof"
    ],
    mistakes: [
      "Direct DB shortcut"
    ],
    tip: "Direct DB = upgrade disaster."
  }

};

export const getScoreLevels = () => [
  { score: 0, label: "Major Risk", color: "red" },
  { score: 1, label: "High Risk", color: "red" },
  { score: 2, label: "Moderate", color: "orange" },
  { score: 3, label: "Controlled", color: "green" },
  { score: 4, label: "Best Practice", color: "green" }
];