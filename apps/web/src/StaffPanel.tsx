import React, { useCallback, useEffect, useState } from "react";
import { Archive, Check, Plus, RefreshCw, Send, Settings2, ShieldCheck } from "lucide-react";

type Language = "en" | "kn" | "hi";
type Category = { id: string; name: string };
type Scheme = {
  id: string;
  code: string;
  name: string;
  status: string;
  verification: string;
  level: string;
  summary: string;
  description?: string;
  officialSourceUrl?: string | null;
  createdById?: string | null;
  applicationUrl?: string | null;
  deadline?: string | null;
  category?: Category;
};
type StaffCopy = Record<string, string>;

const API = (import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:4000" : "")).replace(/\/$/, "");
const categoryLabels: Record<string, Record<Language, string>> = {
  "agriculture and farmers": { en: "Agriculture & farmers", kn: "ಕೃಷಿ ಮತ್ತು ರೈತರು", hi: "कृषि और किसान" },
  "education and scholarships": { en: "Education & scholarships", kn: "ಶಿಕ್ಷಣ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ", hi: "शिक्षा और छात्रवृत्ति" },
  "employment and skill development": { en: "Employment & skills", kn: "ಉದ್ಯೋಗ ಮತ್ತು ಕೌಶಲ್ಯ", hi: "रोज़गार और कौशल" },
  "women empowerment": { en: "Women’s empowerment", kn: "ಮಹಿಳಾ ಸಬಲೀಕರಣ", hi: "महिला सशक्तिकरण" },
  "child welfare": { en: "Child welfare", kn: "ಮಕ್ಕಳ ಕಲ್ಯಾಣ", hi: "बाल कल्याण" },
  healthcare: { en: "Healthcare", kn: "ಆರೋಗ್ಯ ಸೇವೆ", hi: "स्वास्थ्य सेवा" },
  housing: { en: "Housing", kn: "ವಸತಿ", hi: "आवास" },
  "financial assistance": { en: "Financial assistance", kn: "ಆರ್ಥಿಕ ನೆರವು", hi: "वित्तीय सहायता" },
  "entrepreneurship and self employment": { en: "Enterprise & self-employment", kn: "ಉದ್ಯಮ ಮತ್ತು ಸ್ವಯಂ ಉದ್ಯೋಗ", hi: "उद्यम और स्वरोज़गार" },
  "social security": { en: "Social security", kn: "ಸಾಮಾಜಿಕ ಭದ್ರತೆ", hi: "सामाजिक सुरक्षा" },
  "disability support": { en: "Disability support", kn: "ಅಂಗವೈಕಲ್ಯ ನೆರವು", hi: "दिव्यांग सहायता" },
  "rural development": { en: "Rural development", kn: "ಗ್ರಾಮೀಣ ಅಭಿವೃದ್ಧಿ", hi: "ग्रामीण विकास" },
};
const staffCopy: Record<Language, StaffCopy> = {
  en: {
    verification: "Verification queue", analytics: "Analytics", categories: "Categories",
    users: "Users & roles", logs: "Audit log", announcements: "Announcements",
    submissions: "My submissions & sourced catalog", submit: "Submit scheme information",
    submitHelp: "Use official source links. Submissions remain unpublished until verified by an administrator.",
    code: "Scheme code", name: "Scheme name", level: "Government level", central: "Central Government",
    state: "Karnataka Government", category: "Category", selectCategory: "Select a category",
    summary: "Short description", description: "Detailed description", benefits: "Benefits (one per line)",
    targets: "Target beneficiaries (comma separated)", source: "Official source URL", application: "Application URL (optional)",
    submitReview: "Submit for review", submitting: "Submitting…", refresh: "Refresh", loading: "Loading staff workspace…",
    loadError: "Staff information could not be loaded.", retry: "Try again", emptyQueue: "The verification queue is clear.",
    emptySubmissions: "You haven’t submitted any scheme information yet.", publish: "Verify and publish",
    edit: "Edit details", save: "Save changes", cancel: "Cancel", archive: "Archive",
    editScheme: "Edit scheme information", deadline: "Deadline (optional)",
    addRule: "Add eligibility rule", field: "Profile field", operator: "Condition", valueJson: "Rule value (JSON)",
    explanation: "Explanation for citizens (optional)", addDocument: "Add required document", documentName: "Document name",
    documentDescription: "Description (optional)", required: "Required", add: "Add",
    created: "Scheme information submitted for review.", publishedSuccess: "Scheme verified and published.",
    archived: "Scheme archived.", updated: "Scheme details updated and sent for review.",
    reviewSent: "Submission sent to the administrator for review.", categoryCreated: "Category added.",
    announcementPublished: "Notice published.", roleUpdated: "User role updated.",
    adminOnly: "Only administrators can change verification status.",
    emptyCategories: "No categories are available.", addCategory: "Add category", categoryName: "Category name",
    citizens: "Citizens", schemes: "All schemes", published: "Published schemes", pending: "Awaiting verification",
    centralCount: "Central schemes", stateCount: "Karnataka schemes", checks: "Eligibility checks",
    eligible: "Potential matches", saved: "Saved schemes", categoryCounts: "Schemes by category",
    email: "Email", role: "Role", createdAt: "Joined", citizen: "Citizen", officer: "Officer", admin: "Admin",
    title: "Notice title", body: "Notice text", publishNotice: "Publish notice",
    noAnnouncements: "No public notices have been published.", noUsers: "No accounts to show.",
    noAudit: "No audit entries to show.", action: "Action", entity: "Record", actor: "Changed by",
    date: "Date", status: "Status", verificationStatus: "Verification", noData: "No records to show.",
    ruleAdded: "Eligibility rule added.", documentAdded: "Document requirement added.",
    archiveConfirm: "Archive this scheme? It will no longer appear as published.",
    editInstructions: "Editing published information returns it to review before it can be published again.",
    reminder: "Only publish scheme information after checking the official source.",
    yes: "Yes", no: "No", saving: "Saving…", create: "Create",
    statusPending: "Awaiting verification", statusPublished: "Published", statusDraft: "Draft",
    statusArchived: "Archived", statusVerified: "Verified", statusUnverified: "Unverified",
    statusReview: "Needs review",
    previousPage: "Previous", nextPage: "Next",
    invalidJson: "Enter a valid JSON value.",
    adminSections: "Administration sections", staffSections: "Staff sections", resultPages: "Staff result pages",
  },
  kn: {
    verification: "ಪರಿಶೀಲನಾ ಸರತಿ", analytics: "ವಿಶ್ಲೇಷಣೆ", categories: "ವಿಭಾಗಗಳು",
    users: "ಬಳಕೆದಾರರು ಮತ್ತು ಪಾತ್ರಗಳು", logs: "ಪರಿಶೀಲನಾ ದಾಖಲೆ", announcements: "ಸೂಚನೆಗಳು",
    submissions: "ನನ್ನ ಸಲ್ಲಿಕೆಗಳು ಮತ್ತು ಮೂಲಗಳ ಪಟ್ಟಿ", submit: "ಯೋಜನೆಯ ಮಾಹಿತಿಯನ್ನು ಸಲ್ಲಿಸಿ",
    submitHelp: "ಅಧಿಕೃತ ಮೂಲದ ಲಿಂಕ್ ಬಳಸಿ. ನಿರ್ವಾಹಕರು ಪರಿಶೀಲಿಸುವವರೆಗೆ ಸಲ್ಲಿಕೆ ಪ್ರಕಟವಾಗುವುದಿಲ್ಲ.",
    code: "ಯೋಜನೆಯ ಕೋಡ್", name: "ಯೋಜನೆಯ ಹೆಸರು", level: "ಸರ್ಕಾರದ ಮಟ್ಟ", central: "ಕೇಂದ್ರ ಸರ್ಕಾರ",
    state: "ಕರ್ನಾಟಕ ಸರ್ಕಾರ", category: "ವಿಭಾಗ", selectCategory: "ವಿಭಾಗ ಆಯ್ಕೆಮಾಡಿ",
    summary: "ಸಂಕ್ಷಿಪ್ತ ವಿವರಣೆ", description: "ವಿವರವಾದ ವಿವರಣೆ", benefits: "ಪ್ರಯೋಜನಗಳು (ಪ್ರತಿ ಸಾಲಿಗೆ ಒಂದು)",
    targets: "ಗುರಿ ಫಲಾನುಭವಿಗಳು (ಅಲ್ಪವಿರಾಮದಿಂದ ಬೇರ್ಪಡಿಸಿ)", source: "ಅಧಿಕೃತ ಮೂಲದ URL", application: "ಅರ್ಜಿ URL (ಐಚ್ಛಿಕ)",
    submitReview: "ಪರಿಶೀಲನೆಗೆ ಸಲ್ಲಿಸಿ", submitting: "ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ…", refresh: "ಮತ್ತೆ ಲೋಡ್ ಮಾಡಿ", loading: "ಸಿಬ್ಬಂದಿ ವಿಭಾಗ ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
    loadError: "ಸಿಬ್ಬಂದಿ ಮಾಹಿತಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.", retry: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ", emptyQueue: "ಪರಿಶೀಲನೆಗೆ ಯಾವುದೇ ಯೋಜನೆಗಳಿಲ್ಲ.",
    emptySubmissions: "ನೀವು ಇನ್ನೂ ಯೋಜನೆಯ ಮಾಹಿತಿಯನ್ನು ಸಲ್ಲಿಸಿಲ್ಲ.", publish: "ಪರಿಶೀಲಿಸಿ ಪ್ರಕಟಿಸಿ",
    edit: "ವಿವರಗಳನ್ನು ತಿದ್ದು", save: "ಬದಲಾವಣೆ ಉಳಿಸಿ", cancel: "ರದ್ದುಮಾಡಿ", archive: "ಆರ್ಕೈವ್ ಮಾಡಿ",
    editScheme: "ಯೋಜನೆಯ ಮಾಹಿತಿಯನ್ನು ತಿದ್ದು", deadline: "ಕೊನೆಯ ದಿನಾಂಕ (ಐಚ್ಛಿಕ)",
    addRule: "ಅರ್ಹತಾ ನಿಯಮ ಸೇರಿಸಿ", field: "ಪ್ರೊಫೈಲ್ ಕ್ಷೇತ್ರ", operator: "ಷರತ್ತು", valueJson: "ನಿಯಮದ ಮೌಲ್ಯ (JSON)",
    explanation: "ನಾಗರಿಕರಿಗೆ ವಿವರಣೆ (ಐಚ್ಛಿಕ)", addDocument: "ಅಗತ್ಯ ದಾಖಲೆ ಸೇರಿಸಿ", documentName: "ದಾಖಲೆಯ ಹೆಸರು",
    documentDescription: "ವಿವರಣೆ (ಐಚ್ಛಿಕ)", required: "ಅಗತ್ಯ", add: "ಸೇರಿಸಿ",
    created: "ಯೋಜನೆಯ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲನೆಗೆ ಸಲ್ಲಿಸಲಾಗಿದೆ.", publishedSuccess: "ಯೋಜನೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಪ್ರಕಟಿಸಲಾಗಿದೆ.",
    archived: "ಯೋಜನೆಯನ್ನು ಆರ್ಕೈವ್ ಮಾಡಲಾಗಿದೆ.", updated: "ವಿವರಗಳನ್ನು ತಿದ್ದು ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.",
    reviewSent: "ಸಲ್ಲಿಕೆಯನ್ನು ನಿರ್ವಾಹಕರ ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.", categoryCreated: "ವಿಭಾಗ ಸೇರಿಸಲಾಗಿದೆ.",
    announcementPublished: "ಸೂಚನೆಯನ್ನು ಪ್ರಕಟಿಸಲಾಗಿದೆ.", roleUpdated: "ಬಳಕೆದಾರರ ಪಾತ್ರವನ್ನು ಬದಲಾಯಿಸಲಾಗಿದೆ.",
    adminOnly: "ಪರಿಶೀಲನೆ ಸ್ಥಿತಿಯನ್ನು ನಿರ್ವಾಹಕರು ಮಾತ್ರ ಬದಲಾಯಿಸಬಹುದು.",
    emptyCategories: "ಯಾವುದೇ ವಿಭಾಗಗಳಿಲ್ಲ.", addCategory: "ವಿಭಾಗ ಸೇರಿಸಿ", categoryName: "ವಿಭಾಗದ ಹೆಸರು",
    citizens: "ನಾಗರಿಕರು", schemes: "ಎಲ್ಲಾ ಯೋಜನೆಗಳು", published: "ಪ್ರಕಟಿತ ಯೋಜನೆಗಳು", pending: "ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ",
    centralCount: "ಕೇಂದ್ರ ಯೋಜನೆಗಳು", stateCount: "ಕರ್ನಾಟಕ ಯೋಜನೆಗಳು", checks: "ಅರ್ಹತಾ ಪರಿಶೀಲನೆಗಳು",
    eligible: "ಸಂಭಾವ್ಯ ಹೊಂದಾಣಿಕೆಗಳು", saved: "ಉಳಿಸಿದ ಯೋಜನೆಗಳು", categoryCounts: "ವಿಭಾಗವಾರು ಯೋಜನೆಗಳು",
    email: "ಇಮೇಲ್", role: "ಪಾತ್ರ", createdAt: "ಸೇರಿದ ದಿನ", citizen: "ನಾಗರಿಕ", officer: "ಅಧಿಕಾರಿ", admin: "ನಿರ್ವಾಹಕ",
    title: "ಸೂಚನೆಯ ಶೀರ್ಷಿಕೆ", body: "ಸೂಚನೆಯ ಪಠ್ಯ", publishNotice: "ಸೂಚನೆ ಪ್ರಕಟಿಸಿ",
    noAnnouncements: "ಸಾರ್ವಜನಿಕ ಸೂಚನೆಗಳು ಇನ್ನೂ ಪ್ರಕಟವಾಗಿಲ್ಲ.", noUsers: "ತೋರಿಸಲು ಖಾತೆಗಳಿಲ್ಲ.",
    noAudit: "ತೋರಿಸಲು ಪರಿಶೀಲನಾ ದಾಖಲೆಗಳಿಲ್ಲ.", action: "ಕ್ರಿಯೆ", entity: "ದಾಖಲೆ", actor: "ಬದಲಿಸಿದವರು",
    date: "ದಿನಾಂಕ", status: "ಸ್ಥಿತಿ", verificationStatus: "ಪರಿಶೀಲನೆ", noData: "ತೋರಿಸಲು ದಾಖಲೆಗಳಿಲ್ಲ.",
    ruleAdded: "ಅರ್ಹತಾ ನಿಯಮವನ್ನು ಸೇರಿಸಲಾಗಿದೆ.", documentAdded: "ದಾಖಲೆ ಅಗತ್ಯವನ್ನು ಸೇರಿಸಲಾಗಿದೆ.",
    archiveConfirm: "ಈ ಯೋಜನೆಯನ್ನು ಆರ್ಕೈವ್ ಮಾಡಬೇಕೇ? ಇದು ಪ್ರಕಟಿತ ಪಟ್ಟಿಯಲ್ಲಿ ಕಾಣಿಸುವುದಿಲ್ಲ.",
    editInstructions: "ಪ್ರಕಟಿತ ಮಾಹಿತಿಯನ್ನು ತಿದ್ದಿದರೆ ಮರುಪ್ರಕಟಣೆಗೆ ಮೊದಲು ಮತ್ತೆ ಪರಿಶೀಲಿಸಬೇಕು.",
    reminder: "ಅಧಿಕೃತ ಮೂಲ ಪರಿಶೀಲಿಸಿದ ನಂತರವೇ ಯೋಜನೆಯ ಮಾಹಿತಿಯನ್ನು ಪ್ರಕಟಿಸಿ.",
    yes: "ಹೌದು", no: "ಇಲ್ಲ", saving: "ಉಳಿಸಲಾಗುತ್ತಿದೆ…", create: "ರಚಿಸಿ",
    statusPending: "ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ", statusPublished: "ಪ್ರಕಟಿಸಲಾಗಿದೆ", statusDraft: "ಕರಡು",
    statusArchived: "ಆರ್ಕೈವ್ ಮಾಡಲಾಗಿದೆ", statusVerified: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ", statusUnverified: "ಪರಿಶೀಲಿಸಿಲ್ಲ",
    statusReview: "ಮರುಪರಿಶೀಲನೆ ಅಗತ್ಯ",
    previousPage: "ಹಿಂದೆ", nextPage: "ಮುಂದೆ",
    invalidJson: "ಮಾನ್ಯ JSON ಮೌಲ್ಯವನ್ನು ನಮೂದಿಸಿ.",
    adminSections: "ನಿರ್ವಾಹಕರ ವಿಭಾಗಗಳು", staffSections: "ಸಿಬ್ಬಂದಿ ವಿಭಾಗಗಳು", resultPages: "ಸಿಬ್ಬಂದಿ ಫಲಿತಾಂಶ ಪುಟಗಳು",
  },
  hi: {
    verification: "सत्यापन कतार", analytics: "विश्लेषिकी", categories: "श्रेणियाँ",
    users: "उपयोगकर्ता और भूमिकाएँ", logs: "ऑडिट लॉग", announcements: "सूचनाएँ",
    submissions: "मेरे सबमिशन और स्रोत सूची", submit: "योजना की जानकारी सबमिट करें",
    submitHelp: "आधिकारिक स्रोत के लिंक दें। प्रशासक के सत्यापन तक सबमिशन प्रकाशित नहीं होगा।",
    code: "योजना कोड", name: "योजना का नाम", level: "सरकारी स्तर", central: "भारत सरकार",
    state: "कर्नाटक सरकार", category: "श्रेणी", selectCategory: "श्रेणी चुनें",
    summary: "संक्षिप्त विवरण", description: "विस्तृत विवरण", benefits: "लाभ (हर पंक्ति में एक)",
    targets: "लक्षित लाभार्थी (अल्पविराम से अलग करें)", source: "आधिकारिक स्रोत URL", application: "आवेदन URL (वैकल्पिक)",
    submitReview: "समीक्षा के लिए सबमिट करें", submitting: "सबमिट हो रहा है…", refresh: "रीफ़्रेश करें", loading: "कर्मचारी कार्यक्षेत्र लोड हो रहा है…",
    loadError: "कर्मचारी जानकारी लोड नहीं हो सकी।", retry: "फिर कोशिश करें", emptyQueue: "सत्यापन कतार खाली है।",
    emptySubmissions: "आपने अभी तक किसी योजना की जानकारी सबमिट नहीं की है।", publish: "सत्यापित करके प्रकाशित करें",
    edit: "विवरण संपादित करें", save: "बदलाव सहेजें", cancel: "रद्द करें", archive: "संग्रहित करें",
    editScheme: "योजना की जानकारी संपादित करें", deadline: "अंतिम तारीख (वैकल्पिक)",
    addRule: "पात्रता नियम जोड़ें", field: "प्रोफ़ाइल फ़ील्ड", operator: "शर्त", valueJson: "नियम मान (JSON)",
    explanation: "नागरिकों के लिए स्पष्टीकरण (वैकल्पिक)", addDocument: "आवश्यक दस्तावेज़ जोड़ें", documentName: "दस्तावेज़ का नाम",
    documentDescription: "विवरण (वैकल्पिक)", required: "ज़रूरी", add: "जोड़ें",
    created: "योजना की जानकारी समीक्षा के लिए सबमिट की गई।", publishedSuccess: "योजना सत्यापित और प्रकाशित हुई।",
    archived: "योजना संग्रहित की गई।", updated: "विवरण संपादित करके समीक्षा के लिए भेजे गए।",
    reviewSent: "सबमिशन प्रशासक की समीक्षा के लिए भेजा गया।", categoryCreated: "श्रेणी जोड़ी गई।",
    announcementPublished: "सूचना प्रकाशित की गई।", roleUpdated: "उपयोगकर्ता की भूमिका अपडेट की गई।",
    adminOnly: "सत्यापन स्थिति केवल प्रशासक बदल सकते हैं।",
    emptyCategories: "कोई श्रेणी उपलब्ध नहीं है।", addCategory: "श्रेणी जोड़ें", categoryName: "श्रेणी का नाम",
    citizens: "नागरिक", schemes: "सभी योजनाएँ", published: "प्रकाशित योजनाएँ", pending: "सत्यापन बाकी",
    centralCount: "केंद्रीय योजनाएँ", stateCount: "कर्नाटक योजनाएँ", checks: "पात्रता जाँच",
    eligible: "संभावित मेल", saved: "सहेजी योजनाएँ", categoryCounts: "श्रेणी के अनुसार योजनाएँ",
    email: "ईमेल", role: "भूमिका", createdAt: "शामिल हुए", citizen: "नागरिक", officer: "अधिकारी", admin: "प्रशासक",
    title: "सूचना का शीर्षक", body: "सूचना का पाठ", publishNotice: "सूचना प्रकाशित करें",
    noAnnouncements: "कोई सार्वजनिक सूचना प्रकाशित नहीं हुई है।", noUsers: "दिखाने के लिए खाते नहीं हैं।",
    noAudit: "दिखाने के लिए ऑडिट प्रविष्टियाँ नहीं हैं।", action: "कार्रवाई", entity: "रिकॉर्ड", actor: "बदलाव करने वाले",
    date: "तारीख", status: "स्थिति", verificationStatus: "सत्यापन", noData: "दिखाने के लिए रिकॉर्ड नहीं हैं।",
    ruleAdded: "पात्रता नियम जोड़ा गया।", documentAdded: "दस्तावेज़ की आवश्यकता जोड़ी गई।",
    archiveConfirm: "इस योजना को संग्रहित करें? यह प्रकाशित सूची में दिखाई नहीं देगी।",
    editInstructions: "प्रकाशित जानकारी संपादित करने पर दोबारा प्रकाशित करने से पहले समीक्षा ज़रूरी होगी।",
    reminder: "योजना की जानकारी केवल आधिकारिक स्रोत जाँचने के बाद प्रकाशित करें।",
    yes: "हाँ", no: "नहीं", saving: "सहेजा जा रहा है…", create: "बनाएँ",
    statusPending: "सत्यापन बाकी", statusPublished: "प्रकाशित", statusDraft: "ड्राफ़्ट",
    statusArchived: "संग्रहित", statusVerified: "सत्यापित", statusUnverified: "असत्यापित",
    statusReview: "समीक्षा ज़रूरी",
    previousPage: "पिछला", nextPage: "अगला",
    invalidJson: "मान्य JSON मान दर्ज करें।",
    adminSections: "प्रशासन अनुभाग", staffSections: "कर्मचारी अनुभाग", resultPages: "कर्मचारी परिणाम पृष्ठ",
  },
};

async function api<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API}${path}`, { ...init, headers });
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error?.message ?? `Request failed (${response.status}).`);
  return data as T;
}

const adminTabs = ["verification", "analytics", "categories", "users", "announcements", "logs"] as const;
type AdminTab = (typeof adminTabs)[number] | "submissions";

export function StaffPanel({ token, role, language = "en" }: { token: string; role: string; language?: Language }) {
  const t = (key: string) => staffCopy[language][key] ?? key;
  const categoryName = (name: string) => categoryLabels[name.toLowerCase()]?.[language] ?? name;
  const [tab, setTab] = useState<AdminTab>(role === "ADMIN" ? "verification" : "submissions");
  const [listPage, setListPage] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const categoriesResponse = await api<{ items: Category[] }>("/api/categories", token);
      setCategories(categoriesResponse.items ?? []);
      const paths: Record<AdminTab, string> = {
        verification: "/api/admin/verification-queue",
        analytics: "/api/admin/analytics",
        categories: "/api/categories",
        users: "/api/admin/users",
        announcements: "/api/announcements",
        logs: "/api/admin/audit-logs",
        submissions: "/api/officer/schemes",
      };
      const pagedPath = tab === "users" || tab === "logs" ? `${paths[tab]}?page=${listPage}` : paths[tab];
      setData(await api(pagedPath, token));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t("loadError"));
    } finally {
      setLoading(false);
    }
  }, [tab, token, listPage]);

  useEffect(() => { void load(); }, [load, reload]);

  async function mutate<T>(path: string, method: string, body?: unknown, success?: string): Promise<T | undefined> {
    setBusy(true);
    setError("");
    try {
      const response = await api<T>(path, token, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
      if (success) setNotice(success);
      setReload((value) => value + 1);
      return response;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t("loadError"));
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  const admin = role === "ADMIN";
  const currentTabs = admin ? adminTabs : ["submissions" as const];
  return (
    <section className="staff" aria-label={admin ? t("verification") : t("submissions")}>
      <nav className="staff-subnav" aria-label={admin ? t("adminSections") : t("staffSections")}>
        {currentTabs.map((name) => <button type="button" className={tab === name ? "is-current" : ""} key={name} onClick={() => { setTab(name); setListPage(1); setNotice(""); setError(""); }}>{t(name)}</button>)}
      </nav>
      <div className="staff-top">
        <h2>{t(tab)}</h2>
        <button type="button" className="button button-outline" onClick={() => setReload((value) => value + 1)} disabled={loading}>
          <RefreshCw size={14} />{t("refresh")}
        </button>
      </div>
      {notice && <p className="staff-notice" role="status">{notice}</p>}
      {error && <div className="staff-notice staff-error" role="alert"><p>{error}</p><button className="button button-outline" onClick={() => setReload((value) => value + 1)}>{t("retry")}</button></div>}
      {loading ? <div className="state-panel" role="status">{t("loading")}</div> : !error && (
        <>
          {(tab === "verification" || tab === "submissions") && (
            <SchemeSubmissionForm
              categories={categories}
              t={t}
              categoryName={categoryName}
              busy={busy}
              onSubmit={async (body) => (await mutate("/api/admin/schemes", "POST", body, t("created"))) !== undefined}
            />
          )}
          {tab === "verification" && <VerificationQueue items={data?.items ?? []} categories={categories} t={t} busy={busy} mutate={mutate} />}
          {tab === "submissions" && <OfficerQueue items={data?.items ?? []} t={t} mutate={mutate} />}
          {tab === "analytics" && <Analytics data={data ?? {}} categories={categories} categoryName={categoryName} t={t} />}
          {tab === "categories" && <CategoryManager categories={categories} categoryName={categoryName} t={t} busy={busy} mutate={mutate} onCreate={async (name) => (await mutate("/api/admin/categories", "POST", { name }, t("categoryCreated"))) !== undefined} />}
          {tab === "users" && <UserManager items={data?.items ?? []} t={t} onRole={(id, nextRole) => void mutate(`/api/admin/users/${id}/role`, "PATCH", { role: nextRole }, t("roleUpdated"))} />}
          {tab === "announcements" && <AnnouncementManager items={data?.items ?? []} t={t} busy={busy} onCreate={async (body) => (await mutate("/api/admin/announcements", "POST", body, t("announcementPublished"))) !== undefined} />}
          {tab === "logs" && <AuditLog items={data?.items ?? []} t={t} />}
          {(tab === "users" || tab === "logs") && Number(data?.total) > 30 && (
            <nav className="scheme-pagination" aria-label={t("resultPages")}>
              <button type="button" className="button button-outline" disabled={listPage <= 1} onClick={() => setListPage((page) => page - 1)}>{t("previousPage")}</button>
              <span>{listPage} / {Math.ceil(Number(data.total) / 30)}</span>
              <button type="button" className="button button-outline" disabled={listPage >= Math.ceil(Number(data.total) / 30)} onClick={() => setListPage((page) => page + 1)}>{t("nextPage")}</button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}

function SchemeSubmissionForm({ categories, t, categoryName, busy, onSubmit }: {
  categories: Category[];
  t: (key: string) => string;
  categoryName: (name: string) => string;
  busy: boolean;
  onSubmit: (data: Record<string, unknown>) => Promise<boolean>;
}) {
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const saved = await onSubmit({
      code: values.get("code"),
      name: values.get("name"),
      level: values.get("level"),
      categoryId: values.get("categoryId"),
      summary: values.get("summary"),
      description: values.get("description"),
      benefits: String(values.get("benefits") ?? "").split("\n").map((line) => line.trim()).filter(Boolean),
      targetBeneficiaries: String(values.get("targets") ?? "").split(",").map((line) => line.trim()).filter(Boolean),
      officialSourceUrl: values.get("source"),
      applicationUrl: values.get("application") || undefined,
    });
    if (saved) form.reset();
  }
  return (
    <form className="staff-form" onSubmit={submit}>
      <h3><Plus size={16} />{t("submit")}</h3>
      <p>{t("submitHelp")} {t("reminder")}</p>
      <div className="form-grid">
        <label>{t("code")}<input name="code" required minLength={2} maxLength={60} /></label>
        <label>{t("name")}<input name="name" required minLength={3} maxLength={180} /></label>
        <label>{t("level")}<select name="level"><option value="CENTRAL">{t("central")}</option><option value="STATE">{t("state")}</option></select></label>
        <label>{t("category")}<select name="categoryId" required defaultValue=""><option value="" disabled>{t("selectCategory")}</option>{categories.map((category) => <option value={category.id} key={category.id}>{categoryName(category.name)}</option>)}</select></label>
        <label className="wide">{t("summary")}<textarea name="summary" required minLength={10} maxLength={500} /></label>
        <label className="wide">{t("description")}<textarea name="description" required minLength={10} /></label>
        <label className="wide">{t("benefits")}<textarea name="benefits" /></label>
        <label className="wide">{t("targets")}<input name="targets" /></label>
        <label>{t("source")}<input name="source" type="url" required placeholder="https://" /></label>
        <label>{t("application")}<input name="application" type="url" placeholder="https://" /></label>
      </div>
      <button className="button button-primary" disabled={busy}>{busy ? t("submitting") : t("submitReview")} <Send size={14} /></button>
    </form>
  );
}

function statusLabel(status: string, t: (key: string) => string) {
  const keys: Record<string, string> = {
    PENDING_VERIFICATION: "statusPending",
    PUBLISHED: "statusPublished",
    DRAFT: "statusDraft",
    ARCHIVED: "statusArchived",
    VERIFIED: "statusVerified",
    UNVERIFIED: "statusUnverified",
    NEEDS_REVIEW: "statusReview",
  };
  return t(keys[status] ?? status);
}

function VerificationQueue({ items, categories, t, busy, mutate }: {
  items: Scheme[];
  categories: Category[];
  t: (key: string) => string;
  busy: boolean;
  mutate: <T>(path: string, method: string, body?: unknown, success?: string) => Promise<T | undefined>;
}) {
  return (
    <>
      <div className="staff-section-heading"><h3>{t("verification")}</h3><span>{items.length}</span></div>
      {items.length ? items.map((scheme) => (
        <VerificationRecord key={scheme.id} scheme={scheme} categories={categories} t={t} busy={busy} mutate={mutate} />
      )) : <p className="staff-empty">{t("emptyQueue")}</p>}
    </>
  );
}

function VerificationRecord({ scheme, categories, t, busy, mutate }: {
  scheme: Scheme;
  categories: Category[];
  t: (key: string) => string;
  busy: boolean;
  mutate: <T>(path: string, method: string, body?: unknown, success?: string) => Promise<T | undefined>;
}) {
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [ruleError, setRuleError] = useState("");
  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body: Record<string, unknown> = {
      name: form.get("name"),
      summary: form.get("summary"),
      description: form.get("description"),
      officialSourceUrl: form.get("source"),
      applicationUrl: form.get("application") || undefined,
    };
    body.deadline = form.get("deadline") || null;
    const result = await mutate(`/api/admin/schemes/${scheme.id}`, "PUT", body, t("updated"));
    if (result) setEditing(false);
  }
  async function addRule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRuleError("");
    const element = event.currentTarget;
    const form = new FormData(element);
    let value: unknown;
    try {
      value = JSON.parse(String(form.get("value")));
    } catch {
      setRuleError(t("invalidJson"));
      return;
    }
    const result = await mutate(`/api/admin/schemes/${scheme.id}/rules`, "POST", {
      field: form.get("field"),
      operator: form.get("operator"),
      value,
      explanation: form.get("explanation") || undefined,
      mandatory: true,
    }, t("ruleAdded"));
    if (result) element.reset();
  }
  async function addDocument(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const result = await mutate(`/api/admin/schemes/${scheme.id}/documents`, "POST", {
      name: form.get("name"),
      description: form.get("description") || undefined,
      required: form.get("required") === "on",
    }, t("documentAdded"));
    if (result) element.reset();
  }
  return (
    <article className="staff-record">
      <div className="staff-record-head">
        <div><span className="staff-status">{scheme.code} · {statusLabel(scheme.verification, t)}</span><h4>{scheme.name}</h4></div>
        <span className="staff-status">{statusLabel(scheme.status, t)}</span>
      </div>
      <p>{scheme.summary}</p>
      {scheme.officialSourceUrl && <a className="official-link" href={scheme.officialSourceUrl} target="_blank" rel="noreferrer">{t("source")} ↗</a>}
      <div className="staff-actions">
        <button className="button button-primary" disabled={busy} onClick={() => void mutate(`/api/admin/schemes/${scheme.id}/publish`, "POST", undefined, t("publishedSuccess"))}><ShieldCheck size={13} />{t("publish")}</button>
        <button className="button button-outline" onClick={() => { setEditing((value) => !value); setExpanded(false); }}><Settings2 size={13} />{t(editing ? "cancel" : "edit")}</button>
        <button className="button button-outline" onClick={() => setExpanded((value) => !value)}><Plus size={13} />{t("addRule")} / {t("addDocument")}</button>
        <button className="button button-outline" disabled={busy} onClick={() => {
          if (window.confirm(t("archiveConfirm"))) void mutate(`/api/admin/schemes/${scheme.id}`, "DELETE", undefined, t("archived"));
        }}><Archive size={13} />{t("archive")}</button>
      </div>
      {editing && <form className="staff-inline-form" onSubmit={saveEdit}>
        <p className="staff-help">{t("editInstructions")}</p>
        <div className="inline-fields">
          <label>{t("name")}<input name="name" defaultValue={scheme.name} required minLength={3} /></label>
          <label>{t("deadline")}<input name="deadline" type="date" defaultValue={scheme.deadline?.slice(0, 10) ?? ""} /></label>
        </div>
        <label>{t("summary")}<textarea name="summary" defaultValue={scheme.summary} required minLength={10} /></label>
        <label>{t("description")}<textarea name="description" defaultValue={scheme.description ?? ""} required minLength={10} /></label>
        <div className="inline-fields">
          <label>{t("source")}<input name="source" type="url" defaultValue={scheme.officialSourceUrl ?? ""} required /></label>
          <label>{t("application")}<input name="application" type="url" defaultValue={scheme.applicationUrl ?? ""} /></label>
        </div>
        <button className="button button-primary" disabled={busy}>{busy ? t("saving") : t("save")}</button>
      </form>}
      {expanded && <div className="staff-inline-form">
        <form className="staff-inline-form" onSubmit={addRule}>
          <strong>{t("addRule")}</strong>
          <div className="inline-fields">
            <label>{t("field")}<input name="field" placeholder="district, farmer, annualFamilyIncome" required maxLength={80} /></label>
            <label>{t("operator")}<select name="operator"><option>EQ</option><option>NE</option><option>GT</option><option>GTE</option><option>LT</option><option>LTE</option><option>IN</option><option>NOT_IN</option><option>BETWEEN</option><option>IS_TRUE</option><option>IS_FALSE</option></select></label>
          </div>
          <label>{t("valueJson")}<input name="value" required placeholder={'"Karnataka"'} /></label>
          <label>{t("explanation")}<input name="explanation" maxLength={300} /></label>
          {ruleError && <p className="staff-help staff-error">{ruleError}</p>}
          <button className="button button-outline" disabled={busy}>{t("addRule")}</button>
        </form>
        <form className="staff-inline-form" onSubmit={addDocument}>
          <strong>{t("addDocument")}</strong>
          <label>{t("documentName")}<input name="name" required minLength={2} maxLength={160} /></label>
          <label>{t("documentDescription")}<input name="description" maxLength={500} /></label>
          <label className="toggle-row"><input type="checkbox" name="required" defaultChecked /><span>{t("required")}</span></label>
          <button className="button button-outline" disabled={busy}>{t("addDocument")}</button>
        </form>
      </div>}
      {categories.length === 0 && <p className="staff-help">{t("emptyCategories")}</p>}
    </article>
  );
}

function OfficerQueue({ items, t, mutate }: {
  items: Scheme[];
  t: (key: string) => string;
  mutate: <T>(path: string, method: string, body?: unknown, success?: string) => Promise<T | undefined>;
}) {
  return (
    <>
      <div className="staff-section-heading"><h3>{t("submissions")}</h3><span>{items.length}</span></div>
      {items.length ? items.map((scheme) => (
        <article className="staff-record" key={scheme.id}>
          <div className="staff-record-head"><div><span className="staff-status">{scheme.code} · {statusLabel(scheme.verification, t)}</span><h4>{scheme.name}</h4></div><span className="staff-status">{statusLabel(scheme.status, t)}</span></div>
          <p>{scheme.summary}</p>
          {scheme.officialSourceUrl && <a className="official-link" href={scheme.officialSourceUrl} target="_blank" rel="noreferrer">{t("source")} ↗</a>}
          {scheme.createdById && scheme.status !== "PENDING_VERIFICATION" && <button className="button button-outline" onClick={() => void mutate(`/api/officer/schemes/${scheme.id}/submit-review`, "POST", undefined, t("reviewSent"))}><Send size={13} />{t("submitReview")}</button>}
        </article>
      )) : <p className="staff-empty">{t("emptySubmissions")}</p>}
    </>
  );
}

function Analytics({ data, categories, categoryName, t }: { data: Record<string, any>; categories: Category[]; categoryName: (name: string) => string; t: (key: string) => string }) {
  const metrics = [
    ["citizens", data.citizens], ["schemes", data.schemes], ["published", data.published], ["pending", data.pending],
    ["centralCount", data.central], ["stateCount", data.state], ["checks", data.eligibilityChecks], ["eligible", data.eligibleResults], ["saved", data.savedSchemes],
  ] as const;
  return (
    <>
      <div className="admin-metrics">
        {metrics.map(([label, value]) => <article className="metric-card" key={label}><span>{t(label)}</span><strong>{Number(value ?? 0).toLocaleString()}</strong></article>)}
      </div>
      <div className="staff-section-heading"><h3>{t("categoryCounts")}</h3></div>
      {data.byCategory?.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{t("category")}</th><th>{t("schemes")}</th></tr></thead><tbody>{data.byCategory.map((row: any) => <tr key={row.categoryId}><td>{categoryName(categories.find((category) => category.id === row.categoryId)?.name ?? "—")}</td><td>{row._count?.id ?? 0}</td></tr>)}</tbody></table></div> : <p className="staff-empty">{t("noData")}</p>}
    </>
  );
}

function CategoryManager({ categories, categoryName, t, busy, mutate, onCreate }: {
  categories: Category[];
  categoryName: (name: string) => string;
  t: (key: string) => string;
  busy: boolean;
  mutate: <T>(path: string, method: string, body?: unknown, success?: string) => Promise<T | undefined>;
  onCreate: (name: string) => Promise<boolean>;
}) {
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (await onCreate(String(new FormData(form).get("name")))) form.reset();
  }
  return (
    <>
      <form className="staff-inline-form" onSubmit={submit}>
        <strong>{t("addCategory")}</strong>
        <div className="inline-fields"><label>{t("categoryName")}<input name="name" required minLength={2} maxLength={100} /></label><button className="button button-primary" disabled={busy}>{t("create")} <Plus size={14} /></button></div>
      </form>
      {categories.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{t("category")}</th><th>ID</th><th>{t("status")}</th></tr></thead><tbody>{categories.map((category) => (
        <tr key={category.id}>
          <td><strong>{categoryName(category.name)}</strong></td>
          <td>{category.id}</td>
          <td>
            <button type="button" className="button button-outline" disabled={busy} onClick={() => {
              const name = window.prompt(t("categoryName"), category.name);
              if (name?.trim()) void mutate(`/api/admin/categories/${category.id}`, "PATCH", { name: name.trim() }, t("updated"));
            }}>{t("edit")}</button>{" "}
            <button type="button" className="button button-outline" disabled={busy} onClick={() => {
              if (window.confirm(t("archiveConfirm"))) void mutate(`/api/admin/categories/${category.id}`, "DELETE", undefined, t("archived"));
            }}>{t("archive")}</button>
          </td>
        </tr>
      ))}</tbody></table></div> : <p className="staff-empty">{t("emptyCategories")}</p>}
    </>
  );
}

function UserManager({ items, t, onRole }: {
  items: Array<{ id: string; email: string; role: string; createdAt: string; profile?: { fullName?: string; district?: string } }>;
  t: (key: string) => string;
  onRole: (id: string, role: string) => void;
}) {
  return items.length ? (
    <div className="admin-table-wrap"><table className="admin-table">
      <thead><tr><th>{t("name")}</th><th>{t("email")}</th><th>{t("role")}</th><th>{t("createdAt")}</th></tr></thead>
      <tbody>{items.map((user) => <tr key={user.id}>
        <td><strong>{user.profile?.fullName || user.profile?.district || "—"}</strong></td><td>{user.email}</td>
        <td><select aria-label={`${t("role")}: ${user.email}`} value={user.role} onChange={(event) => onRole(user.id, event.target.value)}>
          <option value="CITIZEN">{t("citizen")}</option><option value="OFFICER">{t("officer")}</option><option value="ADMIN">{t("admin")}</option>
        </select></td>
        <td>{new Date(user.createdAt).toLocaleDateString()}</td>
      </tr>)}</tbody>
    </table></div>
  ) : <p className="staff-empty">{t("noUsers")}</p>;
}

function AnnouncementManager({ items, t, busy, onCreate }: {
  items: Array<{ id: string; title: string; body: string; publishedAt?: string }>;
  t: (key: string) => string;
  busy: boolean;
  onCreate: (data: Record<string, unknown>) => Promise<boolean>;
}) {
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    if (await onCreate({ title: values.get("title"), body: values.get("body") })) form.reset();
  }
  return (
    <>
      <form className="staff-form" onSubmit={submit}>
        <h3>{t("publishNotice")}</h3>
        <div className="form-grid">
          <label className="wide">{t("title")}<input name="title" minLength={3} maxLength={160} required /></label>
          <label className="wide">{t("body")}<textarea name="body" minLength={10} maxLength={4000} required /></label>
        </div>
        <button className="button button-primary" disabled={busy}>{t("publishNotice")} <Send size={14} /></button>
      </form>
      <div className="staff-section-heading"><h3>{t("announcements")}</h3><span>{items.length}</span></div>
      {items.length ? items.map((item) => <article className="staff-record" key={item.id}><span className="staff-status">{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : ""}</span><h4>{item.title}</h4><p>{item.body}</p></article>) : <p className="staff-empty">{t("noAnnouncements")}</p>}
    </>
  );
}

function AuditLog({ items, t }: {
  items: Array<{ id: string; action: string; entity: string; entityId?: string; createdAt: string; actor?: { email: string } }>;
  t: (key: string) => string;
}) {
  return items.length ? (
    <div className="admin-table-wrap"><table className="admin-table">
      <thead><tr><th>{t("action")}</th><th>{t("entity")}</th><th>{t("actor")}</th><th>{t("date")}</th></tr></thead>
      <tbody>{items.map((item) => <tr key={item.id}><td><strong>{item.action}</strong></td><td>{item.entity}{item.entityId ? ` · ${item.entityId}` : ""}</td><td>{item.actor?.email ?? "—"}</td><td>{new Date(item.createdAt).toLocaleString()}</td></tr>)}</tbody>
    </table></div>
  ) : <p className="staff-empty">{t("noAudit")}</p>;
}
