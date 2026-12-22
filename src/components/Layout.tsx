import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, Linkedin, Github, User, Code, Award } from 'lucide-react';
import WaveBackground from './WaveBackground';
import LangToggle from './LangToggle';
import { PROJECTS } from '../constants';
import { useLang } from '../useLang';

const GITHUB_URL = 'https://github.com/lucaskmk';
const LINKEDIN_URL = 'https://www.linkedin.com/in/lucas-kenji-malheiros-kamikawa-28417629a';

const NAV_LINKS = [
  { name: { en: 'Resume', pt: 'Currículo' }, path: '/', icon: User },
  { name: { en: 'Projects', pt: 'Projetos' }, path: '/projects', icon: Code },
  { name: { en: 'Certificates', pt: 'Certificados' }, path: '/certificates', icon: Award },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [lang] = useLang();
  // A project page keeps "Projects" marked
  const isCurrent = (path: string) => location.pathname === path || (path !== '/' && location.pathname.startsWith(`${path}/`));

  // Layout effect: reset the scroll before the new page paints, so it doesn't jump
  React.useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Browser tab title for each page, in the chosen language
  React.useEffect(() => {
    const page = NAV_LINKS.find((link) => link.path === location.pathname);
    const project = PROJECTS.find((p) => p.page && location.pathname === `/projects/${p.page.slug}`);
    document.title = project
      ? `${project.title[lang]} | Lucas Kamikawa`
      : !page || page.path === '/'
      ? `Lucas Kamikawa | ${lang === 'en' ? 'Portfolio' : 'Portfólio'}`
      : `${page.name[lang]} | Lucas Kamikawa`;
  }, [location.pathname, lang]);

  const handleNavClick = (path: string) => {
    if (location.pathname === path) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
    <WaveBackground />
    <div className="min-h-screen flex flex-col" style={{ position: 'relative', zIndex: 1 }}>
      <header className="sticky top-0 z-50" style={{ background: 'rgba(10,13,21,0.75)', backdropFilter: 'blur(32px)', WebkitBackdropFilter: 'blur(32px)', boxShadow: '0 1px 0 rgba(255,255,255,0.05)', transform: 'translateZ(0)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center overflow-hidden transition-transform">
                <img src="images/Kamikawa-96.png" alt="" className="w-full h-full object-cover" />
              </div>
              <span className="font-display font-light text-lg md:text-xl tracking-tight text-white">
                Kamikawa
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav aria-label={lang === 'en' ? 'Main' : 'Principal'} className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => handleNavClick(link.path)}
                  aria-current={isCurrent(link.path) ? 'page' : undefined}
                  className={`text-sm font-medium transition-colors hover:text-white ${
                    isCurrent(link.path) ? 'text-white' : 'text-neutral-400'
                  }`}
                >
                  {link.name[lang]}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3 md:gap-4">
              <LangToggle />
              {/* Padding with a matching negative margin gives a 44px tap area without moving the icons */}
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="p-3 -m-3 text-neutral-400 hover:text-white transition-colors">
                <Github size={20} />
              </a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="p-3 -m-3 text-neutral-400 hover:text-white transition-colors">
                <Linkedin size={20} />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* No bottom padding here: the footer's own padding already clears the mobile bottom nav */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav aria-label={lang === 'en' ? 'Main' : 'Principal'} className="md:hidden fixed bottom-4 inset-x-4 z-50 flex justify-center">
        <div className="w-full max-w-sm p-1.5 rounded-2xl flex justify-between items-center border border-white/10 shadow-2xl" style={{ background: 'rgba(8,11,20,0.85)', backdropFilter: 'blur(32px)', WebkitBackdropFilter: 'blur(32px)' }}>
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = isCurrent(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => handleNavClick(link.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-xl transition-colors ${
                  isActive ? 'bg-white/10 text-white' : 'text-neutral-400 active:text-neutral-200'
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2 : 1.75} />
                <span className="text-[11px] font-medium leading-none">{link.name[lang]}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* On phones the bottom padding keeps the copyright above the fixed bottom nav */}
      <footer className="text-white pt-12 pb-28 md:py-24 border-t border-white/5" style={{ background: 'rgba(14,18,32,0.70)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8 md:mb-12">
            <h3 className="font-display font-light text-4xl mb-2 tracking-tight">Lucas Kamikawa</h3>
            <p className="text-neutral-400 uppercase tracking-widest text-xs">
              {lang === 'en' ? 'Computer Engineering @ Insper' : 'Engenharia da Computação @ Insper'}
            </p>
          </div>

          {/* Each icon has a 44px tap area; the smaller gap and negative margin keep the old spacing */}
          <div className="flex justify-center gap-3 -mt-2.5 mb-5.5 md:mb-9.5">
            <a href="mailto:lucaskamikawa@gmail.com" aria-label="Email" className="p-2.5 text-neutral-500 hover:text-white transition-colors">
              <Mail size={24} strokeWidth={1.5} />
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="p-2.5 text-neutral-500 hover:text-white transition-colors">
              <Linkedin size={24} strokeWidth={1.5} />
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="p-2.5 text-neutral-500 hover:text-white transition-colors">
              <Github size={24} strokeWidth={1.5} />
            </a>
          </div>

          <div className="text-neutral-400 text-[11px] uppercase tracking-[0.2em]">
            © {new Date().getFullYear()} Lucas Kenji Malheiros Kamikawa. {lang === 'en' ? 'All rights reserved.' : 'Todos os direitos reservados.'}
          </div>
        </div>
      </footer>
    </div>
    </>
  );
}
