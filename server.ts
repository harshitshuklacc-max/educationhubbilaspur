/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Enable JSON body parsing with reasonable limits
app.use(express.json({ limit: '10mb' }));

// Set up server-side database path
const DATABASE_DIR = path.join(process.cwd(), "data");
const DATABASE_FILE = path.join(DATABASE_DIR, "db.json");

// Ensure the data directory and db.json structure exist
if (!fs.existsSync(DATABASE_DIR)) {
  fs.mkdirSync(DATABASE_DIR, { recursive: true });
}

// Simple Helper: SHA256 hashing for secure password storage
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

const defaultAdminPasswordHash = hashPassword("eduhub7476");

// Seeding standard data structure
const initialDb = {
  admin: {
    username: "eduhub",
    passwordHash: defaultAdminPasswordHash,
  },
  courses: [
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
  ],
  campaigns: [
    {
      id: "c1",
      title: "Admissions Open - CGPSC Foundation 2026-27",
      description: "Direct admissions and dynamic scholarship assessment seats are open for the exclusive CGPSC Prelims+Mains batch starting June 15th.",
      code: "CGPSC2026",
      type: "CGPSC",
      startDate: "2026-06-01",
      endDate: "2026-07-31",
      priority: "High",
      isFeatured: true,
      isPublished: true,
      clicks: 1420,
      views: 3120,
    },
    {
      id: "c2",
      title: "Scholarship & Free Demo Week Promo",
      description: "Book an entirely free 3-day demo experience on all competitive batches and grab up to 50% academic scholarship based on selection score.",
      code: "SCHOLAR50",
      type: "Scholarship",
      startDate: "2026-06-01",
      endDate: "2026-06-15",
      priority: "High",
      isFeatured: true,
      isPublished: true,
      clicks: 890,
      views: 1980,
    }
  ],
  leads: [
    {
      id: "l1",
      name: "Amit Patel",
      parentName: "S. K. Patel",
      mobile: "+91 91118 73293",
      email: "amit.patel@gmail.com",
      className: "Graduate",
      courseInterested: "CGPSC Prep",
      source: "Admission",
      status: "New",
      timestamp: "2026-06-01T10:14:00Z",
      message: "Looking for daily evening batches due to job schedule.",
      city: "Bilaspur"
    },
    {
      id: "l2",
      name: "Prerna Tiwari",
      parentName: "Lalit Tiwari",
      mobile: "+91 88776 54321",
      email: "prerna.tiwari@outlook.com",
      className: "Class 12th",
      courseInterested: "School Tuition Classes",
      source: "Demo",
      status: "Contacted",
      timestamp: "2026-06-01T14:30:00Z",
      message: "Interested in Joint Entrance Foundations.",
      city: "Bilaspur"
    }
  ],
  visitorStats: {
    total: 24823,
    active: 13,
    monthly: 4120,
    daily: 212,
    devices: {
      Mobile: 17290,
      Desktop: 6813,
      Tablet: 720
    },
    trafficSources: {
      "Instagram Ads": 12890,
      "Google Search": 7240,
      "Direct Visitor": 3213,
      "Referral / Local": 1480
    },
    pageViews: {
      "Home": 19400,
      "Courses": 10200,
      "AI Poster Builder": 7800,
      "Apply Admission": 5910,
      "Contact Us": 3480
    },
    geography: {
      "Bilaspur City": 18240,
      "Raipur": 3110,
      "Durg": 1240,
      "Korba": 1120,
      "Others": 1113
    }
  },
  activityLogs: [
    {
      id: "log1",
      username: "System",
      action: "Database initialized with secure administration presets and competitive seed courses",
      ip: "127.0.0.1",
      timestamp: "2026-06-02T11:16:00Z"
    }
  ]
};

