'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  BarChart3,
  Users,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Lock,
  Save,
  Eye,
  Building,
  Phone,
  Mail,
  Globe,
  DollarSign,
  Settings,
  Trash2,
  FileText,
  Calendar,
  Plus,
  RotateCw,
  Edit2,
  Database
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Dashboard data
  const [stats, setStats] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [tierCLeads, setTierCLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);

  // Settings data
  const [aboutUs, setAboutUs] = useState({
    companyName: '',
    description: '',
    logoUrl: '',
    businessHours: ''
  });
  const [contactUs, setContactUs] = useState({
    email: '',
    phone: '',
    address: '',
    linkedIn: '',
    twitter: ''
  });
  const [pricing, setPricing] = useState({
    tierA: { INR: 0, AED: 0 },
    tierB: { INR: 150000, AED: 5500 }
  });
  const [currency, setCurrency] = useState('INR');
  const [guidedReviewLink, setGuidedReviewLink] = useState('');
  const [tierCBookingLink, setTierCBookingLink] = useState('');
  const [tierC, setTierC] = useState({});
  const [tierCJson, setTierCJson] = useState('{}');
  const [tierCJsonError, setTierCJsonError] = useState('');
  const [loadedTierCJson, setLoadedTierCJson] = useState('{}');

  // Questions Management
  const [questions, setQuestions] = useState([]);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    qid: '',
    questionText: '',
    pillar: '',
    pillarName: '',
    gate: '',
    helpText: '',
    whyItMatters: '',
    evidenceToCheck: '',
    effort: 'M',
    fixHint: '',
    riskText: '',
    proTip: '',
    commonMistakes: '',
    processFlow: '',
    guide: '',
    status: 'ACTIVE',
    isTest: false,
    sortOrder: 0
  });

  const { toast } = useToast();

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch('/api/admin/verify', {
        headers: { 'x-admin-password': password }
      });
      const data = await res.json();

      if (data.valid) {
        setIsAuthenticated(true);
        setAdminPassword(password);
        loadAllData(password);
        toast({ title: 'Welcome', description: 'Successfully logged in' });
      } else {
        toast({ title: 'Error', description: 'Invalid password', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Login failed', variant: 'destructive' });
    }

    setIsLoading(false);
  };

  // Load all admin data
  const loadAllData = async (pwd) => {
    if (!pwd) {
      toast({ title: 'Error', description: 'Not authenticated', variant: 'destructive' });
      return;
    }
    toast({ title: 'Loading', description: 'Refreshing all data from MongoDB...' });
    await Promise.all([loadStats(pwd), loadAssessments(pwd), loadTierCLeads(pwd), loadAboutUs(), loadContactUs(), loadPricing(), loadQuestions()]);
    toast({ title: 'Success', description: 'Data refreshed from MongoDB' });
  };

  // Load dashboard stats
  const loadStats = async (pwd) => {
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { 'x-admin-password': pwd }
      });
      const data = await res.json();
      setStats(data.stats);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  // Load assessments list
  const loadAssessments = async (pwd) => {
    try {
      const res = await fetch('/api/admin/assessments', {
        headers: { 'x-admin-password': pwd }
      });
      const data = await res.json();
      setAssessments(data.assessments || []);
    } catch (error) {
      console.error('Error loading assessments:', error);
    }
  };

  // Load Tier C leads
  const loadTierCLeads = async (pwd) => {
    try {
      const res = await fetch('/api/admin/tier-c-leads', {
        headers: { 'x-admin-password': pwd }
      });
      const data = await res.json();
      setTierCLeads(data.leads || []);
    } catch (error) {
      console.error('Error loading Tier C leads:', error);
    }
  };

  // Load assessment details
  const loadAssessmentDetails = async (assessmentId) => {
    try {
      const res = await fetch(`/api/admin/assessments/${assessmentId}`, {
        headers: { 'x-admin-password': adminPassword }
      });
      const data = await res.json();
      setSelectedAssessment(data);
    } catch (error) {
      console.error('Error loading assessment details:', error);
    }
  };

  // Load About Us
  const loadAboutUs = async () => {
    try {
      const res = await fetch('/api/admin/about');
      const data = await res.json();
      if (data.aboutUs) setAboutUs(data.aboutUs);
    } catch (error) {
      console.error('Error loading about us:', error);
    }
  };

  // Load Contact Us
  const loadContactUs = async () => {
    try {
      const res = await fetch('/api/admin/contact');
      const data = await res.json();
      if (data.contactUs) setContactUs(data.contactUs);
    } catch (error) {
      console.error('Error loading contact us:', error);
    }
  };

  // Load Pricing
  const loadPricing = async () => {
    try {
      const res = await fetch('/api/admin/pricing');
      const data = await res.json();
      if (data.pricing) setPricing(data.pricing);
      if (data.currency) setCurrency(data.currency);
      if (data.guidedReviewLink) setGuidedReviewLink(data.guidedReviewLink);
      if (data.tierCBookingLink) setTierCBookingLink(data.tierCBookingLink);

      const tierCData = data.tierC || {};
      setTierC(tierCData);
      const formattedTierC = JSON.stringify(tierCData, null, 2);
      setTierCJson(formattedTierC);
      setLoadedTierCJson(formattedTierC);
      setTierCJsonError('');
    } catch (error) {
      console.error('Error loading pricing:', error);
    }
  };

  const handleTierCJsonChange = (value) => {
    setTierCJson(value);
    try {
      const parsed = JSON.parse(value || '{}');
      setTierC(parsed || {});
      setTierCJsonError('');
    } catch (error) {
      setTierCJsonError('Invalid JSON. Fix formatting before saving.');
    }
  };

  const handleFormatTierCJson = () => {
    try {
      const parsed = JSON.parse(tierCJson || '{}');
      const formatted = JSON.stringify(parsed, null, 2);
      setTierC(parsed || {});
      setTierCJson(formatted);
      setTierCJsonError('');
    } catch (error) {
      setTierCJsonError('Invalid JSON. Fix formatting before saving.');
    }
  };

  const handleResetTierCJson = () => {
    setTierCJson(loadedTierCJson);
    setTierC(JSON.parse(loadedTierCJson || '{}'));
    setTierCJsonError('');
  };

  // Save About Us
  const saveAboutUs = async () => {
    try {
      const res = await fetch('/api/admin/about', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': adminPassword
        },
        body: JSON.stringify(aboutUs)
      });

      if (res.ok) {
        toast({ title: 'Success', description: 'About Us saved successfully' });
        window.dispatchEvent(new CustomEvent('settingsUpdated'));
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save About Us', variant: 'destructive' });
    }
  };

  // Save Contact Us
  const saveContactUs = async () => {
    try {
      const res = await fetch('/api/admin/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': adminPassword
        },
        body: JSON.stringify(contactUs)
      });

      if (res.ok) {
        toast({ title: 'Success', description: 'Contact Us saved successfully' });
        window.dispatchEvent(new CustomEvent('settingsUpdated'));
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save Contact Us', variant: 'destructive' });
    }
  };

  // Save Pricing
  const savePricing = async () => {
    if (tierCJsonError) {
      toast({ title: 'Update failed', description: 'Invalid JSON. Fix formatting before saving.', variant: 'destructive' });
      return;
    }

    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': adminPassword
        },
        body: JSON.stringify({
          pricing,
          currency,
          tierC,
          guidedReviewLink,
          tierCBookingLink
        })
      });

      if (res.ok) {
        setLoadedTierCJson(JSON.stringify(tierC, null, 2));
        toast({ title: 'Pricing updated' });
        window.dispatchEvent(new CustomEvent('settingsUpdated'));
      } else {
        toast({ title: 'Update failed', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Update failed', variant: 'destructive' });
    }
  };

  // Remove TEST1 question
  const removeTestQuestion = async () => {
    try {
      const res = await fetch('/api/admin/remove-test-question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': adminPassword
        },
        body: JSON.stringify({})
      });

      const data = await res.json();
      if (res.ok) {
        toast({
          title: 'Success',
          description: `Removed ${data.deletedCount} test question(s)`
        });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to remove test questions', variant: 'destructive' });
    }
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const ragBadgeClass = (rag) => {
    if (rag === 'Green') return 'bg-green-600 text-white';
    if (rag === 'Amber') return 'bg-orange-600 text-white';
    return 'bg-red-600 text-white';
  };

  const ragBarClass = (rag) => {
    if (rag === 'Green') return 'bg-emerald-500';
    if (rag === 'Amber') return 'bg-amber-500';
    return 'bg-red-500';
  };

  // Question Management Functions
  const loadQuestions = async () => {
    try {
      const res = await fetch('/api/questions');
      const data = await res.json();
      setQuestions(data.questions || []);
    } catch (error) {
      console.error('Error loading questions:', error);
      toast({ title: 'Error', description: 'Failed to load questions', variant: 'destructive' });
    }
  };

  const handleEditQuestion = (question) => {
    setEditingQuestion(question);
    setQuestionForm({
      qid: question.qid || '',
      questionText: question.questionText || '',
      pillar: question.pillar || '',
      pillarName: question.pillarName || '',
      gate: question.gate || '',
      helpText: question.helpText || '',
      whyItMatters: question.whyItMatters || '',
      evidenceToCheck: question.evidenceToCheck || '',
      effort: question.effort || 'M',
      fixHint: question.fixHint || '',
      riskText: question.riskText || '',
      proTip: question.proTip || '',
      commonMistakes: question.commonMistakes || '',
      processFlow: question.processFlow || '',
      guide: question.guide || '',
      status: question.status || 'ACTIVE',
      isTest: question.isTest || false,
      sortOrder: question.sortOrder || 0
    });
    setShowQuestionForm(true);
  };

  const handleDeleteQuestion = async (qid) => {
    if (!window.confirm(`Delete question ${qid}? This cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/admin/questions/${qid}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': adminPassword }
      });

      const data = await res.json();
      if (res.ok) {
        toast({ title: 'Success', description: `Question ${qid} deleted` });
        loadQuestions();
      } else {
        toast({ title: 'Error', description: data.error || 'Failed to delete', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete question', variant: 'destructive' });
    }
  };

  const handleSaveQuestion = async () => {
    if (!questionForm.qid || !questionForm.questionText) {
      toast({ title: 'Error', description: 'QID and Question Text are required', variant: 'destructive' });
      return;
    }

    try {
      const method = editingQuestion ? 'PUT' : 'POST';
      const url = editingQuestion ? `/api/admin/questions/${editingQuestion.qid}` : '/api/admin/questions';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': adminPassword
        },
        body: JSON.stringify({
          ...questionForm,
          effort: questionForm.effort || 'M',
          status: questionForm.status || 'ACTIVE'
        })
      });

      const data = await res.json();
      if (res.ok) {
        toast({ title: 'Success', description: editingQuestion ? 'Question updated' : 'Question created' });
        setShowQuestionForm(false);
        setEditingQuestion(null);
        setQuestionForm({
          qid: '',
          questionText: '',
          pillar: '',
          pillarName: '',
          gate: '',
          helpText: '',
          whyItMatters: '',
          evidenceToCheck: '',
          effort: 'M',
          fixHint: '',
          riskText: '',
          proTip: '',
          commonMistakes: '',
          processFlow: '',
          guide: '',
          status: 'ACTIVE',
          isTest: false,
          sortOrder: 0
        });
        loadQuestions();
      } else {
        toast({ title: 'Error', description: data.error || 'Failed to save', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save question', variant: 'destructive' });
    }
  };

  const handleReseedQuestions = async () => {
    if (!window.confirm('This will replace all questions with the v2 defaults. Continue?')) return;

    try {
      const res = await fetch('/api/admin/reseed-questions', {
        method: 'POST',
        headers: { 
          'x-admin-password': adminPassword,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      });

      const data = await res.json();
      if (res.ok) {
        toast({ title: 'Success', description: `${data.count} questions reloaded` });
        loadQuestions();
      } else {
        toast({ title: 'Error', description: data.error || 'Failed to reseed', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to reseed questions', variant: 'destructive' });
    }
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Lock className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">Admin Dashboard</CardTitle>
            <CardDescription>Enter your admin password to continue</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Verifying...' : 'Login'}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <Button variant="link" asChild>
                <a href="/">← Back to Main Site</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Assessment Detail View
  if (selectedAssessment) {
    const { assessment, profile, result, answers } = selectedAssessment;

    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-6">
            <Button variant="outline" onClick={() => setSelectedAssessment(null)}>
              ← Back to Assessments
            </Button>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Profile Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  User Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <strong>Name:</strong> {profile?.name || 'N/A'}
                </div>
                <div>
                  <strong>Email:</strong> {profile?.email || 'N/A'}
                </div>
                <div>
                  <strong>Company:</strong> {profile?.companyName || 'N/A'}
                </div>
                <div>
                  <strong>Role:</strong> {profile?.role || 'N/A'}
                </div>
                <div>
                  <strong>ERP:</strong> {profile?.erp || 'N/A'}
                </div>
                <div>
                  <strong>Epicor Version:</strong> {profile?.epicorVersion || 'N/A'}
                </div>
                <div>
                  <strong>Timeline:</strong> {profile?.timeline || 'N/A'}
                </div>
                <div>
                  <strong>Completed:</strong> {formatDate(assessment?.completedAt)}
                </div>
              </CardContent>
            </Card>

            {/* Score Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Score Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-6">
                  <div className="text-6xl font-bold text-blue-600 mb-2">{result?.overallScore || 0}</div>
                  <div className="text-gray-500">Overall Health Score</div>
                </div>
                <div
                  className={`text-center p-4 rounded-lg ${
                    result?.decision === 'GO'
                      ? 'bg-green-100 text-green-700'
                      : result?.decision === 'NO-GO'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-orange-100 text-orange-700'
                  }`}
                >
                  <div className="text-2xl font-bold">{result?.decision || 'N/A'}</div>
                  <div className="text-sm">Cloud Migration Decision</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Pillar Results */}
          {result?.pillarResults && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Pillar Breakdown</CardTitle>
                <CardDescription>Each pillar shows percentage + RAG with a visual progress bar.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(result.pillarResults).map(([pillar, data]) => {
                    const percentage = Math.max(0, Math.min(100, Math.round(data?.percentage ?? 0)));
                    const rag = data?.rag || 'Amber';

                    return (
                      <div
                        key={pillar}
                        className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/70"
                      >
                        <div className="w-14 font-semibold text-slate-900">{pillar}</div>

                        {/* ✅ Progress Bar */}
                        <div className="flex-1">
                          <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${ragBarClass(rag)}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>

                        <div className="w-16 text-right font-semibold text-slate-900">{percentage}%</div>

                        <Badge className={ragBadgeClass(rag)}>{rag}</Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Gate Results */}
          {result?.gateResults && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Cloud Gates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(result.gateResults).map(([gate, data]) => (
                    <div key={gate} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div>
                        <div className="font-medium">
                          {gate}: {data.name}
                        </div>
                        <div className="text-sm text-gray-500">Avg: {data.avgScore}</div>
                      </div>
                      <Badge
                        className={
                          data.status === 'PASS'
                            ? 'bg-green-500 text-white'
                            : data.status === 'FAIL'
                            ? 'bg-red-500 text-white'
                            : 'bg-orange-500 text-white'
                        }
                      >
                        {data.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Top Risks */}
          {result?.topRisks && result.topRisks.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Top Risks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.topRisks.slice(0, 10).map((risk, idx) => (
                    <div key={idx} className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                      <div className="font-medium">
                        #{idx + 1}: {risk.qid} - {risk.text}
                      </div>
                      <div className="text-sm text-red-600 mt-1">{risk.riskText}</div>
                      <div className="text-sm text-green-600 mt-1">
                        <strong>Fix:</strong> {risk.fixHint}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Wins */}
          {result?.quickWins && result.quickWins.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Quick Wins</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.quickWins.map((win, idx) => (
                    <div key={idx} className="p-3 bg-green-50 rounded border-l-4 border-green-500">
                      <div className="font-medium">
                        {win.qid}: {win.text}
                      </div>
                      <div className="text-sm text-green-700 mt-1">{win.fixHint}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  // Main Dashboard
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-gray-600">Manage your CloudReady ERP Scorecard</p>
          </div>
          <Button variant="outline" asChild>
            <a href="/">← Back to Site</a>
          </Button>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <div className="flex justify-between items-center">
            <TabsList className="grid grid-cols-7 w-full max-w-5xl">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="assessments">Assessments</TabsTrigger>
              <TabsTrigger value="tierc">Tier C Leads</TabsTrigger>
              <TabsTrigger value="questions">Questions</TabsTrigger>
              <TabsTrigger value="pricing">Pricing</TabsTrigger>
              <TabsTrigger value="about">About Us</TabsTrigger>
              <TabsTrigger value="contact">Contact</TabsTrigger>
            </TabsList>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => loadAllData(adminPassword)}
            >
              🔄 Refresh Data
            </Button>
          </div>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            {/* Database Status */}
            <Card className="mb-8 bg-blue-50 border-blue-200">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-blue-600" />
                  <span className="text-sm text-blue-800">
                    <strong>MongoDB Database</strong> - All data loaded from localhost:27017 ✓
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Stats Cards */}
            <div className="grid md:grid-cols-5 gap-6 mb-8">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">Total Assessments</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats?.totalAssessments || 0}</div>
                  <p className="text-xs text-gray-500 mt-1">{stats?.completedAssessments || 0} completed</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">Average Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">{stats?.avgScore || 0}</div>
                  <p className="text-xs text-gray-500 mt-1">out of 100</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">Completion Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{stats?.completionRate || 0}%</div>
                  <p className="text-xs text-gray-500 mt-1">assessments completed</p>
                </CardContent>
              </Card>

              <Card className="bg-blue-50 border-blue-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-blue-700">Tier C Inquiries</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">{tierCLeads.length}</div>
                  <p className="text-xs text-blue-500 mt-1">potential clients</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">Decision Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-green-600">GO</span>
                      <span className="font-semibold">{stats?.decisions?.GO || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-orange-600">Conditional</span>
                      <span className="font-semibold">{stats?.decisions?.['GO with conditions'] || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-red-600">NO-GO</span>
                      <span className="font-semibold">{stats?.decisions?.['NO-GO'] || 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Button variant="destructive" onClick={removeTestQuestion}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Remove TEST Questions
                  </Button>
                  <Button variant="outline" onClick={() => loadAllData(adminPassword)}>
                    Refresh Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assessments Tab */}
          <TabsContent value="assessments">
            <Card>
              <CardHeader>
                <CardTitle>Completed Assessments</CardTitle>
                <CardDescription>{assessments.length} assessments found</CardDescription>
              </CardHeader>
              <CardContent>
                {assessments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No completed assessments yet</div>
                ) : (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Company</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Score</TableHead>
                          <TableHead>Decision</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {assessments.map((a) => (
                          <TableRow key={a.id}>
                            <TableCell className="font-medium">{a.name}</TableCell>
                            <TableCell>{a.email}</TableCell>
                            <TableCell>{a.companyName}</TableCell>
                            <TableCell>{formatDate(a.completedAt)}</TableCell>
                            <TableCell>
                              <span className="font-semibold text-blue-600">{a.overallScore}</span>
                            </TableCell>
                            <TableCell>
                              <Badge
                                className={
                                  a.decision === 'GO'
                                    ? 'bg-green-500 text-white'
                                    : a.decision === 'NO-GO'
                                    ? 'bg-red-500 text-white'
                                    : 'bg-orange-500 text-white'
                                }
                              >
                                {a.decision}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button size="sm" variant="outline" onClick={() => loadAssessmentDetails(a.id)}>
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tier C Leads Tab */}
          <TabsContent value="tierc">
            {selectedLead ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Tier C Inquiry Details
                      </CardTitle>
                      <CardDescription>Submitted {formatDate(selectedLead.createdAt)}</CardDescription>
                    </div>
                    <Button variant="outline" onClick={() => setSelectedLead(null)}>
                      ← Back to List
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg border-b pb-2">Contact Information</h3>
                      <div>
                        <strong>Name:</strong> {selectedLead.name}
                      </div>
                      <div>
                        <strong>Email:</strong>{' '}
                        <a href={`mailto:${selectedLead.email}`} className="text-blue-600 hover:underline">
                          {selectedLead.email}
                        </a>
                      </div>
                      <div>
                        <strong>Company:</strong> {selectedLead.companyName}
                      </div>
                      <div>
                        <strong>Role:</strong> {selectedLead.role}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg border-b pb-2">ERP Environment</h3>
                      <div>
                        <strong>Current ERP:</strong> {selectedLead.erp}
                      </div>
                      {selectedLead.epicorVersion && (
                        <div>
                          <strong>Epicor Version:</strong> {selectedLead.epicorVersion}
                        </div>
                      )}
                      <div>
                        <strong>Sites/Plants:</strong> {selectedLead.sitesCount}
                      </div>
                      <div>
                        <strong>Modules in Scope:</strong> {selectedLead.modulesInScope}
                      </div>
                      <div>
                        <strong>Integrations:</strong> {selectedLead.integrationsCount}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg border-b pb-2">Project Details</h3>
                      <div>
                        <strong>Customization Level:</strong>
                        <Badge
                          className={
                            selectedLead.customizationLevel === 'HIGH'
                              ? 'bg-red-500 ml-2 text-white'
                              : selectedLead.customizationLevel === 'MEDIUM'
                              ? 'bg-orange-500 ml-2 text-white'
                              : 'bg-green-500 ml-2 text-white'
                          }
                        >
                          {selectedLead.customizationLevel}
                        </Badge>
                      </div>
                      <div>
                        <strong>Upgrade Timeline:</strong> {selectedLead.upgradeTimeline} months
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg border-b pb-2">Top Pain Points</h3>
                      {selectedLead.topPains && selectedLead.topPains.length > 0 ? (
                        <ul className="space-y-2">
                          {selectedLead.topPains.map((pain, idx) => (
                            <li key={idx} className="flex items-center gap-2">
                              <AlertCircle className="w-4 h-4 text-red-500" />
                              {pain}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-gray-500">No pain points specified</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t flex gap-4">
                    <Button asChild>
                      <a
                        href={`mailto:${selectedLead.email}?subject=Re: Tier C Inquiry from ${selectedLead.companyName}`}
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Reply via Email
                      </a>
                    </Button>
                    <Button variant="outline" asChild>
                      <a href={`tel:${selectedLead.phone || ''}`}>
                        <Phone className="w-4 h-4 mr-2" />
                        Call
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Tier C Inquiries
                  </CardTitle>
                  <CardDescription>{tierCLeads.length} inquiry(ies) received</CardDescription>
                </CardHeader>
                <CardContent>
                  {tierCLeads.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No Tier C inquiries yet</p>
                      <p className="text-sm mt-2">When someone fills the Tier C intake form, it will appear here.</p>
                    </div>
                  ) : (
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Company</TableHead>
                            <TableHead>ERP</TableHead>
                            <TableHead>Customization</TableHead>
                            <TableHead>Timeline</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {tierCLeads.map((lead) => (
                            <TableRow key={lead.id || lead._id}>
                              <TableCell>
                                <div className="font-medium">{lead.name}</div>
                                <div className="text-sm text-gray-500">{lead.email}</div>
                              </TableCell>
                              <TableCell>{lead.companyName}</TableCell>
                              <TableCell>{lead.erp}</TableCell>
                              <TableCell>
                                <Badge
                                  className={
                                    lead.customizationLevel === 'HIGH'
                                      ? 'bg-red-500 text-white'
                                      : lead.customizationLevel === 'MEDIUM'
                                      ? 'bg-orange-500 text-white'
                                      : 'bg-green-500 text-white'
                                  }
                                >
                                  {lead.customizationLevel}
                                </Badge>
                              </TableCell>
                              <TableCell>{lead.upgradeTimeline}</TableCell>
                              <TableCell>{formatDate(lead.createdAt)}</TableCell>
                              <TableCell className="text-right">
                                <Button size="sm" variant="outline" onClick={() => setSelectedLead(lead)}>
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Pricing Tab */}
          <TabsContent value="pricing">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Pricing Configuration
                  </CardTitle>
                  <CardDescription>Set prices for Tier A, B, and C</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label>Default Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INR">INR (₹)</SelectItem>
                        <SelectItem value="AED">AED</SelectItem>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Badge className="bg-green-500 text-white">Tier A</Badge>
                      Self-Serve (Set to 0 for FREE)
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Price in INR (₹)</Label>
                        <Input
                          type="number"
                          value={pricing.tierA?.INR || 0}
                          onChange={(e) =>
                            setPricing((prev) => ({
                              ...prev,
                              tierA: { ...prev.tierA, INR: parseInt(e.target.value) || 0 }
                            }))
                          }
                        />
                      </div>
                      <div>
                        <Label>Price in AED</Label>
                        <Input
                          type="number"
                          value={pricing.tierA?.AED || 0}
                          onChange={(e) =>
                            setPricing((prev) => ({
                              ...prev,
                              tierA: { ...prev.tierA, AED: parseInt(e.target.value) || 0 }
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Badge>Tier B</Badge>
                      Guided Review
                    </h3>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <Label>Price in INR (₹)</Label>
                        <Input
                          type="number"
                          value={pricing.tierB?.INR || 150000}
                          onChange={(e) =>
                            setPricing((prev) => ({
                              ...prev,
                              tierB: { ...prev.tierB, INR: parseInt(e.target.value) || 0 }
                            }))
                          }
                        />
                      </div>
                      <div>
                        <Label>Price in AED</Label>
                        <Input
                          type="number"
                          value={pricing.tierB?.AED || 5500}
                          onChange={(e) =>
                            setPricing((prev) => ({
                              ...prev,
                              tierB: { ...prev.tierB, AED: parseInt(e.target.value) || 0 }
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Booking Link (Calendly/etc)</Label>
                      <Input
                        type="url"
                        value={guidedReviewLink}
                        onChange={(e) => setGuidedReviewLink(e.target.value)}
                        placeholder="https://calendly.com/yourcompany/guided-review"
                      />
                    </div>
                  </div>

                  <div className="border rounded-lg p-4 space-y-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Badge className="bg-blue-500 text-white">Tier C</Badge>
                      Tier C Deep Assessment
                    </h3>
                    <p className="text-sm text-gray-600">
                      Configure Tier C pricing and booking link shown to executives for deeper validation.
                    </p>

                    <div>
                      <Label>Tier C Booking Link</Label>
                      <Input
                        type="text"
                        value={tierCBookingLink}
                        onChange={(e) => setTierCBookingLink(e.target.value)}
                        placeholder="https://calendly.com/..."
                      />
                    </div>

                    <div>
                      <Label>Tier C Configuration (JSON)</Label>
                      <Textarea
                        rows={10}
                        value={tierCJson}
                        onChange={(e) => handleTierCJsonChange(e.target.value)}
                        className="font-mono text-sm"
                      />
                      {tierCJsonError && <p className="text-sm text-red-600 mt-2">{tierCJsonError}</p>}
                      <div className="flex gap-2 mt-3">
                        <Button type="button" variant="outline" size="sm" onClick={handleFormatTierCJson}>
                          Format JSON
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={handleResetTierCJson}>
                          Reset to Loaded
                        </Button>
                      </div>
                    </div>

                    <div className="rounded-md border bg-gray-50 p-3">
                      <p className="text-sm text-gray-700">
                        Tier C keys: <span className="font-semibold">{Object.keys(tierC || {}).length}</span>
                      </p>
                    </div>
                  </div>

                  <Button onClick={savePricing}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Pricing
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* About Us Tab */}
          <TabsContent value="about">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  About Us
                </CardTitle>
                <CardDescription>Company information displayed on the website</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={aboutUs.companyName}
                    onChange={(e) => setAboutUs((prev) => ({ ...prev, companyName: e.target.value }))}
                    placeholder="Your Company Name"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={aboutUs.description}
                    onChange={(e) => setAboutUs((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description about your company..."
                    rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor="logoUrl">Logo URL</Label>
                  <Input
                    id="logoUrl"
                    value={aboutUs.logoUrl}
                    onChange={(e) => setAboutUs((prev) => ({ ...prev, logoUrl: e.target.value }))}
                    placeholder="https://yoursite.com/logo.png"
                  />
                </div>
                <div>
                  <Label htmlFor="businessHours">Business Hours</Label>
                  <Input
                    id="businessHours"
                    value={aboutUs.businessHours}
                    onChange={(e) => setAboutUs((prev) => ({ ...prev, businessHours: e.target.value }))}
                    placeholder="Mon-Fri: 9AM - 6PM IST"
                  />
                </div>
                <Button onClick={saveAboutUs}>
                  <Save className="w-4 h-4 mr-2" />
                  Save About Us
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Tab */}
          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  Contact Us
                </CardTitle>
                <CardDescription>Contact information displayed on the website</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <Input
                      id="email"
                      type="email"
                      value={contactUs.email}
                      onChange={(e) => setContactUs((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="contact@yourcompany.com"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <Input
                      id="phone"
                      value={contactUs.phone}
                      onChange={(e) => setContactUs((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="+91 1234567890"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="address">Address / Location</Label>
                  <Textarea
                    id="address"
                    value={contactUs.address}
                    onChange={(e) => setContactUs((prev) => ({ ...prev, address: e.target.value }))}
                    placeholder="123 Business Street, City, Country"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="linkedIn">LinkedIn URL</Label>
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-gray-500" />
                      <Input
                        id="linkedIn"
                        value={contactUs.linkedIn}
                        onChange={(e) => setContactUs((prev) => ({ ...prev, linkedIn: e.target.value }))}
                        placeholder="https://linkedin.com/company/..."
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="twitter">Twitter URL</Label>
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-gray-500" />
                      <Input
                        id="twitter"
                        value={contactUs.twitter}
                        onChange={(e) => setContactUs((prev) => ({ ...prev, twitter: e.target.value }))}
                        placeholder="https://twitter.com/..."
                      />
                    </div>
                  </div>
                </div>
                <Button onClick={saveContactUs}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Contact Us
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Questions Management Tab */}
          <TabsContent value="questions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Manage Questions from MongoDB</CardTitle>
                <CardDescription>All questions are stored in MongoDB database ✓ - Create, edit, and manage assessment questions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Actions Bar */}
                <div className="flex gap-2 flex-wrap">
                  <Button onClick={() => { setShowQuestionForm(true); setEditingQuestion(null); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    New Question
                  </Button>
                </div>

                {/* Questions Table */}
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead>QID</TableHead>
                        <TableHead>Question</TableHead>
                        <TableHead>Pillar</TableHead>
                        <TableHead>Gate</TableHead>
                        <TableHead>Effort</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {questions.map((q) => (
                        <TableRow key={q._id || q.qid}>
                          <TableCell className="font-mono text-sm">{q.qid}</TableCell>
                          <TableCell className="max-w-xs text-sm truncate">{q.questionText}</TableCell>
                          <TableCell>{q.pillarName || q.pillar}</TableCell>
                          <TableCell>{q.gate}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 text-xs rounded ${q.effort === 'L' ? 'bg-green-100 text-green-800' : q.effort === 'M' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                              {q.effort || 'N/A'}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 text-xs rounded ${q.status === 'ACTIVE' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                              {q.status || 'ACTIVE'}
                            </span>
                          </TableCell>
                          <TableCell className="space-x-2">
                            <Button size="sm" variant="ghost" onClick={() => handleEditQuestion(q)}>
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" className="text-red-600" onClick={() => handleDeleteQuestion(q._id || q.qid)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {questions.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>No questions found. Click "New Question" to add one or "Reseed v2 Questions" to load defaults.</p>
                  </div>
                )}
                <p className="text-sm text-gray-600 bg-blue-50 p-3 rounded border border-blue-200">
                  📊 <strong>{questions.length} questions</strong> loaded from MongoDB database
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Question Form Dialog */}
          <Dialog open={showQuestionForm} onOpenChange={setShowQuestionForm}>
            <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingQuestion ? 'Edit Question' : 'Create New Question'}</DialogTitle>
                <DialogDescription>
                  {editingQuestion ? `Editing question ${editingQuestion.qid}` : 'Add a new question to the assessment'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="qid">Question ID (QID)</Label>
                    <Input
                      id="qid"
                      value={questionForm.qid}
                      onChange={(e) => setQuestionForm({ ...questionForm, qid: e.target.value.toUpperCase() })}
                      placeholder="Q41"
                      disabled={editingQuestion ? true : false}
                    />
                  </div>
                  <div>
                    <Label htmlFor="pillar">Pillar</Label>
                    <Input
                      id="pillar"
                      value={questionForm.pillar}
                      onChange={(e) => setQuestionForm({ ...questionForm, pillar: e.target.value.toUpperCase() })}
                      placeholder="P1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pillarName">Pillar Name</Label>
                    <Input
                      id="pillarName"
                      value={questionForm.pillarName}
                      onChange={(e) => setQuestionForm({ ...questionForm, pillarName: e.target.value })}
                      placeholder="Sales"
                    />
                  </div>
                  <div>
                    <Label htmlFor="gate">Gate</Label>
                    <Input
                      id="gate"
                      value={questionForm.gate}
                      onChange={(e) => setQuestionForm({ ...questionForm, gate: e.target.value.toUpperCase() })}
                      placeholder="G1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="questionText">Question Text *</Label>
                  <Textarea
                    id="questionText"
                    value={questionForm.questionText}
                    onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                    placeholder="What is the question?"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="effort">Effort Level</Label>
                    <Select value={questionForm.effort} onValueChange={(val) => setQuestionForm({ ...questionForm, effort: val })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="L">Low</SelectItem>
                        <SelectItem value="M">Medium</SelectItem>
                        <SelectItem value="H">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select value={questionForm.status} onValueChange={(val) => setQuestionForm({ ...questionForm, status: val })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="INACTIVE">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="helpText">Help Text</Label>
                  <Textarea
                    id="helpText"
                    value={questionForm.helpText}
                    onChange={(e) => setQuestionForm({ ...questionForm, helpText: e.target.value })}
                    placeholder="How to check this..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="helpText">Why It Matters</Label>
                  <Textarea
                    id="whyItMatters"
                    value={questionForm.whyItMatters}
                    onChange={(e) => setQuestionForm({ ...questionForm, whyItMatters: e.target.value })}
                    placeholder="Why is this important..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="evidenceToCheck">Evidence to Check</Label>
                  <Textarea
                    id="evidenceToCheck"
                    value={questionForm.evidenceToCheck}
                    onChange={(e) => setQuestionForm({ ...questionForm, evidenceToCheck: e.target.value })}
                    placeholder="What evidence should be checked..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="fixHint">Fix Hint</Label>
                  <Textarea
                    id="fixHint"
                    value={questionForm.fixHint}
                    onChange={(e) => setQuestionForm({ ...questionForm, fixHint: e.target.value })}
                    placeholder="How to fix this..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="riskText">Risk Text</Label>
                  <Textarea
                    id="riskText"
                    value={questionForm.riskText}
                    onChange={(e) => setQuestionForm({ ...questionForm, riskText: e.target.value })}
                    placeholder="Description of the risk..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="proTip">Pro Tip (Optional)</Label>
                  <Textarea
                    id="proTip"
                    value={questionForm.proTip}
                    onChange={(e) => setQuestionForm({ ...questionForm, proTip: e.target.value })}
                    placeholder="Pro tip related to this question..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="commonMistakes">Common Mistakes (Optional)</Label>
                  <Textarea
                    id="commonMistakes"
                    value={questionForm.commonMistakes}
                    onChange={(e) => setQuestionForm({ ...questionForm, commonMistakes: e.target.value })}
                    placeholder="Common mistakes people make..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="processFlow">Process Flow (Optional)</Label>
                  <Textarea
                    id="processFlow"
                    value={questionForm.processFlow}
                    onChange={(e) => setQuestionForm({ ...questionForm, processFlow: e.target.value })}
                    placeholder="Description of the process flow..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="guide">Implementation Guide (Optional)</Label>
                  <Textarea
                    id="guide"
                    value={questionForm.guide}
                    onChange={(e) => setQuestionForm({ ...questionForm, guide: e.target.value })}
                    placeholder="Step-by-step implementation guide..."
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="sortOrder">Sort Order</Label>
                    <Input
                      id="sortOrder"
                      type="number"
                      value={questionForm.sortOrder}
                      onChange={(e) => setQuestionForm({ ...questionForm, sortOrder: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button onClick={handleSaveQuestion}>
                    <Save className="w-4 h-4 mr-2" />
                    {editingQuestion ? 'Update Question' : 'Create Question'}
                  </Button>
                  <Button variant="outline" onClick={() => setShowQuestionForm(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </Tabs>
      </div>
    </div>
  );
}