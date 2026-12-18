import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  GraduationCap,
  HeartPulse,
  House,
  Landmark,
  Languages,
  Menu,
  Search,
  ShieldCheck,
  Sprout,
  UserRound,
  X,
} from "lucide-react";
import { StaffPanel } from "./StaffPanel";
import "./style.css";

type Language = "en" | "kn" | "hi";
type Page =
  | "home"
  | "login"
  | "register"
  | "profile"
  | "eligibility"
  | "dashboard"
  | "recommendations"
  | "saved"
  | "history"
  | "notifications"
  | "admin"
  | "officer";
type Category = { id: string; name: string };
type Scheme = {
  id: string;
  name: string;
  summary: string;
  level: "CENTRAL" | "STATE";
  category?: Category;
  officialSourceUrl?: string | null;
  applicationUrl?: string | null;
  deadline?: string | null;
};
type ProfileData = {
  fullName?: string | null;
  district?: string | null;
  taluk?: string | null;
  occupation?: string | null;
  annualFamilyIncome?: number | string | null;
  preferredLanguage?: Language | null;
  farmer?: boolean | null;
  disability?: boolean | null;
  employmentStatus?: string | null;
};
type ApiError = { error?: { message?: string } };
type Copy = Record<string, string>;

class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

const API = (import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:4000" : "")).replace(/\/$/, "");
const copy: Record<Language, Copy> = {
  en: {
    documentTitle: "JanaSahay — Government support, easier to find",
    metaDescription: "Find verified government welfare schemes and understand where to start, in English, Kannada, or Hindi.",
    homeLabel: "JanaSahay home",
    clearSearch: "Clear search",
    dismissNotice: "Dismiss notice",
    schemePages: "Scheme result pages",
    navExplore: "Explore schemes",
    navHow: "How it works",
    navAbout: "About JanaSahay",
    signIn: "Sign in",
    createAccount: "Create account",
    dashboard: "My dashboard",
    profile: "My profile",
    saved: "Saved schemes",
    history: "Eligibility history",
    notifications: "Notices",
    admin: "Admin workspace",
    officer: "Staff workspace",
    signOut: "Sign out",
    language: "Language",
    menu: "Open navigation",
    closeMenu: "Close navigation",
    eyebrow: "GOVERNMENT SUPPORT, MADE EASIER TO FIND",
    heroLine1: "A little support",
    heroLine2: "can change",
    heroLine3: "everything.",
    heroIntro:
      "Find verified welfare schemes from the Government of India and Karnataka, and understand where to start—with clear information in the language you prefer.",
    findSchemes: "Find support for me",
    browseSchemes: "Browse verified schemes",
    freePrivate: "Free to use",
    yourData: "Your information stays yours",
    languagesSupported: "English, ಕನ್ನಡ and हिन्दी",
    visualNote: "The right support,\ncloser to home.",
    categoriesEyebrow: "START WITH WHAT MATTERS",
    categoriesTitle: "What are you looking for?",
    categoriesIntro: "Choose an area to narrow the schemes listed below.",
    allCategories: "All categories",
    central: "Central Government",
    karnataka: "Karnataka Government",
    searchLabel: "Search schemes",
    searchPlaceholder: "Search schemes, benefits, or departments",
    loadingSchemes: "Finding verified schemes…",
    noSchemes: "No verified published schemes match this search yet.",
    noSchemesHint: "Try a different search, or clear the filters.",
    schemesError: "We couldn’t load schemes right now.",
    retry: "Try again",
    source: "Official information",
    apply: "Visit application page",
    checkEligibility: "Check eligibility",
    saveScheme: "Save scheme",
    removeSaved: "Remove from saved",
    savedSuccess: "Scheme saved to your account.",
    removedSuccess: "Scheme removed from your saved list.",
    signInToSave: "Sign in to save schemes.",
    howEyebrow: "A CLEARER WAY FORWARD",
    howTitle: "Three steps to find your next step.",
    stepOne: "Explore",
    stepOneText: "Browse verified central and Karnataka schemes by need, category, or keyword.",
    stepTwo: "Share what matters",
    stepTwoText: "Add only the profile details that help assess a scheme’s published conditions.",
    stepThree: "Understand your options",
    stepThreeText: "Review an informational match and follow the official source for the final word.",
    aboutTitle: "Information to help you take the next step.",
    aboutText:
      "JanaSahay is an independent academic project. It is not affiliated with or endorsed by any government department.",
    disclaimer:
      "Eligibility results are informational only and are not an application, approval, or guarantee. Always confirm requirements with the responsible department.",
    announcements: "Latest notices",
    noAnnouncements: "There are no current public notices.",
    accountTitle: "Your JanaSahay account",
    backHome: "Back to explore",
    welcomeBack: "Welcome back",
    createYourAccount: "Create your account",
    fullName: "Full name",
    email: "Email address",
    password: "Password",
    passwordHint: "Use at least 10 characters.",
    consent: "I agree to use my profile information for scheme recommendations.",
    submitSignIn: "Sign in",
    submitRegister: "Create account",
    newHere: "New to JanaSahay?",
    alreadyAccount: "Already have an account?",
    registerLink: "Create an account",
    loginLink: "Sign in instead",
    profileTitle: "Your citizen profile",
    profileIntro: "Share only what you’re comfortable sharing. These details stay in your account.",
    district: "District",
    taluk: "Taluk",
    occupation: "Occupation",
    familyIncome: "Annual family income (₹)",
    employment: "Employment status",
    farmer: "Are you a farmer?",
    disability: "Do you have a disability?",
    chooseOne: "Prefer not to say",
    yes: "Yes",
    no: "No",
    languagePreference: "Preferred language",
    saveProfile: "Save profile",
    saving: "Saving…",
    profileSaved: "Profile saved.",
    profileLoadError: "We couldn’t load your profile.",
    eligibilityTitle: "Check your eligibility",
    eligibilityIntro: "Save your profile first, then compare it with this scheme’s published criteria.",
    runCheck: "Check this scheme",
    checking: "Checking…",
    potentiallyEligible: "You may meet the listed conditions",
    needsReview: "More information may be needed",
    notEligible: "One or more listed conditions may not match",
    matched: "Conditions that appear to match",
    missing: "Information still needed",
    failed: "Conditions to review",
    informationalOnly: "This is an informational recommendation only. The responsible department makes the final decision.",
    completeProfile: "Complete your profile before checking eligibility.",
    dataLoading: "Loading your information…",
    dataError: "We couldn’t load this information.",
    emptySaved: "You haven’t saved any schemes yet.",
    emptyHistory: "Your eligibility checks will appear here.",
    emptyNotifications: "You’re all caught up. There are no notices in your account.",
    noHistory: "No checks to show yet.",
    markRead: "Mark as read",
    markedRead: "Notice marked as read.",
    accountOverview: "Your account at a glance",
    accountRole: "Account type",
    accountEmail: "Signed in as",
    recentSaved: "Saved schemes",
    recentChecks: "Recent eligibility checks",
    recommendations: "Recommendations",
    recommendationOverview: "Scheme recommendation overview",
    noRecommendations: "No published schemes are available for a recommendation overview.",
    runRecommendations: "Refresh recommendations",
    noticePreferences: "Reminder preferences",
    reminderEmail: "Email me when my saved schemes have a new notice",
    reminderDeadline: "Remind me to review scheme deadlines",
    reminderSaved: "Your reminder preferences are saved to your account. Email delivery is not enabled.",
    viewAll: "View all",
    centralShort: "Central",
    stateShort: "Karnataka",
    emptyCategories: "Categories are temporarily unavailable.",
    shownCount: "schemes shown",
    savedCount: "schemes saved",
    checksCount: "eligibility checks",
    noticesCount: "notices",
    previousPage: "Previous",
    nextPage: "Next",
    totalSchemes: "verified schemes available",
    footerProject: "An independent academic project",
    footerDisclaimer: "Not an official government website. Verify scheme details with official sources.",
    accountRequired: "Please sign in to continue.",
    serviceUnavailable: "JanaSahay is temporarily unavailable. The sign-in or database service could not be reached. Please try again shortly.",
  },
  kn: {
    documentTitle: "ಜನಸಹಾಯ — ಸರ್ಕಾರಿ ನೆರವನ್ನು ಸುಲಭವಾಗಿ ಹುಡುಕಿ",
    metaDescription: "ಇಂಗ್ಲಿಷ್, ಕನ್ನಡ ಅಥವಾ ಹಿಂದಿಯಲ್ಲಿ ಪರಿಶೀಲಿತ ಸರ್ಕಾರಿ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ.",
    homeLabel: "ಜನಸಹಾಯ ಮುಖಪುಟ",
    clearSearch: "ಹುಡುಕಾಟ ತೆರವುಗೊಳಿಸಿ",
    dismissNotice: "ಸೂಚನೆ ಮುಚ್ಚಿ",
    schemePages: "ಯೋಜನೆಗಳ ಪುಟಗಳು",
    navExplore: "ಯೋಜನೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ",
    navHow: "ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    navAbout: "ಜನಸಹಾಯ ಕುರಿತು",
    signIn: "ಲಾಗಿನ್",
    createAccount: "ಖಾತೆ ತೆರೆಯಿರಿ",
    dashboard: "ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    profile: "ನನ್ನ ಪ್ರೊಫೈಲ್",
    saved: "ಉಳಿಸಿದ ಯೋಜನೆಗಳು",
    history: "ಅರ್ಹತೆ ಪರಿಶೀಲನೆಗಳು",
    notifications: "ಸೂಚನೆಗಳು",
    admin: "ನಿರ್ವಾಹಕರ ವಿಭಾಗ",
    officer: "ಸಿಬ್ಬಂದಿ ವಿಭಾಗ",
    signOut: "ಲಾಗ್ ಔಟ್",
    language: "ಭಾಷೆ",
    menu: "ನ್ಯಾವಿಗೇಶನ್ ತೆರೆಯಿರಿ",
    closeMenu: "ನ್ಯಾವಿಗೇಶನ್ ಮುಚ್ಚಿರಿ",
    eyebrow: "ಸರ್ಕಾರಿ ನೆರವು, ಈಗ ಸುಲಭವಾಗಿ ಲಭ್ಯ",
    heroLine1: "ಸ್ವಲ್ಪ ನೆರವು",
    heroLine2: "ನಿಮ್ಮ ಜೀವನದಲ್ಲಿ",
    heroLine3: "ಬದಲಾವಣೆ ತರಬಹುದು.",
    heroIntro:
      "ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕ ಸರ್ಕಾರಗಳ ಪರಿಶೀಲಿತ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ. ನಿಮಗೆ ಅನುಕೂಲವಾದ ಭಾಷೆಯಲ್ಲಿ, ಎಲ್ಲಿ ಪ್ರಾರಂಭಿಸಬೇಕು ಎಂದು ತಿಳಿಯಿರಿ.",
    findSchemes: "ನನಗೆ ನೆರವು ಹುಡುಕಿ",
    browseSchemes: "ಪರಿಶೀಲಿತ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ",
    freePrivate: "ಉಚಿತ ಬಳಕೆ",
    yourData: "ನಿಮ್ಮ ಮಾಹಿತಿ ನಿಮ್ಮದೇ",
    languagesSupported: "English, ಕನ್ನಡ ಮತ್ತು हिन्दी",
    visualNote: "ಸರಿಯಾದ ನೆರವು,\nನಿಮ್ಮ ಹತ್ತಿರವೇ.",
    categoriesEyebrow: "ನಿಮಗೆ ಮುಖ್ಯವಾದದ್ದರಿಂದ ಪ್ರಾರಂಭಿಸಿ",
    categoriesTitle: "ನೀವು ಏನನ್ನು ಹುಡುಕುತ್ತಿದ್ದೀರಿ?",
    categoriesIntro: "ಕೆಳಗಿನ ಯೋಜನೆಗಳನ್ನು ವಿಂಗಡಿಸಲು ಒಂದು ಕ್ಷೇತ್ರ ಆಯ್ಕೆಮಾಡಿ.",
    allCategories: "ಎಲ್ಲಾ ವಿಭಾಗಗಳು",
    central: "ಕೇಂದ್ರ ಸರ್ಕಾರ",
    karnataka: "ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    searchLabel: "ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ",
    searchPlaceholder: "ಯೋಜನೆ, ಪ್ರಯೋಜನ ಅಥವಾ ಇಲಾಖೆಯನ್ನು ಹುಡುಕಿ",
    loadingSchemes: "ಪರಿಶೀಲಿತ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…",
    noSchemes: "ಈ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ಪರಿಶೀಲಿತ ಪ್ರಕಟಿತ ಯೋಜನೆಗಳು ಇನ್ನೂ ಇಲ್ಲ.",
    noSchemesHint: "ಬೇರೆ ಪದ ಬಳಸಿ ಅಥವಾ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ.",
    schemesError: "ಈಗ ಯೋಜನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    retry: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    source: "ಅಧಿಕೃತ ಮಾಹಿತಿ",
    apply: "ಅರ್ಜಿ ಪುಟಕ್ಕೆ ಹೋಗಿ",
    checkEligibility: "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ",
    saveScheme: "ಯೋಜನೆ ಉಳಿಸಿ",
    removeSaved: "ಉಳಿಸಿದ ಪಟ್ಟಿಯಿಂದ ತೆಗೆದುಹಾಕಿ",
    savedSuccess: "ಯೋಜನೆಯನ್ನು ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.",
    removedSuccess: "ಯೋಜನೆಯನ್ನು ಉಳಿಸಿದ ಪಟ್ಟಿಯಿಂದ ತೆಗೆದುಹಾಕಲಾಗಿದೆ.",
    signInToSave: "ಯೋಜನೆಗಳನ್ನು ಉಳಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ.",
    howEyebrow: "ಮುಂದಿನ ಹೆಜ್ಜೆ ಇನ್ನಷ್ಟು ಸ್ಪಷ್ಟವಾಗಿ",
    howTitle: "ನಿಮ್ಮ ಮುಂದಿನ ಹೆಜ್ಜೆಗೆ ಮೂರು ಹಂತಗಳು.",
    stepOne: "ಅನ್ವೇಷಿಸಿ",
    stepOneText: "ಅಗತ್ಯ, ವಿಭಾಗ ಅಥವಾ ಪದದ ಮೂಲಕ ಪರಿಶೀಲಿತ ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ.",
    stepTwo: "ನಿಮಗೆ ಮುಖ್ಯವಾದುದನ್ನು ತಿಳಿಸಿ",
    stepTwoText: "ಯೋಜನೆಯ ಪ್ರಕಟಿತ ಷರತ್ತುಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ಅಗತ್ಯವಿರುವ ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿಯನ್ನು ಸೇರಿಸಿ.",
    stepThree: "ನಿಮ್ಮ ಆಯ್ಕೆಗಳನ್ನು ತಿಳಿಯಿರಿ",
    stepThreeText: "ಮಾಹಿತಿಗಾಗಿ ನೀಡಿದ ಹೊಂದಾಣಿಕೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಅಂತಿಮ ನಿರ್ಧಾರಕ್ಕಾಗಿ ಅಧಿಕೃತ ಮೂಲವನ್ನು ನೋಡಿ.",
    aboutTitle: "ಮುಂದಿನ ಹೆಜ್ಜೆಗೆ ಸಹಾಯ ಮಾಡುವ ಮಾಹಿತಿ.",
    aboutText:
      "ಜನಸಹಾಯ ಒಂದು ಸ್ವತಂತ್ರ ಶೈಕ್ಷಣಿಕ ಯೋಜನೆ. ಇದು ಯಾವುದೇ ಸರ್ಕಾರಿ ಇಲಾಖೆಯೊಂದಿಗೆ ಸಂಬಂಧ ಹೊಂದಿಲ್ಲ ಅಥವಾ ಅದರ ಅನುಮೋದನೆ ಪಡೆದಿಲ್ಲ.",
    disclaimer:
      "ಅರ್ಹತಾ ಫಲಿತಾಂಶಗಳು ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ; ಅವು ಅರ್ಜಿ, ಅನುಮೋದನೆ ಅಥವಾ ಖಾತರಿಯಲ್ಲ. ಸಂಬಂಧಿತ ಇಲಾಖೆಯಿಂದ ನಿಯಮಗಳನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
    announcements: "ಇತ್ತೀಚಿನ ಸೂಚನೆಗಳು",
    noAnnouncements: "ಪ್ರಸ್ತುತ ಯಾವುದೇ ಸಾರ್ವಜನಿಕ ಸೂಚನೆಗಳಿಲ್ಲ.",
    accountTitle: "ನಿಮ್ಮ ಜನಸಹಾಯ ಖಾತೆ",
    backHome: "ಅನ್ವೇಷಣೆಗೆ ಹಿಂತಿರುಗಿ",
    welcomeBack: "ಮತ್ತೆ ಸ್ವಾಗತ",
    createYourAccount: "ನಿಮ್ಮ ಖಾತೆ ತೆರೆಯಿರಿ",
    fullName: "ಪೂರ್ಣ ಹೆಸರು",
    email: "ಇಮೇಲ್ ವಿಳಾಸ",
    password: "ಪಾಸ್‌ವರ್ಡ್",
    passwordHint: "ಕನಿಷ್ಠ 10 ಅಕ್ಷರಗಳನ್ನು ಬಳಸಿ.",
    consent: "ಯೋಜನೆಗಳ ಶಿಫಾರಸಿಗಾಗಿ ನನ್ನ ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿಯನ್ನು ಬಳಸಲು ಒಪ್ಪುತ್ತೇನೆ.",
    submitSignIn: "ಲಾಗಿನ್",
    submitRegister: "ಖಾತೆ ತೆರೆಯಿರಿ",
    newHere: "ಜನಸಹಾಯಕ್ಕೆ ಹೊಸಬರೇ?",
    alreadyAccount: "ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?",
    registerLink: "ಖಾತೆ ತೆರೆಯಿರಿ",
    loginLink: "ಲಾಗಿನ್ ಮಾಡಿ",
    profileTitle: "ನಿಮ್ಮ ನಾಗರಿಕರ ಪ್ರೊಫೈಲ್",
    profileIntro: "ಹಂಚಿಕೊಳ್ಳಲು ನಿಮಗೆ ಅನುಕೂಲವಾದ ಮಾಹಿತಿಯನ್ನು ಮಾತ್ರ ನೀಡಿ. ಇದು ನಿಮ್ಮ ಖಾತೆಯಲ್ಲೇ ಉಳಿಯುತ್ತದೆ.",
    district: "ಜಿಲ್ಲೆ",
    taluk: "ತಾಲೂಕು",
    occupation: "ಉದ್ಯೋಗ",
    familyIncome: "ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ (₹)",
    employment: "ಉದ್ಯೋಗ ಸ್ಥಿತಿ",
    farmer: "ನೀವು ರೈತರೇ?",
    disability: "ನಿಮಗೆ ಅಂಗವೈಕಲ್ಯ ಇದೆಯೇ?",
    chooseOne: "ಹೇಳಲು ಇಷ್ಟವಿಲ್ಲ",
    yes: "ಹೌದು",
    no: "ಇಲ್ಲ",
    languagePreference: "ಆದ್ಯತೆಯ ಭಾಷೆ",
    saveProfile: "ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ",
    saving: "ಉಳಿಸಲಾಗುತ್ತಿದೆ…",
    profileSaved: "ಪ್ರೊಫೈಲ್ ಉಳಿಸಲಾಗಿದೆ.",
    profileLoadError: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    eligibilityTitle: "ನಿಮ್ಮ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ",
    eligibilityIntro: "ಮೊದಲು ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ, ನಂತರ ಯೋಜನೆಯ ಪ್ರಕಟಿತ ಮಾನದಂಡಗಳೊಂದಿಗೆ ಹೋಲಿಸಿ.",
    runCheck: "ಈ ಯೋಜನೆ ಪರಿಶೀಲಿಸಿ",
    checking: "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…",
    potentiallyEligible: "ನೀವು ಪ್ರಕಟಿತ ಷರತ್ತುಗಳನ್ನು ಪೂರೈಸಬಹುದು",
    needsReview: "ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಬೇಕಾಗಬಹುದು",
    notEligible: "ಒಂದು ಅಥವಾ ಹೆಚ್ಚು ಷರತ್ತುಗಳನ್ನು ಪರಿಶೀಲಿಸಬೇಕಿದೆ",
    matched: "ಹೊಂದಾಣಿಕೆಯಾಗಿರುವ ಷರತ್ತುಗಳು",
    missing: "ಇನ್ನೂ ಅಗತ್ಯವಿರುವ ಮಾಹಿತಿ",
    failed: "ಪರಿಶೀಲಿಸಬೇಕಾದ ಷರತ್ತುಗಳು",
    informationalOnly: "ಇದು ಮಾಹಿತಿಗಾಗಿ ನೀಡಿದ ಫಲಿತಾಂಶ ಮಾತ್ರ. ಅಂತಿಮ ನಿರ್ಧಾರವನ್ನು ಸಂಬಂಧಿತ ಇಲಾಖೆ ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ.",
    completeProfile: "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸುವ ಮೊದಲು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ.",
    dataLoading: "ನಿಮ್ಮ ಮಾಹಿತಿ ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
    dataError: "ಈ ಮಾಹಿತಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    emptySaved: "ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಯೋಜನೆಗಳನ್ನು ಉಳಿಸಿಲ್ಲ.",
    emptyHistory: "ನಿಮ್ಮ ಅರ್ಹತಾ ಪರಿಶೀಲನೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
    emptyNotifications: "ನೀವು ಈಗಷ್ಟೇ ಎಲ್ಲವನ್ನೂ ಓದಿದ್ದೀರಿ. ಖಾತೆಯಲ್ಲಿ ಯಾವುದೇ ಸೂಚನೆಗಳಿಲ್ಲ.",
    noHistory: "ತೋರಿಸಲು ಯಾವುದೇ ಪರಿಶೀಲನೆಗಳಿಲ್ಲ.",
    markRead: "ಓದಿದಂತೆ ಗುರುತಿಸಿ",
    markedRead: "ಸೂಚನೆಯನ್ನು ಓದಿದಂತೆ ಗುರುತಿಸಲಾಗಿದೆ.",
    accountOverview: "ನಿಮ್ಮ ಖಾತೆಯ ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ",
    accountRole: "ಖಾತೆಯ ಪ್ರಕಾರ",
    accountEmail: "ಲಾಗಿನ್ ಆಗಿರುವವರು",
    recentSaved: "ಉಳಿಸಿದ ಯೋಜನೆಗಳು",
    recentChecks: "ಇತ್ತೀಚಿನ ಅರ್ಹತಾ ಪರಿಶೀಲನೆಗಳು",
    recommendations: "ಶಿಫಾರಸುಗಳು",
    recommendationOverview: "ಯೋಜನೆ ಶಿಫಾರಸು ಅವಲೋಕನ",
    noRecommendations: "ಶಿಫಾರಸು ಅವಲೋಕನಕ್ಕಾಗಿ ಪ್ರಕಟಿತ ಯೋಜನೆಗಳಿಲ್ಲ.",
    runRecommendations: "ಶಿಫಾರಸುಗಳನ್ನು ಮತ್ತೊಮ್ಮೆ ನೋಡಿ",
    noticePreferences: "ಜ್ಞಾಪನೆಗಳ ಆದ್ಯತೆಗಳು",
    reminderEmail: "ಉಳಿಸಿದ ಯೋಜನೆಗಳ ಹೊಸ ಸೂಚನೆಗಳ ಬಗ್ಗೆ ಇಮೇಲ್ ಕಳುಹಿಸಿ",
    reminderDeadline: "ಯೋಜನೆಯ ಕೊನೆಯ ದಿನಾಂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ನೆನಪಿಸಿ",
    reminderSaved: "ನಿಮ್ಮ ಜ್ಞಾಪನೆ ಆ​ದ್ಯತೆಗಳನ್ನು ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಇಮೇಲ್ ವಿತರಣೆ ಸಕ್ರಿಯವಾಗಿಲ್ಲ.",
    viewAll: "ಎಲ್ಲವನ್ನೂ ನೋಡಿ",
    centralShort: "ಕೇಂದ್ರ",
    stateShort: "ಕರ್ನಾಟಕ",
    emptyCategories: "ವಿಭಾಗಗಳು ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ.",
    shownCount: "ಯೋಜನೆಗಳು",
    savedCount: "ಉಳಿಸಿದ ಯೋಜನೆಗಳು",
    checksCount: "ಅರ್ಹತಾ ಪರಿಶೀಲನೆಗಳು",
    noticesCount: "ಸೂಚನೆಗಳು",
    previousPage: "ಹಿಂದೆ",
    nextPage: "ಮುಂದೆ",
    totalSchemes: "ಪರಿಶೀಲಿತ ಯೋಜನೆಗಳು ಲಭ್ಯ",
    footerProject: "ಸ್ವತಂತ್ರ ಶೈಕ್ಷಣಿಕ ಯೋಜನೆ",
    footerDisclaimer: "ಇದು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ ಅಲ್ಲ. ಅಧಿಕೃತ ಮೂಲಗಳಲ್ಲಿ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    accountRequired: "ಮುಂದುವರಿಯಲು ಲಾಗಿನ್ ಮಾಡಿ.",
    serviceUnavailable: "ಜನಸಹಾಯ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ. ಲಾಗಿನ್ ಅಥವಾ ಡೇಟಾಬೇಸ್ ಸೇವೆಯನ್ನು ತಲುಪಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  },
  hi: {
    documentTitle: "जनसहाय — सरकारी सहायता आसानी से खोजें",
    metaDescription: "अंग्रेज़ी, कन्नड़ या हिंदी में सत्यापित सरकारी कल्याणकारी योजनाएँ खोजें।",
    homeLabel: "जनसहाय मुखपृष्ठ",
    clearSearch: "खोज साफ़ करें",
    dismissNotice: "सूचना बंद करें",
    schemePages: "योजना परिणाम पृष्ठ",
    navExplore: "योजनाएँ देखें",
    navHow: "यह कैसे काम करता है",
    navAbout: "जनसहाय के बारे में",
    signIn: "साइन इन",
    createAccount: "खाता बनाएँ",
    dashboard: "मेरा डैशबोर्ड",
    profile: "मेरी प्रोफ़ाइल",
    saved: "सहेजी गई योजनाएँ",
    history: "पात्रता जाँच का इतिहास",
    notifications: "सूचनाएँ",
    admin: "प्रशासन कार्यक्षेत्र",
    officer: "कर्मचारी कार्यक्षेत्र",
    signOut: "साइन आउट",
    language: "भाषा",
    menu: "नेविगेशन खोलें",
    closeMenu: "नेविगेशन बंद करें",
    eyebrow: "सरकारी सहायता, अब ढूँढ़ना आसान",
    heroLine1: "थोड़ी-सी सहायता",
    heroLine2: "बदल सकती है",
    heroLine3: "पूरी दुनिया।",
    heroIntro:
      "भारत और कर्नाटक सरकार की सत्यापित कल्याणकारी योजनाएँ खोजें और जानें कि शुरुआत कहाँ से करें—अपनी पसंद की भाषा में।",
    findSchemes: "मेरे लिए सहायता खोजें",
    browseSchemes: "सत्यापित योजनाएँ देखें",
    freePrivate: "निःशुल्क उपयोग",
    yourData: "आपकी जानकारी आपकी है",
    languagesSupported: "English, ಕನ್ನಡ और हिन्दी",
    visualNote: "सही सहायता,\nआपके पास।",
    categoriesEyebrow: "ज़रूरत के अनुसार शुरुआत करें",
    categoriesTitle: "आप क्या खोज रहे हैं?",
    categoriesIntro: "नीचे दी गई योजनाओं को सीमित करने के लिए एक क्षेत्र चुनें।",
    allCategories: "सभी श्रेणियाँ",
    central: "भारत सरकार",
    karnataka: "कर्नाटक सरकार",
    searchLabel: "योजनाएँ खोजें",
    searchPlaceholder: "योजना, लाभ या विभाग खोजें",
    loadingSchemes: "सत्यापित योजनाएँ खोजी जा रही हैं…",
    noSchemes: "इस खोज से मेल खाने वाली कोई सत्यापित प्रकाशित योजना नहीं मिली।",
    noSchemesHint: "दूसरे शब्दों में खोजें या फ़िल्टर हटाएँ।",
    schemesError: "अभी योजनाएँ लोड नहीं हो सकीं।",
    retry: "फिर कोशिश करें",
    source: "आधिकारिक जानकारी",
    apply: "आवेदन पृष्ठ पर जाएँ",
    checkEligibility: "पात्रता जाँचें",
    saveScheme: "योजना सहेजें",
    removeSaved: "सहेजी सूची से हटाएँ",
    savedSuccess: "योजना आपके खाते में सहेज दी गई है।",
    removedSuccess: "योजना आपकी सहेजी सूची से हटा दी गई है।",
    signInToSave: "योजनाएँ सहेजने के लिए साइन इन करें।",
    howEyebrow: "आगे का रास्ता और स्पष्ट",
    howTitle: "अगले कदम तक पहुँचने के तीन चरण।",
    stepOne: "खोजें",
    stepOneText: "ज़रूरत, श्रेणी या शब्द के आधार पर सत्यापित केंद्रीय और कर्नाटक योजनाएँ देखें।",
    stepTwo: "ज़रूरी जानकारी दें",
    stepTwoText: "योजना की प्रकाशित शर्तें समझने में सहायक प्रोफ़ाइल जानकारी ही जोड़ें।",
    stepThree: "अपने विकल्प समझें",
    stepThreeText: "जानकारी के लिए पात्रता मिलान देखें और अंतिम निर्णय के लिए आधिकारिक स्रोत पर जाएँ।",
    aboutTitle: "अगला कदम उठाने में सहायक जानकारी।",
    aboutText:
      "जनसहाय एक स्वतंत्र शैक्षणिक परियोजना है। इसका किसी सरकारी विभाग से संबंध या समर्थन नहीं है।",
    disclaimer:
      "पात्रता परिणाम केवल जानकारी के लिए हैं; वे आवेदन, स्वीकृति या गारंटी नहीं हैं। संबंधित विभाग से आवश्यकताओं की पुष्टि करें।",
    announcements: "ताज़ा सूचनाएँ",
    noAnnouncements: "अभी कोई सार्वजनिक सूचना नहीं है।",
    accountTitle: "आपका जनसहाय खाता",
    backHome: "योजनाएँ देखने लौटें",
    welcomeBack: "वापस स्वागत है",
    createYourAccount: "अपना खाता बनाएँ",
    fullName: "पूरा नाम",
    email: "ईमेल पता",
    password: "पासवर्ड",
    passwordHint: "कम-से-कम 10 अक्षर इस्तेमाल करें।",
    consent: "मैं योजना सुझावों के लिए अपनी प्रोफ़ाइल जानकारी के उपयोग से सहमत हूँ।",
    submitSignIn: "साइन इन",
    submitRegister: "खाता बनाएँ",
    newHere: "जनसहाय पर नए हैं?",
    alreadyAccount: "पहले से खाता है?",
    registerLink: "खाता बनाएँ",
    loginLink: "साइन इन करें",
    profileTitle: "आपकी नागरिक प्रोफ़ाइल",
    profileIntro: "केवल वही जानकारी दें जिसे साझा करना आपको ठीक लगे। यह आपके खाते में रहती है।",
    district: "ज़िला",
    taluk: "तालुक",
    occupation: "पेशा",
    familyIncome: "परिवार की वार्षिक आय (₹)",
    employment: "रोज़गार की स्थिति",
    farmer: "क्या आप किसान हैं?",
    disability: "क्या आपको दिव्यांगता है?",
    chooseOne: "बताना नहीं चाहते",
    yes: "हाँ",
    no: "नहीं",
    languagePreference: "पसंदीदा भाषा",
    saveProfile: "प्रोफ़ाइल सहेजें",
    saving: "सहेजा जा रहा है…",
    profileSaved: "प्रोफ़ाइल सहेजी गई।",
    profileLoadError: "आपकी प्रोफ़ाइल लोड नहीं हो सकी।",
    eligibilityTitle: "अपनी पात्रता जाँचें",
    eligibilityIntro: "पहले प्रोफ़ाइल सहेजें, फिर योजना के प्रकाशित मानदंडों से मिलान करें।",
    runCheck: "इस योजना की जाँच करें",
    checking: "जाँच हो रही है…",
    potentiallyEligible: "आप सूचीबद्ध शर्तें पूरी कर सकते हैं",
    needsReview: "शायद कुछ और जानकारी चाहिए",
    notEligible: "एक या अधिक शर्तों की समीक्षा ज़रूरी है",
    matched: "मेल खाने वाली शर्तें",
    missing: "अभी आवश्यक जानकारी",
    failed: "समीक्षा योग्य शर्तें",
    informationalOnly: "यह केवल जानकारी के लिए सुझाव है। अंतिम निर्णय संबंधित विभाग का होगा।",
    completeProfile: "पात्रता जाँचने से पहले अपनी प्रोफ़ाइल पूरी करें।",
    dataLoading: "आपकी जानकारी लोड हो रही है…",
    dataError: "यह जानकारी लोड नहीं हो सकी।",
    emptySaved: "आपने अभी तक कोई योजना नहीं सहेजी है।",
    emptyHistory: "आपकी पात्रता जाँच यहाँ दिखाई देंगी।",
    emptyNotifications: "सब कुछ पढ़ लिया गया है। आपके खाते में कोई सूचना नहीं है।",
    noHistory: "दिखाने के लिए अभी कोई जाँच नहीं है।",
    markRead: "पढ़ा हुआ चिह्नित करें",
    markedRead: "सूचना को पढ़ा हुआ चिह्नित किया गया।",
    accountOverview: "आपके खाते की एक झलक",
    accountRole: "खाते का प्रकार",
    accountEmail: "साइन इन किया है",
    recentSaved: "सहेजी गई योजनाएँ",
    recentChecks: "हाल की पात्रता जाँच",
    recommendations: "सुझाव",
    recommendationOverview: "योजना सुझाव अवलोकन",
    noRecommendations: "सुझाव अवलोकन के लिए कोई प्रकाशित योजना उपलब्ध नहीं है।",
    runRecommendations: "सुझाव रीफ़्रेश करें",
    noticePreferences: "रिमाइंडर प्राथमिकताएँ",
    reminderEmail: "सहेजी योजनाओं की नई सूचना ईमेल से भेजें",
    reminderDeadline: "योजना की अंतिम तारीख जाँचने की याद दिलाएँ",
    reminderSaved: "आपकी रिमाइंडर प्राथमिकताएँ खाते में सहेजी गई हैं। ईमेल वितरण सक्रिय नहीं है।",
    viewAll: "सभी देखें",
    centralShort: "केंद्र",
    stateShort: "कर्नाटक",
    emptyCategories: "श्रेणियाँ अस्थायी रूप से उपलब्ध नहीं हैं।",
    shownCount: "योजनाएँ दिखाई गईं",
    savedCount: "सहेजी योजनाएँ",
    checksCount: "पात्रता जाँच",
    noticesCount: "सूचनाएँ",
    previousPage: "पिछला",
    nextPage: "अगला",
    totalSchemes: "सत्यापित योजनाएँ उपलब्ध",
    footerProject: "एक स्वतंत्र शैक्षणिक परियोजना",
    footerDisclaimer: "यह आधिकारिक सरकारी वेबसाइट नहीं है। आधिकारिक स्रोतों पर विवरण जाँचें।",
    accountRequired: "आगे बढ़ने के लिए साइन इन करें।",
    serviceUnavailable: "जनसहाय इस समय उपलब्ध नहीं है। साइन-इन या डेटाबेस सेवा से संपर्क नहीं हो पाया। कृपया कुछ देर बाद फिर कोशिश करें।",
  },
};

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

async function request<T>(path: string, token?: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let response: Response;
  try {
    response = await fetch(`${API}${path}`, { ...init, headers });
  } catch {
    throw new ApiRequestError("SERVICE_UNAVAILABLE", 0);
  }
  if (response.status === 204) return undefined as T;
  const data = (await response.json().catch(() => null)) as (T & ApiError) | null;
  if (!response.ok) {
    throw new ApiRequestError(data?.error?.message ?? `Request failed (${response.status}).`, response.status);
  }
  return data as T;
}

function App() {
  const [language, setLanguage] = useState<Language>(
    () => (localStorage.getItem("janasahay-language") as Language) || "en",
  );
  const [page, setPage] = useState<Page>("home");
  const [afterAuthPage, setAfterAuthPage] = useState<Page>("dashboard");
  const [token, setToken] = useState(() => sessionStorage.getItem("janasahay-token") ?? "");
  const [role, setRole] = useState(() => sessionStorage.getItem("janasahay-role") ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesError, setCategoriesError] = useState(false);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [schemeLoading, setSchemeLoading] = useState(true);
  const [schemeError, setSchemeError] = useState(false);
  const [schemeOutage, setSchemeOutage] = useState(false);
  const [searchVersion, setSearchVersion] = useState(0);
  const [schemePage, setSchemePage] = useState(1);
  const [schemeTotal, setSchemeTotal] = useState(0);
  const [announcements, setAnnouncements] = useState<Array<{ id: string; title: string; body: string }>>([]);
  const [selectedScheme, setSelectedScheme] = useState("");
  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>([]);
  const [pendingBookmark, setPendingBookmark] = useState<Scheme | null>(null);
  const t = (key: string) => copy[language][key] ?? key;

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = copy[language].documentTitle;
    document.querySelector('meta[name="description"]')?.setAttribute("content", copy[language].metaDescription);
    localStorage.setItem("janasahay-language", language);
  }, [language]);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    const closeOnDesktop = () => {
      if (window.innerWidth > 860) setMobileOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, [mobileOpen]);

  useEffect(() => {
    let active = true;
    request<{ items: Category[] }>("/api/categories")
      .then(({ items }) => {
        if (active) {
          setCategories(items);
          setCategoriesError(false);
        }
      })
      .catch(() => active && setCategoriesError(true));
    request<{ items: Array<{ id: string; title: string; body: string }> }>("/api/announcements")
      .then(({ items }) => active && setAnnouncements(items))
      .catch(() => active && setAnnouncements([]));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!token) {
      setSavedSchemeIds([]);
      return;
    }
    let active = true;
    request<{ items: Array<{ schemeId?: string; scheme?: { id: string } }> }>("/api/me/bookmarks", token)
      .then(({ items }) => {
        if (active) setSavedSchemeIds(items.map((item) => item.scheme?.id ?? item.schemeId ?? "").filter(Boolean));
      })
      .catch(() => active && setSavedSchemeIds([]));
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    setSchemePage(1);
  }, [query, categoryId, level]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (categoryId) params.set("categoryId", categoryId);
    if (level) params.set("level", level);
    params.set("page", String(schemePage));
    setSchemeLoading(true);
    setSchemeError(false);
    setSchemeOutage(false);
    const timer = window.setTimeout(() => {
      request<{ items: Scheme[]; total: number }>(`/api/schemes?${params}`, undefined, {
        signal: controller.signal,
      })
        .then(({ items, total }) => {
          setSchemes(items);
          setSchemeTotal(total);
          setSchemeError(false);
          setSchemeOutage(false);
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            const status = error instanceof ApiRequestError ? error.status : 0;
            setSchemeOutage(status === 0 || status >= 500);
            setSchemeError(true);
            setSchemes([]);
          }
        })
        .finally(() => !controller.signal.aborted && setSchemeLoading(false));
    }, 180);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, categoryId, level, searchVersion, schemePage]);

  function navigate(next: Page) {
    setPage(next);
    setMobileOpen(false);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateSection(id: string) {
    setMobileOpen(false);
    if (page !== "home") {
      setPage("home");
      setNotice("");
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 50);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  }

  function selectLanguage(next: string) {
    if (next === "en" || next === "kn" || next === "hi") setLanguage(next);
  }

  async function toggleSaved(scheme: Scheme) {
    if (!token) {
      setPendingBookmark(scheme);
      setAfterAuthPage("home");
      navigate("login");
      setNotice(t("signInToSave"));
      return;
    }
    const isSaved = savedSchemeIds.includes(scheme.id);
    try {
      await request<void>(`/api/me/bookmarks/${scheme.id}`, token, { method: isSaved ? "DELETE" : "PUT" });
      setSavedSchemeIds((ids) => (isSaved ? ids.filter((id) => id !== scheme.id) : [...ids, scheme.id]));
      setNotice(t(isSaved ? "removedSuccess" : "savedSuccess"));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t("dataError"));
    }
  }

  function logout() {
    sessionStorage.removeItem("janasahay-token");
    sessionStorage.removeItem("janasahay-role");
    setToken("");
    setRole("");
    setSavedSchemeIds([]);
    navigate("home");
  }

  return (
    <>
      <header className="site-header">
        <a
          href="#home"
          className="brand"
          aria-label={t("homeLabel")}
          onClick={(event) => {
            event.preventDefault();
            navigate("home");
          }}
        >
          <span className="brand-mark" aria-hidden="true"><Landmark size={19} /></span>
          <span>Jana<span>Sahay</span></span>
        </a>
        <button
          type="button"
          className="menu-toggle"
          aria-label={t(mobileOpen ? "closeMenu" : "menu")}
          aria-expanded={mobileOpen}
          aria-controls="primary-navigation"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <div id="primary-navigation" className={`header-content${mobileOpen ? " is-open" : ""}`}>
          <nav className="primary-nav" aria-label={t("navExplore")}>
            <button type="button" onClick={() => navigate("home")}>{t("navExplore")}</button>
            <a href="#how" onClick={(event) => { event.preventDefault(); navigateSection("how"); }}>{t("navHow")}</a>
            <a href="#about" onClick={(event) => { event.preventDefault(); navigateSection("about"); }}>{t("navAbout")}</a>
          </nav>
          <div className="header-actions">
            <label className="language-control">
              <Languages size={16} aria-hidden="true" />
              <span className="sr-only">{t("language")}</span>
              <select value={language} onChange={(event) => selectLanguage(event.target.value)} aria-label={t("language")}>
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ</option>
                <option value="hi">हिन्दी</option>
              </select>
              <ChevronDown size={13} aria-hidden="true" />
            </label>
            {token ? (
              <>
                <button className="header-link" onClick={() => navigate("dashboard")}>{t("dashboard")}</button>
                <button className="header-link" onClick={() => navigate("profile")}>{t("profile")}</button>
                {role === "ADMIN" && <button className="header-link" onClick={() => navigate("admin")}>{t("admin")}</button>}
                {role === "OFFICER" && <button className="header-link" onClick={() => navigate("officer")}>{t("officer")}</button>}
                <button className="button button-outline header-auth" onClick={logout}>{t("signOut")}</button>
              </>
            ) : (
              <>
                <button className="header-link" onClick={() => navigate("login")}>{t("signIn")}</button>
                <button className="button button-small" onClick={() => navigate("register")}>
                  {t("createAccount")} <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {notice && (
        <div className="global-notice" role="status">
          <span>{notice}</span>
          <button type="button" aria-label={t("dismissNotice")} onClick={() => setNotice("")}><X size={16} /></button>
        </div>
      )}

      {page === "home" ? (
        <Home
          language={language}
          t={t}
          categories={categories}
          categoriesError={categoriesError}
          selectedCategory={categoryId}
          onCategory={setCategoryId}
          query={query}
          onQuery={setQuery}
          level={level}
          onLevel={setLevel}
          schemes={schemes}
          schemeLoading={schemeLoading}
          schemeError={schemeError}
          schemeOutage={schemeOutage}
          schemePage={schemePage}
          schemeTotal={schemeTotal}
          onPage={setSchemePage}
          onRetry={() => setSearchVersion((v) => v + 1)}
          savedSchemeIds={savedSchemeIds}
          onSave={toggleSaved}
          onEligibility={(scheme) => {
          setSelectedScheme(scheme.id);
          if (token) navigate("eligibility");
          else {
            setAfterAuthPage("eligibility");
            navigate("login");
          }
          }}
          onStart={() => {
          if (token) navigate("profile");
          else {
            setAfterAuthPage("profile");
            navigate("register");
          }
          }}
          announcements={announcements}
        />
      ) : page === "login" || page === "register" ? (
        <AuthPage
          page={page}
          language={language}
          t={t}
          onNavigate={navigate}
          onNotice={setNotice}
          onSignedIn={(authToken, authRole) => {
            setToken(authToken);
            setRole(authRole);
            sessionStorage.setItem("janasahay-token", authToken);
            sessionStorage.setItem("janasahay-role", authRole);
            const destination = pendingBookmark ? "home" : afterAuthPage;
            navigate(destination);
            setAfterAuthPage("dashboard");
            if (pendingBookmark) {
              request<void>(`/api/me/bookmarks/${pendingBookmark.id}`, authToken, { method: "PUT" })
                .then(() => {
                  setSavedSchemeIds((ids) => ids.includes(pendingBookmark.id) ? ids : [...ids, pendingBookmark.id]);
                  setNotice(t("savedSuccess"));
                  setPendingBookmark(null);
                })
                .catch((error: unknown) => {
                  setNotice(error instanceof Error ? error.message : t("dataError"));
                  setPendingBookmark(null);
                });
            }
          }}
        />
      ) : page === "profile" || page === "eligibility" ? (
        <ProfilePage
          page={page}
          language={language}
          t={t}
          token={token}
          schemeId={selectedScheme}
          onNavigate={navigate}
          onNotice={setNotice}
          onLanguage={selectLanguage}
        />
      ) : (
        <AccountPage
          page={page}
          language={language}
          t={t}
          token={token}
          role={role}
          onNavigate={navigate}
          onLogout={logout}
          onNotice={setNotice}
          onCheckEligibility={(scheme) => {
            setSelectedScheme(scheme.id);
            navigate("eligibility");
          }}
        />
      )}
    </>
  );
}

function Home({
  language,
  t,
  categories,
  categoriesError,
  selectedCategory,
  onCategory,
  query,
  onQuery,
  level,
  onLevel,
  schemes,
  schemeLoading,
  schemeError,
  schemeOutage,
  schemePage,
  schemeTotal,
  onPage,
  onRetry,
  savedSchemeIds,
  onSave,
  onEligibility,
  onStart,
  announcements,
}: {
  language: Language;
  t: (key: string) => string;
  categories: Category[];
  categoriesError: boolean;
  selectedCategory: string;
  onCategory: (id: string) => void;
  query: string;
  onQuery: (query: string) => void;
  level: string;
  onLevel: (level: string) => void;
  schemes: Scheme[];
  schemeLoading: boolean;
  schemeError: boolean;
  schemeOutage: boolean;
  schemePage: number;
  schemeTotal: number;
  onPage: (page: number) => void;
  onRetry: () => void;
  savedSchemeIds: string[];
  onSave: (scheme: Scheme) => void;
  onEligibility: (scheme: Scheme) => void;
  onStart: () => void;
  announcements: Array<{ id: string; title: string; body: string }>;
}) {
  const tCategory = (categoryName: string) =>
    categoryLabels[categoryName.toLowerCase()]?.[language] ?? categoryName;
  const categoryIcons = [Sprout, GraduationCap, BriefcaseBusiness, HeartPulse, House];
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" />{t("eyebrow")}</div>
          <h1>{t("heroLine1")}<br />{t("heroLine2")}<br /><em>{t("heroLine3")}</em></h1>
          <p className="hero-intro">{t("heroIntro")}</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={onStart}>
              {t("findSchemes")} <ArrowUpRight size={17} aria-hidden="true" />
            </button>
            <a className="button button-quiet" href="#schemes">{t("browseSchemes")}</a>
          </div>
          <div className="trust-row">
            <span><Check size={14} />{t("freePrivate")}</span>
            <i aria-hidden="true" />
            <span><ShieldCheck size={14} />{t("yourData")}</span>
          </div>
        </div>
        <div className="hero-illustration" aria-hidden="true">
          <div className="illustration-sun" />
          <div className="illustration-skyline"><span /><span /><span /><span /></div>
          <div className="illustration-hill hill-back" />
          <div className="illustration-hill hill-front" />
          <div className="illustration-card"><span className="illustration-card-icon"><Landmark size={19} /></span><span>{t("visualNote").split("\n").map((line) => <b key={line}>{line}</b>)}</span></div>
          <span className="illustration-caption">{t("languagesSupported")}</span>
        </div>
        <a className="hero-scroll" href="#schemes"><ArrowDown size={14} /> {t("navExplore")}</a>
      </section>

      <section className="discover section-wrap" id="schemes">
        <div className="section-heading">
          <div>
            <span className="eyebrow-text">{t("categoriesEyebrow")}</span>
            <h2>{t("categoriesTitle")}</h2>
            <p>{t("categoriesIntro")}</p>
          </div>
          <span className="section-index">01 <span>/ 03</span></span>
        </div>
        {categories.length > 0 ? (
          <div className="category-list" aria-label={t("categoriesTitle")}>
            <button
              type="button"
              className={`category-item${selectedCategory === "" ? " is-selected" : ""}`}
              aria-pressed={selectedCategory === ""}
              onClick={() => onCategory("")}
            >
              <span className="category-number">00</span><span>{t("allCategories")}</span><ArrowRight size={16} />
            </button>
            {categories.map((category, index) => {
              const Icon = categoryIcons[index % categoryIcons.length];
              return (
                <button
                  type="button"
                  className={`category-item${selectedCategory === category.id ? " is-selected" : ""}`}
                  key={category.id}
                  aria-pressed={selectedCategory === category.id}
                  onClick={() => onCategory(selectedCategory === category.id ? "" : category.id)}
                >
                  <span className="category-icon"><Icon size={17} aria-hidden="true" /></span>
                  <span>{tCategory(category.name)}</span><ArrowRight size={16} />
                </button>
              );
            })}
          </div>
        ) : categoriesError ? (
          <p className="inline-state" role="status">{t("emptyCategories")}</p>
        ) : (
          <p className="inline-state" role="status">{t("dataLoading")}</p>
        )}

        <div className="scheme-toolbar">
          <label className="search-field">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">{t("searchLabel")}</span>
            <input value={query} onChange={(event) => onQuery(event.target.value)} placeholder={t("searchPlaceholder")} />
            {query && <button type="button" aria-label={t("clearSearch")} onClick={() => onQuery("")}><X size={16} /></button>}
          </label>
          <div className="scheme-filters" aria-label={t("categoriesTitle")}>
            <button className={!level ? "filter-active" : ""} aria-pressed={!level} onClick={() => onLevel("")}>{t("allCategories")}</button>
            <button className={level === "CENTRAL" ? "filter-active" : ""} aria-pressed={level === "CENTRAL"} onClick={() => onLevel(level === "CENTRAL" ? "" : "CENTRAL")}>{t("central")}</button>
            <button className={level === "STATE" ? "filter-active" : ""} aria-pressed={level === "STATE"} onClick={() => onLevel(level === "STATE" ? "" : "STATE")}>{t("karnataka")}</button>
          </div>
        </div>
        <div className="scheme-heading">
          <h3>{t("browseSchemes")}</h3>
          {!schemeLoading && !schemeError && <span>{schemeTotal} {t("totalSchemes")}</span>}
        </div>
        {schemeLoading ? (
          <div className="state-panel" role="status"><span className="spinner" />{t("loadingSchemes")}</div>
        ) : schemeError ? (
          <div className="state-panel state-error" role="alert">
            <p>{schemeOutage ? t("serviceUnavailable") : t("schemesError")}</p><button className="button button-outline" onClick={onRetry}>{t("retry")}</button>
          </div>
        ) : schemes.length === 0 ? (
          <div className="state-panel state-empty">
            <span className="empty-mark"><Search size={19} /></span>
            <p>{t("noSchemes")}</p><small>{t("noSchemesHint")}</small>
          </div>
        ) : (
          <div className="scheme-grid">
            {schemes.map((scheme) => (
              <article className="scheme-card" key={scheme.id}>
                <div className="scheme-card-top">
                  <span className={`level-label ${scheme.level === "STATE" ? "level-state" : ""}`}>
                    <Landmark size={13} aria-hidden="true" />{scheme.level === "STATE" ? t("stateShort") : t("centralShort")}
                  </span>
                  {scheme.category && <span className="scheme-category">{tCategory(scheme.category.name)}</span>}
                </div>
                <h4>{scheme.name}</h4>
                <p className="scheme-summary">{scheme.summary}</p>
                {scheme.deadline && <p className="scheme-deadline">{language === "en" ? "Deadline" : language === "kn" ? "ಕೊನೆಯ ದಿನಾಂಕ" : "अंतिम तारीख"} · {new Date(scheme.deadline).toLocaleDateString(language)}</p>}
                <div className="scheme-card-actions">
                  <button type="button" className="button button-primary button-card" onClick={() => onEligibility(scheme)}>{t("checkEligibility")} <ArrowUpRight size={15} /></button>
                  <button
                    type="button"
                    className={`icon-button${savedSchemeIds.includes(scheme.id) ? " is-saved" : ""}`}
                    aria-label={t(savedSchemeIds.includes(scheme.id) ? "removeSaved" : "saveScheme")}
                    title={t(savedSchemeIds.includes(scheme.id) ? "removeSaved" : "saveScheme")}
                    onClick={() => onSave(scheme)}
                  ><Bookmark size={17} fill={savedSchemeIds.includes(scheme.id) ? "currentColor" : "none"} /></button>
                </div>
                {scheme.officialSourceUrl && (
                  <a className="official-link" href={scheme.officialSourceUrl} target="_blank" rel="noreferrer">
                    {t("source")} <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
        {!schemeLoading && !schemeError && schemeTotal > 20 && (
          <nav className="scheme-pagination" aria-label={t("schemePages")}>
            <button type="button" className="button button-outline" disabled={schemePage <= 1} onClick={() => onPage(schemePage - 1)}>{t("previousPage")}</button>
            <span>{schemePage} / {Math.ceil(schemeTotal / 20)}</span>
            <button type="button" className="button button-outline" disabled={schemePage >= Math.ceil(schemeTotal / 20)} onClick={() => onPage(schemePage + 1)}>{t("nextPage")}</button>
          </nav>
        )}
      </section>

      <section className="steps-section" id="how">
        <div className="section-wrap">
          <div className="section-heading">
            <div><span className="eyebrow-text">{t("howEyebrow")}</span><h2>{t("howTitle")}</h2></div>
            <span className="section-index">02 <span>/ 03</span></span>
          </div>
          <div className="steps-grid">
            {[["01", "stepOne", "stepOneText"], ["02", "stepTwo", "stepTwoText"], ["03", "stepThree", "stepThreeText"]].map(([number, title, description]) => (
              <article className="step-item" key={number}>
                <span className="step-number">{number}</span><span className="step-rule" />
                <h3>{t(title)}</h3><p>{t(description)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {announcements.length > 0 && (
        <section className="announcement-section section-wrap">
          <div className="section-heading"><div><span className="eyebrow-text">{t("announcements")}</span></div></div>
          <div className="announcement-list">
            {announcements.map((announcement) => (
              <article className="announcement-item" key={announcement.id}><span className="announcement-symbol">!</span><div><h3>{announcement.title}</h3><p>{announcement.body}</p></div></article>
            ))}
          </div>
        </section>
      )}

      <section className="about-section" id="about">
        <div className="section-wrap about-inner">
          <div className="about-icon"><UserRound size={22} /></div>
          <div className="about-copy"><span className="eyebrow-text">{t("navAbout")}</span><h2>{t("aboutTitle")}</h2><p>{t("aboutText")}</p></div>
          <aside className="disclaimer"><ShieldCheck size={19} /><p>{t("disclaimer")}</p></aside>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-brand"><span className="brand-mark"><Landmark size={17} /></span><b>JanaSahay</b><span>{t("footerProject")}</span></div>
        <p>{t("footerDisclaimer")}</p>
      </footer>
    </main>
  );
}

function AuthPage({
  page,
  language,
  t,
  onNavigate,
  onNotice,
  onSignedIn,
}: {
  page: "login" | "register";
  language: Language;
  t: (key: string) => string;
  onNavigate: (page: Page) => void;
  onNotice: (notice: string) => void;
  onSignedIn: (token: string, role: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const register = page === "register";
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setAuthError("");
    onNotice("");
    const form = new FormData(event.currentTarget);
    const body: Record<string, unknown> = {
      email: form.get("email"),
      password: form.get("password"),
    };
    if (register) {
      body.fullName = form.get("fullName");
      body.consent = form.get("consent") === "on";
    }
    try {
      const data = await request<{ token?: string; user?: { role: string } }>(
        `/api/auth/${register ? "register" : "login"}`,
        undefined,
        { method: "POST", body: JSON.stringify(body) },
      );
      if (data.token && data.user) onSignedIn(data.token, data.user.role);
      else {
        onNavigate("login");
        onNotice(language === "en" ? "Your account is ready. Sign in to continue." : language === "kn" ? "ನಿಮ್ಮ ಖಾತೆ ಸಿದ್ಧವಾಗಿದೆ. ಮುಂದುವರಿಯಲು ಲಾಗಿನ್ ಮಾಡಿ." : "आपका खाता तैयार है। आगे बढ़ने के लिए साइन इन करें।");
      }
    } catch (error) {
      const status = error instanceof ApiRequestError ? error.status : 0;
      const message =
        status === 0 || status >= 500
          ? t("serviceUnavailable")
          : error instanceof Error
            ? error.message
            : t("dataError");
      setAuthError(message);
      onNotice(message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="account-page auth-page">
      <div className="account-shell auth-shell">
        <button type="button" className="back-link" onClick={() => onNavigate("home")}>← {t("backHome")}</button>
        <div className="auth-layout">
          <aside className="auth-aside">
            <span className="auth-aside-mark"><Landmark size={22} /></span>
            <span className="eyebrow-text">{t("accountTitle")}</span>
            <h1>{register ? t("createYourAccount") : t("welcomeBack")}</h1>
            <p>{t("heroIntro")}</p>
            <div className="auth-aside-note"><ShieldCheck size={17} /><span>{t("yourData")}</span></div>
          </aside>
          <section className="auth-form-panel" aria-labelledby="auth-title">
            <span className="eyebrow-text">{t("accountTitle")}</span>
            <h2 id="auth-title">{register ? t("createYourAccount") : t("welcomeBack")}</h2>
            {authError && <p className="auth-error" role="alert">{authError}</p>}
            <form className="form-stack" onSubmit={submit}>
              {register && <label>{t("fullName")}<input name="fullName" autoComplete="name" required minLength={2} maxLength={120} /></label>}
              <label>{t("email")}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
              <label>{t("password")}<input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} required minLength={register ? 10 : 1} maxLength={128} />{register && <small>{t("passwordHint")}</small>}</label>
              {register && <label className="consent-row"><input type="checkbox" name="consent" required /><span>{t("consent")}</span></label>}
              <button className="button button-primary button-full" disabled={busy}>{busy ? t("saving") : register ? t("submitRegister") : t("submitSignIn")} <ArrowRight size={16} /></button>
            </form>
            <p className="auth-switch">
              {register ? t("alreadyAccount") : t("newHere")}{" "}
              <button type="button" onClick={() => onNavigate(register ? "login" : "register")}>{register ? t("loginLink") : t("registerLink")}</button>
            </p>
            <p className="auth-privacy">{t("disclaimer")}</p>
          </section>
        </div>
      </div>
    </main>
  );
}

function ProfilePage({
  page,
  language,
  t,
  token,
  schemeId,
  onNavigate,
  onNotice,
  onLanguage,
}: {
  page: "profile" | "eligibility";
  language: Language;
  t: (key: string) => string;
  token: string;
  schemeId: string;
  onNavigate: (page: Page) => void;
  onNotice: (notice: string) => void;
  onLanguage: (language: string) => void;
}) {
  const [profile, setProfile] = useState<ProfileData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [result, setResult] = useState<{
    eligible: boolean;
    resultStatus?: string;
    matched?: Array<{ field: string; explanation?: string }>;
    failed?: Array<{ field: string; explanation?: string }>;
    missingFields?: string[];
  } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    request<{ user?: { profile?: ProfileData | null } }>("/api/me", token)
      .then(({ user }) => active && setProfile(user?.profile ?? {}))
      .catch(() => active && setLoadError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [token]);

  function update<K extends keyof ProfileData>(key: K, value: ProfileData[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    onNotice("");
    const payload: Record<string, unknown> = {
      fullName: profile.fullName?.trim() || undefined,
      district: profile.district ?? "",
      taluk: profile.taluk ?? "",
      occupation: profile.occupation ?? "",
      preferredLanguage: profile.preferredLanguage ?? language,
      employmentStatus: profile.employmentStatus ?? "",
    };
    if (profile.annualFamilyIncome !== "" && profile.annualFamilyIncome != null) {
      payload.annualFamilyIncome = Number(profile.annualFamilyIncome);
    }
    if (typeof profile.farmer === "boolean") payload.farmer = profile.farmer;
    if (typeof profile.disability === "boolean") payload.disability = profile.disability;
    try {
      const data = await request<{ profile: ProfileData }>("/api/me/profile", token, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setProfile(data.profile);
      onLanguage(String(data.profile.preferredLanguage ?? language));
      onNotice(t("profileSaved"));
    } catch (error) {
      onNotice(error instanceof Error ? error.message : t("dataError"));
    } finally {
      setSaving(false);
    }
  }

  async function checkEligibility() {
    if (!schemeId) {
      onNotice(t("completeProfile"));
      onNavigate("home");
      return;
    }
    setChecking(true);
    onNotice("");
    try {
      const data = await request<NonNullable<typeof result>>(`/api/schemes/${schemeId}/eligibility`, token, {
        method: "POST",
      });
      setResult(data);
    } catch (error) {
      onNotice(error instanceof Error ? error.message : t("dataError"));
    } finally {
      setChecking(false);
    }
  }

  const trinary = (value: boolean | null | undefined, key: "farmer" | "disability") => (
    <label>{t(key)}
      <select value={typeof value === "boolean" ? String(value) : ""} onChange={(event) => update(key, event.target.value === "" ? null : event.target.value === "true")}>
        <option value="">{t("chooseOne")}</option><option value="true">{t("yes")}</option><option value="false">{t("no")}</option>
      </select>
    </label>
  );

  return (
    <main className="account-page">
      <div className="account-shell profile-shell">
        <button type="button" className="back-link" onClick={() => onNavigate("dashboard")}>← {t("dashboard")}</button>
        <header className="page-title">
          <span className="eyebrow-text">{t("accountTitle")}</span>
          <h1>{page === "eligibility" ? t("eligibilityTitle") : t("profileTitle")}</h1>
          <p>{page === "eligibility" ? t("eligibilityIntro") : t("profileIntro")}</p>
        </header>
        {loading ? <div className="state-panel" role="status"><span className="spinner" />{t("dataLoading")}</div> : loadError ? (
          <div className="state-panel state-error" role="alert">{t("profileLoadError")}</div>
        ) : (
          <div className="profile-layout">
            <form className="profile-form" onSubmit={save}>
              <div className="profile-form-heading"><UserRound size={20} /><div><h2>{t("profileTitle")}</h2><p>{t("profileIntro")}</p></div></div>
              <div className="profile-fields">
                <label>{t("fullName")}<input value={profile.fullName ?? ""} autoComplete="name" maxLength={120} onChange={(event) => update("fullName", event.target.value)} /></label>
                <label>{t("district")}<input value={profile.district ?? ""} maxLength={100} onChange={(event) => update("district", event.target.value)} /></label>
                <label>{t("taluk")}<input value={profile.taluk ?? ""} maxLength={100} onChange={(event) => update("taluk", event.target.value)} /></label>
                <label>{t("occupation")}<input value={profile.occupation ?? ""} maxLength={100} onChange={(event) => update("occupation", event.target.value)} /></label>
                <label>{t("familyIncome")}<input type="number" min="0" max="100000000" inputMode="decimal" value={profile.annualFamilyIncome ?? ""} onChange={(event) => update("annualFamilyIncome", event.target.value)} /></label>
                <label>{t("employment")}<input value={profile.employmentStatus ?? ""} maxLength={50} onChange={(event) => update("employmentStatus", event.target.value)} /></label>
                {trinary(profile.farmer, "farmer")}
                {trinary(profile.disability, "disability")}
                <label>{t("languagePreference")}
                  <select value={profile.preferredLanguage ?? language} onChange={(event) => update("preferredLanguage", event.target.value as Language)}>
                    <option value="en">English</option><option value="kn">ಕನ್ನಡ</option><option value="hi">हिन्दी</option>
                  </select>
                </label>
              </div>
              <button className="button button-primary" disabled={saving}>{saving ? t("saving") : t("saveProfile")} <Check size={16} /></button>
            </form>
            {page === "eligibility" && (
              <aside className="eligibility-panel">
                <span className="eyebrow-text">{t("checkEligibility")}</span>
                <h2>{t("eligibilityTitle")}</h2>
                <p>{t("eligibilityIntro")}</p>
                <button type="button" className="button button-primary button-full" disabled={checking || !schemeId} onClick={checkEligibility}>
                  {checking ? t("checking") : t("runCheck")} <ArrowRight size={16} />
                </button>
                <p className="eligibility-disclaimer"><ShieldCheck size={15} />{t("informationalOnly")}</p>
                {result && <EligibilityResult result={result} t={t} />}
              </aside>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function EligibilityResult({
  result,
  t,
}: {
  result: {
    eligible: boolean;
    resultStatus?: string;
    matched?: Array<{ field: string; explanation?: string }>;
    failed?: Array<{ field: string; explanation?: string }>;
    missingFields?: string[];
  };
  t: (key: string) => string;
}) {
  const statusText = result.eligible ? t("potentiallyEligible") : result.missingFields?.length ? t("needsReview") : t("notEligible");
  return (
    <section className={`eligibility-result${result.eligible ? " result-positive" : ""}`} aria-live="polite">
      <span className="result-status"><Check size={15} />{statusText}</span>
      {Boolean(result.matched?.length) && <ResultList title={t("matched")} values={result.matched?.map((item) => item.explanation || item.field) ?? []} />}
      {Boolean(result.missingFields?.length) && <ResultList title={t("missing")} values={result.missingFields ?? []} />}
      {Boolean(result.failed?.length) && <ResultList title={t("failed")} values={result.failed?.map((item) => item.explanation || item.field) ?? []} />}
    </section>
  );
}

function ResultList({ title, values }: { title: string; values: string[] }) {
  return <div className="result-list"><h3>{title}</h3><ul>{values.map((value, index) => <li key={`${value}-${index}`}>{value}</li>)}</ul></div>;
}

function AccountPage({
  page,
  language,
  t,
  token,
  role,
  onNavigate,
  onLogout,
  onNotice,
  onCheckEligibility,
}: {
  page: Exclude<Page, "home" | "login" | "register" | "profile" | "eligibility">;
  language: Language;
  t: (key: string) => string;
  token: string;
  role: string;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
  onNotice: (notice: string) => void;
  onCheckEligibility: (scheme: Scheme) => void;
}) {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [reminders, setReminders] = useState(() => ({
    email: localStorage.getItem("janasahay-reminder-email") === "true",
    deadlines: localStorage.getItem("janasahay-reminder-deadlines") === "true",
  }));
  const path = useMemo(() => ({
    dashboard: "/api/me",
    recommendations: "/api/me/recommendations",
    saved: "/api/me/bookmarks",
    history: "/api/me/eligibility-history",
    notifications: "/api/me/notifications",
  } as Partial<Record<Page, string>>)[page] ?? "/api/me", [page]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    const dataRequest = page === "recommendations"
      ? request<{ items: Array<{ scheme: { id: string; name: string; summary: string; level: string }; eligible: boolean; resultStatus: string; missingFields: string[]; matchedCount: number }> }>("/api/me/recommendations", token, { method: "POST" })
      : page === "dashboard"
      ? Promise.all([
          request<{ user?: { email?: string; role?: string; profile?: ProfileData } }>("/api/me", token),
          request<{ items: Array<{ scheme?: Scheme }> }>("/api/me/bookmarks", token),
          request<{ items: Array<{ id: string; eligible: boolean; createdAt: string; scheme?: { name: string } }> }>("/api/me/eligibility-history", token),
          request<{ items: Array<{ id: string; readAt?: string | null }> }>("/api/me/notifications", token),
          request<{ items: Array<{ eligible: boolean }> }>("/api/me/recommendations", token, { method: "POST" }).catch(() => ({ items: [] })),
        ]).then(([account, saved, checks, notices, recommendations]) => ({
          user: account.user,
          summary: { saved: saved.items, checks: checks.items, notices: notices.items, recommendations: recommendations.items },
        }))
      : request<unknown>(path, token);
    dataRequest
      .then((response) => active && setData(response))
      .catch(() => active && setLoadError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [path, token, refresh]);

  useEffect(() => {
    let active = true;
    request<{ preferences: { emailNotices: boolean; deadlineAlerts: boolean } }>("/api/me/notification-preferences", token)
      .then(({ preferences }) => {
        if (!active) return;
        setReminders({ email: preferences.emailNotices, deadlines: preferences.deadlineAlerts });
        localStorage.setItem("janasahay-reminder-email", String(preferences.emailNotices));
        localStorage.setItem("janasahay-reminder-deadlines", String(preferences.deadlineAlerts));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [token]);

  async function updateReminder(key: "email" | "deadlines", value: boolean) {
    const next = { ...reminders, [key]: value };
    setReminders(next);
    localStorage.setItem(key === "email" ? "janasahay-reminder-email" : "janasahay-reminder-deadlines", String(value));
    try {
      await request<{ preferences: unknown }>("/api/me/notification-preferences", token, {
        method: "PUT",
        body: JSON.stringify({ emailNotices: next.email, deadlineAlerts: next.deadlines }),
      });
      onNotice(t("reminderSaved"));
    } catch (error) {
      onNotice(error instanceof Error ? error.message : t("dataError"));
    }
  }

  async function markRead(id: string) {
    try {
      await request(`/api/me/notifications/${id}/read`, token, { method: "PATCH" });
      setData((current: unknown) => {
        const value = current as { items?: Array<Record<string, unknown>> };
        return {
          ...value,
          items: value.items?.map((item) => item.id === id ? { ...item, readAt: new Date().toISOString() } : item),
        };
      });
      onNotice(t("markedRead"));
    } catch (error) {
      onNotice(error instanceof Error ? error.message : t("dataError"));
    }
  }

  async function removeSaved(schemeId: string) {
    try {
      await request<void>(`/api/me/bookmarks/${schemeId}`, token, { method: "DELETE" });
      setData((current: unknown) => {
        const value = current as { items?: Array<{ scheme?: Scheme }> };
        return { ...value, items: value.items?.filter((item) => item.scheme?.id !== schemeId) };
      });
      onNotice(t("removedSuccess"));
    } catch (error) {
      onNotice(error instanceof Error ? error.message : t("dataError"));
    }
  }

  const response = data as {
    user?: { email?: string; role?: string; profile?: ProfileData };
    items?: Array<Record<string, any>>;
    summary?: {
      saved: Array<{ scheme?: Scheme }>;
      checks: Array<{ id: string; eligible: boolean; createdAt: string; scheme?: { name: string } }>;
      notices: Array<{ id: string; readAt?: string | null }>;
      recommendations: Array<{ eligible: boolean }>;
    };
  } | null;
  const items = response?.items ?? [];
  const titleKey: Record<string, string> = {
    dashboard: "dashboard",
    recommendations: "recommendations",
    saved: "saved",
    history: "history",
    notifications: "notifications",
    admin: "admin",
    officer: "officer",
  };
  const title = t(titleKey[page] ?? "dashboard");

  return (
    <main className="account-page">
      <div className="account-shell portal-shell">
        <div className="portal-head">
          <div><span className="eyebrow-text">{t("accountTitle")}</span><h1>{title}</h1></div>
          <div className="portal-actions">
            <button type="button" className="button button-outline" onClick={() => onNavigate("profile")}>{t("profile")}</button>
            <button type="button" className="button button-outline" onClick={onLogout}>{t("signOut")}</button>
          </div>
        </div>
        <nav className="portal-nav" aria-label={t("accountTitle")}>
          {(["dashboard", "profile", "recommendations", "saved", "history", "notifications"] as Page[]).map((item) => (
            <button type="button" className={page === item ? "is-current" : ""} key={item} onClick={() => onNavigate(item)}>{t(item)}</button>
          ))}
          {role === "ADMIN" && <button className={page === "admin" ? "is-current" : ""} onClick={() => onNavigate("admin")}>{t("admin")}</button>}
          {role === "OFFICER" && <button className={page === "officer" ? "is-current" : ""} onClick={() => onNavigate("officer")}>{t("officer")}</button>}
        </nav>

        {loading ? <div className="state-panel" role="status"><span className="spinner" />{t("dataLoading")}</div> : loadError ? (
          <div className="state-panel state-error" role="alert"><p>{t("dataError")}</p><button className="button button-outline" onClick={() => setRefresh((v) => v + 1)}>{t("retry")}</button></div>
        ) : page === "dashboard" ? (
          <section className="dashboard-content">
            <div className="welcome-strip"><span className="welcome-icon"><UserRound size={20} /></span><div><h2>{response?.user?.profile?.fullName || response?.user?.email}</h2><p>{t("accountOverview")}</p></div><span className="role-chip">{t(response?.user?.role === "ADMIN" ? "admin" : response?.user?.role === "OFFICER" ? "officer" : "accountRole")}</span></div>
            <div className="dashboard-grid">
              <article className="dashboard-card">
                <div className="dashboard-card-heading"><h3>{t("profile")}</h3><button className="text-link" onClick={() => onNavigate("profile")}>{t("viewAll")} <ArrowRight size={14} /></button></div>
                <p>{response?.user?.profile?.district || t("district")}{response?.user?.profile?.occupation ? ` · ${response.user.profile.occupation}` : ""}</p>
              </article>
              <article className="dashboard-card">
                <div className="dashboard-card-heading"><h3>{t("recentSaved")}</h3><button className="text-link" onClick={() => onNavigate("saved")}>{t("viewAll")} <ArrowRight size={14} /></button></div>
                <p>{response?.summary?.saved.length ? `${response.summary.saved.length} ${t("savedCount")} · ${response.summary.saved[0]?.scheme?.name ?? ""}` : t("emptySaved")}</p>
              </article>
              <article className="dashboard-card">
                <div className="dashboard-card-heading"><h3>{t("recentChecks")}</h3><button className="text-link" onClick={() => onNavigate("history")}>{t("viewAll")} <ArrowRight size={14} /></button></div>
                <p>{response?.summary?.checks.length ? `${response.summary.checks.length} ${t("checksCount")} · ${response.summary.checks[0]?.scheme?.name ?? ""}` : t("emptyHistory")}</p>
              </article>
              <article className="dashboard-card">
                <div className="dashboard-card-heading"><h3>{t("recommendationOverview")}</h3><button className="text-link" onClick={() => onNavigate("recommendations")}>{t("viewAll")} <ArrowRight size={14} /></button></div>
                <p>{response?.summary?.recommendations.length ? `${response.summary.recommendations.filter((item) => item.eligible).length} potential matches` : t("noRecommendations")}</p>
              </article>
              <article className="dashboard-card">
                <div className="dashboard-card-heading"><h3>{t("notifications")}</h3><button className="text-link" onClick={() => onNavigate("notifications")}>{t("viewAll")} <ArrowRight size={14} /></button></div>
                <p>{response?.summary?.notices.length ? `${response.summary.notices.filter((item) => !item.readAt).length} ${t("noticesCount")}` : t("emptyNotifications")}</p>
              </article>
            </div>
            <section className="reminder-panel">
              <div><span className="eyebrow-text">{t("noticePreferences")}</span><p>{t("reminderSaved")}</p></div>
              <label className="toggle-row"><input type="checkbox" checked={reminders.email} onChange={(event) => updateReminder("email", event.target.checked)} /><span>{t("reminderEmail")}</span></label>
              <label className="toggle-row"><input type="checkbox" checked={reminders.deadlines} onChange={(event) => updateReminder("deadlines", event.target.checked)} /><span>{t("reminderDeadline")}</span></label>
            </section>
          </section>
        ) : page === "recommendations" ? (
          <section className="account-list">
            <div className="account-list-toolbar"><button type="button" className="button button-outline" onClick={() => setRefresh((value) => value + 1)}>{t("runRecommendations")}</button></div>
            {items.length ? items.map((item) => (
              <article className="account-record" key={String(item.scheme?.id)}>
                <div>
                  <span className={`result-pill ${item.eligible ? "is-positive" : ""}`}>{item.eligible ? t("potentiallyEligible") : item.resultStatus === "NEEDS_MORE_INFORMATION" ? t("needsReview") : t("notEligible")}</span>
                  <h2>{item.scheme?.name}</h2>
                  <p>{item.scheme?.summary}</p>
                </div>
                <button className="button button-primary" onClick={() => onCheckEligibility(item.scheme as Scheme)}>{t("checkEligibility")}</button>
              </article>
            )) : <EmptyState text={t("noRecommendations")} icon={<ShieldCheck size={20} />} />}
          </section>
        ) : page === "saved" ? (
          <section className="account-list">
            {items.length ? items.map((item) => {
              const scheme = item.scheme as Scheme | undefined;
              if (!scheme) return null;
              return (
                <article className="account-record" key={scheme.id}>
                  <div><span className="level-label">{scheme.level === "STATE" ? t("stateShort") : t("centralShort")}</span><h2>{scheme.name}</h2><p>{scheme.summary}</p></div>
                  <div className="account-record-actions">
                    <button className="button button-primary" onClick={() => onCheckEligibility(scheme)}>{t("checkEligibility")}</button>
                    <button className="button button-outline" onClick={() => void removeSaved(scheme.id)}>{t("removeSaved")}</button>
                  </div>
                </article>
              );
            }) : <EmptyState text={t("emptySaved")} icon={<Bookmark size={20} />} />}
          </section>
        ) : page === "history" ? (
          <section className="account-list">
            {items.length ? items.map((item) => (
              <article className="account-record" key={String(item.id)}>
                <div><span className={`result-pill ${item.eligible ? "is-positive" : ""}`}>{item.eligible ? t("potentiallyEligible") : t("needsReview")}</span><h2>{item.scheme?.name ?? t("history")}</h2><p>{new Date(item.createdAt).toLocaleString(language)}</p></div>
                <span className="record-code">{item.scheme?.code}</span>
              </article>
            )) : <EmptyState text={t("emptyHistory")} icon={<ShieldCheck size={20} />} />}
          </section>
        ) : page === "notifications" ? (
          <section className="account-list">
            {items.length ? items.map((item) => (
              <article className={`account-record notice-record${item.readAt ? " is-read" : ""}`} key={String(item.id)}>
                <div><span className="eyebrow-text">{new Date(item.createdAt).toLocaleDateString(language)}</span><h2>{item.title}</h2><p>{item.body}</p></div>
                {!item.readAt && <button className="button button-outline" onClick={() => void markRead(String(item.id))}>{t("markRead")}</button>}
              </article>
            )) : <EmptyState text={t("emptyNotifications")} icon={<Check size={20} />} />}
          </section>
        ) : page === "admin" || page === "officer" ? (
          <StaffPanel token={token} role={page === "admin" ? "ADMIN" : "OFFICER"} language={language} />
        ) : null}
      </div>
    </main>
  );
}

function EmptyState({ text, icon }: { text: string; icon: React.ReactNode }) {
  return <div className="state-panel state-empty"><span className="empty-mark">{icon}</span><p>{text}</p></div>;
}

createRoot(document.getElementById("root")!).render(<App />);
