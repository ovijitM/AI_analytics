import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-surface text-on-surface font-body-lg min-h-screen flex flex-col antialiased selection:bg-tertiary-container selection:text-on-tertiary-container overflow-x-hidden">
      {/* Top Navigation Bar */}
      <nav className="flex justify-between items-center w-full px-lg h-16 sticky top-0 z-50 bg-surface-dim/80 backdrop-blur-xl border-b border-outline-variant shadow-sm transition-opacity duration-150">
        <div className="flex items-center gap-md">
          <span className="font-headline-lg text-headline-lg font-black text-on-surface">InsightDB</span>
        </div>
        <div className="hidden md:flex items-center gap-lg">
          <a className="text-on-surface-variant hover:text-primary transition-colors font-title-md text-sm font-medium" href="#features">Features</a>
          <a className="text-on-surface-variant hover:text-primary transition-colors font-title-md text-sm font-medium" href="#security">Security</a>
          <a className="text-on-surface-variant hover:text-primary transition-colors font-title-md text-sm font-medium" href="#pricing">Pricing</a>
        </div>
        <div className="flex items-center gap-md">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="flex items-center justify-center gap-xs px-md py-sm rounded-lg bg-[#6366F1] text-white hover:bg-opacity-90 transition-colors font-body-md text-body-md font-medium shadow-sm"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden md:flex items-center justify-center gap-xs px-md py-sm rounded-lg border border-outline text-primary hover:bg-surface-container-highest transition-colors font-body-md text-body-md font-medium"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="flex items-center justify-center gap-xs px-md py-sm rounded-lg bg-[#6366F1] text-white hover:bg-opacity-90 transition-colors font-body-md text-body-md font-medium shadow-sm"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      <main className="flex-grow flex flex-col items-center w-full">
        {/* Hero Section */}
        <section className="w-full max-w-[1200px] px-margin py-3xl flex flex-col lg:flex-row items-center gap-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-tertiary-container/30 to-surface-dim pointer-events-none -z-10 rounded-full blur-3xl opacity-50 mix-blend-screen transform scale-150 translate-y-1/4"></div>
          <div className="flex-1 flex flex-col items-start gap-lg z-10">
            <div className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-tertiary-container border border-outline-variant">
              <span className="material-symbols-outlined text-[16px] text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              <span className="font-label-sm text-xs text-tertiary uppercase font-semibold tracking-wider">AI Analytics Engine 2.0</span>
            </div>
            <h1 className="font-display-lg text-display-lg text-on-surface max-w-2xl leading-tight font-black tracking-tight">
              Talk to your data, get <span className="ai-gradient-text">instant insights.</span>
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
              Connect your database. Ask questions in plain English. InsightDB's secure AI instantly generates accurate SQL, interactive charts, and deep analytical reports without exposing your raw data.
            </p>
            <div className="flex flex-col sm:flex-row gap-md w-full sm:w-auto mt-md">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="flex items-center justify-center gap-sm px-lg py-md rounded-lg bg-gradient-to-r from-[#6366F1] to-[#89ceff] text-white font-title-md text-body-lg font-medium hover:opacity-90 transition-opacity ambient-shadow group"
                >
                  Go to Dashboard
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="flex items-center justify-center gap-sm px-lg py-md rounded-lg bg-gradient-to-r from-[#6366F1] to-[#89ceff] text-white font-title-md text-body-lg font-medium hover:opacity-90 transition-opacity ambient-shadow group"
                  >
                    Get Started Free
                    <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                  </Link>
                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-sm px-lg py-md rounded-lg border border-outline text-on-surface hover:bg-surface-container-highest transition-colors font-title-md text-body-lg font-medium"
                  >
                    <span className="material-symbols-outlined">play_circle</span>
                    Watch Demo
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Glowing Mockup Form Card */}
          <div className="flex-1 w-full relative z-10 glass-panel rounded-xl p-md ambient-shadow aspect-video flex items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
              <div className="w-full h-full bg-gradient-to-tr from-surface-dim via-surface-container-low/20 to-tertiary/10 opacity-70"></div>
            </div>
            <div className="relative w-full max-w-sm bg-surface-container-low/95 backdrop-blur-md border border-outline-variant rounded-xl p-lg flex flex-col gap-sm shadow-2xl transform hover:scale-[1.02] transition-transform duration-300">
              <div className="flex items-center gap-sm text-on-surface-variant font-label-sm text-xs uppercase tracking-wider mb-xs">
                <span className="material-symbols-outlined text-[16px]">chat</span> User Query
              </div>
              <p className="font-body-md text-sm text-on-surface font-medium">"Show me monthly revenue grouped by product category for Q3."</p>
              <div className="h-[1px] w-full bg-outline-variant my-xs"></div>
              <div className="flex items-center gap-sm text-tertiary font-label-sm text-xs uppercase tracking-wider mb-xs">
                <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span> InsightDB AI
              </div>
              <code className="font-data-mono text-xs text-primary bg-surface-container-lowest p-sm rounded-lg border border-outline-variant/60 block overflow-x-auto whitespace-pre">
                SELECT category, DATE_TRUNC('month', created_at) AS month, SUM(amount)<br />
                FROM transactions<br />
                WHERE created_at &gt;= '2023-07-01' AND created_at &lt; '2023-10-01'<br />
                GROUP BY category, month<br />
                ORDER BY month, category;
              </code>
            </div>
          </div>
        </section>

        {/* Features Section (Bento Grid) */}
        <section id="features" className="w-full max-w-[1200px] px-margin py-2xl flex flex-col gap-xl">
          <div className="text-center flex flex-col items-center gap-sm mb-lg">
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">Precision Engineered for Modern Teams</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              High-density information without cognitive overload. Designed for Data Engineers and Business Analysts.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            {/* AI SQL Gen */}
            <div className="glass-panel p-lg rounded-xl flex flex-col gap-md glow-hover transition-all duration-300 md:col-span-2 relative overflow-hidden">
              <div className="absolute -right-20 -top-20 w-64 h-64 bg-[#6366F1]/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="w-12 h-12 rounded-lg bg-tertiary-container flex items-center justify-center border border-outline-variant text-tertiary">
                <span className="material-symbols-outlined text-[24px]">model_training</span>
              </div>
              <h3 className="font-title-md text-title-md text-on-surface font-semibold">Intelligent SQL Generation</h3>
              <p className="font-body-md text-sm text-on-surface-variant max-w-md">
                Powered by optimized LLMs, InsightDB translates complex business questions into perfectly structured, dialect-specific SQL queries instantly.
              </p>
            </div>
            {/* Interactive Charts */}
            <div className="glass-panel p-lg rounded-xl flex flex-col gap-md glow-hover transition-all duration-300">
              <div className="w-12 h-12 rounded-lg bg-surface-container-highest flex items-center justify-center border border-outline-variant text-primary">
                <span className="material-symbols-outlined text-[24px]">monitoring</span>
              </div>
              <h3 className="font-title-md text-title-md text-on-surface font-semibold">Interactive Visuals</h3>
              <p className="font-body-md text-sm text-on-surface-variant">
                Beautiful, highly-responsive charts built with customized Recharts to render massive datasets effortlessly.
              </p>
            </div>
            {/* Tech Stack */}
            <div className="glass-panel p-lg rounded-xl flex flex-col gap-md glow-hover transition-all duration-300 md:col-span-3">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-lg">
                <div className="flex-1 flex flex-col gap-sm">
                  <h3 className="font-title-md text-title-md text-on-surface font-semibold">Built on a Modern Stack</h3>
                  <p className="font-body-md text-sm text-on-surface-variant">
                    Leveraging the reliability of the MERN stack, the visualization power of Recharts, and the intelligence of OpenAI's latest models.
                  </p>
                </div>
                <div className="flex flex-wrap gap-sm justify-center md:justify-end">
                  <span className="px-md py-sm rounded-lg bg-surface-container-low border border-outline-variant font-label-sm text-xs text-on-surface uppercase tracking-wider font-semibold">MongoDB</span>
                  <span className="px-md py-sm rounded-lg bg-surface-container-low border border-outline-variant font-label-sm text-xs text-on-surface uppercase tracking-wider font-semibold">Express</span>
                  <span className="px-md py-sm rounded-lg bg-surface-container-low border border-outline-variant font-label-sm text-xs text-on-surface uppercase tracking-wider font-semibold">React</span>
                  <span className="px-md py-sm rounded-lg bg-surface-container-low border border-outline-variant font-label-sm text-xs text-on-surface uppercase tracking-wider font-semibold">Node.js</span>
                  <span className="px-md py-sm rounded-lg bg-tertiary-container border border-outline-variant font-label-sm text-xs text-tertiary uppercase tracking-wider font-semibold">OpenAI</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Security Section */}
        <section id="security" className="w-full bg-surface-container-lowest border-y border-outline-variant py-2xl mt-xl">
          <div className="max-w-[1200px] mx-auto px-margin flex flex-col md:flex-row items-center gap-2xl">
            <div className="flex-1 relative w-full">
              <div className="glass-panel p-lg rounded-xl ambient-shadow flex flex-col gap-md border-l-4 border-l-[#ffb4ab]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-error">shield_lock</span>
                    <span className="font-label-sm text-xs text-on-surface uppercase tracking-wider font-bold">Security Architecture</span>
                  </div>
                  <span className="px-xs py-[2px] rounded bg-error-container text-on-error-container font-data-mono text-[10px]">ENFORCED</span>
                </div>
                <div className="bg-surface-dim p-md rounded border border-outline-variant font-data-mono text-xs text-on-surface-variant leading-relaxed">
                  <span className="text-[#ffb4ab] font-semibold">ACCESS DENIED:</span> Write Operations Prohibited.<br />
                  <span className="text-tertiary font-semibold">ALLOWED:</span> SELECT, SHOW, DESCRIBE.<br />
                  <span className="text-primary mt-sm block font-medium">&gt;&gt; Connection Pool Secured via AES-256</span>
                </div>
              </div>
            </div>
            <div className="flex-1 flex flex-col gap-lg w-full">
              <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">Absolute Trust &amp; Security</h2>
              <div className="flex flex-col gap-md">
                <div className="flex gap-md">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0 border border-outline-variant">
                    <span className="material-symbols-outlined text-[16px] text-primary">visibility</span>
                  </div>
                  <div>
                    <h4 className="font-title-md text-body-lg text-on-surface font-semibold mb-xs">Read-Only Enforcement</h4>
                    <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                      InsightDB operates entirely on read-only database credentials. System architecture physically prevents any INSERT, UPDATE, or DELETE operations.
                    </p>
                  </div>
                </div>
                <div className="flex gap-md">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0 border border-outline-variant">
                    <span className="material-symbols-outlined text-[16px] text-primary">key</span>
                  </div>
                  <div>
                    <h4 className="font-title-md text-body-lg text-on-surface font-semibold mb-xs">AES-256 Encryption</h4>
                    <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                      All database credentials and connection strings are encrypted at rest using industry-standard AES-256 protocols before being stored in our secure vault.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section id="pricing" className="w-full max-w-[1200px] px-margin py-3xl flex flex-col items-center justify-center text-center gap-lg relative">
          <h2 className="font-display-lg text-display-lg text-on-surface font-bold tracking-tight">Ready to unlock your data?</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
            Join forward-thinking teams making faster, data-driven decisions without writing a single line of SQL.
          </p>
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="mt-md flex items-center justify-center gap-sm px-xl py-lg rounded-lg bg-[#6366F1] text-white font-title-md text-body-lg font-semibold hover:bg-opacity-90 transition-colors shadow-lg ambient-shadow"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              to="/register"
              className="mt-md flex items-center justify-center gap-sm px-xl py-lg rounded-lg bg-[#6366F1] text-white font-title-md text-body-lg font-semibold hover:bg-opacity-90 transition-colors shadow-lg ambient-shadow"
            >
              Start Free Trial
            </Link>
          )}
        </section>
      </main>

      {/* Footer Component */}
      <footer className="w-full py-xl px-margin flex flex-col md:flex-row justify-between items-center bg-surface-dim border-t border-outline-variant mt-auto">
        <div className="flex items-center gap-md mb-md md:mb-0">
          <span className="font-title-md text-title-md font-bold text-on-surface">InsightDB</span>
          <span className="font-label-sm text-label-sm text-on-surface-variant hidden md:inline ml-lg border-l border-outline-variant pl-lg">
            © 2024 InsightDB AI. Precision Analytics.
          </span>
        </div>
        <div className="flex flex-wrap justify-center gap-lg">
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-tertiary transition-colors" href="#">Privacy Policy</a>
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-tertiary transition-colors" href="#">Terms of Service</a>
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-tertiary transition-colors" href="#">API Status</a>
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-tertiary transition-colors" href="#">Contact</a>
        </div>
        <div className="font-label-sm text-label-sm text-on-surface-variant mt-md md:hidden text-center">
          © 2024 InsightDB AI. Precision Analytics.
        </div>
      </footer>
    </div>
  );
}
