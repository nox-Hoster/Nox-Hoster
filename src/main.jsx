import React from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, Cloud, ShieldCheck, Zap, Globe2, Code2, Database, Menu, Check, Server, Sparkles } from 'lucide-react';
import './style.css';

function App() {
  const features = [
    { icon: <Zap />, title: 'Fast deployment', text: 'Get your website online with a simple, streamlined workflow.' },
    { icon: <ShieldCheck />, title: 'Security first', text: 'Plan for SSL, secure accounts, and safer application isolation.' },
    { icon: <Globe2 />, title: 'Custom domains', text: 'Connect your own domain and give your project a home on the web.' },
    { icon: <Code2 />, title: 'Multiple runtimes', text: 'A platform designed for static sites, PHP, and Node.js apps.' },
    { icon: <Database />, title: 'Database ready', text: 'Plan and manage PostgreSQL and MySQL-backed applications.' },
    { icon: <Server />, title: 'One dashboard', text: 'Keep projects, deployments, and hosting settings together.' }
  ];
  return <div className="page">
    <div className="glow glow-one"></div><div className="glow glow-two"></div>
    <header className="nav wrap">
      <a className="brand" href="#"><span className="brand-icon"><Cloud size={22}/></span> NOX<span>HOSTER</span></a>
      <nav><a href="#features">Features</a><a href="#how">How it works</a><a href="#plans">Plans</a></nav>
      <a className="nav-cta" href="#start">Get started <ArrowRight size={16}/></a>
      <button className="menu" aria-label="Menu"><Menu/></button>
    </header>

    <main>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse"></span> YOUR NEXT-GENERATION HOSTING PLATFORM</div>
          <h1>Your website.<br/><span>Your space.</span><br/>Your hosting.</h1>
          <p className="lead">Launch, manage, and grow your online projects with a hosting experience built to feel simple and powerful.</p>
          <div className="hero-actions"><a className="primary" href="#start">Start building <ArrowRight size={18}/></a><a className="secondary" href="#features">Explore features</a></div>
          <div className="trust"><span><Check size={15}/> Simple control panel</span><span><Check size={15}/> Built to scale</span></div>
        </div>
        <div className="dashboard-shell">
          <div className="dashboard glass">
            <div className="dash-top"><div className="dots"><i></i><i></i><i></i></div><span>NOXHOSTER / OVERVIEW</span><span className="online"><b></b> SYSTEM READY</span></div>
            <div className="dash-title"><div><small>WELCOME TO YOUR SPACE</small><h3>Project overview</h3></div><div className="avatar">N</div></div>
            <div className="stats"><div className="stat"><small>WEBSITES</small><strong>—</strong><em>Ready for your first project</em></div><div className="stat"><small>DEPLOYMENTS</small><strong>—</strong><em>Your activity will appear here</em></div></div>
            <div className="project"><div className="project-icon"><Code2/></div><div className="project-info"><strong>Your first website</strong><small>Create a project to get started</small></div><span className="status">NOT CREATED</span></div>
            <div className="dash-bottom"><span><Sparkles size={14}/> Made for creators and builders</span><span>NOXHOSTER v1.0</span></div>
          </div>
          <div className="float-card"><span className="float-icon"><ShieldCheck size={18}/></span><div><strong>Built with security in mind</strong><small>Designed for safer hosting</small></div></div>
        </div>
      </section>

      <section className="strip wrap"><span>BUILT FOR YOUR NEXT BIG IDEA</span><div><b>STATIC SITES</b><b>PHP APPS</b><b>NODE.JS</b><b>DATABASES</b></div></section>

      <section className="section wrap" id="features">
        <div className="section-head"><div className="eyebrow">THE NOXHOSTER ADVANTAGE</div><h2>Everything you need.<br/><span>Nothing in your way.</span></h2><p>A modern hosting control experience, designed around the tools website owners actually need.</p></div>
        <div className="feature-grid">{features.map((f,i)=><article className="feature glass" key={f.title}><div className="feature-icon">{f.icon}</div><div className="feature-num">0{i+1}</div><h3>{f.title}</h3><p>{f.text}</p></article>)}</div>
      </section>

      <section className="how wrap" id="how"><div className="how-card glass"><div><div className="eyebrow">A CLEARER WAY TO HOST</div><h2>From idea to<br/><span>online.</span></h2><p>Our goal is to make launching a website feel straightforward. Create a project, choose its runtime, and manage it from one place.</p><a href="#start" className="text-link">Build your future with NOXHOSTER <ArrowRight size={17}/></a></div><div className="steps"><div><b>01</b><span><strong>Create a project</strong><small>Start with your website files or app.</small></span></div><div><b>02</b><span><strong>Configure hosting</strong><small>Choose the runtime and settings.</small></span></div><div><b>03</b><span><strong>Launch your site</strong><small>Connect a domain and go live.</small></span></div></div></div></section>

      <section className="final-cta wrap" id="start"><div className="eyebrow">YOUR ONLINE JOURNEY STARTS HERE</div><h2>Make room for<br/><span>what's next.</span></h2><p>NOXHOSTER is getting ready to power your next project.</p><a className="primary" href="mailto:hello@noxhoster.com?subject=NOXHOSTER%20Early%20Access">Request early access <ArrowRight size={18}/></a><small>Early access contact link — configure your real support email before launch.</small></section>
    </main>
    <footer className="footer wrap"><a className="brand" href="#"><span className="brand-icon"><Cloud size={19}/></span> NOX<span>HOSTER</span></a><span>© 2026 NOXHOSTER. All rights reserved.</span><span>Host without limits.</span></footer>
  </div>
}

createRoot(document.getElementById('root')).render(<App />);