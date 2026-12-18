import "./footer-social.css";
import { ContactSection } from "@/components/layout/contact-section";
import { NavbarLinks } from "@/components/layout/navbar-links";
import { NavbarActions } from "@/components/layout/navbar-actions";
import { MobileNavigation } from "./mobile-navigation";
import Link from "next/link";
import { LiveImpact } from "@/components/community/live-impact";
import { CommunityFeed } from "@/components/community/community-feed";
import { PremiumMotion } from "@/components/animations/premium-motion";
import Image from "next/image";
import "./phase-two.css";
import "./community-gallery.css";

function DropIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.5C12 2.5 4.5 11 4.5 15.3a7.5 7.5 0 0 0 15 0C19.5 11 12 2.5 12 2.5Z" fill="currentColor" />
      <path d="M8.5 15.5a3.5 3.5 0 0 0 3.5 3.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const steps = [
  { number: "01", title: "Find a donor", description: "Search for compatible blood donors in your district and upazila." },
  { number: "02", title: "Connect & confirm", description: "View donation requests and connect with people who need help." },
  { number: "03", title: "Save a life", description: "Donate blood and become someone's reason to smile again." },
];

const features = [
  { number: "01", title: "Find blood, faster", description: "Search registered donors by blood group and location when every moment matters." },
  { number: "02", title: "A community that cares", description: "Create requests, respond to people in need and make meaningful connections." },
  { number: "03", title: "Every action matters", description: "Track donation requests and follow your journey as a life-saving donor." },
];

export default function Home() {
  return (
    <main id="bb-home-top">
      <div className="announcement">
        <span className="announcement-dot" />
        Be someone&apos;s reason to live. Become a blood donor today.
        <Link href="/register">Join the community <ArrowIcon /></Link>
      </div>

      <header className="site-header">
        <nav className="nav container" aria-label="Main navigation">
          <Link href="/" className="brand">
            <span className="brand-mark"><DropIcon size={23} /></span>
            <span>blood<span className="brand-light">bridge</span><small>DONATE. CONNECT. SAVE.</small></span>
          </Link>

          <MobileNavigation><NavbarLinks />

          <NavbarActions /></MobileNavigation>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-grid" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><span /> A COMMUNITY BUILT ON COMPASSION</div>
            <h1>One donation.<br />A lifetime of <span>hope.</span></h1>
            <p className="hero-description">
              A little of your time can mean everything to someone else.
              Connect with blood donors, find help and be the difference
              between waiting and living.
            </p>
            <div className="hero-actions">
              <Link href="/register" className="button button-primary">Become a donor <ArrowIcon /></Link>
              <Link href="/search-donors" className="button button-outline">Find a blood donor</Link>
            </div>
            <div className="hero-note">
              <span className="avatar-stack"><i>A</i><i>R</i><i>M</i><i>+</i></span>
              <span><strong>Every donor matters.</strong><br />Your next act of kindness could save a life.</span>
            </div>
          </div>

          <div className="hero-art" aria-label="Blood donation illustration">
            <PremiumMotion />
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-circle">
              <div className="art-drop"><DropIcon size={104} /></div>
              <div className="art-plus">+</div>
            </div>
            <div className="floating-card card-top">
              <span className="mini-icon"><DropIcon size={18} /></span>
              <span><strong>Give blood.</strong><small>Give someone another chance.</small></span>
            </div>
            <div className="floating-card card-bottom">
              <span className="pulse-icon">♡</span>
              <span><strong>Small act. Big impact.</strong><small>Be there when it matters.</small></span>
            </div>
            <div className="bb-ecg" aria-hidden="true">
  <svg width="250" height="52" viewBox="0 0 250 52" fill="none">
    <path d="M0 30H44L53 23L61 30H86L94 36L105 8L116 44L127 22L135 30H171L180 24L189 30H250" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
</div>
            <span className="art-caption">A BRIDGE BETWEEN LIFE & HOPE</span>
          </div>
        </div>
        <div className="hero-bottom container">
          <span>MADE FOR PEOPLE. POWERED BY KINDNESS.</span>
          <span>YOUR COMMUNITY. YOUR IMPACT. <b>♥</b></span>
        </div>
      </section>

      <section className="impact-strip">
        <div className="container impact-inner">
          <div className="impact-intro"><span>WHY IT MATTERS</span><strong>One community.<br />Countless possibilities.</strong></div>
          <div className="impact-item"><strong>8</strong><span>Blood groups<br />to find and connect</span></div>
          <div className="impact-item"><strong>64</strong><span>Districts<br />across Bangladesh</span></div>
          <div className="impact-item"><strong>1</strong><span>Shared mission<br />to save lives</span></div>
        </div>
      </section>

      <section className="bb-blood-section" aria-labelledby="bb-blood-title">
  <div className="container">
    <div className="bb-blood-heading">
      <div><h2 id="bb-blood-title">Find your blood group.</h2><p>Choose a group, then select your location to find registered donors.</p></div>
      <Link href="/search-donors" className="button button-outline">Search all groups <ArrowIcon /></Link>
    </div>
    <div className="bb-blood-grid">
      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
        <Link key={group} href={"/search-donors?bloodGroup=" + encodeURIComponent(group)} className="bb-blood-card" aria-label={"Find " + group + " blood donors"}>
          <span className="bb-group-icon"><DropIcon size={22} /></span>
          <strong>{group}</strong>
          <span className="bb-group-action">Find donors <ArrowIcon /></span>
        </Link>
      ))}
    </div>
  </div>
