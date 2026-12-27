import { RATES } from "./pricing-data";
import type { ServiceFaq } from "./services-data";

export const homepageFaqs: ServiceFaq[] = [
  {
    question: "What video editing services do you offer?",
    answer: "I edit YouTube long-form videos, vertical short-form clips (YouTube Shorts, Instagram Reels, and X), full podcasts and interviews, brand introduction videos, 2D motion graphics, logo animations, custom YouTube thumbnails, captions, and sound design for brands and creators worldwide.",
  },
  {
    question: "How do you use AI in your editing workflow?",
    answer: "I don't use AI to skip the edit - I use it to bring ideas to life. Alongside Premiere Pro and After Effects, I use AI tools to build custom 2D graphics, original images, generated B-roll, and clean dialogue so a shot isn't stuck looking like generic stock. Every cut, hook, and visual call is still mine, with no auto-editor templates and no extra AI fee.",
  },
  {
    question: "Do you work with international clients outside India?",
    answer: "Yes. I am based in New Delhi, India and work remotely with brands and creators across the US, Europe, and worldwide - including Swan Bitcoin, Roxom, 21st Capital, Zimo Media, Simply Bitcoin, and BTC Sessions. Time-zone overlap also allows fast overnight turnarounds for US and UK teams.",
  },
  {
    question: "Can we start with a paid test edit before a monthly retainer?",
    answer: `Yes. You can start with a $${RATES.testEdit} Paid Test Edit (1 vertical Short or a 2-minute YouTube cut delivered in 1 day) to judge pacing, captions, and sound design on your own footage with zero lock-in.`,
  },
  {
    question: "What is your typical turnaround time?",
    answer: "Short-form clips deliver in 1 day, Standard YouTube videos and interviews deliver in 2 days, Complex motion-heavy edits take 2–3 days, and Brand Motion intros take 2–4 days (Same-day / 1-day express rush is available). Retainer clients get priority reserved slots.",
  },
  {
    question: "How do I send raw footage and give revision feedback?",
    answer: "You can share raw footage via Google Drive, Dropbox, or Frame.io. I deliver review cuts cleanly with time-coded feedback rounds so revisions stay fast and organized without back-and-forth email clutter.",
  },
  {
    question: "How do I book a call or get a quote?",
    answer: "Click any Connect button on this site to book a free 30-minute discovery call directly on my calendar, use the project form below, or email work@sarthakeai.com with your channel link, format, and publishing volume.",
  },
];
