/** Modèle de recette. Même forme que le contrat JSON 1.2 (schemas/recipe.schema.json). null = inconnu, jamais 0. */
export const CATEGORIES = ['breakfast', 'meal', 'dessert', 'snack', 'side', 'drink', 'cosmetic'] as const;
export type Category = (typeof CATEGORIES)[number];
export const CATEGORY_LABELS: Record<Category, string> = {
  breakfast: 'Déjeuners', meal: 'Repas', dessert: 'Desserts', snack: 'Collations', side: 'Accompagnements', drink: 'Boissons', cosmetic: 'Cosmétiques',
};

export interface Ingredient { name: string; quantity?: number | null; quantityMax?: number | null; unit?: string | null; note?: string | null; section?: string | null }
export interface Step { text: string; section?: string | null; /** Durée de l'étape, attente comprise. null : inconnue. */ minutes?: number | null }
export type SourceType = 'cookbook' | 'handwritten' | 'personal' | 'website' | 'hybrid2027' | 'other';
export interface Source { type?: SourceType | null; name?: string | null; author?: string | null; page?: string | null; url?: string | null }
export interface Nutrition {
  kcal: number | null; proteinG: number | null; carbsG: number | null; fatG: number | null; fiberG?: number | null;
  source: 'product_label' | 'ai_estimate' | 'recipe_calculated' | 'manual' | 'external' | 'unknown';
  precision?: 'exact' | 'approximate' | 'rough' | null;
}

export interface Recipe {
  id: string;
  revision?: number;
  title: string;
  description?: string | null;
  /** null : à choisir. */
  category: Category | null;
  tags: string[];
  servings?: number | null;
  yield?: { quantity: number; unit: string } | null;
  prepMinutes?: number | null;
  cookMinutes?: number | null;
  ingredients: Ingredient[];
  steps: Step[];
  notes?: string | null;
  variants?: string[];
  storage?: string | null;
  source?: Source | null;
  nutrition?: Nutrition | null;
  interop?: { hybrid2027?: Record<string, unknown> };
  createdAt?: string;
  updatedAt?: string;
}

/** Recette affichée : la photo est un fichier à part, hors du contrat JSON. */
export interface StoredRecipe extends Recipe { photo?: string | null }

/** Regroupe les éléments consécutifs d'une même section, sans changer leur ordre. */
export function groupBySection<T extends { section?: string | null }>(items: T[]): { section: string; items: T[] }[] {
  const out: { section: string; items: T[] }[] = [];
  for (const it of items) {
    const s = it.section?.trim() ?? '';
    const last = out[out.length - 1];
    if (last && last.section === s) last.items.push(it);
    else out.push({ section: s, items: [it] });
  }
  return out;
}
