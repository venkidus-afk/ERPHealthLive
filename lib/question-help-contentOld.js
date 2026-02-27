// Question Help Content - Detailed guidance for each assessment question
// Structure: whatWeCheck, howToScore (0-4), evidence[], mistakes[], tip, visual (optional)

export const questionHelpContent = {
  Q1: {
    whatWeCheck: `You have a written Order-to-Cash process. Not tribal knowledge. Not "people know it". We also want exceptions documented: partial delivery, credit hold, backorder, returns, price override.`,
    howToScore: {
      0: "No documented process. Everyone does it their own way.",
      1: "Some notes exist. Not official. Not followed.",
      2: "Basic process documented, but exceptions missing or outdated.",
      3: "Process + exceptions documented and mostly followed. Owners exist.",
      4: "Process is measured. KPIs tracked. Updated when issues happen."
    },
    evidence: [
      "O2C SOP or flowchart (latest version)",
      "Exception rules list (credit hold, returns, partial ship, discounts)",
      "Approval matrix for discount and credit release",
      "Sample 3 recent cases showing the process was followed"
    ],
    mistakes: [
      "Document exists but nobody uses it",
      "Exceptions handled in WhatsApp or Excel",
      "Discounts approved verbally, no trail",
      "Process not updated after changes"
    ],
    tip: "If you're not sure, score lower. \"Unknown\" is risk.",
    visual: {
      type: "flow",
      steps: ["Lead/Quote", "Order", "Pick/Pack/Ship", "Invoice", "Cash/AR"]
    }
  },

  Q2: {
    whatWeCheck: `Critical process steps are actually followed in the ERP system. No bypassing with Excel spreadsheets, WhatsApp groups, or manual workarounds. System is the single source of truth.`,
    howToScore: {
      0: "ERP is ignored. Real work happens in Excel/WhatsApp.",
      1: "ERP used for some steps, but workarounds are common.",
      2: "Most steps in ERP, but shadow systems exist for exceptions.",
      3: "ERP is primary. Few workarounds. Compliance audited occasionally.",
      4: "100% ERP adherence. Workarounds blocked. Regular compliance checks."
    },
    evidence: [
      "User behavior audit results",
      "List of known shadow systems (Excel files, shared drives)",
      "ERP transaction logs showing consistent usage",
      "Policy on shadow system usage"
    ],
    mistakes: [
      "Assuming ERP usage = compliance (check actual behavior)",
      "Not asking floor workers about shortcuts",
      "Ignoring WhatsApp groups for dispatch coordination",
      "Excel \"trackers\" that duplicate ERP data"
    ],
    tip: "Walk the floor. Ask operators what they actually use."
  },

  Q3: {
    whatWeCheck: `Standard procedure exists for recording rework, scrap, and defects. Everyone uses it consistently. This directly impacts costing accuracy and WIP valuation.`,
    howToScore: {
      0: "No standard process. Scrap recorded inconsistently or not at all.",
      1: "Process exists on paper but not followed consistently.",
      2: "Basic recording happens, but reasons and quantities often wrong.",
      3: "Standard process followed. Reason codes used. Minor gaps.",
      4: "Full compliance. Root cause analysis. KPIs tracked and acted on."
    },
    evidence: [
      "Scrap/rework SOP document",
      "Reason code master list",
      "Sample scrap transactions from last month",
      "Scrap % trend report by work center"
    ],
    mistakes: [
      "Recording scrap at month-end in bulk",
      "Using catch-all reason codes like \"Other\"",
      "Not linking scrap to specific jobs/orders",
      "Supervisors adjusting numbers to look better"
    ],
    tip: "Check if scrap % is realistic. Too low often means under-reporting."
  },

  Q4: {
    whatWeCheck: `Month-end close follows a documented checklist with specific owners, deadlines, and cut-off rules. Finance doesn't scramble every month.`,
    howToScore: {
      0: "No checklist. Close is chaotic with constant firefighting.",
      1: "Informal checklist exists. Deadlines missed frequently.",
      2: "Checklist documented. Owners assigned. Some delays.",
      3: "Structured close. Cut-offs enforced. Usually on time.",
      4: "Predictable close. <5 day cycle. Post-close variance analysis."
    },
    evidence: [
      "Month-end close checklist with owners and dates",
      "Cut-off policy document (PO, receipts, shipments)",
      "Close calendar for last 6 months",
      "Post-close adjustment journal entries"
    ],
    mistakes: [
      "Checklist exists but not used",
      "Cut-offs announced but not enforced",
      "Large adjusting entries every month",
      "Finance waiting on operations data"
    ],
    tip: "Look at adjustment entries. Many adjustments = weak controls."
  },

  Q5: {
    whatWeCheck: `Super-users identified for each functional area. Training plan exists for ERP changes. Change champions ready to support upgrade adoption.`,
    howToScore: {
      0: "No super-users. No training plan. Upgrade will be chaos.",
      1: "Some informal experts but no official role or accountability.",
      2: "Super-users named but not trained or empowered.",
      3: "Super-user network active. Training calendar exists. Some gaps.",
      4: "Formal super-user program. Regular training. Measured effectiveness."
    },
    evidence: [
      "Super-user roster by function",
      "Training records and calendar",
      "Change management plan for last upgrade",
      "Help desk ticket analysis (who resolves issues?)"
    ],
    mistakes: [
      "Super-users are just the busiest people",
      "No time allocated for super-user duties",
      "Training is one-time, not ongoing",
      "Super-users not involved in upgrade planning"
    ],
    tip: "Super-users should have dedicated time, not just a title."
  },

  Q6: {
    whatWeCheck: `Bills of Material are accurate (95%+) with proper revision control. Changes go through approval process. Engineering and production use same BOMs.`,
    howToScore: {
      0: "BOM accuracy unknown or <80%. No revision control.",
      1: "Some BOMs accurate. Revision control inconsistent.",
      2: "80-90% accuracy. Revision control exists but gaps.",
      3: "90-95% accuracy. Controlled changes. Minor discrepancies.",
      4: ">95% accuracy. Full revision history. Audit trail for changes."
    },
    evidence: [
      "BOM accuracy audit results",
      "Revision control policy",
      "Sample BOM change requests with approvals",
      "Engineering change order (ECO) log"
    ],
    mistakes: [
      "Only checking top-level accuracy (sub-assemblies matter)",
      "Production uses unofficial \"tribal\" BOMs",
      "Changes made directly without ECO process",
      "Multiple BOM versions in use simultaneously"
    ],
    tip: "Test 10 random items. Compare BOM to actual build."
  },

  Q7: {
    whatWeCheck: `Routings have realistic labor and machine times. Operations reflect actual shop floor sequence. Used for scheduling and costing.`,
    howToScore: {
      0: "Routings don't exist or are completely wrong.",
      1: "Basic routings exist but times are guesses or outdated.",
      2: "Routings used but times differ >30% from actual.",
      3: "Times within 20% of actual. Regular reviews happen.",
      4: "Times accurate <10% variance. Used for scheduling and costing."
    },
    evidence: [
      "Routing accuracy audit results",
      "Time study records",
      "Scheduled vs actual comparison report",
      "Routing update log"
    ],
    mistakes: [
      "Using engineering estimates that were never validated",
      "Not including setup time or queue time",
      "Routing doesn't match actual operation sequence",
      "Different routings for same item in different plants"
    ],
    tip: "Compare scheduled hours to actual hours clocked. Big gaps = bad routings."
  },

  Q8: {
    whatWeCheck: `Lead times in the system are current and reviewed regularly. Purchase lead times reflect actual supplier performance. Manufacturing lead times are realistic.`,
    howToScore: {
      0: "Lead times not maintained or wildly inaccurate.",
      1: "Lead times set up once, never updated.",
      2: "Some lead times reviewed. Many outdated.",
      3: "Regular review process. Most items current.",
      4: "Monthly review. Lead times tied to supplier/production metrics."
    },
    evidence: [
      "Lead time review schedule",
      "Supplier on-time delivery report",
      "MRP planned vs actual receipt dates",
      "Lead time update log"
    ],
    mistakes: [
      "Using default lead times (e.g., 30 days for everything)",
      "Not separating quoted vs actual lead times",
      "Ignoring transit time in purchase lead times",
      "Not updating after supplier changes"
    ],
    tip: "Check top 20 items by volume. Are lead times realistic?"
  },

  Q9: {
    whatWeCheck: `MRP exception messages are reviewed daily/weekly by planners. Actions are taken. Not just noise that everyone ignores.`,
    howToScore: {
      0: "MRP exceptions ignored. Thousands of messages unactioned.",
      1: "Occasional review. Most messages ignored.",
      2: "Regular review but no systematic action tracking.",
      3: "Daily review. Actions documented. Most exceptions cleared.",
      4: "Clean MRP. Exceptions addressed same-day. Root causes fixed."
    },
    evidence: [
      "MRP exception report (count of open messages)",
      "Planner review log or meeting notes",
      "Sample of actions taken on exceptions",
      "Trend of exception count over time"
    ],
    mistakes: [
      "Counting review as action (looking ≠ doing)",
      "Planners filtering out messages instead of fixing",
      "Same exceptions recurring without root cause fix",
      "No accountability for exception management"
    ],
    tip: "If you have >500 open exceptions, MRP is not trusted."
  },

  Q10: {
    whatWeCheck: `Clear planning policies exist for safety stock, min/max, order policies, and forecast consumption. Planners follow consistent rules.`,
    howToScore: {
      0: "No policies. Each planner does their own thing.",
      1: "Some informal guidelines. Not documented.",
      2: "Policies documented but not consistently followed.",
      3: "Policies in place. Most items set correctly. Periodic review.",
      4: "Comprehensive policies. Item classification (ABC/XYZ). Regular optimization."
    },
    evidence: [
      "Planning policy document",
      "Safety stock calculation methodology",
      "Item classification (ABC/XYZ) report",
      "Sample of items showing policy compliance"
    ],
    mistakes: [
      "Safety stock set once and never reviewed",
      "Same policy for all items regardless of value/variability",
      "Planners overriding system suggestions routinely",
      "No connection between forecast accuracy and safety stock"
    ],
    tip: "Good planning policies reduce both stockouts AND excess inventory."
  },

  Q11: {
    whatWeCheck: `Active cycle counting program with measured accuracy. Root cause analysis for variances. Follow-up actions to prevent recurrence.`,
    howToScore: {
      0: "No cycle counting. Annual physical inventory only.",
      1: "Some counting but no accuracy measurement.",
      2: "Regular counting. Accuracy tracked but <90%.",
      3: "ABC cycle count program. 90-95% accuracy. Variance analysis.",
      4: ">95% accuracy. Root cause process. Continuous improvement."
    },
    evidence: [
      "Cycle count schedule and compliance",
      "Inventory accuracy % by location/category",
      "Root cause analysis for variances",
      "Corrective action log"
    ],
    mistakes: [
      "Counting but not investigating variances",
      "Adjusting without understanding why",
      "Only counting easy locations",
      "Accuracy calculated wrong (items vs value)"
    ],
    tip: "Measure accuracy by transaction, not just count events."
  },

  Q12: {
    whatWeCheck: `Bin/location tracking is mandatory and enforced. Every movement captured with from/to locations. No \"floating\" inventory.`,
    howToScore: {
      0: "No bin tracking. Inventory in general warehouse.",
      1: "Bins exist but not enforced. People put stuff anywhere.",
      2: "Bin tracking active. Some compliance issues.",
      3: "Mandatory bins. Good compliance. Minor exceptions.",
      4: "Full bin control. Directed put-away. Barcode scanning."
    },
    evidence: [
      "Bin location master list",
      "Movement transactions showing from/to bins",
      "Compliance audit results",
      "System settings enforcing bin tracking"
    ],
    mistakes: [
      "Bins in system but not labeled on floor",
      "\"Misc\" or \"Floor\" bins used as dumping ground",
      "Not tracking WIP locations",
      "Receiving puts items anywhere convenient"
    ],
    tip: "Walk the floor. Can you find any item in <2 minutes?"
  },

  Q13: {
    whatWeCheck: `System prevents negative inventory. When negative occurs, root cause is found and fixed. Not just adjusted away.`,
    howToScore: {
      0: "Negative inventory common. No controls.",
      1: "Negative happens. Adjusted at month-end.",
      2: "Negative tracked. Some investigation.",
      3: "Negative rare. Root cause process exists.",
      4: "System blocks negative. Near-zero tolerance."
    },
    evidence: [
      "Negative inventory report",
      "System setting showing negative prevention",
      "Root cause analysis examples",
      "Trend of negative occurrences"
    ],
    mistakes: [
      "Allowing negative \"temporarily\" for efficiency",
      "Fixing negative with bulk adjustments",
      "Not investigating recurring negative items",
      "Blaming \"system timing\" without proof"
    ],
    tip: "Negative inventory = broken process. Find and fix the root cause."
  },

  Q14: {
    whatWeCheck: `Full traceability from receipt through issue, WIP, and shipment. Lot/serial tracking for regulated or critical items.`,
    howToScore: {
      0: "No traceability. Cannot trace anything.",
      1: "Partial tracking. Lot numbers captured but not linked.",
      2: "Traceability for some items. Gaps in the chain.",
      3: "Full trace for critical items. Some gaps for others.",
      4: "Complete trace all items. Can do instant recall simulation."
    },
    evidence: [
      "Lot trace report (forward and backward)",
      "Recall simulation test results",
      "Serial number tracking setup",
      "Certificate of conformance with lot references"
    ],
    mistakes: [
      "Capturing lot at receipt but not at issue",
      "Mixing lots in production without recording",
      "Traceability \"breaks\" at certain processes",
      "Paper records not matching system"
    ],
    tip: "Run a mock recall. Can you identify all affected shipments in 1 hour?"
  },

  Q15: {
    whatWeCheck: `Inventory adjustments require approval and reason codes. Audit trail maintained. Adjustments are exception, not routine.`,
    howToScore: {
      0: "Anyone can adjust. No approval. No trail.",
      1: "Adjustments tracked but no approval workflow.",
      2: "Approval required. Reason codes used inconsistently.",
      3: "Controlled adjustments. Approval workflow. Monthly review.",
      4: "Minimal adjustments. Full audit trail. Variance analysis."
    },
    evidence: [
      "Adjustment approval workflow documentation",
      "Reason code master list with definitions",
      "Monthly adjustment report by reason",
      "Sample adjustments with approvals"
    ],
    mistakes: [
      "Catch-all reason codes like \"Correction\"",
      "Supervisors bulk-approving without review",
      "High-value adjustments without investigation",
      "Adjustments used to cover theft/loss"
    ],
    tip: "Large or frequent adjustments indicate process failure. Investigate."
  },

  Q16: {
    whatWeCheck: `GL reconciles cleanly with sub-ledgers (inventory, WIP, AP, AR) at month-end. Variances are investigated and explained.`,
    howToScore: {
      0: "Reconciliation not done or has major unexplained variances.",
      1: "Reconciliation attempted. Significant variances ignored.",
      2: "Monthly reconciliation. Variances exist but documented.",
      3: "Clean reconciliation. Small variances investigated.",
      4: "Automated reconciliation. Zero tolerance. Real-time visibility."
    },
    evidence: [
      "Month-end reconciliation pack",
      "Inventory-to-GL reconciliation",
      "WIP valuation report vs GL",
      "Variance explanation documentation"
    ],
    mistakes: [
      "Using suspense accounts to hide variances",
      "Reconciling totals but not details",
      "Waiting until audit to investigate",
      "Different valuation methods in sub-ledger vs GL"
    ],
    tip: "If you can't explain a variance, you have a control problem."
  },

  Q17: {
    whatWeCheck: `Costing method (Standard, Average, FIFO) is appropriate and consistently applied. All items use the same method.`,
    howToScore: {
      0: "Costing method unclear or inconsistently applied.",
      1: "Method defined but setup errors exist.",
      2: "Consistent method. Some items misconfigured.",
      3: "All items correct. Method appropriate for business.",
      4: "Optimal method. Regular validation. Accurate margins."
    },
    evidence: [
      "Costing method policy document",
      "Item master costing setup report",
      "Sample cost verification",
      "Margin analysis showing cost accuracy"
    ],
    mistakes: [
      "Mixing methods for similar items",
      "Using Standard Cost but never updating standards",
      "FIFO setup but not enforcing FIFO picking",
      "Not understanding how the method works"
    ],
    tip: "Standard Cost is powerful but requires discipline to maintain."
  },

  Q18: {
    whatWeCheck: `Cost rollups performed regularly. Labor and burden rates updated annually or when significant changes occur.`,
    howToScore: {
      0: "No rollups done. Rates from years ago.",
      1: "Occasional rollups. Rates outdated.",
      2: "Annual rollup. Rates reviewed but not always updated.",
      3: "Regular rollups. Rates current within 6 months.",
      4: "Quarterly rollups. Rates tied to actual costs. Variance tracking."
    },
    evidence: [
      "Cost rollup schedule and last run date",
      "Labor and burden rate calculation",
      "Rate comparison to actual costs",
      "Cost variance report"
    ],
    mistakes: [
      "Rollup done but rates not updated",
      "Using same burden rate for all work centers",
      "Not including all overhead in burden",
      "Rollup only for new items, not existing"
    ],
    tip: "Compare standard cost to actual cost. Variance should be <5%."
  },

  Q19: {
    whatWeCheck: `Variance analysis (material, labor, burden) performed monthly with owners and actions. Variances lead to process improvement.`,
    howToScore: {
      0: "Variances not analyzed or reported.",
      1: "Variances calculated but not reviewed.",
      2: "Monthly reporting. Some investigation.",
      3: "Regular review meetings. Actions documented.",
      4: "Variance ownership. Root cause analysis. Continuous improvement."
    },
    evidence: [
      "Monthly variance report",
      "Variance review meeting minutes",
      "Action log for significant variances",
      "Trend of variance % over time"
    ],
    mistakes: [
      "Reporting variances without explaining causes",
      "Blaming variances on \"standard is wrong\"",
      "No follow-up on action items",
      "Accepting high variances as normal"
    ],
    tip: "If you always have large variances, either standards or processes are wrong."
  },

  Q20: {
    whatWeCheck: `Posting controls and period close controls enforced. Only authorized users can post. Period close prevents backdating.`,
    howToScore: {
      0: "No controls. Anyone can post anything anytime.",
      1: "Basic controls but easily bypassed.",
      2: "Controls exist. Some exceptions allowed.",
      3: "Good controls. Exceptions require approval.",
      4: "Tight controls. Full audit trail. Regular review of access."
    },
    evidence: [
      "User security setup by role",
      "Period close calendar and policy",
      "Transaction audit log",
      "Access review documentation"
    ],
    mistakes: [
      "Too many users with full access",
      "Periods left open for convenience",
      "Override password shared widely",
      "No regular access review"
    ],
    tip: "Test by trying to post to a closed period. It should fail."
  },

  Q21: {
    whatWeCheck: `Master data has assigned owners and documented standards for naming, UOM, classification. Not a free-for-all.`,
    howToScore: {
      0: "No data governance. Anyone creates anything.",
      1: "Some guidelines but not enforced.",
      2: "Standards exist. Ownership unclear. Partial compliance.",
      3: "Clear ownership. Standards followed mostly.",
      4: "Formal data governance. Regular audits. High quality."
    },
    evidence: [
      "Data governance policy",
      "Data owner assignments by domain",
      "Naming convention standards",
      "Data quality audit results"
    ],
    mistakes: [
      "Assuming IT owns all data",
      "Standards exist but nobody trained",
      "No consequence for breaking rules",
      "Data owners have no time allocated"
    ],
    tip: "Data owners should have authority to reject bad data requests."
  },

  Q22: {
    whatWeCheck: `Duplicate prevention active at creation. Workflow ensures new items/customers/suppliers are checked before adding.`,
    howToScore: {
      0: "No duplicate checking. Many duplicates exist.",
      1: "Occasional cleanup but duplicates keep appearing.",
      2: "Some duplicate checking. Not comprehensive.",
      3: "Workflow prevents most duplicates. Regular review.",
      4: "Automated duplicate detection. Near-zero new duplicates."
    },
    evidence: [
      "Duplicate check process documentation",
      "Item/customer/supplier duplicate report",
      "New record creation workflow",
      "Duplicate merge log"
    ],
    mistakes: [
      "Relying on users to search before creating",
      "Different naming preventing duplicate detection",
      "Merging duplicates without fixing root cause",
      "Only checking one field (e.g., name not address)"
    ],
    tip: "Duplicates break MRP, purchasing, and reporting. Prevention is key."
  },

  Q23: {
    whatWeCheck: `Critical fields complete for all items: UOM, product group, lead time, cost fields, planning parameters.`,
    howToScore: {
      0: "Many items missing critical fields.",
      1: "Key fields defined but completion <70%.",
      2: "70-85% completion. Known gaps.",
      3: "85-95% completion. Cleanup in progress.",
      4: ">95% completion. Automated validation. Regular audits."
    },
    evidence: [
      "Critical fields definition by item type",
      "Data completeness report",
      "Item master validation rules",
      "Cleanup action plan"
    ],
    mistakes: [
      "Allowing item creation with blank fields",
      "Different \"critical\" fields for same item type",
      "Completing fields with dummy data",
      "Not validating field values (e.g., lead time = 0)"
    ],
    tip: "Incomplete data = unpredictable results. Block transactions for incomplete items."
  },

  Q24: {
    whatWeCheck: `Change control process for BOM, routing, master data changes. Approval workflow with effective dates.`,
    howToScore: {
      0: "No change control. Changes made directly.",
      1: "Informal process. Not consistently followed.",
      2: "Process exists. Effective dates not always used.",
      3: "Controlled changes. Approval workflow. Effective dates.",
      4: "Full change management. Impact analysis. Audit trail."
    },
    evidence: [
      "Change control procedure",
      "Engineering change order (ECO) log",
      "Sample changes with approvals",
      "Effective date usage examples"
    ],
    mistakes: [
      "Backdating changes to avoid variance",
      "Emergency changes without documentation",
      "No impact analysis before changes",
      "Changes not communicated to affected parties"
    ],
    tip: "Every change should answer: What, Why, When, Who approved."
  },

  Q25: {
    whatWeCheck: `Shop floor reporting is reliable. Labor, quantity complete, and scrap captured accurately and timely.`,
    howToScore: {
      0: "No shop floor data capture or completely unreliable.",
      1: "Some data captured. Significant delays/errors.",
      2: "Data captured but accuracy <80%.",
      3: "Same-shift reporting. 80-90% accuracy.",
      4: "Real-time capture. >95% accuracy. Automated where possible."
    },
    evidence: [
      "Shop floor transaction log",
      "Labor efficiency report vs actual",
      "Production quantity variance analysis",
      "Data entry timeliness report"
    ],
    mistakes: [
      "Operators batch-entering data at end of shift",
      "Supervisors \"fixing\" numbers before submission",
      "No verification of reported quantities",
      "Labor hours not matching payroll"
    ],
    tip: "Compare reported hours to badge-in times. Big gaps = data quality issue."
  },

  Q26: {
    whatWeCheck: `Quality hold/inspection process is defined and doesn't randomly block shipments. Predictable process for release.`,
    howToScore: {
      0: "No process. QC randomly holds things.",
      1: "Some process but not followed consistently.",
      2: "Process defined. Some unpredictable holds.",
      3: "Clear process. Inspection points defined. Mostly predictable.",
      4: "Streamlined QC. Risk-based inspection. No surprise holds."
    },
    evidence: [
      "Quality control procedure",
      "Inspection point definitions",
      "Hold/release transaction log",
      "Shipping delay analysis by QC holds"
    ],
    mistakes: [
      "Holding everything \"just in case\"",
      "QC operating independently from production schedule",
      "No defined release criteria",
      "Manual release without documentation"
    ],
    tip: "QC should enhance quality, not block shipments unpredictably."
  },

  Q27: {
    whatWeCheck: `Downtime captured consistently for key machines with reason codes. Data used for improvement.`,
    howToScore: {
      0: "No downtime tracking.",
      1: "Some tracking but not consistent or complete.",
      2: "Tracking exists. Reason codes used inconsistently.",
      3: "Good tracking for critical equipment. Reported regularly.",
      4: "Real-time downtime capture. Pareto analysis. Action plans."
    },
    evidence: [
      "Downtime tracking method documentation",
      "Reason code master list",
      "Downtime report by equipment",
      "Improvement action log"
    ],
    mistakes: [
      "Tracking only unplanned downtime",
      "Using vague reason codes (\"Other\")",
      "Not validating operator-entered reasons",
      "Tracking downtime but not acting on it"
    ],
    tip: "OEE improvement starts with accurate downtime tracking."
  },

  Q28: {
    whatWeCheck: `Work instructions available at point of work. Training materials exist. Operators know how to do their job correctly.`,
    howToScore: {
      0: "No work instructions. Tribal knowledge only.",
      1: "Some instructions exist but not accessible.",
      2: "Instructions available. Not always current.",
      3: "Instructions at work stations. Regular updates.",
      4: "Digital work instructions. Version controlled. Training tracked."
    },
    evidence: [
      "Work instruction samples",
      "Availability audit (are they at the station?)",
      "Revision control evidence",
      "Training records"
    ],
    mistakes: [
      "Instructions in binder nobody opens",
      "Outdated instructions still in use",
      "No version control (which is latest?)",
      "Instructions only in English when operators speak other languages"
    ],
    tip: "Ask an operator to show you the work instruction. Can they find it quickly?"
  },

  Q29: {
    whatWeCheck: `All customizations (BPM, UI, UD, reports) are registered with owner, purpose, and documentation.`,
    howToScore: {
      0: "No inventory of customizations. Unknown technical debt.",
      1: "Some customizations known. Many undocumented.",
      2: "Inventory exists but incomplete. No owners.",
      3: "Comprehensive inventory. Owners assigned. Some documentation.",
      4: "Full registry. Documented. Owners. Impact analysis done."
    },
    evidence: [
      "Customization register/inventory",
      "Owner assignments",
      "Purpose documentation for each customization",
      "Dependency mapping"
    ],
    mistakes: [
      "Only listing \"official\" customizations",
      "Not including user-created reports and dashboards",
      "Assigning ownership to someone who left",
      "No business justification documented"
    ],
    tip: "Unknown customizations are upgrade time bombs. Find them all."
  },

  Q30: {
    whatWeCheck: `Code changes are version controlled. Code reviews happen. No cowboy coding directly in production.`,
    howToScore: {
      0: "No version control. Changes made directly in production.",
      1: "Some version control but not enforced.",
      2: "Version control used. Code reviews inconsistent.",
      3: "Good version control. Code reviews for most changes.",
      4: "Full CI/CD pipeline. Mandatory code reviews. Automated testing."
    },
    evidence: [
      "Version control system (Git, etc.)",
      "Code review log or pull requests",
      "Deployment process documentation",
      "Production change log"
    ],
    mistakes: [
      "Version control exists but developers bypass it",
      "Emergency changes never formalized afterward",
      "No code review for \"small\" changes",
      "Test code accidentally in production"
    ],
    tip: "If you can change production without a commit, you have a problem."
  },

  Q31: {
    whatWeCheck: `Separate DEV/UAT/PROD environments with controlled promotion process. Production is protected.`,
    howToScore: {
      0: "Single environment. Everything in production.",
      1: "Environments exist but not properly separated.",
      2: "DEV/PROD exist. UAT sometimes skipped.",
      3: "Full DEV/UAT/PROD. Controlled promotion process.",
      4: "Strict separation. Automated deployment. No production access for developers."
    },
    evidence: [
      "Environment inventory",
      "Promotion/deployment process",
      "Access control by environment",
      "Data refresh procedure for test environments"
    ],
    mistakes: [
      "UAT environment is outdated",
      "Developers have production access for \"emergencies\"",
      "Testing in production \"just this once\"",
      "Environments not configured identically"
    ],
    tip: "Test environment should mirror production. Old data = unreliable testing."
  },

  Q32: {
    whatWeCheck: `Regression test checklist exists for critical processes. Used for every upgrade/change. Results documented.`,
    howToScore: {
      0: "No test checklist. Hope for the best.",
      1: "Informal testing. Not documented.",
      2: "Test checklist exists. Not consistently used.",
      3: "Comprehensive checklist. Used for major changes.",
      4: "Full regression suite. Automated where possible. Every release."
    },
    evidence: [
      "Regression test checklist",
      "Test execution records from last upgrade",
      "Test result documentation",
      "Issue log from testing"
    ],
    mistakes: [
      "Only testing new features, not regression",
      "Same person develops and tests",
      "No time allocated for proper testing",
      "Test checklist not updated after process changes"
    ],
    tip: "If you don't test it, users will test it in production."
  },

  Q33: {
    whatWeCheck: `Operational KPIs agreed and consistently defined. Same calculation everywhere. No multiple versions of truth.`,
    howToScore: {
      0: "No agreed KPIs. Everyone calculates differently.",
      1: "Some KPIs defined. Calculations vary.",
      2: "KPIs documented. Consistency issues remain.",
      3: "Standard KPI definitions. Mostly consistent.",
      4: "KPI dictionary. Single source. Automated calculation."
    },
    evidence: [
      "KPI definition document",
      "KPI calculation methodology",
      "Sample showing consistent calculation",
      "KPI review meeting minutes"
    ],
    mistakes: [
      "Multiple Excel reports with different numbers",
      "Departments using different formulas",
      "KPI definitions changed without communication",
      "Manual calculation introduces errors"
    ],
    tip: "If two people can't get the same number, the KPI isn't defined."
  },

  Q34: {
    whatWeCheck: `Reports are fast, trusted, and used without Excel manipulation. Users rely on ERP reports.`,
    howToScore: {
      0: "Reports not trusted. Everyone uses Excel.",
      1: "Some reports used. Heavy Excel manipulation.",
      2: "Reports mostly accurate. Some Excel cleanup needed.",
      3: "Reports trusted. Performance acceptable. Minimal Excel.",
      4: "Real-time dashboards. Fully trusted. Self-service analytics."
    },
    evidence: [
      "Report usage statistics",
      "User feedback on report accuracy",
      "Performance metrics for key reports",
      "Excel workaround inventory"
    ],
    mistakes: [
      "Assuming report is right because it runs",
      "Not validating report data periodically",
      "Reports too slow so users give up",
      "No one owns report accuracy"
    ],
    tip: "Ask users: \"Do you trust this report?\" Honest answers reveal truth."
  },

  Q35: {
    whatWeCheck: `Exception reports used daily for proactive management: MRP exceptions, shortages, late operations, etc.`,
    howToScore: {
      0: "No exception reports. Firefighting only.",
      1: "Some exception reports exist. Not used regularly.",
      2: "Exception reports available. Reviewed weekly.",
      3: "Daily exception review. Actions tracked.",
      4: "Real-time alerts. Proactive exception management. Clean queues."
    },
    evidence: [
      "List of exception reports available",
      "Daily/weekly review schedule",
      "Sample of actions taken from exceptions",
      "Exception count trend over time"
    ],
    mistakes: [
      "Too many exceptions to review (need filtering)",
      "Same exceptions appearing repeatedly",
      "No ownership of exception review",
      "Exceptions cleared without action"
    ],
    tip: "Exception reports should shrink over time, not grow."
  },

  Q36: {
    whatWeCheck: `All integrations are documented with owner, frequency, and failure handling. No mystery interfaces.`,
    howToScore: {
      0: "No integration documentation. Mystery interfaces exist.",
      1: "Some integrations known. Many undocumented.",
      2: "Inventory exists. Owners unclear. Failure handling weak.",
      3: "Good documentation. Owners assigned. Most have error handling.",
      4: "Full integration catalog. SLAs defined. Monitored. Documented."
    },
    evidence: [
      "Integration inventory/catalog",
      "Data flow diagrams",
      "Owner assignments",
      "Failure handling documentation"
    ],
    mistakes: [
      "Only documenting \"official\" integrations",
      "FTP jobs nobody knows about",
      "No business owner, only IT contact",
      "Failure handling = \"call someone\""
    ],
    tip: "An undocumented interface will break at the worst possible time."
  },

  Q37: {
    whatWeCheck: `Integrations monitored with alerts and automatic retries. Not relying on users to report failures.`,
    howToScore: {
      0: "No monitoring. Failures discovered when users complain.",
      1: "Basic monitoring. Manual checking.",
      2: "Alerts exist. Retry logic inconsistent.",
      3: "Good monitoring. Alerts to team. Retry logic in place.",
      4: "Comprehensive monitoring. Dashboard. Automatic recovery. SLAs."
    },
    evidence: [
      "Integration monitoring setup",
      "Alert configuration",
      "Retry logic documentation",
      "Integration dashboard/status page"
    ],
    mistakes: [
      "Alert fatigue (too many false alarms)",
      "Alerts go to unmonitored inbox",
      "No escalation for persistent failures",
      "Retry logic without notification of failures"
    ],
    tip: "If nobody responds to alerts, you don't really have monitoring."
  },

  Q38: {
    whatWeCheck: `Integrations use supported APIs/services. No direct database writes that bypass business logic.`,
    howToScore: {
      0: "Direct database writes common. Unsupported methods.",
      1: "Mix of API and direct DB access.",
      2: "Mostly APIs. Some direct DB for \"performance\".",
      3: "APIs used. Direct DB documented and justified.",
      4: "100% supported APIs. No direct DB access."
    },
    evidence: [
      "Integration method inventory (API vs DB)",
      "Documentation of any direct DB access",
      "Vendor support statement on integration methods",
      "Risk assessment for unsupported methods"
    ],
    mistakes: [
      "Direct DB writes for \"speed\" without understanding risk",
      "Copying data instead of using APIs",
      "Not checking if API exists before building direct DB",
      "Vendor customization using unsupported methods"
    ],
    tip: "Direct DB writes = upgrade risk. They will break."
  },

  Q39: {
    whatWeCheck: `User roles follow least-privilege principle. No \"everyone is admin\" shortcuts. Regular access review.`,
    howToScore: {
      0: "Everyone is admin or has excessive access.",
      1: "Roles exist but too broad. Many exceptions.",
      2: "Reasonable roles. Some over-privileged users.",
      3: "Good role design. Periodic access review.",
      4: "Least privilege enforced. Quarterly review. Audit compliant."
    },
    evidence: [
      "Role matrix documentation",
      "User access report by role",
      "Access review schedule and records",
      "Privileged access list"
    ],
    mistakes: [
      "Copying access from another user without review",
      "Emergency access never removed",
      "Generic accounts shared by multiple users",
      "No process for access removal when roles change"
    ],
    tip: "Count your admins. If more than 5%, you have a problem."
  },

  Q40: {
    whatWeCheck: `Segregation of duties (SoD) enforced for critical processes: PO creation/approval, AP/payments, GL posting.`,
    howToScore: {
      0: "No SoD awareness. Same person can do everything.",
      1: "SoD concept known but not implemented.",
      2: "SoD for some processes. Gaps exist.",
      3: "SoD matrix defined. Mostly enforced. Known exceptions.",
      4: "Full SoD. System-enforced. Regular audit. Compensating controls."
    },
    evidence: [
      "SoD matrix/policy",
      "Conflicting access report",
      "Exception documentation with compensating controls",
      "Audit findings on SoD"
    ],
    mistakes: [
      "Small company excuse (\"We don't have enough people\")",
      "Exceptions without compensating controls",
      "SoD only in policy, not in system",
      "Not reviewing SoD after role changes"
    ],
    tip: "Every SoD exception needs a documented compensating control."
  }
};

// Helper to get all score levels as array
export const getScoreLevels = () => [
  { score: 0, label: "Not in place / Major issues", color: "red" },
  { score: 1, label: "Partially defined / Frequent problems", color: "red" },
  { score: 2, label: "Defined but inconsistent", color: "orange" },
  { score: 3, label: "Working well / Minor gaps", color: "green" },
  { score: 4, label: "Excellent / Best practice", color: "green" }
];
