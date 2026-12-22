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
// A gesture shorter than this is a swipe; a longer one is a drag, free to cross several areas
const SWIPE_MS = 600;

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
  const isSpinning = React.useRef(false);
  // The list follows the area the wheel stops at, not each one it passes by: redrawing
  // the cards during the movement made it stutter on phones
  const [shownIndex, setShownIndex] = React.useState(initialIndex);
  const radius = typeof window !== 'undefined' && window.innerWidth < 768 ? 90 : 150;

  // Keep the area in the URL, so Back from a project page returns to it
  React.useEffect(() => {
    const { id } = AREAS[shownIndex];
    setSearchParams(id === 'all' ? {} : { area: id }, { replace: true });
  }, [shownIndex]);

  // The active area is always the one at the front, whatever is moving the wheel
  React.useEffect(() => rotation.on('change', (v) => setActiveIndex(wrap(Math.round(-v / UNIT_ANGLE)))), [rotation]);

  // `velocity` (degrees/s) makes the wheel glide to the step, slowing down like a flicked list
  const rotateTo = (step: number, velocity = 0) => {
    // A click right after a swipe wins over the swipe's own snap
    window.clearTimeout(swipeEnd.current);
    isDragging.current = false;
    currentStep.current = step;
    const target = -step * UNIT_ANGLE;
    const show = () => {
      isSpinning.current = false;
      React.startTransition(() => setShownIndex(wrap(step)));
    };
    if (velocity && !reduceMotion) {
      isSpinning.current = true;
      animate(rotation, target, { type: 'inertia', velocity, timeConstant: 220, restDelta: 0.1, modifyTarget: () => target, onComplete: show });
      return;
    }
    if (reduceMotion) rotation.set(target);
    // Not a spring: it would pass the area and come back
    else animate(rotation, target, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
    show();
  };

  // Shortest way around the wheel from one step to a given index
  const stepsTo = (index: number, from = activeIndex) => wrap(index - from + Math.floor(AREAS.length / 2)) - Math.floor(AREAS.length / 2);

  // Stable, so the icons that didn't change skip the re-render. It only reads refs and `reduceMotion`
  const rotateToIndex = React.useCallback((index: number) => {
    if (!isDragging.current) rotateTo(currentStep.current + stepsTo(index, currentStep.current));
  }, [reduceMotion]);

  const dragBy = (degrees: number) => {
    isDragging.current = true;
    isSpinning.current = false;
    rotation.stop();
    rotation.set(rotation.get() + degrees);
    currentStep.current = Math.round(-rotation.get() / UNIT_ANGLE);
  };

  // Small delay before clearing isDragging to prevent accidental clicks
  const ignoreClick = () => {
    isDragging.current = true;
    setTimeout(() => { isDragging.current = false; }, 50);
  };

  // Touch and mouse. The speed comes from the time stamped on each event, so it is right
  // even when a slow phone delivers them late
  const gesture = React.useRef<{ id: number; step: number; held: boolean; dragging: boolean; points: { x: number; t: number }[] } | null>(null);

  const hold = () => {
    isSpinning.current = false;
    rotation.stop();
    currentStep.current = Math.round(-rotation.get() / UNIT_ANGLE);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (gesture.current || e.button !== 0) return;
    // Touching the wheel while it glides holds it there; the arrows and "View all" keep their own action
    const held = isSpinning.current && !(e.target as Element).closest('button:not([aria-pressed])');
    if (held) hold();
    gesture.current = { id: e.pointerId, step: currentStep.current, held, dragging: false, points: [{ x: e.clientX, t: e.timeStamp }] };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (g?.id !== e.pointerId) return;
    const last = g.points[g.points.length - 1];
    if (g.dragging) {
      // The front of the wheel moves with the mouse; a bit less than a finger, whose swipes are longer
      const ratio = e.pointerType === 'touch' ? 0.7 : 1;
      const degrees = (e.clientX - last.x) * ratio * 180 / (Math.PI * radius);
      // A swipe ends one area ahead, so it slows down on the way there instead of passing it and coming back
      const left = UNIT_ANGLE - (rotation.get() + g.step * UNIT_ANGLE) * Math.sign(degrees);
      const eased = Math.max(0, left) * (1 - Math.exp(-Math.abs(degrees) / UNIT_ANGLE));
      const isSwipe = e.timeStamp - g.points[0].t < SWIPE_MS;
      dragBy(isSwipe ? Math.sign(degrees) * Math.min(Math.abs(degrees), eased) : degrees);
    } else {
      if (Math.abs(e.clientX - last.x) < 8) return; // a tap can shake a little
      g.dragging = true;
      if (isSpinning.current) {
        hold();
        g.step = currentStep.current;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    g.points.push({ x: e.clientX, t: e.timeStamp });
  };

  // A normal swipe moves one area, a slow drag stops at the nearest one and a strong flick (px/s)
  // keeps going, up to two turns
  const onPointerEnd = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (g?.id !== e.pointerId) return;
    gesture.current = null;
    if (!g.dragging && !g.held) return; // a plain tap: the icon's click handles it
    let speed = 0;
    // The browser cancels the touch when it turns out to be a vertical scroll
    if (g.dragging && e.type === 'pointerup') {
      const recent = g.points.findIndex((p) => e.timeStamp - p.t <= 100);
      // A slow phone may deliver the whole swipe as one late move: measure it from the point before
      const from = g.points[Math.min(recent, g.points.length - 2)];
      if (from) speed = (from.x - e.clientX) / Math.max(e.timeStamp - from.t, 16) * 1000;
    }
    const direction = Math.sign(speed);
    // Let go while moving: on to the next area, unless it has barely left the last one
    const dragged = Math.max(1, Math.ceil((-rotation.get() / UNIT_ANGLE - g.step) * direction - 0.25));
    const isStrong = Math.abs(speed) > 1500;
    let step = currentStep.current;
    if (isStrong) step = g.step + direction * Math.max(dragged, Math.min(AREAS.length * 2, 2 + Math.floor((Math.abs(speed) - 1500) / 250)));
    else if (Math.abs(speed) > 150) step = g.step + direction * (e.timeStamp - g.points[0].t < SWIPE_MS ? 1 : dragged);
    rotateTo(step, isStrong ? -speed * 180 / (Math.PI * radius) : 0);
    ignoreClick();
  };

  // Two-finger sideways swipe on a touchpad; vertical scrolling still moves the page
  const wheelRef = React.useRef<HTMLElement>(null);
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
      swipeEnd.current = window.setTimeout(() => {
        rotateTo(currentStep.current);
        ignoreClick();
      }, 120);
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
  const shownArea = AREAS[shownIndex];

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
      {/* The gestures cover the wheel and the controls below it, and can start on an icon or a button */}
      <section
        ref={wheelRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={onPointerEnd}
        className="mb-10 md:mb-14 touch-pan-y select-none"
      >
        <div className="relative h-[170px] md:h-[240px] flex items-center justify-center cursor-grab active:cursor-grabbing">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[120px] h-[120px] md:w-[220px] md:h-[220px] rounded-full border border-dashed border-white/10" />
          </div>

          <motion.div
            style={{ rotateY: rotation, transformStyle: 'preserve-3d' }}
            className="relative w-14 h-14 md:w-20 md:h-20 z-10"
          >
            {AREAS.map((area, index) => (
              <AreaIcon
                key={area.id}
                index={index}
                isActive={index === activeIndex}
                // Areas on the back of the wheel are invisible, so Tab skips them
                isBehind={Math.abs(stepsTo(index)) * UNIT_ANGLE > 90}
                radius={radius}
                lang={lang}
                onSelect={rotateToIndex}
              />
            ))}
          </motion.div>
        </div>

        {/* Active area + controls */}
        <div className="flex items-center justify-center gap-4 md:gap-6 pt-2 cursor-grab active:cursor-grabbing">
          <button
            type="button"
            onClick={() => rotateTo(currentStep.current - 1)}
            aria-label={lang === 'en' ? 'Previous area' : 'Área anterior'}
            className="p-2.5 card-block rounded-full border border-white/10 text-white hover:bg-white/10 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          {/* Room for the longest name and a two-line count, so the cards below stay still while it turns */}
          <div className="w-52 md:w-56 text-center">
            <p className="font-display text-lg md:text-xl text-white leading-tight">{activeArea.name[lang]}</p>
            <p className="mt-1 min-h-[2lh] md:min-h-0 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-400">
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
        key={shownArea.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5"
      >
        {projectsIn(shownArea.id).map((project) => (
          <ProjectCard key={project.title.en} project={project} showArea={shownArea.id === 'all'} lang={lang} />
        ))}
      </motion.div>
    </div>
  );
}

interface AreaIconProps { index: number; isActive: boolean; isBehind: boolean; radius: number; lang: Lang; onSelect: (index: number) => void }

// memo: each step of the wheel only changes the icons that enter and leave the front
const AreaIcon = React.memo(({ index, isActive, isBehind, radius, lang, onSelect }: AreaIconProps) => {
  const { name, icon: Icon } = AREAS[index];
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{
        transform: `rotateY(${index * UNIT_ANGLE}deg) translateZ(${radius}px)`,
        backfaceVisibility: 'hidden',
      }}
    >
      <motion.button
        type="button"
        aria-label={name[lang]}
        aria-pressed={isActive}
        tabIndex={isBehind ? -1 : 0}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onSelect(index)}
        className={`w-14 h-14 md:w-20 md:h-20 rounded-2xl border flex items-center justify-center transition-[opacity,scale] duration-200 pointer-events-auto ${
          isActive
            ? 'bg-white/10 border-white/50 text-white shadow-xl shadow-white/5 scale-110'
            : 'card-block border-white/5 text-neutral-500 opacity-40 hover:opacity-100'
        }`}
      >
        <Icon className="w-6 h-6 md:w-8 md:h-8" strokeWidth={1.5} />
      </motion.button>
    </div>
  );
});

// memo: turning the wheel re-renders the page, but not the cards
const ProjectCard = React.memo(({ project, showArea, lang }: { project: Project; showArea: boolean; lang: Lang }) => {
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
});
