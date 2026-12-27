const HOST = "sarthakeai.com";
const KEY = "c8f4a21d9e7b4a6c8b2e5d1f3a9c7e04";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const urls = [
  "https://sarthakeai.com/",
  "https://sarthakeai.com/services",
  "https://sarthakeai.com/pricing",
  "https://sarthakeai.com/pricing/test-edit",
  "https://sarthakeai.com/pricing/shorts",
  "https://sarthakeai.com/pricing/long-form",
  "https://sarthakeai.com/pricing/brand-motion",
  "https://sarthakeai.com/pricing/shorts-pack",
  "https://sarthakeai.com/pricing/retainer",
  "https://sarthakeai.com/pricing/hybrid",
  "https://sarthakeai.com/services/bitcoin-crypto-video-editing",
  "https://sarthakeai.com/services/youtube-video-editing",
  "https://sarthakeai.com/services/short-form-video-editing",
  "https://sarthakeai.com/services/podcast-video-editing",
  "https://sarthakeai.com/services/motion-brand-animation",
  "https://sarthakeai.com/services/video-editor-india",
  "https://sarthakeai.com/guides",
  "https://sarthakeai.com/guides/how-to-hire-a-youtube-video-editor",
  "https://sarthakeai.com/guides/video-editing-pricing-and-retainers",
  "https://sarthakeai.com/guides/repurpose-bitcoin-podcast-into-shorts",
  "https://sarthakeai.com/guides/freelance-video-editor-vs-agency",
  "https://sarthakeai.com/work",
  "https://sarthakeai.com/work/shorts",
  "https://sarthakeai.com/work/21st-capital-introduction",
  "https://sarthakeai.com/work/xiaomi-13-pro-review",
  "https://sarthakeai.com/work/motion-brand-animation",
  "https://sarthakeai.com/work/21st-capital-interview",
];

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  }),
});

console.log(`IndexNow response: HTTP ${response.status}`);
const text = await response.text();
if (text) console.log(text);
if (!response.ok && response.status !== 202) process.exit(1);
