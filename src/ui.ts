// Shared class names so cards and headings look the same on every page
export const CARD = 'glass p-6 md:p-8 rounded-3xl';
export const CARD_HEADER = 'flex items-center gap-3 mb-5 md:mb-6 text-neutral-300';
export const CARD_TITLE = 'text-xl md:text-2xl font-display font-light text-white';
export const CARD_ICON = 'w-5 h-5 md:w-6 md:h-6 shrink-0';
const PROJECT_LINK = 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold text-neutral-400 hover:text-white hover:bg-white/10 transition-colors';
// The main link covers the whole card (its article is `relative isolate`); the other links stay above it
export const projectLinkClass = (main: boolean) => `${PROJECT_LINK} ${main ? 'after:absolute after:inset-0 after:rounded-2xl' : 'relative z-10'}`;
export const LABEL = 'text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] text-neutral-400';
