import CommandTerminal from "../components/CommandTerminal";
import MotionEffects from "../components/MotionEffects";
import CodeAtmosphere from "../components/CodeAtmosphere";
import MotionExperienceNote from "../components/MotionExperienceNote";
const services = [
  { n: "01", title: "Web development", text: "Responsive business websites and web applications built around clear user needs.", stack: "Next.js · React · TypeScript" },
  { n: "02", title: "Backend engineering", text: "APIs, application logic, database-backed services and integrations.", stack: "Python · NestJS · Node.js · PostgreSQL" },
  { n: "03", title: "Business automation", text: "Practical scripts and workflows that reduce repetitive work and improve visibility.", stack: "Python · Data workflows · Automation" },
  { n: "04", title: "API & system integration", text: "Connecting applications and services so information moves between business tools.", stack: "REST APIs · TypeScript · Python" },
  { n: "05", title: "Maintenance & improvement", text: "Structured troubleshooting, bug fixes, testing and incremental improvements.", stack: "Debugging · Testing · Support" },
  { n: "06", title: "Technical consultation", text: "Practical guidance on architecture, implementation choices and project scope.", stack: "Planning · Architecture · Delivery" }
];

const skills = ["Python", "TypeScript", "JavaScript", "Next.js", "React", "Node.js", "NestJS", "Django", "PostgreSQL", "HTML & CSS", "REST API integration"];
const steps = [
  ["01", "Understand", "Clarify the problem, users, requirements and definition of done."],
  ["02", "Scope", "Agree on deliverables, assumptions, milestones, timeline and cost."],
  ["03", "Build", "Implement in focused increments and share progress."],
  ["04", "Verify & hand over", "Test agreed functionality and document the handover."]
];

