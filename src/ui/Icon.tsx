import type { Category } from '../domain/recipe';

const P = {
  book: 'M12 6.5C10 4.8 7 4.3 3.5 4.5v14c3.5-.2 6.500.3 8.500 2 2-1.700 5-2.200 8.500-2v-14C17 4.300 14 4.800 12 6.500Zm0 0v14',
  heart: 'M12 20S3.500 15 3.500 8.900A4.600 4.600 0 0 1 12 6.500a4.600 4.600 0 0 1 8.500 2.400C20.500 15 12 20 12 20Z',
  plate: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17Zm0-4a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9Z',
  search: 'M10.500 17.500a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 5 5',
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6 6 18',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3.500 2',
} as const;
export type IconName = keyof typeof P;
export const Icon = ({ name, size = 24, fill }: { name: IconName; size?: number; fill?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name]} /></svg>
);

/** Illustrations des recettes sans photo, une par catégorie. Formes pleines, teintes de la palette. */
const ART: Record<Category, React.ReactNode> = {
  breakfast: <><ellipse cx="60" cy="86" rx="44" ry="7" className="a3" /><path d="M24 72h72c0 9-7 14-16 14H40c-9 0-16-5-16-14Z" className="a1" /><rect x="29" y="62" width="62" height="11" rx="5.500" className="a2" /><rect x="32" y="51" width="56" height="11" rx="5.500" className="a4" /><rect x="29" y="40" width="62" height="11" rx="5.500" className="a2" /><path d="M46 40h30v5c0 7-7 7-7 1 0 8-9 8-9 0 0 5-7 5-7 0 0 3-7 3-7-1Z" className="a1" /><rect x="53" y="31" width="15" height="9" rx="2" className="a4" /></>,
  meal: <><ellipse cx="60" cy="90" rx="40" ry="6" className="a3" /><path d="M14 53h10v8H14zM96 53h10v8H96z" className="a2" /><path d="M22 48h76v28c0 9-6 14-14 14H36c-8 0-14-5-14-14Z" className="a1" /><rect x="18" y="41" width="84" height="8" rx="4" className="a2" /><path d="M28 41c2-12 16-17 32-17s30 5 32 17Z" className="a1" /><rect x="53" y="16" width="14" height="8" rx="4" className="a2" /></>,
  dessert: <><ellipse cx="60" cy="91" rx="44" ry="6" className="a3" /><path d="M22 84V56l66-20c7 5 10 12 10 20v28Z" className="a4" /><path d="M22 66h76v8H22z" className="a1" /><path d="M22 57 88 36c7 5 10 12 10 21Z" className="a1" /><circle cx="78" cy="30" r="8" className="a2" /><path d="M79 23c1-6 5-9 10-9" className="l" /></>,
  snack: <><ellipse cx="60" cy="90" rx="40" ry="6" className="a3" /><circle cx="50" cy="56" r="32" className="a1" /><circle cx="80" cy="68" r="22" className="a4" /><g className="a2"><circle cx="40" cy="44" r="4.500" /><circle cx="57" cy="40" r="3.500" /><circle cx="36" cy="62" r="3.500" /><circle cx="52" cy="70" r="4.500" /><circle cx="76" cy="60" r="3.500" /><circle cx="88" cy="68" r="3.500" /><circle cx="77" cy="78" r="3.500" /></g></>,
  side: <><ellipse cx="60" cy="91" rx="40" ry="6" className="a3" /><path d="M38 50c-14-4-15-19-6-27 9 4 16 14 13 27ZM58 48c-9-12-4-27 6-33 8 8 9 23 1 33ZM77 50c-3-13 5-23 15-26 7 9 4 23-7 27Z" className="a2" /><path d="M18 50h84c0 23-14 40-42 40S18 73 18 50Z" className="a1" /><path d="M23 62h74" className="l" /></>,
  drink: <><ellipse cx="56" cy="91" rx="38" ry="6" className="a3" /><path d="M84 50h6c17 0 17 25-1 25h-9" className="l w" /><path d="M24 43h62v28c0 12-7 19-18 19H42c-11 0-18-7-18-19Z" className="a1" /><ellipse cx="55" cy="43" rx="31" ry="7" className="a2" /><path d="M44 29c-6-7 5-9 0-17M61 29c-6-7 5-9 0-17" className="l" /></>,
  cosmetic: <><ellipse cx="60" cy="91" rx="34" ry="6" className="a3" /><rect x="38" y="46" width="44" height="44" rx="9" className="a1" /><rect x="45" y="58" width="30" height="20" rx="4" className="a4" /><rect x="51" y="34" width="18" height="13" rx="3" className="a2" /><rect x="54" y="12" width="12" height="23" rx="6" className="a2" /><path d="M51 68h18" className="l" /></>,
};
export const CategoryArt = ({ category }: { category: Category | null }) => <div className={`art art-${category ?? 'meal'}`} aria-hidden="true"><svg viewBox="0 0 120 100">{ART[category ?? 'meal']}</svg></div>;