// Check if db.json exists, if not construct with default structure
if (!fs.existsSync(DATABASE_FILE)) {
  fs.writeFileSync(DATABASE_FILE, JSON.stringify(initialDb, null, 2), "utf8");
} else {
  // Ensure basic stats are populated if any keys are missing
  try {
    const data = JSON.parse(fs.readFileSync(DATABASE_FILE, "utf8"));
    let updated = false;
    if (!data.admin) {
      data.admin = initialDb.admin;
      updated = true;
    }
    if (!data.courses) {
      data.courses = initialDb.courses;
      updated = true;
    }
    if (!data.campaigns) {
      data.campaigns = initialDb.campaigns;
      updated = true;
    }
    if (!data.leads) {
      data.leads = initialDb.leads;
      updated = true;
    }
    if (!data.visitorStats) {
      data.visitorStats = initialDb.visitorStats;
      updated = true;
    }
    if (!data.activityLogs) {
      data.activityLogs = initialDb.activityLogs;
      updated = true;
    }
    if (updated) {
      fs.writeFileSync(DATABASE_FILE, JSON.stringify(data, null, 2), "utf8");
    }
  } catch (err) {
    fs.writeFileSync(DATABASE_FILE, JSON.stringify(initialDb, null, 2), "utf8");
  }
}

// Helper to load db
function loadDB() {
  const fileContent = fs.readFileSync(DATABASE_FILE, "utf8");
  return JSON.parse(fileContent);
}

// Helper to save db
function saveDB(data: any) {
  fs.writeFileSync(DATABASE_FILE, JSON.stringify(data, null, 2), "utf8");
}

// API Routes setup

// Middlewares for security and analytics tracking
app.use((req, res, next) => {
  // Simple check for tracking active sessions or page counters on client calls
  next();
});

// User Session check (Simulating JWT using basic secure headers)
const activeSessions = new Map<string, { username: string; expires: number }>();

function authenticateAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ error: "Unauthorized access: Access token is missing" });
  }
  const session = activeSessions.get(token);
  if (!session || session.expires < Date.now()) {
    return res.status(401).json({ error: "Session expired or invalid token" });
  }
  // Refresh expiry
  session.expires = Date.now() + 3600000;
  next();
}

// -------------------------------------------------------------
// ANALYTICS & VISITOR PUBLIC METRICS
// -------------------------------------------------------------

app.get("/api/analytics", (req, res) => {
  try {
    const db = loadDB();
    // Simulate real-time fluctuant active visitors
    db.visitorStats.active = Math.floor(Math.random() * 8) + 12;
    res.json(db.visitorStats);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/analytics/track", (req, res) => {
  try {
    const { page, device, source, city } = req.body;
    const db = loadDB();
    
    db.visitorStats.total += 1;
    db.visitorStats.daily += 1;
    
    if (page && db.visitorStats.pageViews[page] !== undefined) {
      db.visitorStats.pageViews[page] += 1;
    } else if (page) {
      db.visitorStats.pageViews[page] = 1;
    }
    
    if (device && db.visitorStats.devices[device] !== undefined) {
      db.visitorStats.devices[device] += 1;
    }
    
    if (source && db.visitorStats.trafficSources[source] !== undefined) {
      db.visitorStats.trafficSources[source] += 1;
    } else if (source) {
      db.visitorStats.trafficSources[source] = 1;
    }

    if (city) {
      if (db.visitorStats.geography[city] !== undefined) {
        db.visitorStats.geography[city] += 1;
      } else {
        db.visitorStats.geography[city] = 1;
      }
    }
    
    saveDB(db);
    res.json({ success: true, tracking: { total: db.visitorStats.total, daily: db.visitorStats.daily } });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to update tracking analytics" });
  }
});

// -------------------------------------------------------------
// LEAD REGISTRATION PORTALS (No Login Required)
// -------------------------------------------------------------

app.post("/api/leads", (req, res) => {
  try {
    const { name, parentName, mobile, email, className, courseInterested, source, message, city, qualification } = req.body;
    
    if (!name || !mobile || !courseInterested) {
      return res.status(400).json({ error: "Missing required values: Name, Mobile, and Course Interest are strictly required." });
    }
    
    const db = loadDB();
    const newLead = {
      id: "l_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      name,
      parentName: parentName || "",
      mobile,
      email: email || "",
      className: className || qualification || "",
      courseInterested,
      source: source || "Direct",
      status: "New",
      timestamp: new Date().toISOString(),
      message: message || "",
      city: city || "Bilaspur",
      qualification: qualification || className || ""
    };
    
    db.leads.unshift(newLead);
    
    // Auto logging new submission event trace
    db.activityLogs.unshift({
      id: "act_" + Date.now(),
      username: "Guest Student",
      action: `Created registration inquiry under course: [${courseInterested}] via ${source}`,
      ip: req.ip || "unknown",
      timestamp: new Date().toISOString()
    });
    
    saveDB(db);
    res.json({ success: true, msg: "Your inquiry has been stored successfully. Our expert counsel panel will reach you soon!", lead: newLead });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to submit student inquiry form" });
  }
});

// -------------------------------------------------------------
// CAMPAIGN TRACKING PUBLIC API
// -------------------------------------------------------------

app.get("/api/campaigns", (req, res) => {
  try {
    const db = loadDB();
    res.json(db.campaigns.filter((c: any) => c.isPublished));
  } catch (err: any) {
    res.status(500).json({ error: err?.message });
  }
});

app.post("/api/campaigns/:id/track", (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'click' or 'view'
    const db = loadDB();
    
    const idx = db.campaigns.findIndex((c: any) => c.id === id);
    if (idx !== -1) {
      if (action === "click") {
        db.campaigns[idx].clicks += 1;
      } else {
        db.campaigns[idx].views += 1;
      }
      saveDB(db);
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err?.message });
  }
});