export default function Home() {
  return (
    <main>
      <div className="scroll-progress" aria-hidden="true" />
      <CodeAtmosphere />
      <MotionEffects />
      <header className="header">
        <a className="brand" href="#home" aria-label="GiddyTech Solutions home">
          <span className="mark">G</span><span><b>GiddyTech</b><small>SOLUTIONS</small></span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#services">Services</a><a href="#work">Selected work</a><a href="#approach">Approach</a>
          <a className="admin-link" href="/sign-in">Admin sign in</a>
          <a className="navbutton" href="#contact">Discuss a project ↗</a>
        </nav>
      </header>

      <section className="hero wrap" id="home">
        <div>
          <p className="eyebrow">INDEPENDENT SOFTWARE ENGINEERING</p>
          <h1>Software built around <em>real business needs.</em></h1>
          <p className="lead">I design and build practical digital tools for businesses, including websites, backend systems, software integrations and workflow automation.</p>
          <div className="actions"><a className="primary" href="#contact">Start a conversation ↗</a><a className="secondary" href="#work">Explore selected work</a></div>
          <p className="note">Working directly with an independent software engineer · Kenya & international clients</p>
        </div>
        <div className="codecard" aria-label="Illustrative software code panel">
          <div className="dots">● ● ● <span>BUILD / TEST / DELIVER</span></div>
          <pre><i>01</i> <b>const</b> solution = <strong>"your business need"</strong>;{"\n"}<i>02</i> <b>const</b> approach = {"{"}{"\n"}<i>03</i>   clarity: <u>true</u>,{"\n"}<i>04</i>   quality: <u>"tested"</u>,{"\n"}<i>05</i>   delivery: <strong>"practical"</strong>{"\n"}<i>06</i> {"}"};{"\n\n"}<i>08</i> <b>await</b> build(approach); <span className="cursor"> </span></pre>
          <div className="codefoot">ENGINEERING WITH INTENT <span>001 — 2027</span></div>
        </div>
      </section>

      <MotionExperienceNote />

      <CommandTerminal />

      <div className="strip"><div className="wrap stripinner"><span>ENGINEERING TOOLKIT</span><b>PYTHON</b><b>NEXT.JS</b><b>TYPESCRIPT</b><b>NESTJS</b><b>POSTGRESQL</b></div></div>

      <section className="wrap section" id="services">
        <div className="heading"><div><p className="eyebrow">WHAT I CAN HELP WITH</p><h2>Useful software.<br/><em>Thoughtful execution.</em></h2></div><p>I help businesses and teams turn clearly defined needs into dependable software, with transparent communication and an agreed scope of work.</p></div>
        <div className="grid">{services.map(s => <article className="service" key={s.n}><small>{s.n}</small><h3>{s.title}</h3><p>{s.text}</p><label>{s.stack}</label></article>)}</div>
      </section>

      <section className="work" id="work"><div className="wrap section">
        <div className="heading"><div><p className="eyebrow">SELECTED WORK</p><h2>Engineering in <em>practice.</em></h2></div><p>These projects demonstrate practical software engineering. Each case study focuses on verifiable work, technical decisions and the current project status.</p></div>
        <article className="project">
          <div className="art"><small>THE TABLE / OPENLP</small><strong>Search.<br/><em>Find.</em><br/>Present.</strong><small>DESKTOP SOFTWARE · CASE STUDY 01</small></div>
          <div className="projectbody"><p className="eyebrow">FEATURED PROJECT · OPEN SOURCE ECOSYSTEM</p><h3>The Table for OpenLP</h3><p>The Table is an independent OpenLP plugin that improves content discovery and search workflows. Its development has involved software packaging, compatibility engineering, database-backed search and release validation.</p>
            <div className="facts"><span><small>FOCUS</small><b>Search & integration</b></span><span><small>STACK</small><b>Python · SQLite · Qt</b></span><span><small>DELIVERY</small><b>Windows & macOS</b></span></div>
            <div className="case-details">
              <h4>Engineering scope</h4>
              <ul>
                <li>Built a dedicated plugin search workflow with database-backed indexing and query handling.</li>
                <li>Used SQLite full-text search with a fallback path for broader matching, plus an in-memory virtual library for responsive navigation.</li>
                <li>Worked through OpenLP version compatibility, including adapting plugin integration points for the 3.1.7 host API.</li>
                <li>Prepared separate Windows and macOS installation paths and release verification checks.</li>
              </ul>
              <p><b>Evidence:</b> Published source, tagged release assets and installation documentation are available in the project repository. Specific performance claims are intentionally omitted unless supported by repeatable benchmarks.</p>
            </div>
            <a className="link" href="https://github.com/theeaffliatecoach-wq/The-Table-Plugin-for-OpenLP" target="_blank" rel="noreferrer">View project repository ↗</a>
            <small className="disclaimer">Independent plugin project. OpenLP is a separate open-source project; this plugin is not an official OpenLP product.</small>
          </div>
        </article>
        <article className="project project-secondary">
          <div className="art qenzo-art"><small>QENZOCHAT / WEB EXPERIENCE</small><strong>Connect.<br/><em>Discover.</em><br/>Chat.</strong><small>LIVE WEBSITE · CASE STUDY 02</small></div>
          <div className="projectbody"><p className="eyebrow">DESIGN & DEVELOPMENT · LIVE WEBSITE</p><h3>QenzoChat</h3><p>Designed and developed the QenzoChat website, a public-facing platform that introduces its online chatting service and guides visitors through its key features and participation journey.</p>
            <div className="facts"><span><small>ROLE</small><b>Design & development</b></span><span><small>FOCUS</small><b>Web experience</b></span><span><small>STATUS</small><b>Live website</b></span></div>
            <div className="case-details"><h4>Website experience</h4><ul><li>Created the landing-page experience and its content structure to explain the service and direct visitors to relevant actions.</li><li>Developed sections covering platform activity, earning information, chat previews, country listings and frequently asked questions.</li><li>Included an interactive earnings calculator to help visitors explore illustrative earning scenarios.</li><li>Published supporting About, Contact and Privacy pages.</li></ul><p>The public website demonstrates the delivered interface and its visible features. Figures, testimonials and earnings statements displayed on the site are not presented here as independently verified business outcomes.</p></div>
            <a className="link" href="https://www.qenzochat.com/" target="_blank" rel="noreferrer">Visit live website ↗</a>
            <a className="link" href="https://github.com/theeaffliatecoach-wq/Qenzochat.site" target="_blank" rel="noreferrer">View project repository ↗</a>
          </div>
        </article>
        <article className="project project-secondary">
          <div className="art nexus-art"><small>NEXUSOS / BUSINESS SYSTEMS</small><strong>Connect.<br/><em>Understand.</em><br/>Improve.</strong><small>INTEGRATION PLATFORM · IN DEVELOPMENT</small></div>
          <div className="projectbody"><p className="eyebrow">ACTIVE DEVELOPMENT · CAPSTONE PROJECT</p><h3>NexusOS — Universal Business System Integration and Intelligence Platform</h3><p>NexusOS is an in-development platform exploring how connected business applications and operational data can support more consistent workflows and better-informed decisions.</p>
            <div className="facts"><span><small>FOCUS</small><b>Systems integration</b></span><span><small>STACK</small><b>Next.js · NestJS</b></span><span><small>DATA</small><b>PostgreSQL</b></span></div>
            <div className="case-details"><h4>Current engineering focus</h4><ul><li>Designing a modular web application and API architecture.</li><li>Building the backend around NestJS and PostgreSQL.</li><li>Planning integration and intelligence capabilities with clear system boundaries.</li></ul><p>This project is in development; no production deployment, customer adoption or business outcomes are claimed.</p></div>
          </div>
        </article>
        <div className="coming"><b>＋</b><span><strong>More case studies coming</strong><small>Additional projects will be added after their scope and outcomes have been verified.</small></span></div>
      </div></section>

      <section className="wrap section" id="approach">
        <div className="heading"><div><p className="eyebrow">HOW PROJECTS WORK</p><h2>Clear steps.<br/><em>No guesswork.</em></h2></div><p>A clear project process establishes the deliverables, budget, milestones and acceptance criteria before implementation begins.</p></div>
        <div className="steps">{steps.map(([n,t,d]) => <article key={n}><small>{n}</small><h3>{t}</h3><p>{d}</p></article>)}</div>
      </section>

      <section className="capabilities"><div className="wrap capinner"><div><p className="eyebrow">TECHNICAL CAPABILITIES</p><h2>A practical<br/><em>engineering stack.</em></h2></div><div className="pills">{skills.map(s => <span key={s}>{s}</span>)}</div></div></section>

      <section className="wrap contact" id="contact"><div><p className="eyebrow">HAVE A PROJECT IN MIND?</p><h2>Let's make the<br/><em>next step clear.</em></h2><p>Tell me what you need to solve, what a successful result should look like and when you need it. We can clarify the scope before agreeing to any work.</p></div><div className="contact-details">
        <a className="lightbutton" href="mailto:giddytechsolutions@gmail.com">Email: giddytechsolutions@gmail.com ↗</a>
        <a className="contact-phone" href="tel:+254703628411">Call: +254 703 628 411</a>
        <a
          className="whatsapp-button"
          href="https://wa.me/254703628411?text=Hello%2C%20GiddyTech%20Solutions!%20I%E2%80%99m%20interested%20in%20your%20services%20and%20would%20like%20to%20discuss%20how%20we%20can%20work%20together%20on%20my%20project."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Start a WhatsApp chat with GiddyTech Solutions"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.52 3.48A11.86 11.86 0 0 0 12.08 0C5.5 0 .15 5.35.15 11.93c0 2.1.55 4.15 1.6 5.96L.05 24l6.27-1.64a11.9 11.9 0 0 0 5.76 1.47h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.19-3.5-8.42ZM12.09 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.97.99-3.63-.23-.37a9.87 9.87 0 0 1-1.52-5.25c0-5.45 4.44-9.89 9.9-9.89a9.82 9.82 0 0 1 7 2.9 9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.89-9.9 9.89Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.27.5 1.7.64.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.08-.13-.27-.2-.57-.35Z"/>
          </svg>
          Chat on WhatsApp
        </a>
        <a className="contact-github" href="https://github.com/theeaffliatecoach-wq" target="_blank" rel="noreferrer">View GitHub profile ↗</a>
        <small>For project enquiries, email or call and include a brief description of the problem, the deliverables you have in mind and your preferred timeline.</small>
      </div></section>

      <footer className="footer"><a className="brand" href="#home"><span className="mark">G</span><span><b>GiddyTech</b><small>SOLUTIONS</small></span></a><p>Independent software engineering consultancy.</p><small>© 2027 GiddyTech Solutions. All rights reserved.</small></footer>
    </main>
  );
}
