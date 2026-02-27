'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
// Note: All data now comes from MongoDB, no seed fallback

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

import {
  CheckCircle2,
  AlertCircle,
  Shield,
  FileBarChart,
  TrendingUp,
  Users,
  Database,
  Settings as SettingsIcon,
  Zap,
  LineChart,
  Network,
  Lock
} from 'lucide-react';

import PillarInfoPopover from '@/components/PillarInfoPopover';
import QuestionHelpPanel from '@/components/QuestionHelpPanel';
import QuestionGuidanceSections from '@/components/QuestionGuidanceSections';

export default function Home() {
  const router = useRouter();
  const { toast } = useToast();

  // dynamic landing page numbers (defaults kept in case settings/data not loaded)
  const totalQuestions = 25; // TODO: derive from settings or database if needed
  const estimatedTime = '8–12 minutes';

  const [view, setView] = useState('landing'); // landing, leadCapture, assessment, results
  const [settings, setSettings] = useState(null);
  const [aboutUs, setAboutUs] = useState(null);
  const [contactUs, setContactUs] = useState(null);

  const [assessmentId, setAssessmentId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [leadData, setLeadData] = useState({});

  // tooltip flag for framework description on landing page
  const [showMethodTooltip, setShowMethodTooltip] = useState(false);
  const [showTierBModal, setShowTierBModal] = useState(false);

  useEffect(() => {
    // if a query param is present we should jump there (useful for reload/bookmarks)
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    if (v === 'assessment') {
      setView('assessment');
    } else if (v === 'leadCapture') {
      setView('leadCapture');
    }

    loadSettings();
    loadAboutUs();
    loadContactUs();

    // reload settings if admin page makes updates in another tab
    const handler = () => {
      loadSettings();
      loadAboutUs();
      loadContactUs();
    };
    window.addEventListener('settingsUpdated', handler);
    return () => window.removeEventListener('settingsUpdated', handler);
  }, []);

  const loadSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      setSettings(data.settings);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const loadAboutUs = async () => {
    try {
      const res = await fetch('/api/admin/about');
      if (!res.ok) throw new Error('status '+res.status);
      const data = await res.json();
      setAboutUs(data.aboutUs);
    } catch (error) {
      console.error('Error loading about us:', error);
      toast({ title: 'Unable to load content', description: 'Failed to retrieve About Us data', variant: 'destructive' });
    }
  };

  const loadContactUs = async () => {
    try {
      const res = await fetch('/api/admin/contact');
      if (!res.ok) throw new Error('status '+res.status);
      const data = await res.json();
      setContactUs(data.contactUs);
    } catch (error) {
      console.error('Error loading contact us:', error);
      toast({ title: 'Unable to load content', description: 'Failed to retrieve Contact Us information', variant: 'destructive' });
    }
  };

  const loadQuestions = async () => {
    try {
      const res = await fetch('/api/questions');
      if (!res.ok) throw new Error('Failed to load questions: ' + res.status);
      const data = await res.json();
      const questions = data.questions || [];
      
      if (questions.length === 0) {
        toast({
          title: 'No questions found',
          description: 'Please add questions to MongoDB database',
          variant: 'destructive'
        });
      } else {
        console.log('✓ Questions loaded from MongoDB:', questions.length, 'questions');
      }
      
      setQuestions(questions);
      return questions;
    } catch (error) {
      console.error('Error loading questions from DB:', error);
      toast({
        title: 'Database error',
        description: 'Could not connect to MongoDB. Please ensure database is running.',
        variant: 'destructive'
      });
      setQuestions([]);
      return [];
    }
  };

  const getQuestionKey = (question) => question?.id || question?.qid;

  const handleStartAssessment = async (e) => {
    e.preventDefault();
    console.log('handleStartAssessment invoked');

    const formData = new FormData(e.target);
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const companyName = (formData.get('companyName') || '').toString().trim();
    const consent = formData.get('consent');

    // basic client-side validation so user knows what went wrong
    if (!name || !email || !companyName) {
      toast({
        title: 'Missing information',
        description: 'Please complete all required fields before continuing.',
        variant: 'destructive'
      });
      return;
    }

    if (!consent) {
      toast({
        title: 'Consent required',
        description: 'You must agree to data storage before starting.',
        variant: 'destructive'
      });
      return;
    }

    const data = {
      name,
      email,
      companyName,
      role: formData.get('role'),
      erp: formData.get('erp') || '',
      epicorVersion: formData.get('epicorVersion') || '',
      timeline: formData.get('timeline') || ''
    };

    setLeadData(data);

    // immediately transition view so user sees something is happening
    setView('assessment');
    setCurrentQuestionIndex(0);

    try {
      const res = await fetch('/api/start-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Unable to start assessment');
      }

      setAssessmentId(result.assessmentId);
      const loadedQuestions = await loadQuestions();

      if (!loadedQuestions.length) {
        throw new Error('Questions are unavailable right now. Please try again.');
      }

      // we already set view above; questions list will trigger re-render when available

      // Restore previously saved answers when available.
      try {
        const assessmentRes = await fetch(`/api/assessments/${result.assessmentId}`);
        if (!assessmentRes.ok) throw new Error('Failed to load saved answers');

        const assessmentData = await assessmentRes.json();
        const restoredAnswers = (assessmentData.answers || []).reduce((acc, answer) => {
          acc[answer.questionId] = {
            questionId: answer.questionId,
            score: answer.score,
            notes: answer.notes || ''
          };
          return acc;
        }, {});

        setAnswers(restoredAnswers);

        const nextQuestionIndex = loadedQuestions.findIndex((question) => {
          const questionKey = getQuestionKey(question);
          return restoredAnswers[questionKey]?.score === undefined || restoredAnswers[questionKey]?.score === null;
        });

        setCurrentQuestionIndex(nextQuestionIndex === -1 ? Math.max(loadedQuestions.length - 1, 0) : nextQuestionIndex);
      } catch (resumeError) {
        console.error('Error restoring saved answers:', resumeError);
      }
    } catch (error) {
      console.error('Error starting assessment:', error);
      toast({
        title: 'Unable to begin assessment',
        description: error.message || 'Please try again.',
        variant: 'destructive'
      });
      // go back to lead capture so user can correct any problems
      setView('leadCapture');
    }
  };

  // Tier B lead submission from landing page modal
  const handleTierBLeadSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const companyName = (formData.get('companyName') || '').toString().trim();
    const role = formData.get('role');
    const erp = formData.get('erp') || '';
    const epicorVersion = formData.get('epicorVersion') || '';
    const timeline = formData.get('timeline') || '';
    const consent = formData.get('consent');

    if (!name || !email || !companyName) {
      toast({ title: 'Missing information', description: 'Please complete all required fields before continuing.', variant: 'destructive' });
      return;
    }

    if (!consent) {
      toast({ title: 'Consent required', description: 'You must agree to data storage before submitting.', variant: 'destructive' });
      return;
    }

    const data = { name, email, companyName, role, erp, epicorVersion, timeline, consent: true };

    try {
      const res = await fetch('/api/tier-b-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Submission failed');
      }

      toast({
        title: "Thank you — we've received your request",
        description: "Our Executive Advisory team will contact you shortly to arrange a guided review. Expect a confirmation email with next steps."
      });

      setShowTierBModal(false);
      e.target.reset();
    } catch (error) {
      console.error('Tier B lead error:', error);
      toast({ title: 'Submission failed', description: error.message || 'Please try again later.', variant: 'destructive' });
    }
  };

  const handleAnswerChange = (questionId, score, notes = '') => {
    if (!questionId) return;

    setAnswers((prev) => ({
      ...prev,
      [questionId]: { questionId, score: parseInt(score, 10), notes }
    }));
  };

  const saveProgress = async (showSuccess = false) => {
    if (!assessmentId) {
      toast({
        title: 'Save unavailable',
        description: 'Assessment is not started yet.',
        variant: 'destructive'
      });
      return false;
    }

    try {
      const answerList = Object.values(answers);
      const res = await fetch('/api/save-answers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assessmentId, answers: answerList })
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to save draft');
      }

      if (showSuccess) toast({ title: 'Draft saved', description: 'Your progress has been saved.' });

      return true;
    } catch (error) {
      toast({
        title: 'Save failed',
        description: error.message || 'Unable to save draft.',
        variant: 'destructive'
      });
      return false;
    }
  };

  const handleBackToMain = async () => {
    await saveProgress();
    setView('landing');
  };

  const handleSaveDraft = async () => {
    await saveProgress(true);
  };

  const handleNext = async () => {
    await saveProgress();
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      await completeAssessment();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) setCurrentQuestionIndex((prev) => prev - 1);
  };

  const completeAssessment = async () => {
    try {
      console.log('Completing assessment...', { assessmentId });
      
      const res = await fetch('/api/calculate-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assessmentId })
      });

      const data = await res.json();
      console.log('Calculate results response:', data);
      
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      
      if (data.success) {
        console.log('✅ Results calculated successfully:');
        console.log('  - Overall Score:', data.results.overallScore);
        console.log('  - Decision:', data.results.decision);
        console.log('  - Pillar Results:', data.results.pillarResults);
        console.log('  - Top Risks:', data.results.topRisks?.length, 'risks found');
        console.log('  - Quick Wins:', data.results.quickWins?.length, 'quick wins found');
        console.log('  - Roadmap:', data.results.roadmap?.length, 'workstreams found');
        setResults(data.results);
        setView('results');
      } else {
        throw new Error(data.error || 'Failed to calculate results');
      }
    } catch (error) {
      console.error('Error calculating results:', error);
      toast({
        title: 'Unable to complete assessment',
        description: error.message || 'Please try again.',
        variant: 'destructive'
      });
    }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const currentQuestionKey = getQuestionKey(currentQuestion);
  const progress = questions.length > 0 ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;

  // reflect view change in URL so users see navigation and can reload/bookmark
  useEffect(() => {
    if (view === 'assessment') {
      const query = new URLSearchParams();
      query.set('view', 'assessment');
      if (assessmentId) query.set('aid', assessmentId);
      router.replace(`?${query.toString()}`, { shallow: true });
    } else if (view === 'leadCapture') {
      router.replace('/', { shallow: true });
    }
  }, [view, assessmentId, router]);

  const pillarIcons = {
    P1: Shield,
    P2: TrendingUp,
    P3: Database,
    P4: FileBarChart,
    P5: Users,
    P6: SettingsIcon,
    P7: Zap,
    P8: LineChart,
    P9: Network,
    P10: Lock
  };

  const getPillarIcon = (pillar) => {
    const Icon = pillarIcons[pillar] || Shield;
    return <Icon className="w-5 h-5" />;
  };

  // Logo URL (used in footer only)
  const logoUrl =
    'https://customer-assets.emergentagent.com/job_072352fe-c772-4765-8ff4-7c739a98ca12/artifacts/qg81vgym_ChatGPT%20Image%20Feb%208%2C%202026%2C%2001_35_26%20PM.png';

  // =========================
  // LANDING VIEW (FIXED)
  // =========================
  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        {/* Header/Navbar */}
        <header className="bg-white/90 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-12">
              <a href="/" className="flex items-center gap-2">
                <svg
                  className="w-8 h-8 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                  />
                </svg>
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900 text-lg leading-tight">CloudReady</span>
                  <span className="text-xs text-gray-500 leading-tight">ERP Validation</span>
                </div>
              </a>

              <nav className="hidden md:flex items-center gap-4">
                <a href="#how-validation-works" className="text-gray-600 hover:text-blue-600 text-sm font-medium transition">
                  Framework
                </a>
                <a href="#sample-section" className="text-gray-600 hover:text-blue-600 text-sm font-medium transition">
                  Sample
                </a>
                <a href="#pricing-section" className="text-gray-600 hover:text-blue-600 text-sm font-medium transition">
                  Pricing
                </a>
                <a href="/admin" className="text-gray-600 hover:text-blue-600 text-sm font-medium transition">
                  Admin
                </a>
              </nav>

              <Button onClick={() => setView('leadCapture')} size="sm">
                Start ERP Validation
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-4 md:py-6">
          {/* Hero */}
          <div className="grid lg:grid-cols-1 gap-6 lg:gap-10 items-center mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">CloudReady ERP Validation</h1>

              <p className="text-xl md:text-2xl text-gray-700 mb-3">
                Confidently validate your ERP’s readiness for cloud, scale, and digital growth.
              </p>
              <p className="text-base text-gray-600 mb-3">
                A structured executive assessment that confirms capability maturity, benchmarks readiness, and highlights
                high-value opportunities.
              </p>
              <p className="text-sm text-gray-500 mb-3"> </p>

              <div className="flex mb-4">
                <div
                  className="relative inline-block"
                  onMouseEnter={() => setShowMethodTooltip(true)}
                  onMouseLeave={() => setShowMethodTooltip(false)}
                  onClick={() => setShowMethodTooltip(!showMethodTooltip)}
                >
                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full cursor-pointer hover:bg-blue-100 transition">
                    <span className="text-sm font-medium text-blue-700">
                      Proven Validation Framework • 3 Layers • 6 Capability Pillars • 9-Step Executive Assessment
                    </span>
                  </div>

                  {showMethodTooltip && (
                    <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 z-50 w-80 md:w-96 bg-white rounded-xl shadow-xl border border-gray-200 p-4 text-left animate-in fade-in zoom-in-95 duration-200">
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-l border-t border-gray-200 rotate-45" />
                      <div className="relative space-y-4">
                        <div>
                          <h4 className="font-bold text-blue-700 mb-1">3 Layers</h4>
                          <p className="text-sm text-gray-600">Apps, Data, Platform</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-blue-700 mb-1">6 Capability Pillars</h4>
                          <p className="text-sm text-gray-600">Finance, Supply Chain, Operations, Sales, Service, Analytics</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-blue-700 mb-1">9-Step Executive Assessment</h4>
                          <p className="text-sm text-gray-600">Discover to roadmap with benchmarked validation outputs.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div>
                  <Button size="lg" onClick={() => setView('leadCapture')} className="text-lg px-8 py-6">
                    Start ERP Validation
                  </Button>
                  <p className="text-xs text-gray-500 mt-2">Takes {estimatedTime}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Value Proposition */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CheckCircle2 className="w-10 h-10 text-blue-600 mb-2" />
                <CardTitle>ERP Capability Strength Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Executive view of maturity across critical ERP capabilities that enable scale and resilience.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="w-10 h-10 text-blue-600 mb-2" />
                <CardTitle>Readiness & Opportunity Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Identify priority opportunities that strengthen cloud alignment and business agility.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <LineChart className="w-10 h-10 text-blue-600 mb-2" />
                <CardTitle>Value-Focused Roadmap</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Sequenced initiatives prioritized by impact, investment clarity, and readiness.</p>
              </CardContent>
            </Card>
          </div>

          {/* What You Get */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-3xl font-bold text-center mb-4">Executive Deliverables & Templates</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: 'Overall Health Score (0-100)', desc: 'Weighted across 10 manufacturing pillars' },
                { title: 'RAG Status by Pillar', desc: 'Red/Amber/Green for each critical area' },
                { title: 'Top 10 Readiness Opportunities (Ranked)', desc: 'What will fail if you migrate now' },
                { title: 'Top 10 Quick Wins', desc: 'Low effort, high impact fixes (0-30 days)' },
                { title: '90-Day Roadmap', desc: 'Workstreams, owners, and effort levels' },
                { title: 'Executive Summary Output', desc: 'Executive-ready story for leadership review' }
              ].map((x) => (
                <div key={x.title} className="flex gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-1">{x.title}</h3>
                    <p className="text-sm text-gray-600">{x.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Two-column layout for leaders/topics */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div>
              {/* Built for leaders */}
              <section className="mb-8 p-3 rounded-lg border border-gray-200 bg-white">
                <h2 className="text-lg font-semibold mb-2">Built for leaders driving</h2>
                <div className="flex flex-wrap gap-2 text-xs">
                  {[
                    { label: 'ERP Modernization', color: 'bg-blue-100 text-blue-800' },
                    { label: 'Cloud Migration', color: 'bg-green-100 text-green-800' },
                    { label: 'Post-merger Integration', color: 'bg-yellow-100 text-yellow-800' },
                    { label: 'Risk & Compliance', color: 'bg-red-100 text-red-800' }
                  ].map((item) => (
                    <span key={item.label} className={`px-2 py-0.5 rounded-full ${item.color} font-medium`}>
                      {item.label}
                    </span>
                  ))}
                </div>
              </section>

              {/* How it works */}
              <section id="how-validation-works" className="mb-8 scroll-mt-24">
                <h2 className="text-3xl font-bold text-center mb-4">How ERP Validation Works</h2>
                <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
                  {['Answer executive questions', 'Generate scorecard & benchmark', 'Get value-prioritized roadmap'].map((step, idx) => (
                    <Card key={step}>
                      <CardContent className="pt-6">
                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold mb-3">
                          {idx + 1}
                        </div>
                        <p className="font-medium text-gray-900">{step}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            </div>
            <div>
              {/* Outcomes */}
              <section className="mb-8">
                <h2 className="text-3xl font-bold text-center mb-4">Executive Validation Outcomes</h2>
                <div className="grid md:grid-cols-2 gap-3 max-w-5xl mx-auto">
                  {[
                    'ERP Capability Score (0–100)',
                    'Cloud Readiness Index',
                    'Pillar-wise Maturity Benchmark',
                    'Strategic Improvement Opportunities',
                    'Value-Prioritized Roadmap',
                    'Investment vs Impact View',
                    'Executive Summary for Leadership'
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2 p-3 rounded-lg bg-white border border-gray-200">
                      <span className="w-2 h-2 rounded-full bg-blue-600 mt-2" />
                      <span className="text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          {/* Sample */}
          <section id="sample-section" className="mb-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-center mb-2">Executive Sample Scorecard</h2>
            <p className="text-center text-gray-600 mb-4 max-w-2xl mx-auto text-sm">
              Here&apos;s what your scorecard will look like – compact, clear, actionable.
            </p>

            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden max-w-4xl mx-auto">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold">ERP Cloud Readiness Report</h3>
                    <p className="text-blue-100 text-sm">Sample Company Inc.</p>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold">72</div>
                    <div className="text-xs text-blue-100">Health Score</div>
                  </div>
                </div>
              </div>

              <div className="p-4">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-orange-600 mb-1">GO with conditions</div>
                    <p className="text-sm text-orange-700">Address critical items before migration</p>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { n: 3, label: 'Red Pillars', c: 'text-red-500' },
                      { n: 4, label: 'Amber Pillars', c: 'text-orange-500' },
                      { n: 3, label: 'Green Pillars', c: 'text-green-500' }
                    ].map((x) => (
                      <div key={x.label} className="text-center">
                        <div className={`text-2xl font-bold ${x.c}`}>{x.n}</div>
                        <div className="text-xs text-gray-500">{x.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {[
                    { label: 'Process Discipline', val: 81 },
                    { label: 'Data Quality', val: 74 },
                    { label: 'Change Readiness', val: 79 }
                  ].map((x) => (
                    <div key={x.label}>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>{x.label}</span>
                        <span className="font-medium">{x.val}%</span>
                      </div>
                      <Progress value={x.val} className="h-2" />
                    </div>
                  ))}
                </div>

                <div className="mt-8 text-center">
                  <Button onClick={() => setView('leadCapture')}>Start ERP Validation</Button>
                </div>
              </div>
            </div>
          </section>

          {/* Pillars */}
          <section id="pillars" className="mb-8 scroll-mt-24">
            <h2 className="text-3xl font-bold text-center mb-4">10 Manufacturing Pillars</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { id: 'P1', name: 'Process Discipline', icon: Shield },
                { id: 'P2', name: 'Planning Excellence', icon: TrendingUp },
                { id: 'P3', name: 'Inventory Control', icon: Database },
                { id: 'P4', name: 'Finance & Costing', icon: FileBarChart },
                { id: 'P5', name: 'Master Data Quality', icon: Users },
                { id: 'P6', name: 'Shopfloor & Operations', icon: SettingsIcon },
                { id: 'P7', name: 'Technical Readiness', icon: Zap },
                { id: 'P8', name: 'Reporting & Analytics', icon: LineChart },
                { id: 'P9', name: 'Integration Health', icon: Network },
                { id: 'P10', name: 'Security & Controls', icon: Lock }
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <PillarInfoPopover key={pillar.id} pillarId={pillar.id} triggerClassName="w-full">
                    <div className="text-center p-4 bg-white border border-gray-200 rounded-2xl hover:-translate-y-1 transition-all duration-300">
                      <Icon className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                      <p className="text-sm font-medium text-gray-900">{pillar.name}</p>
                    </div>
                  </PillarInfoPopover>
                );
              })}
            </div>
          </section>

          {/* Pricing */}
          <div className="mb-8 scroll-mt-24" id="pricing-section">
            <h2 className="text-3xl font-bold text-center mb-4">Validation Options</h2>
            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              <Card className="border border-blue-200">
                <CardHeader>
                  <CardTitle className="text-2xl">Tier A: Self-Serve</CardTitle>
                  <CardDescription>Complete assessment + full outputs</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-green-600">FREE</span>
                  </div>
                  <ul className="space-y-2 mb-6 text-gray-700 text-sm">
                    <li>• {totalQuestions}-question assessment</li>
                    <li>• All core outputs + gates</li>
                    <li>• Executive 1-pager PDF view</li>
                    <li>• Email summary + CSV export</li>
                  </ul>
                  <Button className="w-full" onClick={() => setView('leadCapture')}>
                    Start ERP Validation
                  </Button>
                </CardContent>
              </Card>

              <Card className="border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-2xl">Tier B: Guided Review</CardTitle>
                  <CardDescription>Expert-led assessment + action plan</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <span className="text-2xl font-bold">Contact us</span>
                  </div>
                  <ul className="space-y-2 mb-6 text-gray-700 text-sm">
                    <li>• Everything in Tier A</li>
                    <li>• Expert-facilitated review session</li>
                    <li>• Custom roadmap workshop</li>
                    <li>• Stakeholder presentation deck</li>
                  </ul>
                  <Button className="w-full" variant="outline" asChild>
                    <a href={settings?.guidedReviewLink || '#'} target="_blank" rel="noopener noreferrer">
                      Select Option
                    </a>
                  </Button>
                </CardContent>
              </Card>

              <Card className="border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-2xl">Tier C: Full Audit</CardTitle>
                  <CardDescription>Deep audit + evidence-backed readiness</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <span className="text-2xl font-bold">
                      {settings?.tierC?.packages ? (settings?.currency === 'AED' ? 'AED 22K–92K' : '₹6L–₹25L') : 'Contact us'}
                    </span>
                  </div>
                  <ul className="space-y-2 mb-6 text-gray-700 text-sm">
                    <li>• Workshops + data validation</li>
                    <li>• Technical debt analysis</li>
                    <li>• Executive + evidence packs</li>
                    <li>• 6-month roadmap + budget estimates</li>
                  </ul>
                  <Button className="w-full" asChild>
                    <a href="/tier-c">Select Option</a>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* FAQ */}
          <section className="py-6 max-w-3xl mx-auto">
            <h2 className="text-2xl font-semibold text-center mb-4">FAQ</h2>
            <div className="space-y-2">
              <details className="p-3 bg-white rounded-lg border border-gray-200">
                <summary className="cursor-pointer font-medium">How long does the assessment take?</summary>
                <p className="mt-2 text-gray-600 text-sm">The {totalQuestions}-question assessment takes {estimatedTime}. You can save progress and return later.</p>
              </details>
              <details className="p-3 bg-white rounded-lg border border-gray-200">
                <summary className="cursor-pointer font-medium">Who should complete this assessment?</summary>
                <p className="mt-2 text-gray-600">CFOs, COOs, IT Heads, or ERP Managers planning cloud migration.</p>
              </details>
              <details className="p-3 bg-white rounded-lg border border-gray-200">
                <summary className="cursor-pointer font-medium">What ERP systems does this support?</summary>
                <p className="mt-2 text-gray-600">Designed for manufacturing ERP platforms including Epicor and similar systems.</p>
              </details>
            </div>
          </section>


          {/* CTA */}
          <section className="mt-10 bg-gray-900 text-white rounded-2xl p-6 text-center max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Validate Your ERP Foundation Before the Next Transformation Step</h2>
            <p className="text-gray-300 mb-6">Confirm readiness. Benchmark maturity. Prioritize value.</p>
            <Button size="lg" onClick={() => setView('leadCapture')}>
              Start ERP Validation
            </Button>
          </section>

          {/* Footer */}
          <footer className="bg-gray-900 text-white mt-12 rounded-2xl overflow-hidden">
            <div className="container mx-auto px-4 py-8">
              <div className="grid md:grid-cols-4 gap-6">
                <div className="md:col-span-2">
                  <div className="flex items-center gap-3 mb-4">
                    <img src={logoUrl} alt="ABR CloudReady Logo" className="h-12 w-auto bg-white rounded-lg p-1" />
                    <div>
                      <span className="font-bold text-xl">CloudReady ERP Validation</span>
                      <span className="text-sm text-gray-400 block">by ABR</span>
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm max-w-md">
                    Comprehensive ERP cloud readiness assessment for manufacturing companies. Know your risks, plan your migration, succeed in the cloud.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-4">Quick Links</h4>
                  <ul className="space-y-2 text-sm text-gray-400">
                    <li>
                      <a href="#pillars" className="hover:text-white transition">
                        10 Pillars
                      </a>
                    </li>
                    <li>
                      <a href="#pricing-section" className="hover:text-white transition">
                        Validation Options
                      </a>
                    </li>
                    <li>
                      <a href="/tier-c" className="hover:text-white transition">
                        Tier C Full Audit
                      </a>
                    </li>
                    <li>
                      <a href="/admin" className="hover:text-white transition">
                        Admin Login
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-4">Contact</h4>
                  {contactUs && (contactUs.email || contactUs.phone) ? (
                    <ul className="space-y-2 text-sm text-gray-400">
                      {contactUs.email && (
                        <li>
                          <a href={`mailto:${contactUs.email}`} className="hover:text-white transition">
                            {contactUs.email}
                          </a>
                        </li>
                      )}
                      {contactUs.phone && (
                        <li>
                          <a href={`tel:${contactUs.phone}`} className="hover:text-white transition">
                            {contactUs.phone}
                          </a>
                        </li>
                      )}
                      {contactUs.address && <li className="whitespace-pre-line">{contactUs.address}</li>}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">Contact details coming soon</p>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
                <p>© {new Date().getFullYear()} ABR CloudReady ERP Validation. All rights reserved.</p>
                <p className="mt-1">3 Layers | 6 Pillars | 9 Steps</p>
              </div>
            </div>
          </footer>
        </main>
      </div>
    );
  }

  // =========================
  // LEAD CAPTURE VIEW
  // =========================
  if (view === 'leadCapture') {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Start Your ERP Cloud Readiness Assessment</CardTitle>
              <CardDescription>This will take approximately 15-20 minutes to complete.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleStartAssessment} className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input id="name" name="name" required />
                </div>
                <div>
                  <Label htmlFor="email">Work Email *</Label>
                  <Input id="email" name="email" type="email" required />
                </div>
                <div>
                  <Label htmlFor="companyName">Company Name *</Label>
                  <Input id="companyName" name="companyName" required />
                </div>
                <div>
                  <Label htmlFor="role">Your Role *</Label>
                  <Select name="role" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CFO">CFO</SelectItem>
                      <SelectItem value="COO">COO</SelectItem>
                      <SelectItem value="IT_HEAD">IT Head</SelectItem>
                      <SelectItem value="ERP_MANAGER">ERP Manager</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="erp">Current ERP System (Optional)</Label>
                  <Input id="erp" name="erp" placeholder="e.g., Epicor, SAP, etc." />
                </div>
                <div>
                  <Label htmlFor="epicorVersion">Epicor Version (Optional)</Label>
                  <Input id="epicorVersion" name="epicorVersion" placeholder="e.g., 10.2.700" />
                </div>
                <div>
                  <Label htmlFor="timeline">Migration Timeline (Optional)</Label>
                  <Select name="timeline">
                    <SelectTrigger>
                      <SelectValue placeholder="Select timeline" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0-3">0-3 months</SelectItem>
                      <SelectItem value="3-6">3-6 months</SelectItem>
                      <SelectItem value="6-12">6-12 months</SelectItem>
                      <SelectItem value="12+">12+ months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-start gap-2 pt-2">
                  <input type="checkbox" id="consent" name="consent" required className="mt-1" />
                  <Label htmlFor="consent" className="text-sm font-normal">
                    I consent to CloudReady storing my assessment data and sending me the results via email.
                  </Label>
                </div>
                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setView('landing')}>
                    Back
                  </Button>
                  <Button type="submit" className="flex-1">
                    Begin Assessment
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // =========================
  // ASSESSMENT VIEW
  // =========================
  if (view === 'assessment') {
    // show loading screen while questions are loading
    if (!questions || questions.length === 0) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardContent className="pt-8 text-center space-y-4">
              <div className="animate-spin w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto" />
              <p className="text-gray-600">Loading assessment questions...</p>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (!currentQuestion) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardContent className="pt-8 text-center">
              <Button onClick={() => setView('landing')}>Return to Home</Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto mb-8">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              <span className="text-gray-600">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-[320px_minmax(0,760px)_320px] gap-6 lg:gap-8 justify-center">
            <div className="order-2 lg:order-1">
              <div className="sticky top-8">
                <QuestionHelpPanel questionId={currentQuestion.qid} question={currentQuestion} />
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-blue-600">{currentQuestion.qid}</span>
                    <span className="text-sm text-gray-500">|</span>
                    <span className="text-sm text-gray-600 flex items-center gap-1">
                      {getPillarIcon(currentQuestion.pillar)}
                      Pillar {currentQuestion.pillar}
                    </span>
                    {currentQuestion.gate && (
                      <>
                        <span className="text-sm text-gray-500">|</span>
                        <span className="text-sm text-gray-600">Gate {currentQuestion.gate}</span>
                      </>
                    )}
                  </div>
                  <CardTitle className="text-xl">{currentQuestion.text}</CardTitle>
                  {currentQuestion.whyItMatters && (
                    <CardDescription className="mt-2">
                      <strong>Why it matters:</strong> {currentQuestion.whyItMatters}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="space-y-6">
                  <div>
                    <Label className="text-base mb-3 block">Select Score (0-4) *</Label>
                    <Select
                      value={answers[currentQuestionKey]?.score?.toString() || ''}
                      onValueChange={(value) => handleAnswerChange(currentQuestionKey, value, answers[currentQuestionKey]?.notes)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose your score" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">0 - Not in place / Major issues</SelectItem>
                        <SelectItem value="1">1 - Partially defined / Frequent problems</SelectItem>
                        <SelectItem value="2">2 - Defined but inconsistent</SelectItem>
                        <SelectItem value="3">3 - Working well / Minor gaps</SelectItem>
                        <SelectItem value="4">4 - Excellent / Best practice</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      placeholder="Add any context or details..."
                      value={answers[currentQuestionKey]?.notes || ''}
                      onChange={(e) =>
                        handleAnswerChange(currentQuestionKey, answers[currentQuestionKey]?.score || 0, e.target.value)
                      }
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={handlePrevious} disabled={currentQuestionIndex === 0}>
                      Previous
                    </Button>

                    <Button onClick={handleSaveDraft} variant="outline" className="flex-1">
                      Save Draft
                    </Button>

                    <Button
                      onClick={handleNext}
                      disabled={answers[currentQuestionKey]?.score === undefined || answers[currentQuestionKey]?.score === null}
                      className="flex-1"
                    >
                      {currentQuestionIndex === questions.length - 1 ? 'Complete Assessment' : 'Next'}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="text-center mt-4 text-sm text-gray-600">
                {Object.keys(answers).length} of {questions.length} questions answered
              </div>

              <div className="mt-4 flex justify-center">
                <Button type="button" variant="ghost" onClick={handleBackToMain}>
                  Back to Main Page
                </Button>
              </div>
            </div>

            <div className="order-3">
              <div className="sticky top-8">
                <QuestionGuidanceSections questionId={currentQuestion.qid} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================
  // RESULTS VIEW
  // =========================
  if (view === 'results' && results) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2">Your ERP Cloud Readiness Results</h1>
            <p className="text-gray-600">Assessment completed for {leadData.companyName}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
              <CardHeader>
                <CardTitle className="text-white">Overall Health Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-6xl font-bold mb-2">{results.overallScore}/100</div>
                <p className="text-blue-100">Weighted across 10 manufacturing pillars</p>
              </CardContent>
            </Card>

            <Card
              className={`bg-gradient-to-br ${
                results.decision === 'GO'
                  ? 'from-green-500 to-green-600'
                  : results.decision === 'NO-GO'
                  ? 'from-red-500 to-red-600'
                  : 'from-orange-500 to-orange-600'
              } text-white`}
            >
              <CardHeader>
                <CardTitle className="text-white">Cloud Migration Decision</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold mb-2">{results.decision}</div>
                <p className="opacity-90">
                  {results.decision === 'GO' && 'Your ERP is ready for cloud migration'}
                  {results.decision === 'NO-GO' && 'Critical gaps must be addressed first'}
                  {results.decision === 'GO with conditions' && 'Proceed with caution and address key risks'}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Cloud Gates Status</CardTitle>
              <CardDescription>5 critical gate assessments for cloud readiness</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(results.gateResults).map(([gate, data]) => (
                  <div key={gate} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex-1">
                      <div className="font-medium">
                        {gate}: {data.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        Average Score: {data.avgScore} | {data.questions} questions
                      </div>
                    </div>
                    <div
                      className={`px-4 py-2 rounded font-semibold ${
                        data.status === 'PASS'
                          ? 'bg-green-100 text-green-700'
                          : data.status === 'FAIL'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {data.status}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Pillar Health (RAG Status)</CardTitle>
              <CardDescription>Red/Amber/Green assessment across 10 pillars with percentage scores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(results.pillarResults).map(([pillar, data]) => {
                  const pillarNames = {
                    P1: 'Process Discipline',
                    P2: 'Planning Excellence',
                    P3: 'Inventory Control',
                    P4: 'Finance & Costing',
                    P5: 'Master Data Quality',
                    P6: 'Shopfloor & Operations',
                    P7: 'Technical Readiness',
                    P8: 'Reporting & Analytics',
                    P9: 'Integration Health',
                    P10: 'Security & Controls'
                  };

                  return (
                    <div key={pillar} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getPillarIcon(pillar)}
                          <span className="font-medium">
                            {pillar}: {pillarNames[pillar]}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">{Math.round(data.percentage)}%</span>
                          <span
                            className={`text-xs px-2 py-1 rounded font-semibold ${
                              data.rag === 'Green'
                                ? 'bg-green-100 text-green-700'
                                : data.rag === 'Amber'
                                ? 'bg-orange-100 text-orange-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {data.rag}
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
                        <div
                          className={`h-full flex items-center px-3 text-white text-sm font-medium transition-all ${
                            data.rag === 'Green'
                              ? 'bg-green-500'
                              : data.rag === 'Amber'
                              ? 'bg-orange-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${data.percentage}%` }}
                        >
                          {data.percentage >= 15 && `${Math.round(data.percentage)}%`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Top 10 Risks</CardTitle>
              <CardDescription>Critical issues that will derail cloud migration</CardDescription>
            </CardHeader>
            <CardContent>
              {!results.topRisks || results.topRisks.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-green-500" />
                  <p>No critical risks identified - your system is well-prepared for cloud migration!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {results.topRisks.map((risk, index) => (
                    <div key={risk.questionId} className="border-l-4 border-red-500 pl-4 py-2">
                      <div className="flex items-start justify-between mb-1">
                        <div className="font-medium">
                          #{index + 1}: {risk.qid} - {risk.text}
                        </div>
                        <span className="text-sm text-gray-600 whitespace-nowrap ml-4">Risk: {risk.riskScore.toFixed(1)}</span>
                      </div>
                      <div className="text-sm text-red-600 mb-1">
                        <AlertCircle className="w-4 h-4 inline mr-1" />
                        {risk.riskText}
                      </div>
                      <div className="text-sm text-green-700 bg-green-50 p-2 rounded">
                        <strong>Fix:</strong> {risk.fixHint}{' '}
                        <span className="text-xs text-gray-600">(Effort: {risk.effort})</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {results.quickWins?.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Top Quick Wins (0-30 days)</CardTitle>
                <CardDescription>Low effort, high impact fixes you can start immediately</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.quickWins.map((win) => (
                    <div key={win.questionId} className="flex items-start gap-3 p-3 bg-green-50 rounded">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                      <div className="flex-1">
                        <div className="font-medium">
                          {win.qid}: {win.text}
                        </div>
                        <div className="text-sm text-green-700 mt-1">{win.fixHint}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>90-Day Roadmap</CardTitle>
              <CardDescription>Prioritized workstreams with owners and effort levels</CardDescription>
            </CardHeader>
            <CardContent>
              {!results.roadmap || results.roadmap.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <TrendingUp className="w-12 h-12 mx-auto mb-2 text-blue-500" />
                  <p>No specific roadmap needed - your system is ready for cloud migration!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {results.roadmap.map((stream, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-lg">{stream.name}</h3>
                        <div className="flex gap-2">
                          <span className="text-sm px-3 py-1 bg-blue-100 text-blue-700 rounded">Owner: {stream.owner}</span>
                          <span className="text-sm px-3 py-1 bg-gray-100 text-gray-700 rounded">Effort: {stream.effort}</span>
                        </div>
                      </div>
                      <ul className="space-y-2">
                        {stream.items.map((item, i) => (
                          <li key={i} className="flex gap-2 text-sm">
                            <span className="text-gray-400">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-center gap-4 mb-8">
            <Button size="lg" onClick={() => window.print()}>
              Download Executive 1-Pager PDF
            </Button>
            <Button size="lg" variant="outline">
              Export to CSV
            </Button>
            <Button size="lg" variant="outline" onClick={() => setView('landing')}>
              Start New Assessment
            </Button>
          </div>

          <div className="text-center text-sm text-gray-600 mb-4">
            <p>A detailed summary has been sent to {leadData.email}</p>
            <p className="mt-2">Assessment ID: {assessmentId}</p>
          </div>
        </div>
      </div>
    );
  }

  return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
}