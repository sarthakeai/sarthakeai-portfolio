import { ActionArrow } from "./ActionArrow";
import { Briefcase } from "@phosphor-icons/react/dist/ssr/Briefcase";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { InstagramLogo } from "@phosphor-icons/react/dist/ssr/InstagramLogo";
import { LinkedinLogo } from "@phosphor-icons/react/dist/ssr/LinkedinLogo";
import { XLogo } from "@phosphor-icons/react/dist/ssr/XLogo";
import { YoutubeLogo } from "@phosphor-icons/react/dist/ssr/YoutubeLogo";
import { socials } from "./portfolio-data";

const footerLinks = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#about", label: "About" },
  { href: "/#youtube", label: "YouTube" },
  { href: "/#contact", label: "Contact" },
];

const footerServiceLinks = [
  { href: "/services/bitcoin-crypto-video-editing", label: "Bitcoin & Fintech" },
  { href: "/services/youtube-video-editing", label: "YouTube Editing" },
  { href: "/services/tech-saas-youtube-editor", label: "Tech & SaaS YouTube" },
  { href: "/services/short-form-video-editing", label: "Shorts & Reels" },
  { href: "/services/podcast-video-editing", label: "Podcast Editing" },
  { href: "/services/motion-brand-animation", label: "Brand & 2D Motion" },
  { href: "/services/video-editor-india", label: "India & Remote" },
  { href: "/guides", label: "Editing Guides" },
  { href: "/tools/editing-cost-calculator", label: "Cost Calculator" },
];

const footerSocials = [
  ...socials,
  { platform: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/sarthakeai" },
  { platform: "upwork", label: "Upwork", href: "https://www.upwork.com/freelancers/~01a047caaf8c8ed5b6" },
  { platform: "email", label: "Email", href: "mailto:work@sarthakeai.com" },
];

const footerSocialIcons = {
  instagram: InstagramLogo,
  x: XLogo,
  youtube: YoutubeLogo,
  linkedin: LinkedinLogo,
  upwork: Briefcase,
  email: EnvelopeSimple,
};

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-upper">
          <div className="footer-directory">
            <nav className="footer-column" aria-label="Footer navigation">
              <p className="footer-label">Navigation</p>
              <div className="footer-link-list">
                {footerLinks.map((link) => (
                  <a className={`footer-directory-link${link.href === "/#contact" ? " footer-link-contact" : ""}`} key={link.href} href={link.href}>
                    <span className="footer-link-title">{link.label}</span>
                    <span className="footer-link-arrow" aria-hidden="true"><ActionArrow /></span>
                  </a>
                ))}
              </div>
            </nav>
            <div className="footer-column" aria-label="Social profiles">
              <p className="footer-label">Elsewhere</p>
              <div className="footer-link-list">
                {footerSocials.map((social) => {
                  const SocialIcon = footerSocialIcons[social.platform as keyof typeof footerSocialIcons];
                  const isEmail = social.platform === "email";
                  return (
                    <a className="footer-directory-link footer-social-link" data-platform={social.platform} key={social.label} href={social.href} target={isEmail ? undefined : "_blank"} rel={isEmail ? undefined : "noopener noreferrer"} aria-label={isEmail ? "Email Sarthak at work@sarthakeai.com" : `${social.label}, opens in a new tab`}>
                      <SocialIcon className="footer-link-icon" aria-hidden="true" weight="regular" />
                      <span className="footer-link-title">{social.platform === "x" ? "X / Twitter" : social.label}</span>
                      <span className="footer-link-arrow" aria-hidden="true"><ActionArrow /></span>
                    </a>
                  );
                })}
              </div>
            </div>
            <nav className="footer-column footer-column-services" aria-label="Video editing services and guides">
              <input
                id="footer-services-toggle"
                type="checkbox"
                className="sr-only footer-services-input"
                aria-label="Toggle Services and Guides links"
              />
              <label htmlFor="footer-services-toggle" className="footer-label footer-services-trigger">
                <span>Services &amp; Guides</span>
                <svg className="footer-services-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </label>
              <div className="footer-services-panel">
                <div className="footer-services-panel-inner">
                  <div className="footer-link-list">
                    {footerServiceLinks.map((item) => (
                      <a className="footer-directory-link footer-service-link" key={item.href} href={item.href}>
                        <span className="footer-link-title">{item.label}</span>
                        <span className="footer-link-arrow" aria-hidden="true"><ActionArrow /></span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </nav>
          </div>
          <a className="footer-top-link" href="#top" aria-label="Return to top">
            <svg className="footer-top-link-icon" viewBox="0 0 159 181" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="M79.5 0 159 78.5v28L91.5 40v141h-24V40L0 106.5v-28Z" />
            </svg>
          </a>
        </div>
        <div className="footer-divider" aria-hidden="true" />
        <div className="footer-bottom">
          <p className="footer-quote">TRUST THE PROCESS.</p>
          <p className="footer-copyright"><span>© 2026 Sarthak Sharma</span><span>All Rights Reserved.</span></p>
        </div>
      </div>
    </footer>
  );
}
