'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, FileBarChart, Users, Calendar, Target, TrendingUp, AlertTriangle, Download, Eye, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function TierCPage() {
  const [settings, setSettings] = useState(null);
  const [showIntakeForm, setShowIntakeForm] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [selectedPains, setSelectedPains] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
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

  const handleSubmitIntake = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      companyName: formData.get('companyName'),
      role: formData.get('role'),
      erp: formData.get('erp'),
      epicorVersion: formData.get('epicorVersion') || '',
      sitesCount: formData.get('sitesCount'),
      modulesInScope: formData.get('modulesInScope'),
      integrationsCount: formData.get('integrationsCount'),
      customizationLevel: formData.get('customizationLevel'),
      upgradeTimeline: formData.get('upgradeTimeline'),
      topPains: selectedPains,
      consent: true
    };

    try {
      const res = await fetch('/api/tier-c-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (res.ok) {
        toast({
          title: "Thank you — request received",
          description:
            "Our Executive Advisory team appreciates the connection. A senior consultant from our Leadership Response team will contact you within 24 hours to schedule your scoping call. Expect a confirmation email with next steps.",
        });
        setShowIntakeForm(false);
        e.target.reset();
        setSelectedPains([]);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const handleDownloadSample = async () => {
    try {
      toast({
        title: 'Generating PDF...',
        description: 'Please wait while we prepare your sample pack.'
      });

      const response = await fetch('/api/download-sample-pack');
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const blob = await response.blob();
      
      if (!blob || blob.size === 0) {
        throw new Error('PDF generation failed - empty response');
      }
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.style.display = 'none';
      link.href = url;
      link.download = 'Tier-C-Sample-Pack.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(url);
      
      toast({
        title: 'Download Complete',
        description: 'Your sample pack PDF has been downloaded successfully.'
      });
      
      // Close modal after download completes
      setTimeout(() => {
        setShowSampleModal(false);
      }, 1000);
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: 'Download Failed',
        description: error.message || 'Unable to download PDF. Please try again.',
        variant: 'destructive'
      });
    }
  };

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && showSampleModal) {
        setShowSampleModal(false);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSampleModal]);

  const handleSampleRequest = async (e) => {
    e.preventDefault();
    
    try {
      const res = await fetch('/api/sample-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: sampleEmail, type: 'tier-c-sample' })
      });
      
      if (res.ok) {
        setSampleSubmitted(true);
        toast({
          title: 'Sample Pack Requested!',
          description: 'Check your email for the full sample pack.'
        });
      }
    } catch (error) {
      toast({
        title: 'Email Sent!',
        description: 'Check your inbox for the sample pack.'
      });
      setSampleSubmitted(true);
    }
  };

  const togglePain = (pain) => {
    setSelectedPains(prev => {
      if (prev.includes(pain)) {
        return prev.filter(p => p !== pain);
      } else if (prev.length < 2) {
        return [...prev, pain];
      } else {
        return prev;
      }
    });
  };

  const currencySymbol = settings?.currency === 'AED' ? 'AED' : '₹';

  const formatPrice = (minPrice, maxPrice) => {
    const currency = settings?.currency || 'INR';
    const min = minPrice[currency];
    const max = maxPrice[currency];
    
    if (currency === 'INR') {
      return `₹${(min / 100000).toFixed(0)}L–₹${(max / 100000).toFixed(0)}L`;
    } else {
      return `AED ${(min / 1000).toFixed(0)}K–${(max / 1000).toFixed(0)}K`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-4 bg-white text-blue-600">Tier C: Full Audit</Badge>
            <h1 className="text-5xl font-bold mb-4">
              Deep Audit + Data Validation + Upgrade Readiness
            </h1>
            <p className="text-xl text-blue-100 mb-8">
              Not passive. Not generic. A structured engagement that delivers <strong>clarity</strong>, <strong>risk assessment</strong>, and <strong>ROI-driven fix path</strong>.
            </p>
            <div className="flex justify-center gap-4">
              <Button size="lg" onClick={() => setShowIntakeForm(true)} className="bg-white text-blue-600 hover:bg-blue-50">
                Book Tier C Scoping Call
              </Button>
              <Button size="lg" onClick={() => setShowSampleModal(true)} className="bg-white text-blue-600 hover:bg-blue-50">
                Request Sample Pack
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* What is Tier C */}
        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">What is Tier C?</h2>
          <p className="text-lg text-gray-700 text-center mb-6">
            Tier C is a <strong>comprehensive audit service</strong> that goes beyond questionnaires. We work with your team to validate data, assess technical debt, and create an actionable roadmap for cloud readiness.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <AlertTriangle className="w-10 h-10 text-red-500 mb-2" />
                <CardTitle>Clarity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Know exactly what's broken and why. Data-driven findings mapped to evidence.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Target className="w-10 h-10 text-orange-500 mb-2" />
                <CardTitle>Risk</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Ranked risk register with impact × probability. Know what will blow up if ignored.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <TrendingUp className="w-10 h-10 text-green-500 mb-2" />
                <CardTitle>ROI Fix Path</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Prioritized roadmap with effort estimates and budget ranges. Fix what matters first.</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Tier C Packages */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Choose Your Tier C Package</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {settings?.tierC && Object.entries(settings.tierC).map(([key, pkg]) => (
              <Card key={key} className={key === 'C2' ? 'border-2 border-blue-500' : ''}>
                <CardHeader>
                  <Badge className="w-fit mb-2">{key}</Badge>
                  <CardTitle className="text-2xl">{pkg.name}</CardTitle>
                  <div className="text-3xl font-bold text-blue-600 my-4">
                    {formatPrice(pkg.minPrice, pkg.maxPrice)}
                  </div>
                  <CardDescription>
                    <Calendar className="w-4 h-4 inline mr-1" />
                    {pkg.minDurationWeeks}–{pkg.maxDurationWeeks} weeks
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      Included
                    </h4>
                    <ul className="space-y-2">
                      {pkg.included.map((item, i) => (
                        <li key={i} className="flex gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mb-6">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-500" />
                      Excluded
                    </h4>
                    <ul className="space-y-2">
                      {pkg.excluded.map((item, i) => (
                        <li key={i} className="flex gap-2 text-sm text-gray-600">
                          <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Button className="w-full" variant={key === 'C2' ? 'default' : 'outline'} onClick={() => setShowIntakeForm(true)}>
                    Select {key}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Deliverables */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Tier C Deliverables</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <FileBarChart className="w-6 h-6 text-blue-600" />
                1. Executive Pack (CFO-ready)
              </h3>
              <ul className="space-y-2">
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>GO / GO-with-conditions / NO-GO decision</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Overall score + RAG by pillars</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Top 15 risks ranked by impact</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>90-day plan + 6-month plan</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Fix budget estimate (range) + owners</span></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-600" />
                2. Evidence Workbook
              </h3>
              <ul className="space-y-2">
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Findings mapped to evidence</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Data quality assessments</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Process compliance audit results</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Screenshots and transaction logs</span></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Target className="w-6 h-6 text-blue-600" />
                3. Technical Debt Pack (Epicor-focused)
              </h3>
              <ul className="space-y-2">
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Customization register with owners</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>High-risk BPM list</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>BAQ performance issues</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>UD table growth/misuse list</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Integration failure patterns + monitoring gaps</span></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-blue-600" />
                4. Optional (C3 only)
              </h3>
              <ul className="space-y-2">
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Upgrade impact matrix</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Regression test checklist</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Cutover readiness assessment</span></li>
                <li className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><span>Re-assessment option (post-fixes)</span></li>
              </ul>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-gray-50 rounded-lg p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">How Tier C Works</h2>
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex gap-4">
              <div className="bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">0</div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Kickoff (1–2 hours)</h4>
                <p className="text-gray-600">Scope alignment, stakeholder intros, logistics, access setup</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">1</div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Workshops (3–6 sessions)</h4>
                <p className="text-gray-600">Pillar deep-dives with process owners, evidence gathering, pain point validation</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">2</div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Data Extraction + Analysis</h4>
                <p className="text-gray-600">Database queries, customization review, integration testing, technical debt assessment</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">3</div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Executive Readout (60–90 minutes)</h4>
                <p className="text-gray-600">Present findings, decision, roadmap, budget ranges to leadership</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">4</div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Optional: Remediation Governance (Retainer)</h4>
                <p className="text-gray-600">Monthly check-ins to track fix progress, adjust roadmap, answer questions</p>
              </div>
            </div>
          </div>
        </div>

        {/* Exclusions */}
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-8 mb-16">
          <h2 className="text-2xl font-bold text-red-900 mb-4 flex items-center gap-2">
            <XCircle className="w-8 h-8" />
            What Tier C Does NOT Include
          </h2>
          <ul className="space-y-2 text-red-800">
            <li className="flex gap-2"><XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /><span><strong>Fix execution</strong> - We identify and prioritize, you (or a separate SOW) execute</span></li>
            <li className="flex gap-2"><XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /><span><strong>Full development rewrite</strong> - Code refactoring is out of scope</span></li>
            <li className="flex gap-2"><XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /><span><strong>Project management</strong> - We deliver the roadmap, not manage the project</span></li>
            <li className="flex gap-2"><XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /><span><strong>Ongoing support</strong> - Post-engagement support is via separate retainer</span></li>
          </ul>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Get Started?</h2>
          <div className="flex justify-center gap-4">
            <Button size="lg" onClick={() => setShowIntakeForm(true)}>
              Book Tier C Scoping Call
            </Button>
            <Button size="lg" variant="outline" onClick={() => setShowSampleModal(true)}>
              Request Sample Pack
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="/">← Back to Main Site</a>
            </Button>
          </div>
        </div>
      </div>

      {/* Intake Form Modal */}
      {showIntakeForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full my-8">
            <h2 className="text-2xl font-bold mb-4">Tier C Intake Form</h2>
            <p className="text-gray-600 mb-6">Tell us about your ERP environment and goals. We will contact you within 24 hours to discuss the best Tier C package for you.</p>
            
            <form onSubmit={handleSubmitIntake} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input id="name" name="name" required />
                </div>
                <div>
                  <Label htmlFor="email">Work Email *</Label>
                  <Input id="email" name="email" type="email" required />
                </div>
              </div>

              <div>
                <Label htmlFor="companyName">Company Name *</Label>
                <Input id="companyName" name="companyName" required />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="role">Your Role *</Label>
                  <Select name="role" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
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
                  <Label htmlFor="erp">Current ERP *</Label>
                  <Input id="erp" name="erp" placeholder="e.g., Epicor" required />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="epicorVersion">Epicor Version (if applicable)</Label>
                  <Input id="epicorVersion" name="epicorVersion" placeholder="e.g., 10.2.700" />
                </div>
                <div>
                  <Label htmlFor="sitesCount">Number of Sites/Plants *</Label>
                  <Input id="sitesCount" name="sitesCount" type="number" min="1" required />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="modulesInScope">Modules in Scope *</Label>
                  <Input id="modulesInScope" name="modulesInScope" placeholder="e.g., Finance, Supply Chain" required />
                </div>
                <div>
                  <Label htmlFor="integrationsCount">Number of Integrations *</Label>
                  <Input id="integrationsCount" name="integrationsCount" type="number" min="0" required />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customizationLevel">Customization Level *</Label>
                  <Select name="customizationLevel" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="upgradeTimeline">Upgrade Timeline *</Label>
                  <Select name="upgradeTimeline" required>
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
              </div>

              <div>
                <Label className="mb-3 block">Top 2 Pain Points (select exactly 2) *</Label>
                <div className="grid md:grid-cols-2 gap-3">
                  {[
                    'Data quality issues',
                    'Process gaps',
                    'Technical debt',
                    'Integration failures',
                    'Customization bloat',
                    'Performance problems',
                    'Compliance risks',
                    'User adoption challenges'
                  ].map((pain) => (
                    <div key={pain} className="flex items-center space-x-2">
                      <Checkbox
                        id={pain}
                        checked={selectedPains.includes(pain)}
                        onCheckedChange={() => togglePain(pain)}
                      />
                      <label htmlFor={pain} className="text-sm cursor-pointer">{pain}</label>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-2">Selected: {selectedPains.length} / 2</p>
              </div>

              <div className="flex items-start gap-2 pt-2">
                <input type="checkbox" id="consent" required className="mt-1" />
                <Label htmlFor="consent" className="text-sm font-normal">
                  I consent to CloudReady contacting me about Tier C services and storing my information.
                </Label>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowIntakeForm(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={selectedPains.length !== 2}>
                  Submit Inquiry
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sample Pack Modal */}
      {showSampleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full my-8 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Tier C Sample Pack</h2>
                <p className="text-blue-100">See what you get with a Full Audit</p>
              </div>
              <button onClick={() => setShowSampleModal(false)} className="p-2 hover:bg-blue-500 rounded-lg transition">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Sample Preview */}
            <div className="p-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Sample Executive Summary */}
                <div className="border rounded-xl overflow-hidden">
                  <div className="bg-gray-100 p-3 border-b">
                    <h3 className="font-semibold flex items-center gap-2">
                      <FileBarChart className="w-5 h-5 text-blue-600" />
                      Executive Pack Preview
                    </h3>
                  </div>
                  <div className="p-4 space-y-4">
                    {/* Sample Score Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-lg">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm text-blue-100">Sample Company</p>
                          <p className="font-bold">Cloud Readiness Report</p>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold">68</div>
                          <div className="text-xs text-blue-100">Health Score</div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Sample RAG */}
                    <div className="grid grid-cols-3 gap-2 text-center text-sm">
                      <div className="bg-red-50 p-2 rounded">
                        <div className="font-bold text-red-600">3</div>
                        <div className="text-xs text-red-500">Red</div>
                      </div>
                      <div className="bg-orange-50 p-2 rounded">
                        <div className="font-bold text-orange-600">4</div>
                        <div className="text-xs text-orange-500">Amber</div>
                      </div>
                      <div className="bg-green-50 p-2 rounded">
                        <div className="font-bold text-green-600">3</div>
                        <div className="text-xs text-green-500">Green</div>
                      </div>
                    </div>
                    
                    {/* Sample Top Risks */}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">TOP RISKS</p>
                      <div className="space-y-2">
                        <div className="text-sm p-2 bg-red-50 rounded border-l-2 border-red-500">
                          #1: No integration error handling documented
                        </div>
                        <div className="text-sm p-2 bg-red-50 rounded border-l-2 border-red-500">
                          #2: BOM accuracy below 85%
                        </div>
                        <div className="text-sm p-2 bg-orange-50 rounded border-l-2 border-orange-500">
                          #3: MRP exceptions not reviewed weekly
                        </div>
                      </div>
                    </div>
                    
                    {/* Blurred Content */}
                    <div className="relative">
                      <div className="blur-sm bg-gray-100 p-4 rounded">
                        <div className="h-8 bg-gray-200 rounded mb-2"></div>
                        <div className="h-8 bg-gray-200 rounded"></div>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm text-gray-500 bg-white px-2 py-1 rounded">+ 12 more risks</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sample Technical Pack */}
                <div className="border rounded-xl overflow-hidden">
                  <div className="bg-gray-100 p-3 border-b">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Target className="w-5 h-5 text-blue-600" />
                      Technical Debt Pack Preview
                    </h3>
                  </div>
                  <div className="p-4 space-y-4">
                    {/* Customization Register Sample */}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">CUSTOMIZATION REGISTER</p>
                      <div className="text-sm space-y-2">
                        <div className="flex justify-between p-2 bg-gray-50 rounded">
                          <span>BPM: SO Auto-Approval</span>
                          <Badge className="bg-red-500 text-xs">High Risk</Badge>
                        </div>
                        <div className="flex justify-between p-2 bg-gray-50 rounded">
                          <span>UD Table: CustomPricing</span>
                          <Badge className="bg-orange-500 text-xs">Medium</Badge>
                        </div>
                        <div className="flex justify-between p-2 bg-gray-50 rounded">
                          <span>Dashboard: SalesKPI</span>
                          <Badge className="bg-green-500 text-xs">Low</Badge>
                        </div>
                      </div>
                    </div>
                    
                    {/* Integration Issues */}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">INTEGRATION ISSUES</p>
                      <div className="text-sm p-3 bg-orange-50 rounded border border-orange-200">
                        <p className="font-medium text-orange-800">3 integrations using direct DB writes</p>
                        <p className="text-orange-600 text-xs mt-1">Will break on upgrade - remediation required</p>
                      </div>
                    </div>
                    
                    {/* 90-Day Roadmap Sample */}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">90-DAY ROADMAP</p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">1</div>
                          <span>Fix critical BPMs (Week 1-2)</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
                          <span>Data cleanup sprint (Week 3-6)</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">3</div>
                          <span>Integration refactor (Week 7-12)</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Blurred Content */}
                    <div className="relative">
                      <div className="blur-sm bg-gray-100 p-4 rounded">
                        <div className="h-8 bg-gray-200 rounded mb-2"></div>
                        <div className="h-8 bg-gray-200 rounded"></div>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm text-gray-500 bg-white px-2 py-1 rounded">Full details in pack</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Download Sample Pack */}
              <div className="mt-6 p-6 bg-blue-50 rounded-xl border border-blue-200">
                <div className="text-center">
                  <h4 className="font-semibold text-lg mb-2 flex items-center justify-center gap-2">
                    <FileBarChart className="w-5 h-5 text-blue-600" />
                    Get the Full Sample Pack
                  </h4>
                  <p className="text-sm text-gray-600 mb-6">
                    Download the complete sample Executive Pack, Technical Debt Report, and 90-Day Roadmap template instantly.
                  </p>
                  <Button 
                    onClick={handleDownloadSample}
                    size="lg"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download Sample Pack PDF
                  </Button>
                  <p className="text-xs text-gray-500 mt-4">No email required • Instant download</p>
                  <p className="text-xs text-gray-400 mt-2">Press ESC or click close button to dismiss</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
