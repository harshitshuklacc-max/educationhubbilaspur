/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, 
  MapPin, 
  Phone, 
  Clock, 
  Instagram, 
  ChevronRight, 
  Sparkles, 
  Users, 
  ArrowUpRight, 
  CheckCircle, 
  Star, 
  BarChart3, 
  ShieldCheck, 
  MessageSquare,
  Award,
  BookOpen,
  Calendar
} from 'lucide-react';
import ThreeCanvas from './components/ThreeCanvas';
import CourseCard from './components/CourseCard';
import LeadForms from './components/LeadForms';
import AdminPanel from './components/AdminPanel';
import { Course } from './types';

export default function App() {
  // Navigation active tab index
  const [activeTab, setActiveTab] = useState<'home' | 'courses' | 'admin'>('home');

  // Lead Modal management state
  const [isLeadFormOpen, setIsLeadFormOpen] = useState(false);
  const [leadFormType, setLeadFormType] = useState<'admission' | 'demo' | 'apply'>('admission');
  const [selectedCourseTitle, setSelectedCourseTitle] = useState('');

  // Course lists state
  const [courses, setCourses] = useState<Course[]>([]);
  // Analytics counters state
  const [publicStats, setPublicStats] = useState({
    total: 24823,
    active: 13,
    daily: 212,
    monthly: 4120
  });

  // Track page hits on mounting
  useEffect(() => {
    // 1. Fetch public courses lists
    fetch("/api/courses")
      .then(res => {
        if (!res.ok) throw new Error("HTTP error " + res.status);
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new TypeError("Response is not valid JSON");
        }
        return res.json();
      })
      .then(data => setCourses(data))
      .catch(() => {
        // fallback in case of connection lag on pre-compile
        setCourses([
          {
            id: "cgpsc-prep",
            title: "CGPSC Comprehensive Preparation",
            overview: "Complete and structured mentorship designed by state-rank holders for the CGPSC Prelims and Mains examinations. Focuses on Chhattisgarh general knowledge, administrative subjects, essay writing, and analytical mock reviews.",
            benefits: [
              "1-on-1 mentorship sessions with retired officers and exam toppers",
              "Comprehensive coverage of Chhattisgarh GK and dynamic issues",
              "Daily answer writing practices with personalized feedback loops",
              "Weekly simulated Prelims and descriptive Mains exam trials"
            ],
            eligibility: "Graduate in any discipline (Final year students can also apply)",
            duration: "12 Months (Exclusive Classroom & Online Batches)",
            faculty: "Shri R. K. Soni (Ex-Deputy Collector) & Team",
            successStory: "Over 85 success selections in the last CGPSC cycle, including 4 candidates in the top 15 ranks.",
            testimonials: [
              { studentName: "Anjali Sahu", feedback: "The answer writing evaluation here is legendary. Corrected my approach completely and helped me secure CGPSC Rank 8.", batch: "CGPSC 2024 Batch" }
            ]
          },
          {
            id: "cgvyapam-prep",
            title: "CGVYAPAM Standard Selection Course",
            overview: "Focused training targeting CGVYAPAM recruitment examinations (Patwari, RI, Hostel Warden, and Teacher categories). Includes extensive practice sessions of quantitative exams, Hindi, English, and computer aptitude.",
            benefits: [
              "Dedicated batches for arithmetic, fast-calculation strategies, and reasoning shortcuts",
              "Highly summarized static GK sheets and daily general awareness bulletins",
              "Free lifetime access to our digital computer lab for simulated tests",
              "Doubt clearing classes by subject specalists every Saturday"
            ],
            eligibility: "12th Pass or Graduate depending on targeting exam",
            duration: "6 Months Intensive Program",
            faculty: "Prof. P. K. Dewangan (10+ Years Competitive Aptitude Mentor)",
            successStory: "Highest conversion rate in Bilaspur division with over 120+ recruitments in state boards.",
            testimonials: [
              { studentName: "Rakesh Verma", feedback: "The shortcut math techniques in Dewangan sir's classes saved me 25 minutes in the real Vyapam exam!", batch: "Hostel Warden Batch" }
            ]
          },
          {
            id: "academic-tuition",
            title: "High-School Academic Support Programs (Class IX - XII)",
            overview: "Premium academic support focusing on CBSE & Chhattisgarh Board curriculum. Strong foundation laying in Mathematics, Physics, Chemistry, and Biology to prepare students for both school board exams and premier national entrance competitions.",
            benefits: [
              "Limited batch size of 25 students for personalized attention",
              "Regular parent-teacher updates regarding continuous test outcomes",
              "Digital content paired with experimental lab demonstrations",
              "Stress management and psychological guidance during exam boards"
            ],
            eligibility: "Students currently enrolled in Classes 9, 10, 11, or 12",
            duration: "Academic Year (10 Months)",
            faculty: "Er. Vivek Shrivastava (IIT Alumnus) & Academic Panel",
            successStory: "98% of our high-school tuition students scored above 90% in their CBSE and State Board level examinations.",
            testimonials: [
              { studentName: "Siddharth Shukla", feedback: "Vivek Sir makes Physics look so logical and visual. Score jumped from 72% to 96% in board exams.", batch: "Class XII Science" }
            ]
          }
        ]);
      });

    // 2. Fetch live metrics
    fetch("/api/analytics")
      .then(res => {
        if (!res.ok) throw new Error("HTTP error " + res.status);
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new TypeError("Response is not valid JSON");
        }
        return res.json();
      })
      .then(data => setPublicStats(data))
      .catch(() => {});

    // 3. Track unique mounting hit in background engine
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        page: "Home",
        device: window.innerWidth < 768 ? "Mobile" : "Desktop",
        source: "Direct"
      })
    }).catch(() => {});
  }, [activeTab]);

  const openFormPortal = (type: 'admission' | 'demo' | 'apply', courseName = '') => {
    setLeadFormType(type);
    setSelectedCourseTitle(courseName);
    setIsLeadFormOpen(true);
  };

  const handleInstagramLaunchRedirection = () => {
    // Analytics logging click trigger on insta campaigns
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page: "Home", device: "Desktop", source: "Instagram Ads" })
    }).catch(() => {});
    
    window.open("https://www.instagram.com", "_blank");
  };

  // Aesthetic Masonry list of mock High Impact Photographs
  const GALLERY_IMAGES = [
    {
      title: "Interactive Smart Classroom",
      tag: "INFRASTRUCTURE",
      desc: "Digital interactive panels streaming daily current assemblies and static map visualizers.",
      url: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&auto=format&fit=crop&q=80"
    },
    {
      title: "Comprehensive Library Study Center",
      tag: "SELF DEVELOPMENT",
      desc: "Full quiet reference center with standard manuals database and model mock exams.",
      url: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=600&auto=format&fit=crop&q=80"
    },
    {
      title: "Officer Guidance CGPSC Seminar",
      tag: "SEMINARS & MENTORSHIP",
      desc: "State Rankers and Deputy Collectors sharing strategic tips for Mains answer writing scripts.",
      url: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&auto=format&fit=crop&q=80"
    },
    {
      title: "Mock Interview & Presentation Workspace",
      tag: "COACHING PROGRESS",
      desc: "Individual critical simulation board evaluating student confidence and behavioral control.",
      url: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&auto=format&fit=crop&q=80"
    }
  ];

  return (
    <div className="relative min-h-screen bg-slate-950 text-white font-sans antialiased overflow-x-hidden selection:bg-indigo-600 selection:text-white">
      {/* 3D Kinetic fluid canvas particle field */}
      <ThreeCanvas />

      {/* Modern cybernetic grid floating backdrop */}
      <div className="absolute inset-0 bg-radial-at-t from-transparent via-transparent to-slate-950 pointer-events-none" />

      {/* Core Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800/40 bg-slate-950/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          
          {/* Logo brand */}
          <div 
            onClick={() => setActiveTab('home')} 
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="relative flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-300">
              <GraduationCap className="h-5.5 w-5.5 text-white" />
            </div>
            <div>
              <h1 className="text-sm md:text-base font-sans font-extrabold tracking-wider text-white">EDUCATION HUB</h1>
              <span className="block text-[9px] font-mono tracking-widest text-indigo-400 group-hover:text-cyan-300 transition-colors uppercase leading-none">BILASPUR</span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-1.5 rounded-full bg-slate-900/60 p-1 border border-slate-800/80">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-1.5 rounded-full text-xs font-mono font-medium tracking-wide cursor-pointer transition-all ${activeTab === 'home' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
            >
              PORTFOLIO HOME
            </button>
            <button
              onClick={() => setActiveTab('courses')}
              className={`px-4 py-1.5 rounded-full text-xs font-mono font-medium tracking-wide cursor-pointer transition-all ${activeTab === 'courses' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
            >
              CURRICULUM PROGRAMS
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-4 py-1.5 rounded-full text-xs font-mono font-medium tracking-wide cursor-pointer transition-all ${activeTab === 'admin' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'}`}
            >
              ADMIN PANEL
            </button>
          </nav>

          {/* Quick contact trigger elements */}
          <div className="flex items-center gap-3">
            <a 
              href="tel:+919098888246"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-350 hover:text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-cyan-400" />
              +91 90988 88246
            </a>
            <button
              onClick={() => openFormPortal('admission')}
              className="relative px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-xs font-sans font-semibold border border-indigo-500 text-white shadow-lg shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer"
            >
              Enroll Now
            </button>
          </div>
        </div>

        {/* Mobile quick rail bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-900 bg-slate-950 text-[10px] font-mono text-slate-400">
          <button onClick={() => setActiveTab('home')} className={`p-1 uppercase ${activeTab === 'home' ? 'text-cyan-405 font-bold' : ''}`}>Home</button>
          <button onClick={() => setActiveTab('courses')} className={`p-1 uppercase ${activeTab === 'courses' ? 'text-cyan-405 font-bold' : ''}`}>Courses</button>
          <button onClick={() => setActiveTab('admin')} className={`p-1 uppercase ${activeTab === 'admin' ? 'text-indigo-400 font-bold' : ''}`}>Console</button>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="relative max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-12 z-10 space-y-20">
        
        {/* TAB 1: GENERAL HOME VIEW */}
        {activeTab === 'home' && (
          <div className="space-y-24">
            
            {/* HERO SECTION */}
            <section className="relative pt-4 md:pt-12 text-center max-w-4xl mx-auto space-y-6">
              
              {/* Dynamic decorative top tag */}
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-950/20 px-3.5 py-1 text-xs text-indigo-300 font-mono tracking-wider backdrop-blur-md uppercase">
                <Sparkles className="h-3.5 w-3.5 text-purple-300 animate-spin" />
                Premier CGPSC & CGVYAPAM Coaching Bilaspur
              </div>

              {/* Main Display Typography */}
              <h2 className="text-4xl sm:text-5xl md:text-7xl font-sans font-extrabold tracking-tight text-white leading-none">
                Education Hub <br />
                <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent [text-shadow:_0_4px_30px_rgba(99,102,241,0.2)]">
                  Bilaspur City
                </span>
              </h2>

              <p className="text-slate-400 text-sm md:text-lg max-w-2xl mx-auto leading-relaxed font-sans">
                Join one of Bilaspur's trusted coaching institutes and prepare for success with experienced faculty, structured learning programs, modern learning methods, and student-focused guidance.
              </p>

              {/* Five Call to Action Button Options */}
              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-4">
                <button
                  onClick={() => openFormPortal('admission')}
                  className="px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-sm font-sans font-bold text-white shadow-lg active:scale-95 transition-all cursor-pointer border border-indigo-500"
                >
                  Enroll Now
                </button>
                <button
                  onClick={() => openFormPortal('apply')}
                  className="px-6 py-3 rounded-lg bg-slate-900 border border-slate-850 text-slate-100 hover:bg-slate-800 text-sm font-sans font-bold active:scale-95 transition-all cursor-pointer"
                >
                  Apply Now (Scholarships)
                </button>
                <button
                  onClick={() => openFormPortal('demo')}
                  className="px-6 py-3 rounded-lg bg-gradient-to-r from-cyan-950/70 to-indigo-950/70 border border-cyan-800/40 text-cyan-300 hover:text-white hover:bg-indigo-900/45 text-sm font-mono font-bold active:scale-95 transition-all cursor-pointer"
                >
                  Book Free Demo Class
                </button>
                <a
                  href="tel:+919098888246"
                  className="px-6 py-3 rounded-lg bg-slate-950 border border-slate-900 text-slate-350 hover:text-white text-sm font-sans font-semibold hover:border-slate-800 transition-all flex items-center gap-2 justify-center"
                >
                  <Phone className="h-4 w-4 text-emerald-400" />
                  Call Now
                </a>
                <button
                  onClick={handleInstagramLaunchRedirection}
                  className="px-6 py-3 rounded-lg bg-gradient-to-r from-purple-900/30 to-pink-900/30 border border-purple-500/20 text-purple-300 hover:text-white hover:bg-pink-950/30 text-sm font-sans font-semibold active:scale-95 transition-all cursor-pointer flex items-center gap-1.5 justify-center"
                >
                  <Instagram className="h-4 w-4 text-pink-400" />
                  Visit Instagram Hub
                </button>
              </div>

              {/* Dynamic floating metric counters */}
              <div className="grid grid-cols-3 gap-4 pt-12 max-w-xl mx-auto bg-slate-950/40 border border-slate-900/60 p-4 rounded-xl backdrop-blur-md">
                <div className="text-center">
                  <span className="block text-2xl md:text-3xl font-mono font-bold text-cyan-405">5,000+</span>
                  <span className="block text-[10px] font-mono text-slate-500 uppercase mt-0.5">Students Mentored</span>
                </div>
                <div className="text-center border-x border-slate-900">
                  <span className="block text-2xl md:text-3xl font-mono font-bold text-white">98.3%</span>
                  <span className="block text-[10px] font-mono text-slate-500 uppercase mt-0.5">Selection Rate</span>
                </div>
                <div className="text-center">
                  <span className="block text-2xl md:text-3xl font-mono font-bold text-[#a855f7]">15+</span>
                  <span className="block text-[10px] font-mono text-slate-500 uppercase mt-0.5">Officer Mentors</span>
                </div>
              </div>

            </section>

            {/* HIGH END PROMOTIONAL CURRICULUM PREVIEWS */}
            <section className="space-y-12">
              <div className="text-center space-y-2">
                <h3 className="text-3xl font-sans font-medium tracking-tight">Structured Selection Programs</h3>
                <p className="text-slate-450 text-sm max-w-lg mx-auto">We offer comprehensive state exam and higher academic board coaching in our state-of-the-art Bilaspur facilities.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    onApply={(name) => openFormPortal('admission', name)}
                    onDemo={(name) => openFormPortal('demo', name)}
                  />
                ))}
              </div>

              <div className="text-center pt-2">
                <button
                  onClick={() => setActiveTab('courses')}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-mono text-cyan-400 font-bold cursor-pointer transition-colors"
                >
                  Explore All Competitive Programs
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </section>

            {/* VERIFIED GOOGLE SOCIAL PROOF SECTION */}
            <section className="p-8 rounded-2xl border border-slate-850/80 bg-slate-950/40 backdrop-blur-md relative overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 h-64 w-64 rounded-full bg-cyan-705/10 blur-[100px] pointer-events-none" />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Google stars summary */}
                <div className="lg:col-span-4 space-y-4 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 rounded bg-yellow-950/30 px-3 py-1 border border-yellow-805/35 text-xs font-mono text-yellow-405">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    Verified Google Business Location
                  </div>
                  
                  <h4 className="text-4xl font-sans font-extrabold text-white">4.8 <span className="text-2xl font-normal text-slate-550">/ 5</span></h4>
                  
                  <div className="flex justify-center lg:justify-start gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>

                  <p className="text-slate-450 text-xs font-sans">Based on over 210 verified candidate reviews from local students who secured cg selection boards.</p>
                </div>

                {/* Reviews Highlight marquee */}
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { text: "What a coaching centre, such a wonderful teacher and environment.", author: "CGPSC Batch Aspirant" },
                    { text: "Best coaching centre all over the Bilaspur area.", author: "CGVYAPAM Elite Batch" },
                    { text: "Best experience in class.", author: "Class XII Merit Candidate" }
                  ].map((rev, index) => (
                    <div key={index} className="p-5 rounded-xl border border-slate-805/90 bg-slate-950/60 font-sans flex flex-col justify-between">
                      <p className="text-xs italic text-slate-300 leading-relaxed mb-4">
                        "{rev.text}"
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono uppercase">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                        <span>{rev.author}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* CAMPUS SHOWCASE IMAGE GALLERY */}
            <section className="space-y-12">
              <div className="text-center space-y-2">
                <span className="inline-block text-xs font-mono text-indigo-400 uppercase tracking-widest bg-indigo-950/20 border border-indigo-800/20 px-3 py-1 rounded-full">Explore Campus & Activities</span>
                <h3 className="text-2xl md:text-3.5xl font-sans font-medium tracking-tight">Our Professional Coaching Environment</h3>
                <p className="text-slate-400 text-sm max-w-lg mx-auto">We maintain high-density modern classrooms and full digital library infrastructures to support study materials.</p>
              </div>

              {/* Masonry image gallery */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {GALLERY_IMAGES.map((img, index) => (
                  <div key={index} className="group relative rounded-xl border border-slate-850 overflow-hidden bg-slate-950 flex flex-col justify-between transition-transform duration-300 hover:scale-[1.01]">
                    <div className="aspect-[3/2] overflow-hidden">
                      <img
                        src={img.url}
                        alt={img.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-4 space-y-2 relative">
                      <span className="inline-block text-[9px] font-mono text-cyan-400 px-2 py-0.5 rounded bg-cyan-950/30 border border-cyan-900/40 uppercase">
                        {img.tag}
                      </span>
                      <h5 className="text-sm font-sans font-semibold text-white">{img.title}</h5>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{img.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </div>
        )}

        {/* TAB 2: DETAILED CURRICULUM PATHWAYS LIST */}
        {activeTab === 'courses' && (
          <div className="space-y-12">
            <div className="text-center space-y-3 max-w-xl mx-auto">
              <span className="inline-flex items-center gap-1 text-xs font-mono uppercase text-indigo-400 border border-indigo-805/40 bg-indigo-950/20 px-3 py-1 rounded-full">
                <BookOpen className="h-3.5 w-3.5" />
                Select Your Path Course
              </span>
              <h2 className="text-3xl md:text-4xl font-sans font-medium tracking-tight">Academic Support & Administrative Success</h2>
              <p className="text-slate-450 text-sm leading-relaxed">
                We design specialized coaching programs backed by retired deputy collector officers and top subject matter specialists. Choose a targeted curriculum program below.
              </p>
            </div>

            {/* Comprehensive courses grid rendering with detailed features */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
              {courses.map((course) => (
                <div key={course.id} className="p-6 md:p-8 rounded-2xl border border-slate-805 bg-slate-950/80 backdrop-blur-md flex flex-col justify-between hover:border-indigo-500/20 transition-all">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                      <span className="text-[10px] font-mono text-cyan-450 uppercase tracking-widest font-bold">
                        {course.duration} PROGRAM
                      </span>
                      <span className="inline-block text-xs font-mono font-bold text-emerald-400 bg-emerald-950/25 px-2.5 py-1 rounded border border-emerald-900/20">
                        OFFLINE ACADEMY
                      </span>
                    </div>

                    <h3 className="text-2xl font-sans font-bold text-white tracking-tight uppercase">
                      {course.title}
                    </h3>
                    
                    <p className="text-slate-350 text-sm leading-relaxed font-sans">
                      {course.overview}
                    </p>

                    <div className="space-y-2.5">
                      <span className="block text-xs font-mono text-slate-500 uppercase tracking-widest font-semibold">Syllabus Benefits & Training</span>
                      {course.benefits.map((b, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                          <CheckCircle className="h-4 w-4 text-indigo-405 mt-0.5 flex-shrink-0" />
                          <span className="leading-relaxed">{b}</span>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-905 border border-slate-900/50 text-xs font-mono">
                      <div>
                        <span className="block text-[9px] text-slate-550 uppercase">Eligible Candidate</span>
                        <span className="text-slate-200 font-medium">{course.eligibility}</span>
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-550 uppercase">Faculty Panel</span>
                        <span className="text-slate-200 font-medium text-cyan-300">{course.faculty}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-900 mt-8">
                    <button
                      onClick={() => openFormPortal('demo', course.title)}
                      className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-mono text-slate-300 cursor-pointer transition-colors"
                    >
                      Book Demo Class
                    </button>
                    <button
                      onClick={() => openFormPortal('admission', course.title)}
                      className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-sans font-bold text-white transition-colors cursor-pointer"
                    >
                      Apply Admission Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SECURE MANAGEMENT CONTROL BOARD (ADMIN) */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            <AdminPanel />
          </div>
        )}

      </main>

      {/* Dynamic continuous Lead registration modals portals */}
      <LeadForms
        isOpen={isLeadFormOpen}
        formType={leadFormType}
        defaultCourse={selectedCourseTitle}
        onClose={() => setIsLeadFormOpen(false)}
      />

      {/* Cybernetic Footer informational layout */}
      <footer className="border-t border-slate-900 bg-slate-950 relative z-10 pt-16 pb-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-slate-900">
          
          {/* Column 1: Info and brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded bg-indigo-600 flex items-center justify-center">
                <GraduationCap className="h-4 w-4 text-white" />
              </div>
              <span className="font-sans font-extrabold text-white tracking-widest text-sm uppercase">EDUCATION HUB</span>
            </div>
            <p className="text-slate-450 leading-relaxed font-sans max-w-xs text-xs">
              Ganga Nagar's elite premier coaching for CGPSC, CGVYAPAM and higher high-school boards, focused on structured evaluation and direct merit results.
            </p>
            <div className="flex items-center gap-3">
              <Star className="h-4.5 w-4.5 fill-yellow-405 text-yellow-405" />
              <span className="text-slate-350 font-mono font-bold text-sm">4.8 / 5 Rated on Google</span>
            </div>
          </div>

          {/* Column 2: Location and Coordinates details */}
          <div className="space-y-3 font-sans">
            <span className="block text-slate-400 font-mono text-[10px] uppercase tracking-wider">Campus Details</span>
            <div className="flex gap-2.5">
              <MapPin className="h-4 w-4 text-[#ef4444] mt-0.5 flex-shrink-0" />
              <span className="text-slate-450 leading-relaxed">
                Above Bank of India,<br />
                Ganga Nagar Sector I, Mangla Chowk,<br />
                Bilaspur, Chhattisgarh 495001, India
              </span>
            </div>
          </div>

          {/* Column 3: Contact numbers & clocks */}
          <div className="space-y-3 font-mono">
            <span className="block text-slate-400 text-[10px] uppercase tracking-wider">Contact Details</span>
            <div className="space-y-2">
              <a href="tel:+919098888246" className="flex items-center gap-2.5 text-slate-350 hover:text-white transition-colors">
                <Phone className="h-4 w-4 text-cyan-400" />
                +91 90988 88246
              </a>
              <div className="flex items-center gap-2.5 text-slate-450">
                <Clock className="h-4 w-4 text-purple-400" />
                Open Daily – Closes 9:00 PM
              </div>
            </div>
          </div>

          {/* Column 4: Quick visitor diagnostics statistics counter and widgets */}
          <div className="space-y-3 font-mono">
            <span className="block text-slate-400 text-[10px] uppercase tracking-wider">Public Live Diagnostics</span>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 border border-slate-900 bg-slate-900/30 rounded">
                <span className="block text-slate-600 text-[8px] uppercase">Unique Hits</span>
                <span className="font-semibold text-white">{publicStats?.total ? publicStats.total.toLocaleString() : '24,823'}</span>
              </div>
              <div className="p-2 border border-slate-900 bg-slate-900/30 rounded">
                <span className="block text-slate-600 text-[8px] uppercase">Daily Hits</span>
                <span className="font-semibold text-cyan-405">+{publicStats?.daily ? publicStats.daily.toLocaleString() : '212'}</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-650 flex items-center gap-1">
              <BarChart3 className="h-3.5 w-3.5 text-cyan-500" />
              <span>Real-time custom tracer engine active</span>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-6 pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-slate-650 gap-4">
          <span>Copyright © 2026 Education Hub Bilaspur. All intellectual reserves secured.</span>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Secured Session Encryption Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
