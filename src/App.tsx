import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowUpRight, ArrowUp, Menu, X, Instagram,
  Facebook, Linkedin, Mail, Plus, Minus,
} from "lucide-react";
import HelixRibbonHero, { type HelixProject } from "@/components/ui/helix-ribbon-hero";
import { fieldwork, projects, tools } from "@/data/portfolio";

type Filter = "all" | "retail" | "campaigns" | "execution";

const navItems = [
  ["Home", "home"], ["About", "about"], ["Studio", "studio"], ["Ventures", "ventures"],
  ["Work", "work"], ["Fieldwork", "fieldwork"], ["Experience", "experience"], ["Method", "methodology"], ["Capabilities", "capabilities"], ["Insights", "insights"], ["Credentials", "credentials"], ["Contact", "contact"],
] as const;

const helixProjects: HelixProject[] = [{ src: "/assets/hero-akib.webp", title: "Founder portrait" }, { src: "/assets/personal/02.webp", title: "Professional portrait" }, { src: "/assets/personal/03.webp", title: "Personal moment" }, { src: "/assets/personal/04.webp", title: "Field visit" }, { src: "/assets/personal/05.webp", title: "Campus moment" }, { src: "/assets/personal/06.webp", title: "Professional moment" }, { src: "/assets/personal/07.webp", title: "Community visit" }, { src: "/assets/personal/08.webp", title: "Graduation" }];

function PortraitReveal() {
  const root = useRef<HTMLElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  useEffect(() => {
    let frame = 0;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      frame = 0;
      if (!root.current || !picture.current) return;
      const rect = root.current.getBoundingClientRect();
      const sticky = root.current.firstElementChild as HTMLElement;
      const top = parseFloat(getComputedStyle(sticky).top) || 0;
      const run = Math.max(1, rect.height - sticky.offsetHeight);
      const t = motion.matches ? 1 : Math.max(0, Math.min(1, (top - rect.top) / (run * .72)));
      const eased = t * t * (3 - 2 * t);
      picture.current.style.setProperty('--portrait-scale', String(.32 + .68 * eased));
      picture.current.style.setProperty('--portrait-shift', `${-24 * (1 - eased)}%`);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); motion.removeEventListener('change', schedule); };
  }, []);
  return <section ref={root} className="portrait-reveal" aria-label="Introduction">
    <div className="portrait-stage">
      <div className="portrait-copy"><p className="portrait-kicker">Building Brands. Creating Experiences. Driving Growth.</p><h2>Md. Akib Hasan</h2><p>Founder. Creative Director. Marketing Professional.</p><a href="#contact">Let's collaborate ↗</a></div>
      <div className="portrait-slot"><img ref={picture} src="/assets/hero-akib.webp" alt="Md. Akib Hasan — Founder, Creative Director and Marketing Professional" fetchPriority="high" /></div>
      <span className="portrait-hint">Scroll to explore ↓</span>
    </div>
  </section>;
}

