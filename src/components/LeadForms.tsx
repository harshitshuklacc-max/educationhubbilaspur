/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, GraduationCap, Phone, User, Mail, Landmark, MessageSquare, ShieldAlert } from 'lucide-react';

interface FormProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCourse?: string;
  formType: 'admission' | 'demo' | 'apply';
  onSuccess?: () => void;
}

const COURSES_LIST = [
  "CGPSC Preparation",
  "CGVYAPAM Preparation",
  "School Tuition Classes",
  "Competitive Exam Coaching",
  "Foundation Courses",
  "Academic Support Programs",
  "Special Batches",
  "Crash Courses",
  "Scholarship Programs",
  "Workshops & Seminars"
];

export default function LeadForms({ isOpen, onClose, defaultCourse = '', formType, onSuccess }: FormProps) {
  const [formData, setFormData] = useState({
    name: '',
    parentName: '',
    mobile: '',
    email: '',
    className: '',
    qualification: '',
    courseInterested: defaultCourse || COURSES_LIST[0],
    city: 'Bilaspur',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Basic validation
    if (!formData.name.trim()) {
      setError("Please fill in the Student Name.");
      setLoading(false);
      return;
    }
    if (!formData.mobile.trim() || formData.mobile.length < 10) {
      setError("Please enter a valid 10-digit Mobile Number.");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        source: formType === 'admission' ? 'Admission' : formType === 'demo' ? 'Demo' : 'ApplyNow',
        qualification: formData.qualification || formData.className
      };

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("The server is temporarily offline or returned an unexpected response. Please try again.");
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Something went wrong during submission.");
      }

      setSuccess(true);
      if (onSuccess) onSuccess();
      
      // Track lead campaign view in background
      await fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: "Apply Admission", device: window.innerWidth < 768 ? "Mobile" : "Desktop", source: "Direct" })
      }).catch(() => {});

    } catch (err: any) {
      setError(err?.message || "Internal server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Overlay backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
        />

        {/* Modal body container */}
        <motion.div
          initial={{ scale: 0.9, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 20, opacity: 0 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/95 shadow-2xl p-6 md:p-8 text-white z-10"
        >
          {/* Neon side borders */}
          <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-blue-500 via-indigo-500 to-purple-600" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer p-1 rounded-lg hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          {!success ? (
            <div>
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-wider mb-2 bg-cyan-950/45 px-3 py-1 rounded-full border border-cyan-800/40">
                  <GraduationCap className="w-3.5 h-3.5" />
                  {formType === 'admission' ? 'Classroom Inquiry' : formType === 'demo' ? 'Free 3-Day Demo Seat' : 'Scholarship Admission Portal'}
                </div>
                <h3 className="text-2xl font-sans font-medium tracking-tight text-white mb-1">
                  {formType === 'admission' && 'Admission Inquiry'}
                  {formType === 'demo' && 'Book Free Demo Class'}
                  {formType === 'apply' && 'Application Form'}
                </h3>
                <p className="text-slate-400 text-sm">
                  {formType === 'admission' && 'Take the first step toward academic mastery in CGPSC and board finals.'}
                  {formType === 'demo' && 'Experience our highly systematic, student-focused tutoring environment first-hand.'}
                  {formType === 'apply' && 'Register your qualification credentials directly to compete for scholarship entries.'}
                </p>
              </div>

              {error && (
                <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-red-500/30 bg-red-950/20 px-3.5 py-2.5 text-xs text-red-400">
                  <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Row 1: Student Name */}
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Student Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all outline-none"
                    />
                  </div>
                </div>

                {/* Row 2: Parent Name (Show for admission / apply) */}
                {formType !== 'demo' && (
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Parent Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        name="parentName"
                        value={formData.parentName}
                        onChange={handleChange}
                        placeholder="e.g. Mr. S. K. Sharma"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Group Flex Row: Mobile & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Mobile Number *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <input
                        type="tel"
                        name="mobile"
                        required
                        value={formData.mobile}
                        onChange={handleChange}
                        placeholder="10 digit number"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="name@gmail.com"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Class / Qualification fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1">
                      {formType === 'apply' ? 'Qualification' : 'Current Class'}
                    </label>
                    <input
                      type="text"
                      name={formType === 'apply' ? 'qualification' : 'className'}
                      value={formType === 'apply' ? formData.qualification : formData.className}
                      onChange={handleChange}
                      placeholder={formType === 'apply' ? "B.Sc Graduate / XII" : "e.g. Graduate / 12th Board"}
                      className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1">City / Town</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="e.g. Bilaspur / Raipur"
                      className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all outline-none"
                    />
                  </div>
                </div>

                {/* Course Selection list */}
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Course Interested In</label>
                  <div className="relative">
                    <Landmark className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <select
                      name="courseInterested"
                      value={formData.courseInterested}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all appearance-none cursor-pointer"
                    >
                      {COURSES_LIST.map((course, idx) => (
                        <option key={idx} value={course} className="bg-slate-950 text-white">
                          {course}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Self Statement Message Area */}
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Optional Message</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <textarea
                      name="message"
                      rows={2}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="What is your primary preparation goal?"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all outline-none resize-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-sans font-medium rounded-lg text-sm transition-all focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer text-center relative overflow-hidden"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 rounded-full border-2 border-slate-200 border-t-slate-800 animate-spin" />
                      Uploading Secure Documents...
                    </span>
                  ) : (
                    "Submit Application Setup"
                  )}
                </button>
              </form>
            </div>
          ) : (
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-6 flex flex-col items-center"
            >
              <CheckCircle className="w-16 h-16 text-emerald-400 mb-4 animate-bounce" />
              <h3 className="text-2xl font-medium text-white mb-2">Registration Complete!</h3>
              <p className="text-slate-300 text-sm max-w-sm mb-6 leading-relaxed">
                Thank you, <span className="text-cyan-400 font-semibold">{formData.name}</span>. Your details have been permanently recorded. One of our lead academic counsellors will contact you on <span className="text-cyan-400 font-mono font-semibold">{formData.mobile}</span> within the next business cycle.
              </p>
              
              <div className="p-4 bg-slate-950/70 rounded-xl border border-slate-800 max-w-md text-left text-xs mb-6 font-mono text-slate-400 space-y-1">
                <div><span className="text-indigo-400 font-semibold">COURSES:</span> {formData.courseInterested}</div>
                <div><span className="text-indigo-400 font-semibold">PIPELINE STATUS:</span> Active Booking</div>
                <div><span className="text-indigo-400 font-semibold">LOCATION:</span> Ganga Nagar Campus, Bilaspur</div>
              </div>

              <button
                onClick={() => {
                  setSuccess(false);
                  onClose();
                }}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm font-sans transition-all cursor-pointer border border-slate-700"
              >
                Close Window
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
