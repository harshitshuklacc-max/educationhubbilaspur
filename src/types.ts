/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Lead {
  id: string;
  name: string;
  parentName?: string;
  mobile: string;
  email?: string;
  className?: string;
  courseInterested: string;
  source: 'Admission' | 'Demo' | 'ApplyNow' | 'Direct';
  status: 'New' | 'Contacted' | 'Enrolled' | 'Rejected';
  timestamp: string;
  message?: string;
  city?: string;
  qualification?: string;
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  code: string;
  type: 'CGPSC' | 'CGVYAPAM' | 'Tuition' | 'Scholarship' | 'Workshop' | 'Seminar';
  startDate: string;
  endDate: string;
  priority: 'High' | 'Medium' | 'Low';
  isFeatured: boolean;
  isPublished: boolean;
  clicks: number;
  views: number;
}

export interface Course {
  id: string;
  title: string;
  overview: string;
  benefits: string[];
  eligibility: string;
  duration: string;
  faculty: string;
  testimonials: { studentName: string; feedback: string; batch: string }[];
  successStory: string;
}

export interface ActivityLog {
  id: string;
  username: string;
  action: string;
  ip: string;
  timestamp: string;
}

export interface PosterElement {
  id: string;
  type: 'text' | 'image' | 'qr' | 'shape';
  content: string;
  x: number;
  y: number;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  width?: number;
  height?: number;
  align?: 'left' | 'center' | 'right';
}

export interface AdPromptResult {
  headline: string;
  description: string;
  caption: string;
  hashtags: string[];
  cta: string;
}
