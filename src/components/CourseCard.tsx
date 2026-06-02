/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Award, User, Layers, ArrowRight, CheckCircle2, ChevronRight, GraduationCap } from 'lucide-react';
import { Course } from '../types';

interface CourseCardProps {
  key?: string;
  course: Course;
  onApply: (courseTitle: string) => void;
  onDemo: (courseTitle: string) => void;
}

export default function CourseCard({ course, onApply, onDemo }: CourseCardProps) {
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Derive dynamic high-quality illustrations or vector tags based on course type
  const getIllustration = (id: string) => {
    switch (id) {
      case 'cgpsc-prep':
        return 'border-orange-500/30 text-orange-400 bg-orange-950/20';
      case 'cgvyapam-prep':
        return 'border-cyan-500/30 text-cyan-400 bg-cyan-950/20';
      case 'academic-tuition':
        return 'border-emerald-500/30 text-emerald-400 bg-emerald-950/20';
      default:
        return 'border-purple-500/30 text-purple-400 bg-purple-950/20';
    }
  };

  return (
    <>
      <motion.div
        whileHover={{ y: -6, scale: 1.01 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-md transition-all duration-300 hover:border-indigo-500/40 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]"
      >
        {/* Glow corner background */}
        <div className="absolute -top-12 -right-12 -z-10 h-32 w-32 rounded-full bg-indigo-500/10 blur-3xl group-hover:bg-indigo-500/20 transition-all duration-300" />

        <div>
          {/* Badge indicator */}
          <div className="flex items-center justify-between mb-4">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-mono font-medium ${getIllustration(course.id)}`}>
              <GraduationCap className="h-3 w-3" />
              {course.id === 'cgpsc-prep' ? 'STATE CIVILS' : course.id === 'cgvyapam-prep' ? 'RECRUITMENT BOARD' : 'ACADEMICS FOUNDATION'}
            </span>
            <span className="text-xs font-mono text-slate-500 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {course.duration}
            </span>
          </div>

          <h4 className="text-xl font-sans font-medium text-white mb-2 group-hover:text-cyan-300 transition-colors">
            {course.title}
          </h4>

          <p className="text-slate-400 text-sm line-clamp-3 mb-6 font-sans">
            {course.overview}
          </p>

          <div className="space-y-2 mb-6">
            <span className="block text-xs font-mono text-slate-500 uppercase tracking-widest mb-1.5">Core Focus</span>
            {course.benefits.slice(0, 2).map((benefit, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400 mt-0.5 flex-shrink-0" />
                <span className="line-clamp-1">{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/60 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500">FACULTY LEADER</span>
            <span className="text-indigo-400 font-medium">{course.faculty.split(' (')[0]}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={() => setIsDetailOpen(true)}
              className="flex items-center justify-center gap-1 py-1.5 rounded-lg border border-slate-800 bg-slate-950 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-850 cursor-pointer transition-all"
            >
              Learn More
              <ArrowRight className="h-3 w-3" />
            </button>
            <button
              onClick={() => onApply(course.title)}
              className="py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white cursor-pointer transition-all border border-indigo-500"
            >
              Enroll Now
            </button>
          </div>
        </div>
      </motion.div>

      {/* Expanded Details Dialogue overlay */}
      <AnimatePresence>
        {isDetailOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailOpen(false)}
              className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-2xl overflow-y-auto max-h-[90vh] rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8 text-white z-10 custom-scrollbar"
            >
              {/* Top Banner accent */}
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600" />

              {/* Close detail window */}
              <button
                onClick={() => setIsDetailOpen(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer hover:bg-slate-800 p-1 rounded-lg"
              >
                <span className="sr-only">Close detail modal</span>
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="mb-6">
                <span className="inline-block text-xs font-mono uppercase text-cyan-400 bg-cyan-950/50 px-2.5 py-1 rounded-full border border-cyan-800/40 mb-3">
                  {course.duration} Course
                </span>
                <h3 className="text-2xl md:text-3xl font-sans font-medium text-white tracking-tight">
                  {course.title}
                </h3>
              </div>

              <div className="space-y-6">
                {/* Description */}
                <div>
                  <h5 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">Overview</h5>
                  <p className="text-slate-300 font-sans text-sm leading-relaxed">
                    {course.overview}
                  </p>
                </div>

                {/* Key Benefits */}
                <div>
                  <h5 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-3">Syllabus & Pedagogy Benefits</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {course.benefits.map((benefit, idx) => (
                      <div key={idx} className="flex gap-2.5 p-3 rounded-lg bg-slate-950/40 border border-slate-800/60">
                        <CheckCircle2 className="h-4 w-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                        <span className="text-xs leading-relaxed text-slate-300">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Details layout Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950 border border-slate-800/60">
                  <div className="flex items-start gap-3">
                    <Layers className="h-4 w-4 text-indigo-400 mt-1 flex-shrink-0" />
                    <div>
                      <span className="block text-[10px] font-mono text-slate-500 uppercase">Requirement Eligibility</span>
                      <span className="text-xs text-slate-300 font-medium">{course.eligibility}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <User className="h-4 w-4 text-indigo-400 mt-1 flex-shrink-0" />
                    <div>
                      <span className="block text-[10px] font-mono text-slate-500 uppercase">Faculty Chair Leader</span>
                      <span className="text-xs text-slate-300 font-medium">{course.faculty}</span>
                    </div>
                  </div>
                </div>

                {/* Success Stories */}
                {course.successStory && (
                  <div className="p-4 rounded-xl border border-indigo-500/20 bg-indigo-950/10">
                    <div className="flex items-center gap-2 mb-2">
                      <Award className="h-4 w-4 text-yellow-400" />
                      <h6 className="text-xs font-mono text-slate-350 uppercase tracking-wider">Historical Selections Record</h6>
                    </div>
                    <p className="text-slate-300 text-xs italic font-sans leading-relaxed">
                      "{course.successStory}"
                    </p>
                  </div>
                )}

                {/* Single Testimonial snippet */}
                {course.testimonials && course.testimonials.length > 0 && (
                  <div>
                    <h5 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-3">Student Endorsement</h5>
                    <div className="space-y-3">
                      {course.testimonials.map((test, idx) => (
                        <div key={idx} className="p-4 rounded-xl border border-slate-800/80 bg-slate-950/20 font-sans">
                          <p className="text-xs italic text-slate-350 mb-2 leading-relaxed">
                            "{test.feedback}"
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-400">
                            <span className="font-semibold text-cyan-400">{test.studentName}</span>
                            <span className="text-slate-600">|</span>
                            <span>{test.batch}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Option Bar */}
              <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row gap-3 justify-end">
                <button
                  onClick={() => {
                    onDemo(course.title);
                    setIsDetailOpen(false);
                  }}
                  className="px-5 py-2 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-900 text-xs text-center font-medium font-mono text-slate-300 hover:text-white transition-all cursor-pointer"
                >
                  Book 3-Day Demo Class
                </button>
                <button
                  onClick={() => {
                    onApply(course.title);
                    setIsDetailOpen(false);
                  }}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs text-center font-medium text-white transition-all cursor-pointer border border-indigo-500"
                >
                  Register Application Seat
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
