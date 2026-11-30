
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, Cloud, ShieldCheck, Zap, Globe2, Code2,
  Database, Check, Server, Sparkles, LogOut, Plus,
  LayoutDashboard, UploadCloud, LoaderCircle, X, ChevronRight
} from 'lucide-react';

import { supabase, isSupabaseConfigured } from './supabase';
import FileManager from './FileManager';
import './style.css';

function Brand() {
  return (
    <a className="brand" href="#">
      <span className="brand-icon"><Cloud size={21} /></span>
      NOX<span>HOSTER</span>
    </a>
  );
}

function Landing({ auth }) {
  const features = [
    ['Fast deployment', 'A streamlined workflow for your projects.', <Zap />],
    ['Security first', 'Private accounts and protected project data.', <ShieldCheck />],
    ['Custom domains', 'Plan to connect your own domain.', <Globe2 />],
    ['Multiple runtimes', 'Designed for static sites, PHP and Node.js.', <Code2 />],
    ['Database ready', 'Build applications with database integrations.', <Database />],
    ['One dashboard', 'Manage projects and hosting settings.', <Server />]
  ];

  return (
    <div className="page">
      <header className="nav wrap">
        <Brand />
        <nav>
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
        </nav>
        <button className="nav-cta" onClick={() => auth('signup')}>
          Create account <ArrowRight size={16} />
        </button>
      </header>

      <section className="hero wrap">
        <div>
          <div className="eyebrow">● YOUR NEXT-GENERATION HOSTING PLATFORM</div>
          <h1>Your website.<br /><span>Your space.</span><br />Your hosting.</h1>
          <p className="lead">
            Launch, manage, and grow your online projects with a hosting
            experience built to feel simple and powerful.
          </p>
          <button className="primary" onClick={() => auth('signup')}>
            Start building <ArrowRight size={18} />
          </button>
          <div className="trust">
            <span><Check size={15} /> Private customer accounts</span>
            <span><Check size={15} /> Built to scale</span>
          </div>
        </div>

        <div className="preview glass">
          <div className="eyebrow">NOXHOSTER / OVERVIEW</div>
          <h2>Project overview</h2>
          <div className="stats">
            <div><small>WEBSITES</small><strong>—</strong><em>Ready for your first project</em></div>
            <div><small>DEPLOYMENTS</small><strong>—</strong><em>Coming soon</em></div>
          </div>
          <div className="project">
            <Code2 />
            <span><b>Your first website</b><small>Create an account to get started</small></span>
          </div>
          <p className="tiny"><Sparkles size={14} /> Made for creators and builders</p>
        </div>
      </section>

      <section className="strip wrap">
        <span>BUILT FOR YOUR NEXT BIG IDEA</span>
        <b>STATIC SITES　 PHP APPS　 NODE.JS　 DATABASES</b>
      </section>

      <section className="section wrap" id="features">
        <div className="section-head">
          <div className="eyebrow">THE NOXHOSTER ADVANTAGE</div>
          <h2>Everything you need.<br /><span>Nothing in your way.</span></h2>
          <p>A modern hosting control experience, designed around the tools website owners need.</p>
        </div>
        <div className="feature-grid">
          {features.map(([title, description, icon]) => (
            <article className="feature glass" key={title}>
              <div className="feature-icon">{icon}</div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="how wrap" id="how">
        <div className="how-card glass">
          <div>
            <div className="eyebrow">A CLEARER WAY TO HOST</div>
            <h2>From idea to<br /><span>online.</span></h2>
            <p>Create a customer account today. Website deployment and runtime provisioning will be added in a later phase.</p>
            <button className="text-link" onClick={() => auth('signup')}>
              Create your account <ArrowRight size={17} />
            </button>
          </div>
          <div className="steps">
            <p>01　 Create an account</p>
            <p>02　 Create a project</p>
            <p>03　 Manage website files</p>
          </div>
        </div>
      </section>

      <footer className="footer wrap">
        <Brand />
        <span>© 2026 NOXHOSTER. Host without limits.</span>
      </footer>
    </div>
  );
}

function Auth({ mode, setMode, close }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    try {
      if (!isSupabaseConfigured) {
        throw new Error('Supabase is not connected. Check your Render environment variables.');
      }

      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } }
        });

        if (error) throw error;

        setMessage(
          data.session
            ? 'Account created. Opening dashboard...'
            : 'Account created. Check your email for the confirmation link, then sign in.'
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      }
    } catch (err) {
      setError(err.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="backdrop" onClick={close}>
      <section className="auth glass" onClick={event => event.stopPropagation()}>
        <button className="close" onClick={close}><X /></button>
        <Brand />
        <div className="eyebrow">{mode === 'signup' ? 'JOIN NOXHOSTER' : 'WELCOME BACK'}</div>
        <h2>{mode === 'signup' ? 'Create your account' : 'Sign in'}</h2>
        <p className="muted">
          {mode === 'signup'
            ? 'Start managing your website projects.'
            : 'Access your NOXHOSTER control panel.'}
        </p>

        <form onSubmit={submit}>
          {mode === 'signup' && (
            <label>
              Full name
              <input
                value={name}
                onChange={event => setName(event.target.value)}
                required
                maxLength="80"
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              required
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              required
              minLength="8"
              placeholder="At least 8 characters"
            />
          </label>

          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}

          <button className="primary full" disabled={busy}>
            {busy && <LoaderCircle className="spin" />}
            {busy ? 'Please wait' : mode === 'signup' ? 'Create account' : 'Sign in'}
            <ArrowRight size={17} />
          </button>
        </form>

        <p className="switch">
          {mode === 'signup' ? 'Already have an account?' : 'New to NOXHOSTER?'}
          <button onClick={() => {
            setMode(mode === 'signup' ? 'login' : 'signup');
            setMessage('');
            setError('');
          }}>
            {mode === 'signup' ? 'Sign in' : 'Create account'}
          </button>
        </p>

        <small className="secure">
          <ShieldCheck size={14} /> Secure authentication powered by Supabase
        </small>
      </section>
    </div>
  );
}

function Dashboard({ session, signOut }) {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedSite, setSelectedSite] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('static');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadSites() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('sites')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setSites(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadSites();
  }, []);

  async function createSite(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    const slug =
      (name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '').slice(0, 35) || 'site') +
      '-' + Math.random().toString(36).slice(2, 7);

    const { error } = await supabase.from('sites').insert({
      owner_id: session.user.id,
      name: name.trim(),
      slug,
      site_type: type,
      status: 'pending'
    });

    if (error) {
      setError(error.message);
    } else {
      setNotice('Project created. Open it below to manage its files.');
      setName('');
      setShowCreate(false);
      await loadSites();
    }

    setBusy(false);
  }

  const display =
    session.user.user_metadata?.full_name || session.user.email;

  if (selectedSite) {
    return (
      <div className="app">
        <main className="dash">
          <FileManager
            site={selectedSite}
            session={session}
            onBack={() => {
              setSelectedSite(null);
              loadSites();
            }}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <Brand />
        <div className="side-label">WORKSPACE</div>

        <div className="side-link active">
          <LayoutDashboard size={17} /> Overview
        </div>

        <div className="side-link">
          <Globe2 size={17} /> Websites
        </div>

        <div className="side-link">
          <Database size={17} /> Databases <small>SOON</small>
        </div>

        <div className="side-link">
          <UploadCloud size={17} /> File manager
        </div>

        <div className="side-bottom">
          <b>{display}</b>
          <small>{session.user.email}</small>
          <button className="logout" onClick={signOut}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <main className="dash">
        <header className="dashhead">
          <div>
            <small>WORKSPACE / OVERVIEW</small>
            <h1>Dashboard</h1>
          </div>
          <span className="online">● ACCOUNT ACTIVE</span>
        </header>

        <section className="welcome glass">
          <div>
            <div className="eyebrow">YOUR HOSTING COMMAND CENTER</div>
            <h2>Welcome to NOXHOSTER.</h2>
            <p>Your account is ready. Create your first website project to get started.</p>
          </div>
          <Cloud size={65} />
        </section>

        <div className="metrics">
          <div className="metric glass">
            <small>YOUR WEBSITES</small>
            <strong>{sites.length}</strong>
            <em>Projects in your account</em>
          </div>
          <div className="metric glass">
            <small>DATABASES</small>
            <strong>0</strong>
            <em>Tools coming soon</em>
          </div>
          <div className="metric glass">
            <small>ACCOUNT STATUS</small>
            <strong className="green">Active</strong>
            <em>Signed in securely</em>
          </div>
        </div>

        <section>
          <div className="section-row">
            <div>
              <h2>Your websites</h2>
              <p>Open a website to manage its files.</p>
            </div>
            <button
              className="primary small"
              onClick={() => {
                setShowCreate(!showCreate);
                setError('');
                setNotice('');
              }}
            >
              <Plus size={16} /> New website
            </button>
          </div>

          {notice && <p className="success">{notice}</p>}
          {error && <p className="error">{error}</p>}

          {showCreate && (
            <form className="create glass" onSubmit={createSite}>
              <label>
                Website name
                <input
                  value={name}
                  onChange={event => setName(event.target.value)}
                  required
                  maxLength="60"
                  placeholder="My awesome website"
                />
              </label>

              <label>
                Website type
                <select value={type} onChange={event => setType(event.target.value)}>
                  <option value="static">HTML / CSS / JavaScript</option>
                  <option value="php">PHP</option>
                  <option value="node">Node.js</option>
                </select>
              </label>

              <button className="primary small" disabled={busy}>
                {busy ? 'Creating...' : 'Create project'}
              </button>
            </form>
          )}

          {loading ? (
            <div className="empty glass">
              <LoaderCircle className="spin" /> Loading projects...
            </div>
          ) : sites.length === 0 ? (
            <div className="empty glass">
              <Code2 size={28} />
              <h3>No websites yet</h3>
              <p>Create your first project to get started.</p>
              <button className="secondary" onClick={() => setShowCreate(true)}>
                <Plus size={16} /> Create your first website
              </button>
            </div>
          ) : (
            <div className="site-list">
              {sites.map(site => (
                <button
                  type="button"
                  className="site glass"
                  key={site.id}
                  onClick={() => setSelectedSite(site)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    color: 'inherit',
                    cursor: 'pointer'
                  }}
                >
                  <Code2 />
                  <span>
                    <b>{site.name}</b>
                    <small>{site.slug} · {site.site_type}</small>
                  </span>
                  <em>Manage files</em>
                  <ChevronRight size={16} />
                </button>
              ))}
            </div>
          )}
        </section>

        <p className="disclaimer">
          <ShieldCheck size={15} />
          File uploads are connected. Live website deployment, PHP/Node execution
          and custom domains are not enabled yet.
        </p>
      </main>
    </div>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setChecking(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (checking) {
    return (
      <div className="loading">
        <LoaderCircle className="spin" /> Loading NOXHOSTER...
      </div>
    );
  }

  return (
    <>
      {session ? (
        <Dashboard
          session={session}
          signOut={() => supabase.auth.signOut()}
        />
      ) : (
        <Landing auth={setMode} />
      )}

      {mode && !session && (
        <Auth
          mode={mode}
          setMode={setMode}
          close={() => setMode(null)}
        />
      )}

      {!isSupabaseConfigured && (
        <div className="warning">
          Supabase is not configured. Add VITE_SUPABASE_URL and
          VITE_SUPABASE_ANON_KEY in Render.
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