// Get Public Courses
app.get("/api/courses", (req, res) => {
  try {
    const db = loadDB();
    res.json(db.courses);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// AD SECURE REGISTRATION & ADMIN PRIVILEGES (Requires Login)
// -------------------------------------------------------------

app.post("/api/admin/login", (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Please enter your administrative credentials." });
    }
    
    const db = loadDB();
    const inputHash = hashPassword(password);
    
    if (db.admin.username !== username || db.admin.passwordHash !== inputHash) {
      // Register unauthorized attempt in historical event logs for security auditing
      db.activityLogs.unshift({
        id: "act_" + Date.now(),
        username: username,
        action: "FAILED ADMINISTRATIVE LOGIN SUBMISSION",
        ip: req.ip || "unknown",
        timestamp: new Date().toISOString()
      });
      saveDB(db);
      return res.status(401).json({ error: "Incorrect administrative credentials. Please verify your details." });
    }
    
    // Login succeeded, generate session token
    const token = crypto.randomBytes(32).toString("hex");
    activeSessions.set(token, {
      username: username,
      expires: Date.now() + 3600000 // 1 hour expiry
    });
    
    db.activityLogs.unshift({
      id: "act_" + Date.now(),
      username: username,
      action: "ADMINISTRATIVE LOGIN SUCCESSFUL",
      ip: req.ip || "unknown",
      timestamp: new Date().toISOString()
    });
    
    saveDB(db);
    res.json({ success: true, token, username });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/logout", (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (token) {
    activeSessions.delete(token);
  }
  res.json({ success: true, message: "Logged out successfully" });
});

app.get("/api/admin/check", authenticateAdmin, (req, res) => {
  res.json({ loggedIn: true, message: "Administrative authentication is valid" });
});

// Admin Lead Pipeline Management
app.get("/api/admin/leads", authenticateAdmin, (req, res) => {
  try {
    const db = loadDB();
    res.json(db.leads);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Export Leads to CSV Route
app.get("/api/admin/leads/export", authenticateAdmin, (req, res) => {
  try {
    const db = loadDB();
    const leads = db.leads;
    
    let csv = "ID,Student Name,Parent Name,Mobile,Email,Course,Source,Status,Inquiry Date,Message,City\n";
    for (const lead of leads) {
      const sanitizedMsg = (lead.message || "").replace(/,/g, " ").replace(/\n/g, " ");
      csv += `"${lead.id}","${lead.name}","${lead.parentName || ""}","${lead.mobile}","${lead.email || ""}","${lead.courseInterested}","${lead.source}","${lead.status}","${lead.timestamp}","${sanitizedMsg}","${lead.city || ""}"\n`;
    }
    
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=EducationHubLeads.csv");
    res.send(csv);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to generate CSV export details." });
  }
});

app.put("/api/admin/leads/:id", authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status, message } = req.body;
    const db = loadDB();
    
    const idx = db.leads.findIndex((l: any) => l.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Lead not found" });
    }
    
    if (status) db.leads[idx].status = status;
    if (message !== undefined) db.leads[idx].message = message;
    
    db.activityLogs.unshift({
      id: "act_" + Date.now(),
      username: "eduhub",
      action: `Modified lead pipeline for student [${db.leads[idx].name}]: Status set to [${status || db.leads[idx].status}]`,
      ip: req.ip || "unknown",
      timestamp: new Date().toISOString()
    });
    
    saveDB(db);
    res.json({ success: true, lead: db.leads[idx] });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/admin/leads/:id", authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const db = loadDB();
    
    const lead = db.leads.find((l: any) => l.id === id);
    if (!lead) {
      return res.status(404).json({ error: "Lead not found" });
    }
    
    db.leads = db.leads.filter((l: any) => l.id !== id);
    
    db.activityLogs.unshift({
      id: "act_" + Date.now(),
      username: "eduhub",
      action: `Deleted historical lead data for student: [${lead.name}]`,
      ip: req.ip || "unknown",
      timestamp: new Date().toISOString()
    });
    
    saveDB(db);
    res.json({ success: true, message: "Lead removed from system." });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Campaign Management
app.get("/api/admin/campaigns", authenticateAdmin, (req, res) => {
  try {
    const db = loadDB();
    res.json(db.campaigns);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/campaigns", authenticateAdmin, (req, res) => {
  try {
    const { title, description, code, type, startDate, endDate, priority, isFeatured, isPublished } = req.body;
    if (!title || !code || !type) {
      return res.status(400).json({ error: "Campaign title, promotion code, and advertising category are strictly mandatory." });
    }
    
    const db = loadDB();
    const newCampaign = {
      id: "c_" + Date.now(),
      title,
      description: description || "",
      code,
      type,
      startDate: startDate || new Date().toISOString().split("T")[0],
      endDate: endDate || "",
      priority: priority || "Medium",
      isFeatured: !!isFeatured,
      isPublished: isPublished !== undefined ? !!isPublished : true,
      clicks: 0,
      views: 0
    };
    
    db.campaigns.unshift(newCampaign);
    
    db.activityLogs.unshift({
      id: "act_" + Date.now(),
      username: "eduhub",
      action: `Launched new advertising campaign: [${title}] using code: [${code}]`,
      ip: req.ip || "unknown",
      timestamp: new Date().toISOString()
    });
    
    saveDB(db);
    res.json({ success: true, campaign: newCampaign });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/admin/campaigns/:id", authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const db = loadDB();
    
    const idx = db.campaigns.findIndex((c: any) => c.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Campaign not found" });
    }
    
    db.campaigns[idx] = {
      ...db.campaigns[idx],
      ...body
    };
    
    db.activityLogs.unshift({
      id: "act_" + Date.now(),
      username: "eduhub",
      action: `Modified details of advertising campaign: [${db.campaigns[idx].title}]`,
      ip: req.ip || "unknown",
      timestamp: new Date().toISOString()
    });
    
    saveDB(db);
    res.json({ success: true, campaign: db.campaigns[idx] });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/admin/campaigns/:id", authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const db = loadDB();
    
    const campaign = db.campaigns.find((c: any) => c.id === id);
    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }
    
    db.campaigns = db.campaigns.filter((c: any) => c.id !== id);
    
    db.activityLogs.unshift({
      id: "act_" + Date.now(),
      username: "eduhub",
      action: `Deleted advertising campaign entry: [${campaign.title}]`,
      ip: req.ip || "unknown",
      timestamp: new Date().toISOString()
    });
    
    saveDB(db);
    res.json({ success: true, message: "Campaign and conversion statistics removed successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Control Panel System Audit Logs
app.get("/api/admin/logs", authenticateAdmin, (req, res) => {
  try {
    const db = loadDB();
    res.json(db.activityLogs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});


// -------------------------------------------------------------
// AI AD CONTENT GENERATOR PROXY (Uses Server-Side GoogleGenAI SDK)
// -------------------------------------------------------------

app.post("/api/gemini/generate-ad", async (req, res) => {
  try {
    const { prompt, tone, campaignType, targetAudience } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ 
        error: "GEMINI_API_KEY is not defined in the server secrets. Please configure it in your Settings > Secrets panel." 
      });
    }

    // Server-side initialization of premium recommended GoogleGenAI SDK
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': "aistudio-build",
        }
      }
    });

    const finalPrompt = `
      You are the expert marketing director and chief copywriter for "Education Hub Bilaspur" - Bilaspur Chhattisgarh's premier premium coaching institute for CGPSC, CGVYAPAM and higher school success.
      Create conversion-driven, captivating, high-impact localized social media marketing text content based on the following specifications:
      
      Campaign Topic: ${prompt || "General Admissions Open for CGPSC coaching / board preparations"}
      Advertising Tone: ${tone || "Futuristic & Direct"}
      Category Type: ${campaignType || "CGPSC Coaching Excellence"}
      Target Audience: ${targetAudience || "Ambitious students of Chhattisgarh, high-school students, college graduates, or parents in Bilaspur list"}
      
      Return the output as a clean, valid and parseable JSON object matching exactly the following TypeScript schema:
      {
        "headline": "A dynamic high-tech header for a flyer or social card",
        "description": "Short, powerful 1-2 sentence description explaining exclusive state-topper faculty guidance and admission offer benefits",
        "caption": "A thrilling social media body caption detailing features, our Bilaspur physical address (Above Bank of India, Ganga Nagar Sector I, Mangla Chowk), and call to action",
        "hashtags": ["list", "of", "4-7", "relevant", "regional", "hashtags", "like", "CGPSC", "BilaspurCoaching", "EduHubBilaspur"],
        "cta": "Enroll / Book Demo Call to Action Button text"
      }
      
      Do not include any Markdown markdown envelopes or quotes around the JSON. Just return the structured parseable JSON string.
    `;

    // High performance basic text tasks utilize 'gemini-3.5-flash'
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: finalPrompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "";
    let data;
    try {
      data = JSON.parse(responseText.trim());
    } catch (parseErr) {
      // In case formatting wraps inside standard markdown markers
      const firstCurly = responseText.indexOf("{");
      const lastCurly = responseText.lastIndexOf("}");
      if (firstCurly !== -1 && lastCurly !== -1) {
        data = JSON.parse(responseText.substring(firstCurly, lastCurly + 1));
      } else {
        throw new Error("Gemini response is not a valid JSON structure: " + responseText);
      }
    }

    res.json(data);
  } catch (err: any) {
    console.error("Gemini Ad generation failure:", err);
    res.status(500).json({ error: err?.message || "An unexpected error occurred during Gemini AI processing. Kindly try again." });
  }
});


// -------------------------------------------------------------
// VITE AND STATIC ASSETS HANDLERS
// -------------------------------------------------------------

async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    
    // Check if dist folder exists before mounting static middleware
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    } else {
      app.get("*", (req, res) => {
        res.setHeader("Content-Type", "text/html");
        res.send("<h3>Application is preparing builds. Please reload in a moment.</h3>");
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Education Hub Bilaspur Server] Live and running on http://localhost:${PORT}`);
  });
}

initializeServer().catch((err) => {
  console.error("Critical: Failed to boot educational server: ", err);
});