function SectionEyebrow({ number, children }: { number: string; children: ReactNode }) {
  return <div className="eyebrow"><span>{number}</span><i />{children}</div>;
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [activeImage, setActiveImage] = useState<number | null>(null);
  const [expandedProject, setExpandedProject] = useState<number | null>(null);
  const [formSent, setFormSent] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const dialogRef = useRef<HTMLDialogElement>(null);

  const visiblePhotos = useMemo(
    () => fieldwork.map((photo, index) => ({ ...photo, index })).filter((photo) => filter === "all" || photo.category === filter),
    [filter],
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-visible");
      }),
      { threshold: 0.12 },
    );
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [filter]);

  useEffect(() => {
    const sections = navItems.map(([, id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (current) setActiveSection(current.target.id);
    }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (activeImage === null) {
      if (dialogRef.current?.open) dialogRef.current.close();
      return;
    }
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, [activeImage]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (activeImage === null) return;
      if (event.key === "ArrowRight") setActiveImage((value) => value === null ? null : (value + 1) % fieldwork.length);
      if (event.key === "ArrowLeft") setActiveImage((value) => value === null ? null : (value - 1 + fieldwork.length) % fieldwork.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeImage]);

  const openContactEmail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = encodeURIComponent(`Portfolio enquiry: ${String(data.get("inquiry"))}`);
    const body = encodeURIComponent(
      `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nInquiry type: ${data.get("inquiry")}\n\n${data.get("message")}`,
    );
    setFormSent(true);
    window.location.href = `mailto:mdakibhasan123@gmail.com?subject=${subject}&body=${body}`;
  };

  const closeMenu = () => setMenuOpen(false);
  const photo = activeImage === null ? null : fieldwork[activeImage];

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <a href="#home" className="wordmark" onClick={closeMenu} aria-label="Akib Hasan home">
          <img src="/assets/bugichugi-logo.png" alt="" />
          <span>AKIB HASAN<small>FOUNDER & CREATIVE DIRECTOR</small></span>
        </a>
        <button className="mobile-menu-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
          {navItems.map(([label, id]) => (
            <a key={id} href={`#${id}`} className={activeSection === id ? "active" : ""} onClick={closeMenu}>{label}</a>
          ))}
        </nav>
        <a className="header-cta" href="#contact">Let's talk <ArrowUpRight size={15} /></a>
      </header>

      <main id="main">
        <div id="home" className="hero-anchor">
          <PortraitReveal />
          <HelixRibbonHero
            height="100svh"
            screens={2.2}
            greeting="Building Brands."
            name="Akib Hasan"
            portrait="/assets/hero-akib.webp"
            portraitAlt="Md. Akib Hasan — Founder, Creative Director and Marketing Professional"
            projects={helixProjects}
            brand="AKIB HASAN"
            links={[
              { label: "About", href: "#about" },
              { label: "Studio", href: "#studio" },
              { label: "Work", href: "#work" },
              { label: "Contact", href: "#contact" },
            ]}
            cta={{ label: "Let's collaborate ↗", href: "#contact" }}
            count="08 PERSONAL MOMENTS"
            bio="A marketing professional and entrepreneur working across brand development, creative direction, digital growth and business development."
            scrollHint="Scroll to explore ↓"
            background="#ffffff"
            foreground="#111111"
            autoPlay={false}
            fontHref={null}
            className="akib-helix"
          />
        </div>

        <section className="proof-strip" aria-label="Selected experience figures">
          <div className="proof-inner">
            <div><strong>Brand</strong><p>Development and positioning</p></div>
            <div><strong>Creative</strong><p>Direction and content strategy</p></div>
            <div><strong>Marketing</strong><p>Trade, modern trade and digital</p></div>
            <div><strong>Growth</strong><p>Business development and partnerships</p></div>
          </div>
        </section>

        <section className="section about-section" id="about">
          <div className="section-wrap about-layout">
            <div className="about-portrait reveal">
              <img src="/assets/about-akib.webp" alt="Md. Akib Hasan in a cafe portrait" loading="lazy" />
              <span className="image-index">01 / THE PERSON</span>
            </div>
            <div className="about-copy reveal">
              <SectionEyebrow number="01">PERSONAL IDENTITY</SectionEyebrow>
              <h2>Creative instinct.<br /><em>Commercial thinking.</em></h2>
              <p className="large-copy">I’m Md. Akib Hasan, a marketing professional and entrepreneur with an academic background in Marketing and Human Resource Management.</p>
              <p>My professional journey spans trade marketing, modern trade, retail execution, brand activation, digital marketing, branding and business development.</p>
              <p>Alongside my corporate experience, I founded Bugichugi Studio to explore the intersection of creativity, branding and business growth. I enjoy understanding business challenges, studying consumer behaviour, developing strategic ideas and turning them into practical solutions.</p>
              <p>I believe meaningful work comes from combining research, creativity, commercial understanding and consistent execution. My approach: Research. Strategy. Execution. Growth.</p>
              <div className="signature">Md. Akib Hasan <span>Founder & Creative Director</span></div>
            </div>
          </div>
        </section>

        <section className="section studio-section" id="studio">
          <div className="section-wrap">
            <div className="studio-intro reveal">
              <div className="studio-brand-lockup">
                <img src="/assets/bugichugi-logo.png" alt="Bugichugi Studio logo" loading="lazy" />
                <div><SectionEyebrow number="02">ENTREPRENEURSHIP</SectionEyebrow><h2>Bugichugi <em>Studio.</em></h2></div>
              </div>
              <div className="studio-description">
                <p className="large-copy">Where brands and creators grow together.</p>
                <p>Bugichugi Studio is a creative production and digital growth agency working across brand development, creative direction, digital marketing, influencer collaborations and business development.</p>
                <a className="text-link" href="https://bugichugistudio.com/" target="_blank" rel="noreferrer">Discover the studio <ArrowUpRight size={16} /></a>
                <div className="social-inline"><a href="https://www.facebook.com/share/1MQqiHastw/?mibextid=wwXIfr" target="_blank" rel="noreferrer">Facebook <ArrowUpRight size={13}/></a><a href="https://www.instagram.com/bugichugi_studio" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={13}/></a></div>
              </div>
            </div>
            <div className="service-list">
              {[
                ["01", "Creative & Content Studio", "Creative concepts, content production and communication."],
                ["02", "Digital Growth & Marketing", "Digital marketing and practical growth support."],
                ["03", "Influencer & Creator Marketing", "Creator collaborations and audience-led campaigns."],
                ["04", "Branding & Business Development", "Brand positioning, identity and business development."],
              ].map(([n, title, description]) => <article className="service-row reveal" key={n}><span>{n}</span><h3>{title}</h3><p>{description}</p><ArrowUpRight size={19} /></article>)}
            </div>
          </div>
        </section>

        <section className="section venture-section" id="ventures">
          <div className="section-wrap">
            <div className="section-heading reveal"><SectionEyebrow number="03">VENTURE ECOSYSTEM</SectionEyebrow><h2>Ideas becoming<br /><em>independent ventures.</em></h2><p>Selected initiatives within the wider Bugichugi ecosystem.</p></div>
            <div className="venture-grid">
              <article className="venture-card venture-digital reveal"><div className="venture-number">01 / CREATIVE AGENCY</div><img className="pos-cover" src="/assets/bugichugi-logo.png" alt="Bugichugi Studio logo" loading="lazy" /><h3>Bugichugi<br /><em>Studio</em></h3><p>Creative production and digital growth agency working across branding, content, digital marketing, creator collaborations and business development.</p><span className="status-label">ACTIVE AGENCY</span><a className="text-link" href="https://bugichugistudio.com/" target="_blank" rel="noreferrer">Explore studio <ArrowUpRight size={15}/></a></article>
              <article className="venture-card venture-pos reveal"><div className="venture-number">02 / DIGITAL DIVISION</div><img className="pos-cover" src="/assets/bugichugi-pos-cover.webp" alt="Bugichugi POS product interface" loading="lazy" /><h3>Bugichugi<br /><em>Digital</em></h3><p>Digital business and product development division. Bugichugi POS is a product within Bugichugi Digital, supporting billing, sales, inventory and reporting.</p><span className="status-label">DIGITAL DIVISION · POS PRODUCT</span><a className="text-link" href="https://bugichugi-pos.vercel.app/" target="_blank" rel="noreferrer">Explore Bugichugi POS <ArrowUpRight size={15}/></a></article>
            </div>
          </div>
        </section>

        <section className="section work-section" id="work">
          <div className="section-wrap">
            <div className="section-heading work-heading reveal"><SectionEyebrow number="04">SELECTED WORK & CASE STUDIES</SectionEyebrow><h2>Ideas, translated<br />into <em>experience.</em></h2><p>Selected work drawn from real-world marketing activity and the visual material in this portfolio. Responsibilities are described without adding unverified outcomes.</p></div>
            <div className="case-grid">
              {projects.map((project, index) => <article className={`case-card reveal ${expandedProject === index ? "case-expanded" : ""}`} key={project.title}>
                <div className="case-number">{String(index + 1).padStart(2, "0")} / {project.category}</div>
                {project.image ? <div className="case-image"><img src={project.image} alt={`${project.title} — selected project visual`} loading="lazy" /><span>Selected project visual</span></div> : <div className="case-visual-placeholder" aria-label={`No project photograph supplied for ${project.title}`}><span>PROJECT OVERVIEW</span><strong>{project.title}</strong></div>}
                <div className="case-content"><h3>{project.title}</h3><p>{project.intro}</p><button className="details-toggle" onClick={() => setExpandedProject(expandedProject === index ? null : index)} aria-expanded={expandedProject === index}>{expandedProject === index ? "Close details" : "Project details"}{expandedProject === index ? <Minus size={15}/> : <Plus size={15}/>}</button>
                  {expandedProject === index && <div className="case-details"><div><b>Contribution</b><p>{project.role}</p></div><div><b>Related experience</b><p>{project.experience}</p></div></div>}
                </div>
              </article>)}
            </div>
          </div>
        </section>

        <section className="section fieldwork-section" id="fieldwork">
          <div className="section-wrap">
            <div className="section-heading field-heading reveal"><SectionEyebrow number="05">REAL EXPERIENCE</SectionEyebrow><h2>Out there, where<br /><em>brands meet people.</em></h2><p>A selection of original photographs from retail execution, FMCG activations, event support and point-of-sale work.</p></div>
            <div className="filter-bar" role="group" aria-label="Filter fieldwork photographs">
              {([{ id: "all", label: "All photographs" }, { id: "retail", label: "Retail & Modern Trade" }, { id: "campaigns", label: "Campaigns & Activations" }, { id: "execution", label: "In-store Execution" }] as const).map((item) => <button key={item.id} onClick={() => setFilter(item.id)} className={filter === item.id ? "filter-active" : ""} aria-pressed={filter === item.id}>{item.label}{item.id === "all" && <span>{fieldwork.length}</span>}</button>)}
            </div>
            <div className="field-gallery">
              {visiblePhotos.map((item) => <button className="field-card reveal" key={item.src} onClick={() => setActiveImage(item.index)} aria-label={`Open ${item.title} photograph`}><div className="field-image"><img src={item.src} alt={item.title + " — " + item.description} loading="lazy" /></div><div className="field-caption"><span>{item.label}</span><ArrowUpRight size={16}/><h3>{item.title}</h3><p>{item.description}</p></div></button>)}
            </div>
          </div>
        </section>

        <section className="section experience-section" id="experience">
          <div className="section-wrap experience-layout">
            <div className="section-heading experience-heading reveal"><SectionEyebrow number="06">CAREER</SectionEyebrow><h2>Built close<br />to the <em>market.</em></h2><p>Commercial experience that grounds creative and strategic work in consumer behaviour, retail realities and execution.</p></div>
            <div className="timeline">
              <article className="timeline-item reveal"><div className="timeline-date">OCTOBER 2026 — PRESENT</div><h3>Founder & Creative Director</h3><div className="timeline-company">Bugichugi Studio · Bangladesh</div><ul><li>Founded a creative production and digital growth agency focused on brand development and business growth.</li><li>Lead brand positioning, creative direction, content strategy and digital marketing planning.</li><li>Develop influencer and creator collaborations, client acquisition initiatives and business partnerships.</li><li>Coordinate creative projects, campaign planning and client communication.</li></ul></article>
              <article className="timeline-item reveal"><div className="timeline-date">SEPTEMBER 2026 — NOVEMBER 2026</div><h3>Executive — Modern Trade</h3><div className="timeline-company">Wellspring Bangladesh Ltd. / Wellspring Global · Dhaka, Bangladesh</div><ul><li>Worked on new outlet penetration and existing outlet maintenance.</li><li>Monitored modern trade merchandising, product visibility and display standards.</li><li>Supported retail activation and product sampling at Meena Bazar, including Nutrilite Chocolate Spread and product displays.</li><li>Coordinated with retail stakeholders and supported outlet-level execution.</li></ul></article>
              <article className="timeline-item reveal"><div className="timeline-date">APRIL 2026 — AUGUST 2026</div><h3>Trade Marketing Intern</h3><div className="timeline-company">Transcom Beverages Ltd. · Dhaka, Bangladesh</div><ul><li>Conducted retail market visits and observed product availability, sales execution and retailer feedback.</li><li>Supported POSM implementation, visibility checks, cooler purity monitoring and field sales observation through the Durbin app.</li><li>Supported 7UP and Mountain Dew brand activities, including Chorki Awards and NSU MIBC Marxcellence activations.</li><li>Contributed to social media content planning and creative support for brand communication.</li></ul></article>
            </div>
          </div>
        </section>

        <section className="section methodology-section" id="methodology">
          <div className="section-wrap"><div className="section-heading reveal"><SectionEyebrow number="07">METHODOLOGY</SectionEyebrow><h2>From understanding<br />to <em>meaningful impact.</em></h2></div>
            <div className="method-grid">{[
              ["01", "Research", "Understand the business, audience, market and the challenge that needs to be solved."],
              ["02", "Strategy", "Turn insight into positioning, priorities and a practical direction."],
              ["03", "Execution", "Translate the strategy into thoughtful creative and marketing activity."],
              ["04", "Growth", "Learn from feedback, measure progress and improve the next iteration."],
            ].map(([n, title, desc]) => <article className="method-card reveal" key={n}><span>{n}</span><h3>{title}</h3><p>{desc}</p></article>)}</div>
          </div>
        </section>

        <section className="section capabilities-section" id="capabilities">
          <div className="section-wrap"><div className="section-heading reveal"><SectionEyebrow number="08">CAPABILITIES</SectionEyebrow><h2>Tools for ideas<br />and <em>execution.</em></h2><p>A practical toolkit across research, creative production, marketing operations, productivity and digital infrastructure. Tools are listed without proficiency ratings.</p></div>
            <div className="skill-clusters">{[
              ["01", "Branding & Strategy"],
              ["02", "Creative Direction & Content"],
              ["03", "Digital Marketing & Growth"],
              ["04", "Trade Marketing & Modern Trade"],
              ["05", "Business Development & Creator Marketing"],
            ].map(([number, label]) => <div className="skill-cluster" key={number}><span>{number}</span><b>{label}</b></div>)}</div>
            <div className="tool-groups">{tools.map((group, index) => <article className="tool-group reveal" key={group.category}><div className="tool-group-title"><span>0{index + 1}</span><h3>{group.category}</h3><small>{String(group.items.length).padStart(2, "0")} TOOLS</small></div><div className="tool-list">{group.items.map((tool) => <span className="tool-chip" key={tool}>{tool}</span>)}</div></article>)}</div>
          </div>
        </section>

        <section className="section insights-section" id="insights">
          <div className="section-wrap insights-layout"><div className="section-heading reveal"><SectionEyebrow number="09">THOUGHT LEADERSHIP</SectionEyebrow><h2>Field notes<br />& <em>perspectives.</em></h2></div><div className="insights-copy reveal"><p className="large-copy">A space for practical observations from the work of building brands, working with creators and understanding markets.</p><p>Future notes will explore branding and marketing, the creator economy, entrepreneurship and creative thinking. Articles will be added here as they are written and ready to publish.</p><span className="insights-status">FIELD NOTES — IN DEVELOPMENT</span></div></div>
        </section>

        <section className="section credentials-section" id="credentials">
          <div className="section-wrap credentials-layout"><div className="section-heading reveal"><SectionEyebrow number="10">EDUCATION & RECOGNITION</SectionEyebrow><h2>Curiosity is part<br />of the <em>craft.</em></h2><p>A foundation in Marketing and Human Resource Management, strengthened through continued learning and practical experience.</p></div>
            <div className="credential-list reveal">
              <div><b>Bachelor of Business Administration — Marketing Major, HRM Minor</b><span>Independent University, Bangladesh · Graduated 2026</span></div>
              <div><b>Google Digital Marketing</b><span>Certification</span></div>
              <div><b>Semrush AI-Powered Marketing</b><span>Certification</span></div>
              <div><b>Computer Office Applications</b><span>Certification</span></div>
              <div><b>Languages</b><span>Bengali — Native · English — Professional Working Proficiency</span></div>
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="section-wrap contact-layout"><div className="contact-copy reveal"><SectionEyebrow number="11">OPEN TO PROFESSIONAL & CREATIVE OPPORTUNITIES</SectionEyebrow><h2>Let's build something<br /><em>meaningful.</em></h2><p>I welcome conversations about brand development, creative collaboration, marketing opportunities and business partnerships.</p><div className="availability"><i /> OPEN TO PROFESSIONAL & CREATIVE OPPORTUNITIES</div><div className="contact-links"><a href="mailto:mdakibhasan123@gmail.com"><Mail size={16}/> mdakibhasan123@gmail.com <ArrowUpRight size={14}/></a><a href="mailto:hello.bugichugistudio@gmail.com"><Mail size={16}/> hello.bugichugistudio@gmail.com <ArrowUpRight size={14}/></a><a href="https://wa.me/8801973566276?text=Hello%20Akib%2C%20I%20visited%20your%20website%20and%20would%20like%20to%20connect." target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={14}/></a><a href="https://www.linkedin.com/in/md-akib-hasan" target="_blank" rel="noreferrer"><Linkedin size={16}/> LinkedIn <ArrowUpRight size={14}/></a></div></div>
            <form className="contact-form reveal" onSubmit={openContactEmail}>
              <label>Name<input name="name" type="text" placeholder="Your name" required /></label>
              <label>Email<input name="email" type="email" placeholder="you@example.com" required /></label>
              <label>Inquiry type<select name="inquiry" required defaultValue=""><option value="" disabled>Select an inquiry</option><option>Creative Opportunities</option><option>Brand Collaboration</option><option>Business Partnership</option><option>Agency Collaboration</option><option>Other</option></select></label>
              <label>Message<textarea name="message" rows={4} placeholder="Tell me a little about your idea..." required /></label>
              {formSent && <p className="form-success" role="status">Your email app should open with the enquiry prepared. If it doesn't, email mdakibhasan123@gmail.com directly.</p>}
              <button className="submit-button" type="submit">Start a conversation <ArrowUpRight size={17}/></button>
              <small className="form-note">This form opens your default email application; it does not store or send data to a website server.</small>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer"><div className="section-wrap footer-inner"><a href="#home" className="footer-brand">AKIB HASAN<span>Building Brands. Creating Experiences. Driving Growth.</span></a><div className="footer-social"><a href="https://www.linkedin.com/in/md-akib-hasan" aria-label="LinkedIn" target="_blank" rel="noreferrer"><Linkedin size={17}/></a><a href="https://www.facebook.com/share/1MQqiHastw/?mibextid=wwXIfr" aria-label="Facebook" target="_blank" rel="noreferrer"><Facebook size={17}/></a><a href="https://www.instagram.com/bugichugi_studio" aria-label="Instagram" target="_blank" rel="noreferrer"><Instagram size={17}/></a><a href="mailto:mdakibhasan123@gmail.com" aria-label="Email"><Mail size={17}/></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Md. Akib Hasan</span><span>Bangladesh</span><a href="#home">Back to top <ArrowUp size={14}/></a></div></div></footer>

      <a className="floating-whatsapp" href="https://wa.me/8801973566276?text=Hello%20Akib%2C%20I%20visited%20your%20website%20and%20would%20like%20to%20connect." target="_blank" rel="noreferrer" aria-label="Chat with Akib on WhatsApp">WA</a>

      <dialog className="photo-dialog" ref={dialogRef} onClose={() => setActiveImage(null)} onClick={(event) => { if (event.target === dialogRef.current) setActiveImage(null); }}>
        <button className="dialog-close" onClick={() => setActiveImage(null)} aria-label="Close photograph viewer"><X size={22}/></button>
        {photo && <><button className="dialog-prev" onClick={() => setActiveImage((value) => value === null ? null : (value - 1 + fieldwork.length) % fieldwork.length)} aria-label="Previous photograph">←</button><figure><img src={photo.src} alt={photo.title + " — " + photo.description}/><figcaption><span>{photo.label}</span><b>{photo.title}</b><p>{photo.description}</p><small>{(activeImage ?? 0) + 1} / {fieldwork.length}</small></figcaption></figure><button className="dialog-next" onClick={() => setActiveImage((value) => value === null ? null : (value + 1) % fieldwork.length)} aria-label="Next photograph">→</button></>}
      </dialog>
    </>
  );
}

export default App;
