import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useMotionValue, animate, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, FileText, LayoutGrid, type LucideIcon } from 'lucide-react';
import { PROJECTS } from '../constants';
import type { Lang, Project, ProjectArea } from '../types';
import { AREA_INFO, PROJECT_AREAS } from '../areas';
import { projectLinks } from '../projectLinks';
import { useLang } from '../useLang';
import PageHeader from '../components/PageHeader';
import { projectLinkClass } from '../ui';

type WheelId = 'all' | ProjectArea;

const AREAS: { id: WheelId; name: Record<Lang, string>; icon: LucideIcon }[] = [
  { id: 'all', name: { en: 'All Projects', pt: 'Todos os Projetos' }, icon: LayoutGrid },
  ...PROJECT_AREAS.map((id) => ({ id, name: AREA_INFO[id].name, icon: AREA_INFO[id].icon })),
];

const UNIT_ANGLE = 360 / AREAS.length;

// Any step, even negative or after several turns, as an index of AREAS
const wrap = (step: number) => (step % AREAS.length + AREAS.length) % AREAS.length;

const projectsIn = (area: WheelId) =>
  area === 'all' ? PROJECTS : PROJECTS.filter((p) => p.areas.includes(area));

// Tags are mostly technology names; only the plain-language ones change in Portuguese
const TAG_PT: Record<string, string> = {
  'AI Agents': 'Agentes de IA',
  'Quant Finance': 'Finanças Quantitativas',
  'Graph Theory': 'Teoria dos Grafos',
  'Network Analysis': 'Análise de Redes',
  'Processes': 'Processos',
  'Game AI': 'IA para Jogos',
  'Infrastructure': 'Infraestrutura',
  'Analog Electronics': 'Eletrônica Analógica',
  'Digital Logic': 'Lógica Digital',
  'Log Analysis': 'Análise de Logs',
  'Security': 'Segurança',
};

