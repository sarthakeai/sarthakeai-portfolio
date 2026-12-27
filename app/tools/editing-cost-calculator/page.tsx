import type { Metadata } from "next";
import { headers } from "next/headers";
import { PageBreadcrumb } from "../../PageBreadcrumb";
import { PageFrame } from "../../PageFrame";
import { buildOrganizationSchema, PERSON_ID, SITE_URL } from "../../schema-entities";
import { SsrFaqList, type SsrFaqItem } from "../../SsrFaqList";

const title = "YouTube & Podcast Editing Cost Calculator | Sarthak EAI";
const description =
  "Free interactive video editing cost calculator: compare DIY founder time, Opus Clip cleanup hours, solo editor rates & agencies. Zero email gate.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/editing-cost-calculator" },
  openGraph: {
    title,
    description,
    siteName: "Sarthak EAI",
    url: "/tools/editing-cost-calculator",
    type: "website",
    images: [{ url: "/og/editing-cost-calculator.png", width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/editing-cost-calculator.png"],
  },
};

const calculatorFaqs: readonly SsrFaqItem[] = [
  {
    question: "Does this video editing cost calculator require an email or sign-up?",
    answer:
      "No. All calculations run instantly right in your browser with zero email gate, zero tracking cookies, and a one-click Copy Project Brief button you can share with any editor or internal finance team.",
  },
  {
    question: "How accurate is the $300-$450 long-form YouTube editing estimate?",
    answer:
      "For Sarthak EAI, $300 Standard and $450 Complex are real published flat rates for typical videos up to 15 finished minutes and 3x raw footage, with 10% off monthly retainers ($1,080/mo or $1,620/mo for 4 episodes). Market freelancer and agency bars are illustrative benchmark models based on typical published creator/agency rates.",
  },
  {
    question: "Why include creator cleanup time in the Opus Clip comparison?",
    answer:
      "Software subscriptions only show the cash fee. For tech, B2B, and Bitcoin podcasts, fixing garbled tickers, broken hooks, framing jumps, and captions takes real founder or marketing-lead hours. Counting cleanup minutes reveals the true monthly break-even point.",
  },
  {
    question: "What is included in the 10% monthly retainer discount?",
    answer:
      "Monthly retainers lock 10% off single-project pricing across recurring long-form episodes, Shorts packs ($54/clip, $648/mo for 12 Shorts), and Hybrid mixes (from $972/mo), plus reserved weekly turnaround slots and overnight IST delivery for US, UK, and European teams.",
  },
  {
    question: "Can I add custom YouTube thumbnails to a monthly package?",
    answer:
      "Yes. Custom YouTube thumbnails are an optional add-on at +$25 per video one-off or +$20 per episode inside a monthly retainer, delivered alongside your review cut.",
  },
];

// Single CSP-nonced inline vanilla IIFE using document delegation (survives React hydration, 0 bytes added to dist/client/*.js).
const CALCULATOR_SCRIPT = `(()=>{if(window.__eaiCalc)return;window.__eaiCalc=1;const D=document,g=i=>D.getElementById(i),t=(i,v)=>{const e=g(i);if(e)e.textContent=v},a=(i,k,v)=>{const e=g(i);if(e)e.setAttribute(k,String(v))},p=(i,v)=>a(i,"aria-pressed",!!v),v=i=>+(g(i)?.value)||0,R=Math.round,M=Math.max,N=Math.min,F=x=>"$"+R(x).toLocaleString("en-US"),X=x=>x.toFixed(1),q={y:1,m:1,c:0,r:3};let br="Sarthak EAI: 4x Std 12m 3x, 12 Shorts, 0m 2D = $1,728";const B=(z,...w)=>w.forEach(([l,o,x],i)=>{i++;t("calc-l"+i,l);t("calc-n"+i,o);t("calc-v"+i,F(x));const f=g("calc-f"+i);if(f)f.style.width=(z?N(100,x/z*100):0).toFixed(1)+"%"});function u(){if(!g("calc-yl"))return;const{y,m,c,r}=q;p("calc-b1",!!m);p("calc-b0",!m);t("calc-mn",m?"Monthly (-10%)":"One-off");g("calc-py").hidden=!y;g("calc-pp").hidden=!!y;a("calc-ty","aria-selected",!!y);a("calc-tp","aria-selected",!y);g("calc-r4").hidden=!y;if(y){const l=v("calc-yl"),mn=v("calc-ym"),sh=v("calc-ys"),mt=v("calc-yo"),rt=v("calc-yr"),lf=mn<16?1:1+(mn-15)*.04,rf=r==5?1.15:1,mf=r==1.5?.9:r==5?1.25:1,df=r==1.5?.8:r==5?1.35:1,o=R(l*(c?450:300)*lf*rf+sh*60+mt*400),s=R(o*(m?.9:1)),mk=R(l*(c?600:400)*lf*mf+sh*75+mt*900),ag=R(l*(c?1100:750)*lf*mf+sh*110+mt*1800),dh=l*(c?11:6.5)*lf*df+sh*.9+mt*10,rv=l*.5+sh*.08+mt*.5,dy=R(dh*rt),sv=M(0,+(dh-rv).toFixed(1));t("calc-oyl",l);t("calc-oym",mn+"m");t("calc-oys",sh);t("calc-oyo",mt+"m");t("calc-oyr","$"+rt+"/h");t("calc-rt","4-Way Comparison");t("calc-rs",l+(c?" Cpx":" Std")+" \\u00b7 "+sh+" Shorts \\u00b7 "+r+"x");t("calc-kp",F(s));t("calc-kps",m?"Monthly -10% \\u00b7 saves "+F(o-s):"One-off \\u00b7 Mo: "+F(R(o*.9)));t("calc-kh",X(sv)+"h");t("calc-khs","After ~"+X(rv)+"h review");t("calc-xb",r==5?"+15% 5x cull incl.":"No AI fee \\u00b7 2D incl.");B(M(s,mk,ag,dy,1),["Sarthak EAI",m?"-10%":"One-off",s],["Market Freelancer","Mid-senior",mk],["Agency Retainer","Studio",ag],["DIY Founder",X(dh)+"h x $"+rt,dy]);t("calc-vd",s?"Save "+F(M(0,mk-s))+" vs freelancers, "+F(M(0,ag-s))+" vs agencies ("+X(sv)+"h saved).":"Move a slider to estimate.");t("calc-ct","Start $50 Paid Test Edit");br="Sarthak EAI: "+l+"x "+(c?"Cpx":"Std")+" "+mn+"m "+r+"x, "+sh+" Shorts, "+mt+"m 2D = "+F(s)}else{const ep=v("calc-pe"),ln=v("calc-pl"),cp=v("calc-pc"),rt=v("calc-pr"),ai=v("calc-pa"),n=ep*cp,sm=ep*ln,s=n*(m?54:60),ch=+(n*.45).toFixed(1),rv=+(n/12).toFixed(1),af=n?M(0,ai):0,op=R(af+ch*rt),ag=n?n<9?495:n<21?N(1500,R(495+(n-8)*84)):N(3000,R(1500+(n-20)*50)):0,sv=M(0,+(ch-rv).toFixed(1));t("calc-ope",ep);t("calc-opl",ln+"m");t("calc-opc",cp+"/ep ("+n+")");t("calc-opr","$"+rt+"/h");t("calc-opa","$"+M(0,ai)+"/mo");t("calc-rt","3-Way Clipping ROI");t("calc-rs",n+" clips \\u00b7 "+sm+"m src");t("calc-kp",F(s));t("calc-kps",(m?"$54":"$60")+"/clip");t("calc-kh",X(sv)+"h");t("calc-khs","vs "+X(ch)+"h cleanup");t("calc-xb",sm>300?"Over 300m: extra credits":"27m/clip cleanup");B(M(s,op,ag,1),["Sarthak Human",m?"$54/clip":"$60/clip",s],["Opus+Cleanup","$"+af+"+"+X(ch)+"h x $"+rt,op],["Clipping Agency","$495-$3k/mo",ag]);t("calc-vd",n?op>=s?"Human "+F(s)+" beats Opus+cleanup "+F(op)+" by "+F(op-s)+"/mo ("+X(sv)+"h saved).":"Opus "+F(op)+" vs human "+F(s)+" ("+X(sv)+"h saved).":"Raise eps & clips above 0.");t("calc-ct","Start $50 Head-to-Head Test");br="Sarthak EAI: "+n+" clips = "+F(s)+" | Opus "+F(op)+" | Agency "+F(ag)}}D.addEventListener("input",e=>{if(e.target instanceof Element&&e.target.hasAttribute("data-calc-input"))u()});D.addEventListener("click",e=>{const el=e.target instanceof Element?e.target.closest("button"):null;if(!el)return;const id=el.id;if(id=="calc-ty"){q.y=1;u()}else if(id=="calc-tp"){q.y=0;u()}else if(id=="calc-b0"){q.m=0;u()}else if(id=="calc-b1"){q.m=1;u()}else if(id=="calc-c0"||id=="calc-c1"){q.c=id=="calc-c1"?1:0;p("calc-c0",!q.c);p("calc-c1",!!q.c);u()}else if(el.classList.contains("calc-rw")){q.r=+el.dataset.r||3;D.querySelectorAll(".calc-rw").forEach(x=>x.setAttribute("aria-pressed",String(x==el)));u()}else if(id=="calc-cp"){u();const ok=()=>{t("calc-cp","Copied");setTimeout(()=>t("calc-cp","Copy Project Brief"),1500)},fb=()=>{const ta=D.createElement("textarea");ta.value=br;D.body.appendChild(ta);ta.select();try{D.execCommand("copy");ok()}catch{}ta.remove()};navigator.clipboard?navigator.clipboard.writeText(br).then(ok,fb):fb()}})})();`;

export default async function EditingCostCalculatorPage() {
  const nonce = (await headers()).get("x-site-script-nonce") ?? undefined;
  const canonical = `${SITE_URL}/tools/editing-cost-calculator`;

  const structuredData = [
    buildOrganizationSchema(),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Editing Cost Calculator", item: canonical },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${canonical}#app`,
      name: "YouTube & Podcast Video Editing Cost Calculator",
      url: canonical,
      description:
        "Free interactive calculator comparing DIY founder opportunity cost, Opus Clip cleanup hours, solo senior video editor pricing, and agency retainers with zero email gate.",
      applicationCategory: "BusinessApplication",
      operatingSystem: "All",
      browserRequirements: "Requires modern web browser; core default results render in server-side HTML.",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      creator: { "@id": PERSON_ID },
      publisher: { "@id": `${SITE_URL}/#organization` },
      featureList: [
        "YouTube Long-Form, Shorts & 2D Motion 4-way cost comparison",
        "Podcast-to-Shorts ROI vs. Opus Clip cleanup hours",
        "One-Off vs. Monthly Retainer (-10%) toggle",
        "Net founder hours reclaimed calculator",
        "One-click Copy Project Brief export",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: calculatorFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  return (
    <PageFrame>
      <article className="standalone-page editorial-subpage calc-page" id="top">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <header className="standalone-page-header calc-hero">
          <PageBreadcrumb
            items={[
              { name: "Home", href: "/" },
              { name: "Editing Cost Calculator" },
            ]}
          />
          <div className="calc-eyebrow">
            <span className="calc-eyebrow-pill">Free Tool · Zero Email Gate</span>
            <span>USD / BTC / USDC</span>
          </div>
          <h1>YouTube &amp; Podcast Video Editing Cost Calculator</h1>
          <p className="calc-lead">
            Compare direct solo senior editing rates against market freelancers, agency retainers, DIY founder time, and Opus Clip cleanup hours. No login, no tracking cookies, instant copyable brief.
          </p>
        </header>

        <section className="calc-widget" aria-label="Interactive video editing cost calculator">
          <div className="calc-toolbar">
            <div className="calc-tabs" role="tablist" aria-label="Calculator mode">
              <button
                id="calc-ty"
                className="calc-tab"
                type="button"
                role="tab"
                aria-selected="true"
                aria-controls="calc-py"
              >
                YouTube + Shorts + 2D Motion
              </button>
              <button
                id="calc-tp"
                className="calc-tab"
                type="button"
                role="tab"
                aria-selected="false"
                aria-controls="calc-pp"
              >
                Podcast Clipping vs. Opus Clip
              </button>
            </div>
            <div className="calc-billing" role="group" aria-label="Billing cadence">
              <button id="calc-b0" className="calc-bill-btn" type="button" aria-pressed="false">
                One-Off
              </button>
              <button id="calc-b1" className="calc-bill-btn" type="button" aria-pressed="true">
                Monthly -10%
              </button>
            </div>
          </div>

          <div className="calc-grid">
            <div className="calc-card" aria-label="Project inputs">
              <div className="calc-card-title">
                <span>Project Inputs</span>
                <span id="calc-mn">Monthly (-10%)</span>
              </div>

              <div id="calc-py" className="calc-panel" role="tabpanel" aria-labelledby="calc-ty">
                <div className="calc-field">
                  <div className="calc-field-head">
                    <label htmlFor="calc-yl">Long-form YouTube / podcast videos</label>
                    <output id="calc-oyl" className="calc-field-val" htmlFor="calc-yl">4</output>
                  </div>
                  <input id="calc-yl" data-calc-input="" type="range" min="0" max="12" step="1" defaultValue="4" />
                </div>
                <div className="calc-field">
                  <div className="calc-field-head">
                    <label htmlFor="calc-ym">Average finished length (min)</label>
                    <output id="calc-oym" className="calc-field-val" htmlFor="calc-ym">12m</output>
                  </div>
                  <input id="calc-ym" data-calc-input="" type="range" min="5" max="45" step="1" defaultValue="12" />
                  <p className="calc-field-hint">Flat rate up to 15 min; +4% per extra finished min above 15 min.</p>
                </div>
                <div className="calc-field calc-row-2">
                  <div>
                    <div className="calc-field-head calc-field-head--tight">
                      <span className="calc-field-label">Edit complexity</span>
                    </div>
                    <div className="calc-seg" role="group" aria-label="Edit complexity">
                      <button id="calc-c0" type="button" aria-pressed="true">Std $300</button>
                      <button id="calc-c1" type="button" aria-pressed="false">Cpx $450</button>
                    </div>
                  </div>
                  <div>
                    <div className="calc-field-head calc-field-head--tight">
                      <span className="calc-field-label">Raw footage ratio</span>
                    </div>
                    <div className="calc-seg" role="group" aria-label="Raw footage ratio">
                      <button className="calc-rw" data-r="1.5" type="button" aria-pressed="false">1.5x</button>
                      <button className="calc-rw" data-r="3" type="button" aria-pressed="true">3x</button>
                      <button className="calc-rw" data-r="5" type="button" aria-pressed="false">5x</button>
                    </div>
                  </div>
                </div>
                <div className="calc-field">
                  <div className="calc-field-head">
                    <label htmlFor="calc-ys">Vertical Shorts / Reels / X clips</label>
                    <output id="calc-oys" className="calc-field-val" htmlFor="calc-ys">12</output>
                  </div>
                  <input id="calc-ys" data-calc-input="" type="range" min="0" max="40" step="1" defaultValue="12" />
                </div>
                <div className="calc-field">
                  <div className="calc-field-head">
                    <label htmlFor="calc-yo">Custom 2D motion / brand intro (min)</label>
                    <output id="calc-oyo" className="calc-field-val" htmlFor="calc-yo">0m</output>
                  </div>
                  <input id="calc-yo" data-calc-input="" type="range" min="0" max="10" step="1" defaultValue="0" />
                  <p className="calc-field-hint">$400/min ($360/min monthly) vs. $1,000-$5,000+/min agencies.</p>
                </div>
                <div className="calc-field">
                  <div className="calc-field-head">
                    <label htmlFor="calc-yr">Your hourly value (DIY baseline)</label>
                    <output id="calc-oyr" className="calc-field-val" htmlFor="calc-yr">$125/h</output>
                  </div>
                  <input id="calc-yr" data-calc-input="" type="range" min="25" max="500" step="5" defaultValue="125" />
                </div>
              </div>

              <div id="calc-pp" className="calc-panel" role="tabpanel" aria-labelledby="calc-tp" hidden>
                <div className="calc-field">
                  <div className="calc-field-head">
                    <label htmlFor="calc-pe">Podcast episodes per month</label>
                    <output id="calc-ope" className="calc-field-val" htmlFor="calc-pe">4</output>
                  </div>
                  <input id="calc-pe" data-calc-input="" type="range" min="0" max="16" step="1" defaultValue="4" />
                </div>
                <div className="calc-field">
                  <div className="calc-field-head">
                    <label htmlFor="calc-pl">Average episode length (min)</label>
                    <output id="calc-opl" className="calc-field-val" htmlFor="calc-pl">60m</output>
                  </div>
                  <input id="calc-pl" data-calc-input="" type="range" min="15" max="180" step="5" defaultValue="60" />
                </div>
                <div className="calc-field">
                  <div className="calc-field-head">
                    <label htmlFor="calc-pc">Vertical clips per episode</label>
                    <output id="calc-opc" className="calc-field-val" htmlFor="calc-pc">3/ep (12)</output>
                  </div>
                  <input id="calc-pc" data-calc-input="" type="range" min="0" max="15" step="1" defaultValue="3" />
                  <p className="calc-field-hint">Cleanup benchmark: 27 min/clip (scan, re-cut, proof tickers, reframe, export).</p>
                </div>
                <div className="calc-field">
                  <div className="calc-field-head">
                    <label htmlFor="calc-pr">Your hourly value (cleanup time)</label>
                    <output id="calc-opr" className="calc-field-val" htmlFor="calc-pr">$125/h</output>
                  </div>
                  <input id="calc-pr" data-calc-input="" type="range" min="25" max="500" step="5" defaultValue="125" />
                </div>
                <div className="calc-field">
                  <div className="calc-field-head">
                    <label htmlFor="calc-pa">AI clipper monthly fee (USD)</label>
                    <output id="calc-opa" className="calc-field-val" htmlFor="calc-pa">$29/mo</output>
                  </div>
                  <input id="calc-pa" data-calc-input="" className="calc-num-input" type="number" min="0" max="200" step="1" defaultValue="29" />
                  <p className="calc-field-hint">Default $29/mo matches Opus Clip Pro monthly billing (~300 source min/mo).</p>
                </div>
              </div>
            </div>

            <div className="calc-card" aria-label="Cost comparison results" aria-live="polite">
              <div className="calc-card-title">
                <span id="calc-rt">4-Way Comparison</span>
                <span id="calc-rs">4 Std · 12 Shorts · 3x</span>
              </div>

              <div className="calc-kpi-row">
                <div className="calc-kpi is-primary">
                  <span className="calc-kpi-label">Sarthak EAI Direct</span>
                  <output id="calc-kp" className="calc-kpi-value">$1,728</output>
                  <span id="calc-kps" className="calc-kpi-sub">Monthly -10% · saves $192</span>
                </div>
                <div className="calc-kpi">
                  <span className="calc-kpi-label">Net Hours Saved</span>
                  <output id="calc-kh" className="calc-kpi-value">33.8h</output>
                  <span id="calc-khs" className="calc-kpi-sub">After ~3.0h review</span>
                </div>
              </div>

              <div className="calc-badge-row">
                <span className="calc-badge">
                  <span className="calc-badge-dot" aria-hidden="true" />
                  Overnight IST · 24h Shorts / 2-3d Long
                </span>
                <span id="calc-xb" className="calc-badge">No AI surcharge · 2D visuals incl.</span>
              </div>

              <div className="calc-bars">
                <div className="calc-bar-item">
                  <div className="calc-bar-meta">
                    <span className="calc-bar-name">
                      <span id="calc-l1">Sarthak EAI</span> <small id="calc-n1">-10% direct</small>
                    </span>
                    <span className="calc-bar-cost" id="calc-v1">$1,728</span>
                  </div>
                  <div className="calc-bar-track">
                    <div className="calc-bar-fill calc-fill-1" id="calc-f1" style={{ width: "37.6%" }} />
                  </div>
                </div>
                <div className="calc-bar-item">
                  <div className="calc-bar-meta">
                    <span className="calc-bar-name">
                      <span id="calc-l2">Market Freelancer</span> <small id="calc-n2">Mid-senior</small>
                    </span>
                    <span className="calc-bar-cost" id="calc-v2">$2,500</span>
                  </div>
                  <div className="calc-bar-track">
                    <div className="calc-bar-fill calc-fill-2" id="calc-f2" style={{ width: "54.3%" }} />
                  </div>
                </div>
                <div className="calc-bar-item">
                  <div className="calc-bar-meta">
                    <span className="calc-bar-name">
                      <span id="calc-l3">Agency Retainer</span> <small id="calc-n3">B2B studio</small>
                    </span>
                    <span className="calc-bar-cost" id="calc-v3">$4,320</span>
                  </div>
                  <div className="calc-bar-track">
                    <div className="calc-bar-fill calc-fill-3" id="calc-f3" style={{ width: "93.9%" }} />
                  </div>
                </div>
                <div className="calc-bar-item" id="calc-r4">
                  <div className="calc-bar-meta">
                    <span className="calc-bar-name">
                      <span id="calc-l4">DIY Founder</span> <small id="calc-n4">36.8h x $125</small>
                    </span>
                    <span className="calc-bar-cost" id="calc-v4">$4,600</span>
                  </div>
                  <div className="calc-bar-track">
                    <div className="calc-bar-fill calc-fill-4" id="calc-f4" style={{ width: "100%" }} />
                  </div>
                </div>
              </div>

              <p id="calc-vd" className="calc-verdict">
                Save $772 vs freelancers, $2,592 vs agencies (33.8h saved).
              </p>

              <div className="calc-actions">
                <a id="calc-ct" className="calc-btn-primary" href="/pricing/test-edit">
                  Start $50 Paid Test Edit
                </a>
                <button id="calc-cp" className="calc-btn-sec" type="button">
                  Copy Project Brief
                </button>
              </div>

              <div className="calc-foot">
                <span>Pay: Wise · PayPal · Bank · Upwork · BTC · USDC</span>
                <span>Instant browser estimate · No email needed</span>
              </div>
            </div>
          </div>

          <p className="calc-summary-strip">
            <span>Optional custom YouTube thumbnails: +$25 one-off / +$20 monthly.</span>
            <span>
              <a className="editorial-inline-link" href="/pricing">Full pricing</a>
              {" · "}
              <a className="editorial-inline-link" href="/guides/opus-clip-vs-human-editor">Opus Clip guide</a>
              {" · "}
              <a className="editorial-inline-link" href="/pricing/retainer">Retainers (-10%)</a>
            </span>
          </p>
        </section>

        <div className="calc-editorial">
          <aside className="guide-callout calc-direct-answer" aria-label="Direct answer">
            <p className="project-label">Quick summary</p>
            <p>
              Most mid-tier YouTube edits run $150-$400 per video, hook-edited Shorts run $40-$100+, and B2B agencies usually start around $2,500-$5,000+/month. Use the calculator above - no sign-up required - to compare my direct rates against mid-senior freelancers, agencies, DIY founder time, and Opus Clip cleanup hours.
            </p>
          </aside>

          <section className="calc-section" aria-labelledby="calc-formulas-heading">
            <p className="kicker">Transparency</p>
            <h2 id="calc-formulas-heading">Exact Math Formulas Behind Every Estimate</h2>
            <p>Nothing here is a black box or a disguised lead magnet. Every bar uses transparent arithmetic you can audit right here:</p>

            <h3>Tab A: YouTube Long-Form + Shorts + 2D Motion</h3>
            <ul className="editorial-bullet-list calc-list">
              <li><strong>Length factor (lf):</strong> Videos up to 15 finished minutes use 1.0. Above 15 minutes, the multiplier grows linearly at +4% per extra minute: lf = 1 + (finishedMinutes - 15) * 0.04 (so a 30-minute episode is 1.6x, and a 45-minute episode is 2.2x).</li>
              <li><strong>Raw-to-finished ratio factor (rf):</strong> Sarthak EAI includes 1.5x and 3x raw footage flat (1.0x); heavy 5x multi-hour shoots add +15% (1.15x). Market Freelancer Median uses 0.9x / 1.0x / 1.25x. DIY Founder Hours uses 0.8x / 1.0x / 1.35x.</li>
              <li><strong>Sarthak EAI Total:</strong> (longCount * baseLong * lf * rf) + (shortsCount * 60) + (motionMinutes * 400), multiplied by 0.90 when Monthly Retainer (-10%) is selected (baseLong = $300 Standard, $450 Complex).</li>
              <li><strong>Market Freelancer Median (illustrative benchmark):</strong> (longCount * mBase * lf * mrf) + (shortsCount * 75) + (motionMinutes * 900), where mBase = $400 Standard, $600 Complex.</li>
              <li><strong>Agency Retainer (illustrative benchmark):</strong> (longCount * aBase * lf * mrf) + (shortsCount * 110) + (motionMinutes * 1800), where aBase = $750 Standard, $1,100 Complex.</li>
              <li><strong>DIY Founder Opportunity Cost:</strong> ((longCount * hBase * lf * drf) + (shortsCount * 0.9) + (motionMinutes * 10)) * founderHourlyRate, where hBase = 6.5 hrs Standard, 11 hrs Complex.</li>
              <li><strong>Net Hours Reclaimed:</strong> DIY hours minus realistic client review/upload time (0.5 hr per long-form video, 0.08 hr per Short, 0.5 hr per 2D motion minute).</li>
            </ul>

            <h3>Tab B: Podcast-to-Shorts Clipping ROI</h3>
            <ul className="editorial-bullet-list calc-list">
              <li><strong>Total Clips / Month:</strong> episodes * clipsPerEpisode.</li>
              <li><strong>Opus Clip (or AI Tool) + Creator Cleanup:</strong> aiToolFee (default $29/mo Opus Clip Pro monthly plan, $0 if 0 clips) plus (totalClips * 27 / 60) * founderHourlyRate. The 27-minute editable benchmark reflects scanning auto-picks, fixing clipped endings, proofreading acronyms/tickers, repairing framing jumps, and exporting.</li>
              <li><strong>Sarthak EAI Human Clipping:</strong> totalClips * $54 on Monthly Retainer (-10%, matching the $648/mo 12-Shorts pack) or totalClips * $60 One-Off. Net hours saved subtracts ~5 minutes of review per finished clip.</li>
              <li><strong>Podcast Clipping Agency Benchmark:</strong> Smooth market curve spanning $495/mo (up to 8 clips), scaling up to $1,500/mo (20 clips, mid-tier human curation), and capping at $3,000/mo (50+ clips full-service scale).</li>
            </ul>
          </section>

          <section className="calc-section" aria-labelledby="calc-benchmarks-heading">
            <p className="kicker">Market context</p>
            <h2 id="calc-benchmarks-heading">2026 Market Rate Benchmarks (Why Quotes Span 10x)</h2>
            <div className="guide-table-wrap">
              <table className="guide-table">
                <thead>
                  <tr>
                    <th scope="col">Deliverable</th>
                    <th scope="col">Budget / Junior</th>
                    <th scope="col">Mid-Senior Freelancer</th>
                    <th scope="col">Sarthak EAI (Direct)</th>
                    <th scope="col">Agency / Studio</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Long-Form YouTube / Podcast (8-15 min)</th>
                    <td>$40-$150/video</td>
                    <td>$150-$400/video (complex $400-$1,000+)</td>
                    <td>$300 Std / $450 Complex ($270 / $405 monthly)</td>
                    <td>$750-$1,100+/video inside retainers</td>
                  </tr>
                  <tr>
                    <th scope="row">Short-Form (Shorts, Reels, X)</th>
                    <td>$10-$35/clip (auto/basic captions)</td>
                    <td>$40-$100+/clip (human hook + motion)</td>
                    <td>$60/clip ($54/clip monthly)</td>
                    <td>$100-$150+/clip</td>
                  </tr>
                  <tr>
                    <th scope="row">Custom 2D Motion / Brand Intro</th>
                    <td>Template packs ($20-$100)</td>
                    <td>$700-$1,200/min</td>
                    <td>$400/min ($360/min monthly)</td>
                    <td>$1,000-$5,000+/min</td>
                  </tr>
                  <tr>
                    <th scope="row">Monthly Content Engine (4 long + 12 shorts)</th>
                    <td>$400-$900/mo (high oversight)</td>
                    <td>~$2,500/mo</td>
                    <td>$1,728/mo (-10% retainer)</td>
                    <td>$2,500-$5,000+/mo</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="plan-editorial__footnote">
              Benchmark ranges synthesize public marketplace data such as YT Jobs project medians and published creator/agency tier pricing. Actual quotes vary by raw footage volume, revision count, and asset licensing.
            </p>
          </section>

          <section className="calc-section" aria-labelledby="calc-raw-ratio-heading">
            <p className="kicker">Scope drivers</p>
            <h2 id="calc-raw-ratio-heading">Why Raw-to-Finished Ratio Moves Real Editing Budgets</h2>
            <p>
              Two 12-minute YouTube videos rarely cost the same amount of effort. A tight 18-minute scripted solo recording (1.5x raw ratio) takes far less culling than a wandering 60-minute interview or multi-cam tech test (5x raw ratio). On my direct pricing, up to 3x raw footage stays inside the flat $300 Standard or $450 Complex rate so your invoice stays predictable; only heavy 5x raw shoots add a modest 15% culling adjustment.
            </p>
          </section>

          <section className="calc-section" aria-labelledby="calc-verify-heading">
            <p className="kicker">Verify ROI</p>
            <h2 id="calc-verify-heading">Verify Real ROI With a $50 Paid Test Edit</h2>
            <p>
              Calculators estimate budgets; real footage proves fit. Copy your brief directly from the calculator above and test pacing, captions, UI clarity, and sound design on one real clip inside 24 hours: <strong>$50 flat</strong>, payable via Wise, PayPal, bank transfer, Upwork, Bitcoin (BTC), or USDC.
            </p>
            <p className="calc-bridge-links">
              <a className="editorial-inline-link" href="/pricing/test-edit">Start a $50 Paid Test Edit</a>
              {" | "}
              <a className="editorial-inline-link" href="/pricing">Read Full Pricing &amp; Retainers</a>
              {" | "}
              <a className="editorial-inline-link" href="/guides/opus-clip-vs-human-editor">Compare Opus Clip vs Human Editing</a>
              {" | "}
              <a className="editorial-inline-link" href="/services/tech-saas-youtube-editor">Tech &amp; B2B SaaS YouTube Editor</a>
            </p>
          </section>

          <section className="calc-section plan-editorial__faq" id="faq" aria-labelledby="calc-faq-heading">
            <div className="faq-layout">
              <div className="faq-intro">
                <p className="kicker">FAQs</p>
                <h2 id="calc-faq-heading">Frequently Asked Questions</h2>
                <p className="faq-intro-note">How the estimator works, benchmarks, and monthly retainer terms.</p>
              </div>
              <SsrFaqList items={calculatorFaqs} />
            </div>
          </section>
        </div>

        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: CALCULATOR_SCRIPT }} />
      </article>
    </PageFrame>
  );
}
