import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { calculateScores } from '@/lib/scoring-engine';
import { v4 as uuidv4 } from 'uuid';

// Admin password verification
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// Default weights (hardcoded, not from seed file)
const DEFAULT_WEIGHTS = {
  P1: 100, P2: 100, P3: 100, P4: 100, P5: 100,
  P6: 100, P7: 100, P8: 100, P9: 100, P10: 100
};

function verifyAdminPassword(request) {
  const authHeader = request.headers.get('x-admin-password');
  return authHeader === ADMIN_PASSWORD;
}

export async function GET(request) {
  const { pathname, searchParams } = new URL(request.url);
  const path = pathname.replace('/api', '');

  try {
    // Root API
    if (path === '/' || path === '') {
      return NextResponse.json({ message: 'CloudReady ERP Scorecard API', version: '1.0' });
    }

    // Get all questions
    if (path === '/questions') {
      const questionsCol = await getCollection('questions');
      const questions = await questionsCol.find({ active: true }).sort({ sortOrder: 1 }).toArray();
      
      // Transform to ensure consistent field names for frontend
      const transformedQuestions = questions.map(q => ({
        ...q,
        _id: q.id,
        questionText: q.questionText || q.text,
        status: q.active ? 'ACTIVE' : 'INACTIVE'
      }));

      console.log(`/api/questions: Loaded ${transformedQuestions.length} active questions from DB`);
      return NextResponse.json({ questions: transformedQuestions });
    }

    // Get settings
    if (path === '/settings') {
      const settingsCol = await getCollection('settings');
      const settings = await settingsCol.findOne({});
      return NextResponse.json({ settings });
    }

    // Get assessment by ID
    if (path.startsWith('/assessments/')) {
      const assessmentId = path.split('/')[2];
      const assessmentsCol = await getCollection('assessments');
      const assessment = await assessmentsCol.findOne({ id: assessmentId });
      
      if (!assessment) {
        return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
      }

      // Get answers
      const answersCol = await getCollection('answers');
      const answers = await answersCol.find({ assessmentId }).toArray();
      
      return NextResponse.json({ assessment, answers });
    }

    // Get results for assessment
    if (path.startsWith('/results/')) {
      const assessmentId = path.split('/')[2];
      const resultsCol = await getCollection('results');
      const result = await resultsCol.findOne({ assessmentId });
      
      if (!result) {
        return NextResponse.json({ error: 'Results not found' }, { status: 404 });
      }
      
      return NextResponse.json({ result });
    }

    // Get company profile
    if (path === '/profile' && searchParams.get('email')) {
      const email = searchParams.get('email');
      const profilesCol = await getCollection('profiles');
      const profile = await profilesCol.findOne({ email });
      return NextResponse.json({ profile });
    }

    // Admin: Verify password
    if (path === '/admin/verify') {
      const isValid = verifyAdminPassword(request);
      return NextResponse.json({ valid: isValid });
    }

    // Admin: Get dashboard stats
    if (path === '/admin/stats') {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const assessmentsCol = await getCollection('assessments');
      const resultsCol = await getCollection('results');
      
      const totalAssessments = await assessmentsCol.countDocuments();
      const completedAssessments = await assessmentsCol.countDocuments({ status: 'COMPLETED' });
      
      // Calculate average score
      const allResults = await resultsCol.find({}).toArray();
      const avgScore = allResults.length > 0 
        ? Math.round(allResults.reduce((sum, r) => sum + (r.overallScore || 0), 0) / allResults.length)
        : 0;
      
      // Completion rate
      const completionRate = totalAssessments > 0 
        ? Math.round((completedAssessments / totalAssessments) * 100) 
        : 0;
      
      // Decision breakdown
      const decisions = {
        GO: await resultsCol.countDocuments({ decision: 'GO' }),
        'GO with conditions': await resultsCol.countDocuments({ decision: 'GO with conditions' }),
        'NO-GO': await resultsCol.countDocuments({ decision: 'NO-GO' })
      };
      
      return NextResponse.json({
        stats: {
          totalAssessments,
          completedAssessments,
          avgScore,
          completionRate,
          decisions
        }
      });
    }

    // Admin: Get all assessments list
    if (path === '/admin/assessments') {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const assessmentsCol = await getCollection('assessments');
      const profilesCol = await getCollection('profiles');
      const resultsCol = await getCollection('results');
      
      const assessments = await assessmentsCol.find({ status: 'COMPLETED' }).sort({ completedAt: -1 }).toArray();
      
      // Enrich with profile and result data
      const enrichedAssessments = await Promise.all(assessments.map(async (a) => {
        const profile = await profilesCol.findOne({ id: a.profileId });
        const result = await resultsCol.findOne({ assessmentId: a.id });
        
        return {
          id: a.id,
          name: profile?.name || 'Unknown',
          email: profile?.email || a.email || 'Unknown',
          companyName: profile?.companyName || 'Unknown',
          completedAt: a.completedAt,
          overallScore: result?.overallScore || 0,
          decision: result?.decision || 'N/A'
        };
      }));
      
      return NextResponse.json({ assessments: enrichedAssessments });
    }

    // Admin: Get single assessment details
    if (path.startsWith('/admin/assessments/') && path.split('/').length === 4) {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const assessmentId = path.split('/')[3];
      
      const assessmentsCol = await getCollection('assessments');
      const profilesCol = await getCollection('profiles');
      const resultsCol = await getCollection('results');
      const answersCol = await getCollection('answers');
      const questionsCol = await getCollection('questions');
      
      const assessment = await assessmentsCol.findOne({ id: assessmentId });
      if (!assessment) {
        return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
      }
      
      const profile = await profilesCol.findOne({ id: assessment.profileId });
      const result = await resultsCol.findOne({ assessmentId });
      const answers = await answersCol.find({ assessmentId }).toArray();
      const questions = await questionsCol.find({ active: true }).toArray();
      
      // Create a map of question IDs to questions
      const questionMap = {};
      questions.forEach(q => { questionMap[q.id] = q; });
      
      // Enrich answers with question details
      const enrichedAnswers = answers.map(a => ({
        ...a,
        question: questionMap[a.questionId]
      }));
      
      return NextResponse.json({
        assessment,
        profile,
        result,
        answers: enrichedAnswers
      });
    }

    // Admin: Get About Us content
    if (path === '/admin/about') {
      try {
        const settingsCol = await getCollection('settings');
        const settings = await settingsCol.findOne({});
        return NextResponse.json({ 
          aboutUs: settings?.aboutUs || {
            companyName: '',
            description: '',
            logoUrl: '',
            businessHours: ''
          }
        });
      } catch (err) {
        console.error('About fetch failed, returning defaults:', err.message);
        return NextResponse.json({
          aboutUs: {
            companyName: '',
            description: '',
            logoUrl: '',
            businessHours: ''
          }
        });
      }
    }

    // Admin: Get Contact Us content
    if (path === '/admin/contact') {
      try {
        const settingsCol = await getCollection('settings');
        const settings = await settingsCol.findOne({});
        return NextResponse.json({ 
          contactUs: settings?.contactUs || {
            email: '',
            phone: '',
            address: '',
            linkedIn: '',
            twitter: ''
          }
        });
      } catch (err) {
        console.error('Contact fetch failed, returning defaults:', err.message);
        return NextResponse.json({
          contactUs: {
            email: '',
            phone: '',
            address: '',
            linkedIn: '',
            twitter: ''
          }
        });
      }
    }

    // Download sample pack PDF
    if (path === '/download-sample-pack') {
      try {
        // Pre-generated minimal PDF content (raw PDF bytes)
        // This avoids any font loading issues
        const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /Resources 4 0 R /MediaBox [0 0 612 792] /Contents 5 0 R >>
endobj
4 0 obj
<< /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >>
endobj
5 0 obj
<< /Length 1800 >>
stream
BT
/F1 18 Tf
150 700 Td
(ERP HEALTH CHECK) Tj
0 -30 Td
(TIER C SAMPLE PACK) Tj
0 -60 Td
/F1 12 Tf
(1. EXECUTIVE SUMMARY) Tj
0 -20 Td
/F1 10 Tf
(Sample Company Inc. - Cloud Readiness Report) Tj
0 -15 Td
(Overall Health Score: 68/100) Tj
0 -30 Td
(RAG Status by Pillar:) Tj
0 -15 Td
(\\267 3 Red Pillars \\(Critical\\)) Tj
0 -15 Td
(\\267 4 Amber Pillars \\(At Risk\\)) Tj
0 -15 Td
(\\267 3 Green Pillars \\(On Track\\)) Tj
0 -40 Td
/F1 12 Tf
(2. TOP 15 RISKS) Tj
0 -20 Td
/F1 10 Tf
(1. No integration error handling - Critical) Tj
0 -15 Td
(2. BOM accuracy below 85% - Critical) Tj
0 -15 Td
(3. MRP exceptions not reviewed - High) Tj
0 -15 Td
(4. Master data governance undefined - High) Tj
0 -15 Td
(5. Customization register missing - High) Tj
0 -40 Td
/F1 12 Tf
(3. QUICK WINS \\(0-30 Days\\)) Tj
0 -20 Td
/F1 10 Tf
(\\267 Document integration points \\(5 days\\)) Tj
0 -15 Td
(\\267 Schedule weekly BOM review \\(1 day\\)) Tj
0 -15 Td
(\\267 Create data quality dashboard \\(10 days\\)) Tj
0 -15 Td
(\\267 Build customization register \\(7 days\\)) Tj
0 -15 Td
(\\267 Define backup procedures \\(3 days\\)) Tj
0 -40 Td
/F1 12 Tf
(4. 90-DAY ROADMAP) Tj
0 -20 Td
/F1 10 Tf
(Phase 1 \\(Week 1-3\\): Fix critical BPMs, document integrations) Tj
0 -15 Td
(Phase 2 \\(Week 4-6\\): Data cleanup sprint, master data fixes) Tj
0 -15 Td
(Phase 3 \\(Week 7-9\\): Integration refactor, upgrade prep) Tj
0 -15 Td
(Phase 4 \\(Week 10-12\\): Testing, UAT, go-live planning) Tj
0 -40 Td
/F1 8 Tf
(Sample assessment report. Full reports include detailed scoring.) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000079 00000 n 
0000000178 00000 n 
0000000287 00000 n 
0000000406 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
2254
%%EOF`;

        const pdfBuffer = Buffer.from(pdfContent, 'utf-8');
        return new NextResponse(pdfBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="Tier-C-Sample-Pack.pdf"',
            'Content-Length': pdfBuffer.length.toString()
          }
        });
      } catch (error) {
        console.error('Sample pack error:', error);
        return NextResponse.json({ error: 'Failed: ' + error.message }, { status: 500 });
      }
    }

    // Admin: Get Pricing
    if (path === '/admin/pricing') {
      const settingsCol = await getCollection('settings');
      const settings = await settingsCol.findOne({});
      return NextResponse.json({ 
        pricing: settings?.pricing || {},
        currency: settings?.currency || 'INR',
        tierC: settings?.tierC || {},
        guidedReviewLink: settings?.guidedReviewLink || '',
        tierCBookingLink: settings?.tierCBookingLink || ''
      });
    }

    // Admin: Get Tier C Leads/Inquiries
    if (path === '/admin/tier-c-leads') {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const tierCLeadsCol = await getCollection('tierc_leads');
      const leads = await tierCLeadsCol.find({}).sort({ createdAt: -1 }).toArray();
      
      return NextResponse.json({ leads });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api', '');

  try {
    const body = await request.json();

    // Create company profile and start assessment (or resume draft by email)
    if (path === '/start-assessment') {
      const { name, email, companyName, role, erp, epicorVersion, timeline } = body;
      
      if (!name || !email || !companyName) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const profilesCol = await getCollection('profiles');
      const assessmentsCol = await getCollection('assessments');

      // Resume latest draft assessment for this email if one exists
      const allDrafts = await assessmentsCol.find({ email: normalizedEmail, status: 'DRAFT' }).toArray();
      const existingDraft = allDrafts.length > 0 ? allDrafts[allDrafts.length - 1] : null;

      if (existingDraft) {
        await profilesCol.updateOne(
          { id: existingDraft.profileId },
          {
            $set: {
              name,
              email: normalizedEmail,
              companyName,
              role,
              erp,
              epicorVersion,
              timeline,
              updatedAt: new Date()
            }
          }
        );

        return NextResponse.json({
          success: true,
          assessmentId: existingDraft.id,
          profileId: existingDraft.profileId,
          resumed: true
        });
      }

      const profileId = uuidv4();
      const assessmentId = uuidv4();

      // Save profile
      await profilesCol.insertOne({
        id: profileId,
        name,
        email: normalizedEmail,
        companyName,
        role,
        erp,
        epicorVersion,
        timeline,
        createdAt: new Date()
      });

      // Create assessment
      await assessmentsCol.insertOne({
        id: assessmentId,
        profileId,
        email: normalizedEmail,
        status: 'DRAFT',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      return NextResponse.json({ 
        success: true, 
        assessmentId,
        profileId,
        resumed: false
      });
    }

    // Save answers
    if (path === '/save-answers') {
      const { assessmentId, answers } = body;
      
      if (!assessmentId || !answers) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }

      const answersCol = await getCollection('answers');
      
      // Delete existing answers for this assessment
      await answersCol.deleteMany({ assessmentId });
      
      // Insert new answers (keep only valid keyed answers)
      const validAnswers = answers
        .filter((answer) => answer?.questionId)
        .map((answer) => ({
          questionId: answer.questionId,
          score: Number.isFinite(Number(answer.score)) ? Number(answer.score) : 0,
          notes: answer.notes || ''
        }));

      const answersWithId = validAnswers.map((answer) => ({
        ...answer,
        id: uuidv4(),
        assessmentId,
        createdAt: new Date()
      }));
      
      if (answersWithId.length > 0) {
        await answersCol.insertMany(answersWithId);
      }

      const assessmentsCol = await getCollection('assessments');
      await assessmentsCol.updateOne(
        { id: assessmentId },
        { $set: { status: 'DRAFT', updatedAt: new Date() } }
      );

      return NextResponse.json({ success: true });
    }

    // Calculate and save results
    if (path === '/calculate-results') {
      const { assessmentId } = body;
      
      if (!assessmentId) {
        return NextResponse.json({ error: 'Missing assessmentId' }, { status: 400 });
      }

      // Get assessment
      const assessmentsCol = await getCollection('assessments');
      const assessment = await assessmentsCol.findOne({ id: assessmentId });
      
      if (!assessment) {
        return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
      }

      // Get answers
      const answersCol = await getCollection('answers');
      const answers = await answersCol.find({ assessmentId }).toArray();

      // Get questions
      const questionsCol = await getCollection('questions');
      const questions = await questionsCol.find({ active: true }).toArray();

      // Get weights
      const settingsCol = await getCollection('settings');
      const settings = await settingsCol.findOne({});
      const weights = settings?.weights || DEFAULT_WEIGHTS;

      // Calculate scores
      const results = calculateScores(answers, questions, weights);

      // Save results
      const resultsCol = await getCollection('results');
      const resultId = uuidv4();
      
      await resultsCol.deleteMany({ assessmentId }); // Remove old results
      await resultsCol.insertOne({
        id: resultId,
        assessmentId,
        ...results,
        createdAt: new Date()
      });

      // Update assessment status
      await assessmentsCol.updateOne(
        { id: assessmentId },
        { $set: { status: 'COMPLETED', completedAt: new Date() } }
      );

      return NextResponse.json({ success: true, results });
    }

    // Admin: Update question
    if (path === '/admin/questions') {
      const question = body;
      const questionsCol = await getCollection('questions');
      
      if (question.id) {
        // Update existing
        await questionsCol.updateOne(
          { id: question.id },
          { $set: { ...question, updatedAt: new Date() } }
        );
      } else {
        // Create new
        question.id = uuidv4();
        question.createdAt = new Date();
        await questionsCol.insertOne(question);
      }

      return NextResponse.json({ success: true, question });
    }

    // Admin: Update settings
    if (path === '/admin/settings') {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const settingsCol = await getCollection('settings');
      await settingsCol.updateOne(
        {},
        { $set: { ...body, updatedAt: new Date() } },
        { upsert: true }
      );

      return NextResponse.json({ success: true });
    }

    // Admin: Update About Us
    if (path === '/admin/about') {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const settingsCol = await getCollection('settings');
      await settingsCol.updateOne(
        {},
        { $set: { aboutUs: body, updatedAt: new Date() } },
        { upsert: true }
      );

      return NextResponse.json({ success: true });
    }

    // Admin: Update Contact Us
    if (path === '/admin/contact') {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const settingsCol = await getCollection('settings');
      await settingsCol.updateOne(
        {},
        { $set: { contactUs: body, updatedAt: new Date() } },
        { upsert: true }
      );

      return NextResponse.json({ success: true });
    }

    // Admin: Update Pricing
    if (path === '/admin/pricing') {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const { pricing, currency, tierC, guidedReviewLink, tierCBookingLink } = body;
      const settingsCol = await getCollection('settings');
      await settingsCol.updateOne(
        {},
        { $set: { pricing, currency, tierC, guidedReviewLink, tierCBookingLink, updatedAt: new Date() } },
        { upsert: true }
      );

      return NextResponse.json({ success: true });
    }

    // Admin: Remove TEST1 question
    if (path === '/admin/remove-test-question') {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      
      const questionsCol = await getCollection('questions');
      const result = await questionsCol.deleteMany({ 
        $or: [
          { qid: 'TEST1' },
          { qid: { $regex: /^TEST/i } },
          { isTest: true }
        ]
      });

      return NextResponse.json({ success: true, deletedCount: result.deletedCount });
    }

    // Submit Tier C lead
    if (path === '/tier-c-lead') {
      const { name, email, companyName, role, erp, epicorVersion, sitesCount, modulesInScope, integrationsCount, customizationLevel, upgradeTimeline, topPains, consent } = body;
      
      if (!name || !email || !companyName || !consent) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }

      const tierCLeadsCol = await getCollection('tierc_leads');
      const leadId = uuidv4();

      await tierCLeadsCol.insertOne({
        id: leadId,
        name,
        email,
        companyName,
        role,
        erp,
        epicorVersion,
        sitesCount,
        modulesInScope,
        integrationsCount,
        customizationLevel,
        upgradeTimeline,
        topPains,
        status: 'NEW',
        createdAt: new Date()
      });

      // TODO: Send email notification when Resend is configured
      console.log('📧 Tier C lead submitted:', email);

      return NextResponse.json({ success: true, leadId });
    }

    // Submit Tier B lead
    if (path === '/tier-b-lead') {
      const { name, email, companyName, role, erp, epicorVersion, timeline, consent } = body;

      if (!name || !email || !companyName || !consent) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }

      const tierBLeadsCol = await getCollection('tierb_leads');
      const leadId = uuidv4();

      await tierBLeadsCol.insertOne({
        id: leadId,
        name,
        email,
        companyName,
        role,
        erp,
        epicorVersion,
        timeline,
        status: 'NEW',
        createdAt: new Date()
      });

      console.log('📧 Tier B lead submitted:', email);
      return NextResponse.json({ success: true, leadId });
    }

    // Sample Pack Request
    if (path === '/sample-request') {
      const { email, type } = body;
      
      const sampleRequestsCol = await getCollection('sample_requests');
      await sampleRequestsCol.insertOne({
        id: uuidv4(),
        email,
        type: type || 'tier-c-sample',
        status: 'REQUESTED',
        createdAt: new Date()
      });

      // Send email
      const { sendSamplePack } = await import('@/lib/email-service');
      const emailResult = await sendSamplePack(email);
      
      if (emailResult.success) {
        return NextResponse.json({ success: true, message: 'Sample pack sent to your email', messageId: emailResult.messageId });
      } else {
        // Still save the request even if email fails
        return NextResponse.json({ success: true, message: 'Sample request saved', emailNote: emailResult.message }, { status: 202 });
      }
    }

    // Admin: Create new question
    if (path === '/admin/questions') {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const {
        qid,
        questionText,
        pillar,
        pillarName,
        gate,
        helpText,
        whyItMatters,
        evidenceToCheck,
        effort,
        fixHint,
        riskText,
        proTip,
        commonMistakes,
        processFlow,
        guide,
        status,
        isTest,
        sortOrder
      } = body;

      if (!qid || !questionText) {
        return NextResponse.json({ error: 'QID and Question Text are required' }, { status: 400 });
      }

      const questionsCol = await getCollection('questions');

      // Check if question with this QID already exists
      const existing = await questionsCol.findOne({ qid });
      if (existing) {
        return NextResponse.json({ error: `Question with QID ${qid} already exists` }, { status: 409 });
      }

      const newQuestion = {
        id: uuidv4(),
        qid,
        text: questionText,
        questionText,
        pillar,
        pillarName,
        gate,
        helpText: helpText || '',
        help: helpText || '',
        whyItMatters: whyItMatters || '',
        evidenceToCheck: evidenceToCheck || '',
        evidence: evidenceToCheck || '',
        effort: effort || 'M',
        fixHint: fixHint || '',
        hint: fixHint || '',
        riskText: riskText || '',
        proTip: proTip || '',
        commonMistakes: commonMistakes || '',
        processFlow: processFlow || '',
        guide: guide || '',
        howToScore: '',
        active: status !== 'INACTIVE',
        isTest: isTest || false,
        sortOrder: sortOrder || 999,
        createdAt: new Date()
      };

      await questionsCol.insertOne(newQuestion);

      return NextResponse.json({ success: true, question: newQuestion });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api', '');

  try {
    // Admin: Delete question
    if (path.startsWith('/admin/questions/')) {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const qid = path.split('/')[3];
      const questionsCol = await getCollection('questions');
      const result = await questionsCol.deleteOne({ qid });

      if (result.deletedCount === 0) {
        return NextResponse.json({ error: 'Question not found' }, { status: 404 });
      }

      return NextResponse.json({ success: true, message: `Question ${qid} deleted` });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api', '');

  try {
    const body = await request.json();

    // Admin: Update question
    if (path.startsWith('/admin/questions/')) {
      if (!verifyAdminPassword(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const qid = path.split('/')[3];
      const {
        questionText,
        pillar,
        pillarName,
        gate,
        helpText,
        whyItMatters,
        evidenceToCheck,
        effort,
        fixHint,
        riskText,
        proTip,
        commonMistakes,
        processFlow,
        guide,
        status,
        isTest,
        sortOrder
      } = body;

      const questionsCol = await getCollection('questions');

      // Find existing question
      const existing = await questionsCol.findOne({ qid });
      if (!existing) {
        return NextResponse.json({ error: 'Question not found' }, { status: 404 });
      }

      // Update the question with consistent field naming
      const updatedQuestion = {
        ...existing,
        text: questionText,
        questionText,
        pillar,
        pillarName,
        gate,
        helpText: helpText || existing.helpText || '',
        help: helpText || existing.help || '',
        whyItMatters: whyItMatters || existing.whyItMatters || '',
        evidenceToCheck: evidenceToCheck || existing.evidenceToCheck || '',
        evidence: evidenceToCheck || existing.evidence || '',
        effort: effort || existing.effort || 'M',
        fixHint: fixHint || existing.fixHint || '',
        hint: fixHint || existing.hint || '',
        riskText: riskText || existing.riskText || '',
        proTip: proTip || existing.proTip || '',
        commonMistakes: commonMistakes || existing.commonMistakes || '',
        processFlow: processFlow || existing.processFlow || '',
        guide: guide || existing.guide || '',
        active: status !== 'INACTIVE',
        isTest: isTest || existing.isTest || false,
        sortOrder: sortOrder !== undefined ? sortOrder : existing.sortOrder || 999,
        updatedAt: new Date()
      };

      await questionsCol.updateOne(
        { qid },
        { $set: updatedQuestion }
      );

      return NextResponse.json({ success: true, question: updatedQuestion });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