</section>
      <LiveImpact />
      <CommunityFeed />

      <section className="section container" id="about">
        <div className="section-heading">
          <div><span className="eyebrow">MORE THAN A DONATION</span><h2>Make kindness<br />a <span>connection.</span></h2></div>
          <p>Finding blood should not feel impossible. BloodBridge brings donors and people in need closer through a simple, accessible and caring community.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>
              <span className="feature-number">{feature.number}</span>
              <div className="feature-symbol"><DropIcon size={27} /></div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <Link href="/search-donors" aria-label={`Explore ${feature.title}`}><ArrowIcon /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="container">
          <div className="how-heading">
            <span className="eyebrow">SIMPLE STEPS. MEANINGFUL CHANGE.</span>
            <h2>Helping someone can<br />start with <span>three steps.</span></h2>
          </div>
          <div className="steps-grid">
            {steps.map((step) => (
              <article className="step-card" key={step.number}>
                <span>{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bb-story-section container" aria-labelledby="bb-story-title">
  <div className="bb-story-photo">
    <Image src="/bloodbridge-donor-story.webp" width={1200} height={800} alt="Illustrative photograph of a volunteer talking with a healthcare worker in a community clinic" sizes="(max-width: 760px) 92vw, 48vw" />
    <span className="bb-story-caption">Illustrative image</span>
  </div>
  <div className="bb-story-copy">
    <h2 id="bb-story-title">Real kindness starts with a conversation.</h2>
    <p>BloodBridge connects people who want to help with people seeking blood. Explore requests and coordinate your next step with the hospital or blood bank.</p>
    <Link href="/donation-requests" className="button button-primary">View donation requests <ArrowIcon /></Link>
  </div>
</section>
      <section className="bb-community-gallery" aria-labelledby="bb-community-title">
  <div className="container">
    <div className="bb-community-heading">
      <div>
        <h2 id="bb-community-title">Together, we make every drop count.</h2>
        <p>Explore ways to connect with the BloodBridge community.</p>
      </div>
      <Image className="bb-community-sticker" src="/bloodbridge-hope-sticker.webp" width={300} height={300} alt="" aria-hidden="true" sizes="(max-width: 620px) 90px, 150px" />
    </div>
    <div className="bb-community-grid">
      <article className="bb-community-card">
        <div className="bb-community-img">
          <Image src="/bloodbridge-student-volunteers.webp" width={1200} height={800} alt="Illustrative photograph of Bangladeshi student volunteers gathering outdoors" sizes="(max-width: 640px) 94vw, 46vw" />
          <span>Illustrative image</span>
        </div>
        <div className="bb-community-card-copy">
          <h3>Build a caring community.</h3>
          <p>Become part of a network of registered blood donors.</p>
          <Link href="/register" className="button button-outline">Join as a donor <ArrowIcon /></Link>
        </div>
      </article>
      <article className="bb-community-card">
        <div className="bb-community-img">
          <Image src="/bloodbridge-community-desk.webp" width={1200} height={800} alt="Illustrative photograph of volunteers welcoming a visitor at a community desk" sizes="(max-width: 640px) 94vw, 46vw" />
          <span>Illustrative image</span>
        </div>
        <div className="bb-community-card-copy">
          <h3>Connect with people who need help.</h3>
          <p>Explore blood requests and find opportunities to support others.</p>
          <Link href="/donation-requests" className="button button-outline">Explore requests <ArrowIcon /></Link>
        </div>
      </article>
    </div>
  </div>
</section>
      <section className="cta-section container">
        <div className="cta-content">
          <span className="eyebrow">THE WORLD NEEDS MORE PEOPLE LIKE YOU</span>
          <h2>Be the reason<br />someone gets <span>tomorrow.</span></h2>
          <p>You don&apos;t need a special reason to help someone. Just a willing heart.</p>
          <Link href="/register" className="button button-light">Join BloodBridge <ArrowIcon /></Link>
        </div>
        <div className="cta-art"><DropIcon size={190} /><span>GIVE<br />HOPE.</span></div>
      </section>

      <ContactSection />
      <footer className="footer">
        <div className="container footer-main">
          <div>
            <Link href="/" className="brand footer-brand">
              <span className="brand-mark"><DropIcon size={23} /></span>
              <span>blood<span className="brand-light">bridge</span><small>DONATE. CONNECT. SAVE.</small></span>
            </Link>
            <p>A little kindness can travel a long way.<br />Together, we can make every drop count.</p>
          </div>
          <div className="footer-links"><strong>EXPLORE</strong><Link href="/donation-requests">Donation requests</Link><Link href="/search-donors">Find donors</Link><a href="#how-it-works">How it works</a></div>
          <div className="footer-links"><strong>YOUR ACCOUNT</strong><Link href="/register">Become a donor</Link><Link href="/login">Log in</Link><Link href="/dashboard">Dashboard</Link></div>
          <div className="footer-links"><strong>GET IN TOUCH</strong><a href="#contact">Contact us</a><span>Bangladesh</span></div>
        </div>
        <div className="container bb-footer-social">
  <div>
    <strong>Follow BloodBridge</strong>
    <p>Social media links coming soon (demo).</p>
    <ul className="bb-social-list" aria-label="Planned social media channels">
      {[
        ["Facebook", "f", "facebook"],
        ["Instagram", "\u25CE", "instagram"],
        ["YouTube", "\u25B6", "youtube"],
        ["LinkedIn", "in", "linkedin"],
        ["X", "X", "x"],
        ["WhatsApp", "WA", "whatsapp"],
      ].map(([name, symbol, style]) => (
        <li key={name} className={"bb-social-item bb-social-" + style}>
          <span className="bb-social-icon" aria-hidden="true">{symbol}</span>
          <span>{name}</span>
        </li>
      ))}
    </ul>
  </div>
  <a href="#bb-home-top" className="bb-back-top">Back to top <span aria-hidden="true">&#8593;</span></a>
</div>
        <div className="container footer-bottom"><span>© 2026 BloodBridge. Built with care.</span><span>EVERY DROP COUNTS. <b>♥</b></span></div>
      </footer>
    </main>
  );
}



