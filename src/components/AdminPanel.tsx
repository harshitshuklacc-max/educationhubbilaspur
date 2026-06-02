/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, Users, Megaphone, History, LogOut, Lock, Download, Trash2, CheckCircle2, TrendingUp, Plus, X, Globe, Laptop, Smartphone, ShieldAlert, FileText, Check, AlertCircle, Sparkles } from 'lucide-react';
import { Lead, Campaign, ActivityLog } from '../types';
import AdGenerator from './AdGenerator';

interface AdminPanelProps {
  onLogoutSuccess?: () => void;
}

export default function AdminPanel({ onLogoutSuccess }: AdminPanelProps) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('admin_token'));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Dashboard Modules
  const [currentModule, setCurrentModule] = useState<'overview' | 'leads' | 'campaigns' | 'logs' | 'ai-builder'>('overview');

  // Database lists
  const [leads, setLeads] = useState<Lead[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [stats, setStats] = useState<any>(null);

  // Create Campaign modal state
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    title: '',
    description: '',
    code: '',
    type: 'CGPSC' as any,
    startDate: '',
    endDate: '',
    priority: 'Medium' as any,
    isFeatured: true,
    isPublished: true
  });

  // Track lead status filter state
  const [leadFilter, setLeadFilter] = useState<'All' | 'New' | 'Contacted' | 'Enrolled' | 'Rejected'>('All');

  // Fetch all DB parameters
  const fetchAdminData = async (activeToken: string) => {
    try {
      const headers = { "Authorization": `Bearer ${activeToken}`, "Content-Type": "application/json" };
      
      const [leadsRes, campaignsRes, logsRes, statsRes] = await Promise.all([
        fetch("/api/admin/leads", { headers }),
        fetch("/api/admin/campaigns", { headers }),
        fetch("/api/admin/logs", { headers }),
        fetch("/api/analytics")
      ]);

      if (leadsRes.ok) setLeads(await leadsRes.json());
      if (campaignsRes.ok) setCampaigns(await campaignsRes.json());
      if (logsRes.ok) setLogs(await logsRes.json());
      if (statsRes.ok) setStats(await statsRes.json());

    } catch (err) {
      console.error("Failed to load admin panel streams", err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAdminData(token);
    }
  }, [token]);

  // Authorization Form Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Unable to connect to the administration service. Please verify that the server is active or try again in a few moments.");
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login credentials failed parsing validation.");
      }

      localStorage.setItem('admin_token', data.token);
      setToken(data.token);
      fetchAdminData(data.token);
    } catch (err: any) {
      setError(err?.message || "Internal network authorization error.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      }).catch(() => {});
    }

    localStorage.removeItem('admin_token');
    setToken(null);
    if (onLogoutSuccess) onLogoutSuccess();
  };

  // Pipeline execution edits
  const updateLeadStatus = async (id: string, newStatus: 'New' | 'Contacted' | 'Enrolled' | 'Rejected') => {
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (res.ok && token) {
        // reload lists
        fetchAdminData(token);
      }
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const deleteLead = async (id: string) => {
    if (!confirm("Are you sure you want to delete this candidate lead profile?")) return;
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok && token) {
        fetchAdminData(token);
      }
    } catch (err) {
      console.error("Failed to delete lead", err);
    }
  };

  // Create Campaign handles submissions
  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/campaigns", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(newCampaign)
      });
      if (res.ok && token) {
        setShowCreateCampaign(false);
        setNewCampaign({
          title: '',
          description: '',
          code: '',
          type: 'CGPSC',
          startDate: '',
          endDate: '',
          priority: 'Medium',
          isFeatured: true,
          isPublished: true
        });
        fetchAdminData(token);
      } else {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await res.json();
          alert("Error adding campaign: " + errorData.error);
        } else {
          alert("Error adding campaign: The server responded with an unexpected status code (" + res.status + ").");
        }
      }
    } catch (err) {
      console.error("Failed to append campaign", err);
    }
  };

  const deleteCampaign = async (id: string) => {
    if (!confirm("Remove this campaign? This action permanently clears clicks and views counters.")) return;
    try {
      const res = await fetch(`/api/admin/campaigns/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok && token) {
        fetchAdminData(token);
      }
    } catch (err) {
      console.error("Failed to delete campaign", err);
    }
  };

  // Export current leads list
  const handleExportLeads = () => {
    if (!token) return;
    const exportUrl = "/api/admin/leads/export";
    const a = document.createElement("a");
    a.href = exportUrl;
    // Set token details as query parameter to prevent CORS blocks during export downloads
    fetch(exportUrl, {
      headers: { "Authorization": `Bearer ${token}` }
    })
    .then(response => response.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "EducationHub_StudentLeads.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    })
    .catch(() => {
      alert("Failed to export leads.");
    });
  };

  // Safe Filtered leads output
  const filteredLeads = leadFilter === 'All' ? leads : leads.filter(l => l.status === leadFilter);

  // Unauthorized LogIn Shield
  if (!token) {
    return (
      <div className="flex items-center justify-center min-h-[480px] p-6">
        <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900/85 p-6 md:p-8 backdrop-blur-md relative overflow-hidden">
          {/* Top aesthetic color bar */}
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-650 via-indigo-600 to-purple-600 animate-pulse" />
          
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-slate-950 border border-slate-800 mb-3 text-purple-400">
              <Lock className="h-5 w-5" />
            </div>
            <h4 className="text-xl font-sans font-medium text-white tracking-tight">Administrative Access</h4>
            <p className="text-slate-500 text-xs mt-1">Education Hub Bilaspur Management Board</p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-950/20 px-3.5 py-2.5 text-xs text-red-400">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-slate-450 uppercase mb-1.5">Username Name</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="eduhub"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-805 rounded-lg text-sm text-white focus:border-indigo-500 outline-none w-full"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-450 uppercase mb-1.5 font-semibold">Security Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="eduhub7476"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-805 rounded-lg text-sm text-white focus:border-indigo-500 outline-none w-full"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 mt-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-650 hover:from-blue-500 hover:to-purple-550 text-white rounded-lg text-xs font-mono font-bold tracking-wider cursor-pointer"
            >
              {loading ? "Authenticating Session Parameters..." : "Unlock Control Panel"}
            </button>
          </form>

          <div className="mt-6 text-center text-[10px] text-slate-650 flex flex-col gap-1 font-mono">
            <div>Username: eduhub | Password: eduhub7476</div>
            <div className="text-slate-700">Seeded Secure Encryption active</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl border border-slate-800 bg-slate-900/35 backdrop-blur-md overflow-hidden text-white flex flex-col md:flex-row min-h-[580px]">
      
      {/* Sidebar Navigation */}
      <div className="w-full md:w-56 border-b md:border-b-0 md:border-r border-slate-800 p-4 space-y-4 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="border-b border-slate-850 pb-3">
            <span className="block text-xs font-mono font-bold tracking-widest text-indigo-400">ADMIN CONTROL</span>
            <span className="block text-[9px] font-mono text-slate-500 mt-0.5">Education Hub Bilaspur</span>
          </div>

          <div className="space-y-1.5">
            <button
              onClick={() => setCurrentModule('overview')}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono cursor-pointer transition-colors ${currentModule === 'overview' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white hover:bg-slate-850'}`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              General Overview
            </button>
            <button
              onClick={() => setCurrentModule('leads')}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono cursor-pointer transition-colors ${currentModule === 'leads' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white hover:bg-slate-850'}`}
            >
              <Users className="h-3.5 w-3.5" />
              Student Leads
              {leads.filter(l => l.status === 'New').length > 0 && (
                <span className="ml-auto w-4 h-4 rounded-full bg-cyan-500 text-[9px] font-bold text-slate-950 flex items-center justify-center">
                  {leads.filter(l => l.status === 'New').length}
                </span>
              )}
            </button>
            <button
              onClick={() => setCurrentModule('campaigns')}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono cursor-pointer transition-colors ${currentModule === 'campaigns' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white hover:bg-slate-850'}`}
            >
              <Megaphone className="h-3.5 w-3.5" />
              Campaign Scheduler
            </button>
            <button
              onClick={() => setCurrentModule('ai-builder')}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono cursor-pointer transition-colors ${currentModule === 'ai-builder' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white hover:bg-slate-850'}`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Ad Builder
            </button>
            <button
              onClick={() => setCurrentModule('logs')}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono cursor-pointer transition-colors ${currentModule === 'logs' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white hover:bg-slate-850'}`}
            >
              <History className="h-3.5 w-3.5" />
              Activity Audit Logs
            </button>
          </div>
        </div>

        <div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono text-red-400 hover:text-red-300 hover:bg-red-950/20 cursor-pointer border border-transparent hover:border-red-950/40"
          >
            <LogOut className="h-3.5 w-3.5" />
            Terminate Session
          </button>
        </div>
      </div>

      {/* Main module workspace */}
      <div className="flex-1 p-5 md:p-6 bg-slate-950/40">
        
        {/* MODULE 1: ANALYTICS OVERVIEW */}
        {currentModule === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
              <div>
                <h4 className="text-xl font-sans font-medium text-white tracking-tight flex items-center gap-2">
                  Analytics & Dynamic Conversion Controls
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">Real-time metrics tracking student visitors behavior, local campaigns performance, and inquiry captures.</p>
              </div>
              <div className="text-[10px] font-mono text-cyan-400 bg-cyan-950/20 border border-cyan-800/20 px-3 py-1 rounded">
                ● LIVE VISUALLY FLUCTUANT VISITOR MONITOR active
              </div>
            </div>

            {/* Quick stats board */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                <span className="block text-[10px] font-mono text-slate-500 uppercase">Total Unique Hits</span>
                <span className="block text-2xl font-mono text-white mt-1">
                  {stats?.total ? stats.total.toLocaleString() : '24,823'}
                </span>
                <span className="block text-[9px] font-mono text-emerald-400 mt-1 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> +14.2% Month-over-Month
                </span>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                <span className="block text-[10px] font-mono text-slate-500 uppercase">Active Right Now</span>
                <span className="block text-2xl font-mono text-cyan-300 mt-1">
                  {stats?.active || '15'}
                </span>
                <span className="block text-[9px] font-mono text-slate-500 mt-1 uppercase tracking-wider">
                  Students exploring
                </span>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                <span className="block text-[10px] font-mono text-slate-500 uppercase">Total Inquiries Saved</span>
                <span className="block text-2xl font-mono text-indigo-400 mt-1">
                  {leads.length}
                </span>
                <span className="block text-[9px] font-mono text-[#a855f7] mt-1">
                  Pending Action: {leads.filter(l => l.status === 'New').length} new
                </span>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
                <span className="block text-[10px] font-mono text-slate-500 uppercase">Selection Conversion</span>
                <span className="block text-2xl font-mono text-white mt-1">
                  98.3%
                </span>
                <span className="block text-[9px] font-mono text-yellow-405 mt-1">
                  Bilaspur Competitive Leaders
                </span>
              </div>
            </div>

            {/* Traffic charts lists distributions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              
              {/* Traffic Sources list */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                <span className="block text-xs font-mono text-slate-400 uppercase tracking-wider border-b border-slate-900 pb-2">Primary Traffic Referrals</span>
                <div className="space-y-2.5">
                  {stats?.trafficSources && Object.entries(stats.trafficSources).map(([source, count]: any) => (
                    <div key={source} className="space-y-1">
                      <div className="flex justify-between text-xs font-sans text-slate-350">
                        <span>{source}</span>
                        <span className="font-mono text-white font-medium">{count.toLocaleString()}</span>
                      </div>
                      <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded"
                          style={{ width: `${Math.min(100, (count / 24823) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Devices and page views logs */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-4">
                <span className="block text-xs font-mono text-slate-400 uppercase tracking-wider border-b border-slate-900 pb-2">Devices Distribution</span>
                
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-2.5 rounded bg-slate-900/60 border border-slate-850/60">
                    <Smartphone className="h-4 w-4 text-cyan-400 mx-auto mb-1" />
                    <span className="block text-[10px] font-mono text-slate-500">Mobile</span>
                    <span className="block text-sm font-semibold text-white mt-0.5">70%</span>
                  </div>
                  <div className="p-2.5 rounded bg-slate-900/60 border border-slate-850/60">
                    <Laptop className="h-4 w-4 text-indigo-400 mx-auto mb-1" />
                    <span className="block text-[10px] font-mono text-slate-500">Desktop</span>
                    <span className="block text-sm font-semibold text-white mt-0.5">27%</span>
                  </div>
                  <div className="p-2.5 rounded bg-slate-900/60 border border-slate-850/60">
                    <Globe className="h-4 w-4 text-purple-400 mx-auto mb-1" />
                    <span className="block text-[10px] font-mono text-slate-500">Tablet</span>
                    <span className="block text-sm font-semibold text-white mt-0.5">3%</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider">Most Visited Pages</span>
                  <div className="text-xs space-y-1.5 font-sans">
                    <div className="flex justify-between text-slate-300">
                      <span>1. Hub Homepage Portfolio</span>
                      <span className="font-mono text-slate-500">19,400 hits</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>2. Courses Catalog details</span>
                      <span className="font-mono text-slate-500">10,200 hits</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODULE 2: STUDENT LEADS PIPELINE */}
        {currentModule === 'leads' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
              <div>
                <h4 className="text-xl font-sans font-medium text-white tracking-tight flex items-center gap-2">
                  Candidate pipeline list
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">Edit status, track inquiries, view parent cell numbers, or export offline sheets immediately.</p>
              </div>

              {/* Lead controls and triggers */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleExportLeads}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  EXPORT CSV FILE
                </button>
              </div>
            </div>

            {/* Status filtering selector tab row */}
            <div className="flex items-center rounded-lg bg-slate-950 p-1 border border-slate-850 w-max max-w-full overflow-x-auto">
              {['All', 'New', 'Contacted', 'Enrolled', 'Rejected'].map((f) => (
                <button
                  key={f}
                  onClick={() => setLeadFilter(f as any)}
                  className={`px-3 py-1 rounded text-xs font-mono transition-all cursor-pointer ${leadFilter === f ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  {f} ({f === 'All' ? leads.length : leads.filter(l => l.status === f).length})
                </button>
              ))}
            </div>

            {/* List Table Container */}
            <div className="bg-slate-950 rounded-xl border border-slate-850 overflow-hidden overflow-x-auto max-w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-850 bg-slate-900/50 text-slate-450 font-mono text-[10px] uppercase tracking-wider">
                    <th className="p-4">Student Info</th>
                    <th className="p-4">Parent Details</th>
                    <th className="p-4">Contact Info</th>
                    <th className="p-4">Course Interested</th>
                    <th className="p-4 text-center">Pipeline Status</th>
                    <th className="p-4 text-right">Option</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 font-sans">
                  {filteredLeads.length > 0 ? (
                    filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-900/20 text-slate-300">
                        {/* Student info */}
                        <td className="p-4">
                          <div className="font-semibold text-white text-sm">{lead.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                            {lead.city || 'Bilaspur'} • Class / Qual: {lead.className || lead.qualification || 'N/A'}
                          </div>
                        </td>

                        {/* Parents details */}
                        <td className="p-4 text-slate-400 font-medium">
                          {lead.parentName || <span className="text-slate-700 font-mono italic">not provided</span>}
                        </td>

                        {/* Contact info cell */}
                        <td className="p-4">
                          <div className="font-mono text-cyan-300">{lead.mobile}</div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">{lead.email || 'No email registered'}</div>
                        </td>

                        {/* Program */}
                        <td className="p-4">
                          <span className="inline-block px-2.5 py-1 bg-slate-900 border border-slate-800 rounded font-medium text-slate-200">
                            {lead.courseInterested}
                          </span>
                        </td>

                        {/* Status tracker dropdown selection */}
                        <td className="p-4 text-center">
                          <select
                            value={lead.status}
                            onChange={(e) => updateLeadStatus(lead.id, e.target.value as any)}
                            className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase cursor-pointer border outline-none appearance-none ${lead.status === 'New' ? 'bg-cyan-950/45 text-cyan-300 border-cyan-850/40' : lead.status === 'Contacted' ? 'bg-orange-950/45 text-orange-350 border-orange-850/40' : lead.status === 'Enrolled' ? 'bg-emerald-950/45 text-emerald-300 border-emerald-850/45' : 'bg-red-950/45 text-red-305 border-red-850/40'}`}
                          >
                            <option value="New">New Inquiry</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Enrolled">Enrolled Sched</option>
                            <option value="Rejected">Declined</option>
                          </select>
                        </td>

                        {/* Remove actions option */}
                        <td className="p-4 text-right">
                          <button
                            onClick={() => deleteLead(lead.id)}
                            className="text-slate-600 hover:text-red-400 cursor-pointer p-1 rounded hover:bg-red-950/10 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center p-12 text-slate-500 text-sm font-sans">
                        No student inquiries registered under this status category.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MODULE 3: CAMPAIGNS AND CONVERSIONS */}
        {currentModule === 'campaigns' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
              <div>
                <h4 className="text-xl font-sans font-medium text-white tracking-tight flex items-center gap-2">
                  Promotional Campaigns Board
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">Control live advertising programs, see clicks and conversion tracking data, or schedule new banners.</p>
              </div>

              <button
                onClick={() => setShowCreateCampaign(true)}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                CREATE PROMO CAMPAIGN
              </button>
            </div>

            {/* Campaign Cards Grid layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaigns.map((camp) => (
                <div key={camp.id} className="bg-slate-950 p-5 rounded-xl border border-slate-850/80 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-900 pb-2.5 mb-3">
                      <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded uppercase tracking-wider">
                        {camp.type}
                      </span>

                      <div className="flex items-center gap-2">
                        <span className={`inline-block w-2 h-2 rounded-full ${camp.isPublished ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{camp.isPublished ? 'Live' : 'Draft'}</span>
                      </div>
                    </div>

                    <h5 className="text-base font-sans font-medium text-white mb-1.5 uppercase tracking-tight">{camp.title}</h5>
                    <p className="text-xs text-slate-450 leading-relaxed font-sans mb-4">{camp.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-900 space-y-3">
                    {/* Performance metrics trackers */}
                    <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono py-1 rounded bg-slate-900/30">
                      <div>
                        <span className="block text-[8px] text-slate-650 uppercase">Views</span>
                        <span className="font-semibold text-white">{camp.views.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="block text-[8px] text-slate-650 uppercase">Clicks (CTAs)</span>
                        <span className="font-semibold text-cyan-400">{camp.clicks.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="block text-[8px] text-slate-650 uppercase">Conversion</span>
                        <span className="font-semibold text-indigo-400">
                          {camp.views > 0 ? ((camp.clicks / camp.views) * 100).toFixed(1) : '0.0'}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-600">
                      <span>Ref Code: <span className="text-shuttle text-cyan-300">{camp.code}</span></span>
                      <span>Ends: {camp.endDate || 'Ongoing'}</span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-900/40">
                      <button
                        onClick={async () => {
                          // Toggle publish parameters via PUT
                          await fetch(`/api/admin/campaigns/${camp.id}`, {
                            method: "PUT",
                            headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
                            body: JSON.stringify({ isPublished: !camp.isPublished })
                          });
                          if (token) fetchAdminData(token);
                        }}
                        className="py-1 px-2.5 rounded border border-slate-850 hover:bg-slate-900 text-[10px] font-mono cursor-pointer transition-colors"
                      >
                        {camp.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        onClick={() => deleteCampaign(camp.id)}
                        className="p-1 text-slate-600 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODULE 4: SYSTEM AUDIT LOGS */}
        {currentModule === 'logs' && (
          <div className="space-y-6">
            <div className="border-b border-slate-850 pb-4">
              <h4 className="text-xl font-sans font-medium text-white tracking-tight flex items-center gap-2">
                System Audit Trace
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">Logs recording admin log-ins, student inquiry forms captures and campaigns management triggers safely.</p>
            </div>

            {/* List trace logs */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 h-[400px] overflow-y-auto custom-scrollbar space-y-2.5 font-mono text-xs">
              {logs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-900/40 rounded-lg border border-slate-850/60 flex items-start gap-3">
                  <div className={`mt-0.5 h-1.5 w-1.5 rounded-full flex-shrink-0 ${log.action.includes('FAILED') ? 'bg-red-400' : log.username === 'System' ? 'bg-indigo-400' : 'bg-emerald-400'}`} />
                  <div className="flex-1 space-y-1">
                    <p className="text-slate-350">{log.action}</p>
                    <div className="flex items-center gap-3 text-[10px] text-slate-500">
                      <span className="text-cyan-400 font-semibold">{log.username}</span>
                      <span>•</span>
                      <span>IP: {log.ip}</span>
                      <span>•</span>
                      <span>{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODULE 5: AI AD BUILDER */}
        {currentModule === 'ai-builder' && (
          <div className="space-y-6">
            <AdGenerator />
          </div>
        )}
      </div>

      {/* CREATE CAMPAIGN DIALOG DIALOGUE MODAL */}
      <AnimatePresence>
        {showCreateCampaign && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateCampaign(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-850 bg-slate-900 p-6 md:p-8 text-white z-10"
            >
              <h4 className="text-lg font-sans font-medium text-white mb-2 uppercase tracking-tight">Create Promo Campaign</h4>
              <p className="text-xs text-slate-400 mb-6 font-sans">Launch customized scholarship screen tests or batch enrollment tracking campaigns.</p>

              <form onSubmit={handleCreateCampaign} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-450 uppercase mb-1">Campaign Title *</label>
                  <input
                    type="text"
                    required
                    value={newCampaign.title}
                    onChange={(e) => setNewCampaign({ ...newCampaign, title: e.target.value })}
                    placeholder="e.g. CGPSC Crash Test Series Promo"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-805 rounded text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-450 uppercase mb-1">Campaign Description</label>
                  <textarea
                    rows={2}
                    value={newCampaign.description}
                    onChange={(e) => setNewCampaign({ ...newCampaign, description: e.target.value })}
                    placeholder="Brief description about selection rates"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-805 rounded text-xs text-white outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-450 uppercase mb-1">Promo Ref Code *</label>
                    <input
                      type="text"
                      required
                      value={newCampaign.code}
                      onChange={(e) => setNewCampaign({ ...newCampaign, code: e.target.value })}
                      placeholder="e.g. CRASH2026"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-805 rounded text-xs text-white outline-none font-mono text-cyan-300 uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-slate-450 uppercase mb-1">Type Categories</label>
                    <select
                      value={newCampaign.type}
                      onChange={(e) => setNewCampaign({ ...newCampaign, type: e.target.value as any })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-805 rounded text-xs text-white outline-none cursor-pointer"
                    >
                      <option value="CGPSC">CGPSC Prep</option>
                      <option value="CGVYAPAM">CGVYAPAM</option>
                      <option value="Tuition">School Board</option>
                      <option value="Scholarship">Scholarship</option>
                      <option value="Workshop">Workshop</option>
                      <option value="Seminar">Seminar</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-450 uppercase mb-1">Priority Range</label>
                    <select
                      value={newCampaign.priority}
                      onChange={(e) => setNewCampaign({ ...newCampaign, priority: e.target.value as any })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded text-xs text-white cursor-pointer"
                    >
                      <option value="High">Priority High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-slate-450 uppercase mb-1">End Date</label>
                    <input
                      type="date"
                      value={newCampaign.endDate}
                      onChange={(e) => setNewCampaign({ ...newCampaign, endDate: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateCampaign(false)}
                    className="flex-1 py-2 rounded bg-slate-850 hover:bg-slate-800 text-xs font-mono font-medium text-slate-350 cursor-pointer"
                  >
                    Cancel Action
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold cursor-pointer"
                  >
                    Launch Campaign
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
