import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, ShoppingBag } from 'lucide-react';
import { PROJECTS } from '../constants';
import { useLang } from '../useLang';

const CARD = 'rounded-2xl bg-white/[0.04] border border-white/[0.06] p-5 md:p-6';
const HEADING = 'font-display font-medium text-white text-xl md:text-2xl mb-4';

export default function ProjectPage() {
  const [lang] = useLang();
  const { slug } = useParams();
  const project = PROJECTS.find((p) => p.page?.slug === slug);
  if (!project?.page) return <Navigate to="/projects" replace />;
  const { page } = project;
  const en = lang === 'en';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <Link to="/projects" className="inline-flex items-center gap-2 py-2 text-sm text-neutral-400 hover:text-white transition-colors">
        <ArrowLeft size={16} />
        {en ? 'All projects' : 'Todos os projetos'}
      </Link>

      <h1 className="mt-4 text-4xl sm:text-5xl font-display font-bold tracking-tight text-white">{project.title[lang]}</h1>
      <p className="mt-4 text-base md:text-lg text-neutral-300 leading-relaxed">{page.intro[lang]}</p>
      <ul className="mt-5 flex flex-wrap gap-1.5">
        {project.tags.map((tag) => (
          <li key={tag} className="px-2.5 py-0.5 rounded-full border border-white/10 text-xs text-neutral-400">{tag}</li>
        ))}
      </ul>

      {page.storeUrl && (
        <a href={page.storeUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-black font-bold text-sm">
          <ShoppingBag size={16} />
          {en ? 'Buy' : 'Comprar'}
        </a>
      )}

      {page.siteUrl && (
        <a href={page.siteUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/20 text-white font-medium text-sm hover:bg-white/10 transition-colors">
          <ExternalLink size={16} />
          {en ? 'Project website' : 'Site do projeto'}
        </a>
      )}

      {page.videoUrl && (
        <video controls preload="metadata" src={page.videoUrl} className="mt-8 w-full rounded-2xl border border-white/10" />
      )}

      <section className="mt-10">
        <h2 className={HEADING}>{en ? 'Inside the app' : 'Por dentro do app'}</h2>
        <div className="space-y-8">
          {page.shots.map((shot) => {
            const src = `images/${page.slug}/${lang}/${shot.file}.webp`;
            return (
              <figure key={shot.file}>
                {/* Opens the full image: on a phone the screenshot is too small to read */}
                <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`${en ? 'Open image' : 'Abrir imagem'}: ${shot.caption[lang]}`} className="block rounded-xl overflow-hidden border border-white/10">
                  <img src={src} alt="" width={1280} height={800} loading="lazy" className="w-full h-auto" />
                </a>
                <figcaption className="mt-2 text-sm text-neutral-400">{shot.caption[lang]}</figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      <section className={`mt-10 ${CARD}`}>
        <h2 className={HEADING}>{en ? 'What it does' : 'O que faz'}</h2>
        <ul className="space-y-2 list-disc pl-5 text-neutral-300">
          {page.features[lang].map((item) => <li key={item}>{item}</li>)}
        </ul>
        {page.note && <p className="mt-4 text-sm text-neutral-400">{page.note[lang]}</p>}
      </section>

      <section className={`mt-10 ${CARD}`}>
        <h2 className={HEADING}>{en ? 'What I built' : 'O que eu fiz'}</h2>
        <ul className="space-y-2 list-disc pl-5 text-neutral-300">
          {page.built[lang].map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>
    </div>
  );
}