export default function Projects() {
  const [lang] = useLang();
  const reduceMotion = useReducedMotion();
  // The Home area cards link here with ?area=<id> to open the wheel on that area
  const [searchParams, setSearchParams] = useSearchParams();
  const [initialIndex] = React.useState(() => Math.max(0, AREAS.findIndex((a) => a.id === searchParams.get('area'))));
  const [activeIndex, setActiveIndex] = React.useState(initialIndex);
  const rotation = useMotionValue(-initialIndex * UNIT_ANGLE);
  const currentStep = React.useRef(initialIndex);
  const isDragging = React.useRef(false);
  const swipeEnd = React.useRef<number | undefined>(undefined);

  // Keep the area in the URL, so Back from a project page returns to it. The wait skips
  // the areas a spin only passes by (browsers limit how often the URL can change)
  React.useEffect(() => {
    const { id } = AREAS[activeIndex];
    const timer = window.setTimeout(() => setSearchParams(id === 'all' ? {} : { area: id }, { replace: true }), 200);
    return () => window.clearTimeout(timer);
  }, [activeIndex]);

  // The active area is always the one at the front, whatever is moving the wheel
  React.useEffect(() => rotation.on('change', (v) => setActiveIndex(wrap(Math.round(-v / UNIT_ANGLE)))), [rotation]);

  const rotateTo = (step: number, spin = false) => {
    // A click right after a swipe wins over the swipe's own snap
    window.clearTimeout(swipeEnd.current);
    isDragging.current = false;
    const distance = Math.abs(step - currentStep.current);
    currentStep.current = step;
    if (reduceMotion) rotation.set(-step * UNIT_ANGLE);
    else if (spin) animate(rotation, -step * UNIT_ANGLE, { duration: 0.8 + distance * 0.08, ease: [0.15, 0.7, 0.25, 1] });
    else animate(rotation, -step * UNIT_ANGLE, { type: 'spring', stiffness: 300, damping: 30 });
  };

  // Shortest way around the wheel from one step to a given index
  const stepsTo = (index: number, from = activeIndex) => wrap(index - from + Math.floor(AREAS.length / 2)) - Math.floor(AREAS.length / 2);

  const rotateToIndex = (index: number) => rotateTo(currentStep.current + stepsTo(index, currentStep.current));

  const dragBy = (degrees: number) => {
    isDragging.current = true;
    rotation.stop();
    rotation.set(rotation.get() + degrees);
    currentStep.current = Math.round(-rotation.get() / UNIT_ANGLE);
  };

  const onPan = (_: unknown, info: { delta: { x: number } }) => dragBy(info.delta.x * 0.4);

  // A normal swipe stops at the nearest area; a strong flick (px/s) keeps spinning, up to two turns
  const onPanEnd = (_?: unknown, info?: { velocity: { x: number } }) => {
    const speed = info?.velocity.x ?? 0;
    const extra = Math.min(AREAS.length * 2, Math.max(0, Math.floor((Math.abs(speed) - 1500) / 200)));
    rotateTo(currentStep.current - Math.sign(speed) * extra, extra > 0);
    // Small delay before clearing isDragging to prevent accidental clicks
    isDragging.current = true;
    setTimeout(() => { isDragging.current = false; }, 50);
  };

  // Two-finger sideways swipe on a touchpad; vertical scrolling still moves the page
  const wheelRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // otherwise the browser may go back or forward a page
      // Big steps in the middle of a swipe mean a strong one, which spins faster
      const strong = isDragging.current && Math.abs(e.deltaX) > 40;
      dragBy(-e.deltaX * (strong ? 0.5 : 0.25));
      // The browser doesn't say when the swipe ends, so a short pause counts as the end
      window.clearTimeout(swipeEnd.current);
      swipeEnd.current = window.setTimeout(onPanEnd, 120);
    };
    // React's onWheel is passive and can't preventDefault
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.clearTimeout(swipeEnd.current);
      el.removeEventListener('wheel', onWheel);
    };
  }, [rotation, reduceMotion]);

  const activeArea = AREAS[activeIndex];
  const activeProjects = projectsIn(activeArea.id);
  const radius = typeof window !== 'undefined' && window.innerWidth < 768 ? 90 : 150;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24">
      <PageHeader
        title={lang === 'en' ? 'Project' : 'Portfólio de'}
        highlight={lang === 'en' ? 'Portfolio' : 'Projetos'}
        subtitle={lang === 'en'
          ? 'Spin the wheel or use the arrows to explore projects by area.'
          : 'Gire a roleta ou use as setas para explorar os projetos por área.'}
      />

      {/* 3D wheel of areas */}
      <section className="mb-10 md:mb-14">
        <div ref={wheelRef} className="relative h-[170px] md:h-[240px] flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y select-none">
          <motion.div onPan={onPan} onPanEnd={onPanEnd} className="absolute inset-0 z-0" />

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[120px] h-[120px] md:w-[220px] md:h-[220px] rounded-full border border-dashed border-white/10" />
          </div>

          <motion.div
            style={{ rotateY: rotation, transformStyle: 'preserve-3d' }}
            className="relative w-14 h-14 md:w-20 md:h-20 z-10"
          >
            {AREAS.map((area, index) => {
              const Icon = area.icon;
              const isActive = index === activeIndex;
              return (
                <div
                  key={area.id}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    transform: `rotateY(${index * UNIT_ANGLE}deg) translateZ(${radius}px)`,
                    backfaceVisibility: 'hidden',
                  }}
                >
                  <motion.button
                    type="button"
                    aria-label={area.name[lang]}
                    aria-pressed={isActive}
                    // Areas on the back of the wheel are invisible, so Tab skips them
                    tabIndex={Math.abs(stepsTo(index)) * UNIT_ANGLE > 90 ? -1 : 0}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { if (!isDragging.current) rotateToIndex(index); }}
                    className={`w-14 h-14 md:w-20 md:h-20 rounded-2xl border flex items-center justify-center transition-all duration-500 pointer-events-auto ${
                      isActive
                        ? 'bg-white/10 border-white/50 text-white shadow-xl shadow-white/5 scale-110'
                        : 'card-block border-white/5 text-neutral-500 opacity-40 hover:opacity-100'
                    }`}
                  >
                    <Icon className="w-6 h-6 md:w-8 md:h-8" strokeWidth={1.5} />
                  </motion.button>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Active area + controls */}
        <div className="flex items-center justify-center gap-4 md:gap-6 mt-2">
          <button
            type="button"
            onClick={() => rotateTo(currentStep.current - 1)}
            aria-label={lang === 'en' ? 'Previous area' : 'Área anterior'}
            className="p-2.5 card-block rounded-full border border-white/10 text-white hover:bg-white/10 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="w-44 md:w-56 text-center">
            <p className="font-display text-lg md:text-xl text-white leading-tight">{activeArea.name[lang]}</p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-400">
              {activeProjects.length}{' '}
              {lang === 'en'
                ? (activeProjects.length === 1 ? 'project' : 'projects')
                : (activeProjects.length === 1 ? 'projeto' : 'projetos')}
              {activeArea.id !== 'all' && (
                <>
                  {' · '}
                  <button type="button" onClick={() => rotateToIndex(0)} className="uppercase hover:text-white transition-colors">
                    {lang === 'en' ? 'View all' : 'Ver todos'}
                  </button>
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => rotateTo(currentStep.current + 1)}
            aria-label={lang === 'en' ? 'Next area' : 'Próxima área'}
            className="p-2.5 card-block rounded-full border border-white/10 text-white hover:bg-white/10 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </section>

      {/* Project grid */}
      <motion.div
        key={activeArea.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5"
      >
        {activeProjects.map((project) => (
          <ProjectCard key={project.title.en} project={project} showArea={activeArea.id === 'all'} lang={lang} />
        ))}
      </motion.div>
    </div>
  );
}

const ProjectCard: React.FC<{ project: Project; showArea: boolean; lang: Lang }> = ({ project, showArea, lang }) => {
  const links = projectLinks(project, lang);

  return (
    <article className="relative isolate flex flex-col h-full p-5 md:p-6 rounded-2xl bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/10 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div>
          {showArea && (
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-400">
              {AREA_INFO[project.areas[0]].name[lang]}
            </p>
          )}
          <h3 className="font-display font-medium text-white text-base md:text-lg leading-snug">{project.title[lang]}</h3>
        </div>
        {project.date && (
          <span className="shrink-0 mt-0.5 text-[11px] md:text-xs font-bold text-neutral-400">{project.date}</span>
        )}
      </div>

      <p className="mt-2 text-sm text-neutral-400 leading-relaxed">{project.description[lang]}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.tags.map((tag) => (
          <span key={tag} className="px-2 py-0.5 rounded-full border border-white/10 text-[11px] font-medium text-neutral-400">
            {lang === 'pt' ? TAG_PT[tag] ?? tag : tag}
          </span>
        ))}
      </div>

      {(links.length > 0 || project.page) && (
        <div className="mt-auto pt-4">
          <div className="flex flex-wrap gap-1 pt-3 border-t border-white/5 -ml-2.5">
            {project.page && (
              <Link to={`/projects/${project.page.slug}`} className={projectLinkClass(true)}>
                <FileText size={14} />
                {lang === 'en' ? 'Project page' : 'Página do projeto'}
              </Link>
            )}
            {links.map(({ href, label, icon: Icon, main }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={projectLinkClass(main)}>
                <Icon size={14} />
                {label}
              </a>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
