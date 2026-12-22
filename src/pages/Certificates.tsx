import React, { useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useScroll, useTransform, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { CERTIFICATES } from '../constants';
import { ExternalLink, Maximize2 } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { CertificateLightbox, getCertificateView, useCertificateViewer } from '../components/CertificateLightbox';
import type { Certificate, Lang } from '../types';
import { useLang } from '../useLang';
import PageHeader from '../components/PageHeader';
import { LABEL } from '../ui';

interface CertificateCardProps {
  cert: Certificate;
  index: number;
  lang: Lang;
  onOpen: (cert: Certificate) => void;
}

const CertificateCard: React.FC<CertificateCardProps> = ({ cert, index, lang, onOpen }) => {
  const view = getCertificateView(cert);
  const cardRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  
  // Scroll Animation: Fade in/out as it enters/leaves viewport
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"]
  });

  const springConfigScroll = { damping: 30, stiffness: 100, mass: 1 };
  
  const opacityValue = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  const scaleValue = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.8, 1, 1, 0.8]);
  
  const opacity = useSpring(opacityValue, springConfigScroll);
  const scale = useSpring(scaleValue, springConfigScroll);
  
  // Image side alternates based on index, and each card slides in from its image side
  const isEven = index % 2 === 0;
  const slideFrom = isEven ? '-10%' : '10%';
  const xValue = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [slideFrom, '0%', '0%', slideFrom]);
  const x = useSpring(xValue, springConfigScroll);

  // 3D Tilt Animation
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useTransform(mouseY, [-150, 150], [10, -10]);
  const rotateY = useTransform(mouseX, [-150, 150], [-10, 10]);

  const springConfig = { damping: 20, stiffness: 150 };
  const springRotateX = useSpring(rotateX, springConfig);
  const springRotateY = useSpring(rotateY, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Phones: a grid with the image as a thumbnail beside the title, and the description and button below.
  // From md up: image and text side by side. The image side alternates on every screen size
  return (
    <motion.div
      ref={cardRef}
      style={reduceMotion ? { opacity } : { opacity, scale, x }}
      className={`grid ${isEven ? 'grid-cols-[7rem_1fr] md:flex-row' : 'grid-cols-[1fr_7rem] md:flex-row-reverse'} gap-x-4 gap-y-3 md:flex items-center md:gap-12`}
    >
      {/* Image Container */}
      <div
        className={`${isEven ? '' : 'col-start-2 row-start-1'} w-full md:w-1/2 group perspective-1000 cursor-pointer`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => onOpen(cert)}
      >
        <motion.div
          style={{
            rotateX: springRotateX,
            rotateY: springRotateY,
            transformStyle: "preserve-3d"
          }}
          className={cert.badge ? '' : 'relative overflow-hidden rounded-2xl shadow-2xl border border-white/10'}
        >
          <SafeImage
            src={cert.thumb ?? cert.image}
            alt={cert.title}
            className={`w-full ${cert.badge ? 'aspect-square' : 'aspect-[16/10]'} transform transition-opacity duration-700 md:opacity-80 group-hover:opacity-100`}
            containerClassName={cert.badge ? 'bg-transparent' : undefined}
            style={cert.badge ? { objectFit: 'contain' } as React.CSSProperties : undefined}
          />
          {!cert.badge && <div className="absolute inset-0 hidden md:block bg-black/20 group-hover:bg-black/0 transition-colors" />}
        </motion.div>
      </div>

      {/* Content Container: on phones its children join the card grid (title beside the image) */}
      <div className="contents md:block md:w-1/2 md:space-y-6">
        <div className={`${isEven ? '' : 'col-start-1 row-start-1'} flex flex-col gap-1 md:gap-2`}>
          <span className={LABEL}>
            {CATEGORY_LABELS[cert.category][lang]}
          </span>
          <h2 className="text-xl md:text-3xl font-display font-light text-white leading-tight">
            {cert.title}
          </h2>
        </div>
        <p className="col-span-2 text-sm md:text-lg text-neutral-400 leading-relaxed">
          {cert.description[lang]}
        </p>
        <div className="col-span-2 pt-1 md:pt-4">
          {'href' in view ? (
            <a
              href={view.href}
              target="_blank"
              rel="noopener noreferrer"
              className={VIEW_BUTTON_CLASS}
            >
              {lang === 'en' ? 'View Certificate' : 'Ver Certificado'}
              <ExternalLink size={14} className="text-neutral-500 md:w-5 md:h-5" />
            </a>
          ) : (
            <button type="button" onClick={() => onOpen(cert)} className={VIEW_BUTTON_CLASS}>
              {lang === 'en' ? 'View Certificate' : 'Ver Certificado'}
              <Maximize2 size={14} className="text-neutral-500 md:w-5 md:h-5" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

const VIEW_BUTTON_CLASS = "inline-flex px-5 py-2.5 md:px-6 md:py-3 card-block border border-white/10 rounded-xl font-bold text-white text-xs md:text-base items-center gap-2 hover:bg-white/10 hover:border-white/20 transition-all shadow-sm";

const CATEGORIES = ['All', 'Cybersecurity', 'AI', 'Programming', 'Cloud', 'Data'] as const;

type Category = typeof CATEGORIES[number];

const isCategory = (value: string | null): value is Category =>
  CATEGORIES.includes(value as Category);

// Category values stay in English (they are also used in links); only the labels change
const CATEGORY_LABELS: Record<Category, Record<Lang, string>> = {
  All: { en: 'All', pt: 'Todos' },
  Cybersecurity: { en: 'Cybersecurity', pt: 'Cibersegurança' },
  AI: { en: 'AI', pt: 'IA' },
  Programming: { en: 'Programming', pt: 'Programação' },
  Cloud: { en: 'Cloud', pt: 'Nuvem' },
  Data: { en: 'Data', pt: 'Dados' },
};

export default function Certificates() {
  const [lang] = useLang();
  // The Home cybersecurity card links here with ?category=Cybersecurity
  const [searchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = React.useState<Category>(() => {
    const category = searchParams.get('category');
    return isCategory(category) ? category : 'All';
  });
  const viewer = useCertificateViewer();

  const filteredCertificates = activeCategory === 'All' 
    ? CERTIFICATES 
    : CERTIFICATES.filter(cert => cert.category === activeCategory);

  return (
    <div className="overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24">
        <PageHeader
          title={lang === 'en' ? 'My' : 'Meus'}
          highlight={lang === 'en' ? 'Certifications' : 'Certificados'}
          subtitle={lang === 'en'
            ? 'A collection of my professional certifications and educational milestones in technology and cybersecurity.'
            : 'Uma coleção das minhas certificações profissionais e marcos de aprendizado em tecnologia e cibersegurança.'}
        />

        {/* Filter UI */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-14 md:mb-20">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 md:px-6 md:py-2.5 rounded-full text-[11px] md:text-xs font-bold uppercase tracking-widest transition-all ${
                activeCategory === cat 
                  ? 'bg-white text-black shadow-xl scale-105' 
                  : 'card-block text-neutral-400 border border-white/10 hover:border-white/20 hover:text-white'
              }`}
            >
              {CATEGORY_LABELS[cat][lang]}
            </button>
          ))}
        </div>

        <div className="space-y-12 md:space-y-32">
          {filteredCertificates.map((cert, index) => (
            <CertificateCard key={cert.id} cert={cert} index={index} lang={lang} onOpen={viewer.open} />
          ))}
        </div>

        <CertificateLightbox image={viewer.viewing} onClose={viewer.close} lang={lang} />

        {/* Bottom CTA */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-24 md:mt-40 p-8 md:p-12 card-block rounded-[2rem] md:rounded-[3rem] text-center text-white relative overflow-hidden border border-white/10"
        >
          <div className="absolute top-0 right-0 w-64 h-64 card-block blur-[100px] rounded-full" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-neutral-500/10 blur-[100px] rounded-full" />
          
          <h2 className="text-3xl md:text-4xl font-display font-light mb-6 relative z-10 text-white">
            {lang === 'en' ? 'Interested in my qualifications?' : 'Quer saber mais sobre minhas qualificações?'}
          </h2>
          <p className="text-neutral-400 mb-10 max-w-xl mx-auto relative z-10">
            {lang === 'en'
              ? "I'm constantly learning and expanding my skill set. Check back often for new certifications."
              : 'Estou sempre aprendendo e ampliando minhas habilidades. Volte de vez em quando para ver novas certificações.'}
          </p>
          <a 
            href="https://www.linkedin.com/in/lucas-kenji-malheiros-kamikawa-28417629a"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-black rounded-2xl font-bold hover:bg-neutral-200 transition-colors relative z-10"
          >
            {lang === 'en' ? 'Connect on LinkedIn' : 'Conectar no LinkedIn'}
            <ExternalLink size={20} />
          </a>
        </motion.div>
      </div>
    </div>
  );
}
