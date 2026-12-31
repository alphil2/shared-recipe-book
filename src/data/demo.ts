/** Recettes FICTIVES, pour les tests seulement (mode « exemple »). */
import type { MealFile } from '../domain/meal';
import type { Category, Ingredient, StoredRecipe } from '../domain/recipe';

const i = (name: string, quantity: number | null = null, unit: string | null = null, note: string | null = null, section: string | null = null): Ingredient => ({ name, quantity, unit, note, section });
const s = (...t: string[]) => t.map((text) => ({ text }));
/** Étapes avec leur durée en minutes. */
const t = (minutes: number[], ...texts: string[]) => texts.map((text, k) => ({ text, minutes: minutes[k] }));
type Seed = Partial<StoredRecipe> & Pick<StoredRecipe, 'id' | 'title' | 'ingredients' | 'steps'> & { category: Category };

const SEEDS: Seed[] = [
  { id: 'demo-pouding-erable', title: 'Pouding du dimanche à l’érable', category: 'dessert', tags: ['Recette de grand-maman', 'Temps des fêtes'], description: 'Un gâteau tout simple qui cuit sur un sirop d’érable crémeux.', servings: 8, prepMinutes: 15, cookMinutes: 40,
    ingredients: [i('Sirop d’érable', 1.5, 'tasse', null, 'Sirop'), i('Crème à cuisson 35 %', 1, 'tasse', null, 'Sirop'), i('Farine tout usage', 1.5, 'tasse', null, 'Pâte'), i('Poudre à pâte', 2, 'c. à thé', null, 'Pâte'), i('Beurre', 0.25, 'tasse', 'ramolli', 'Pâte'), i('Sucre', 0.5, 'tasse', null, 'Pâte'), i('Œuf', 1, 'unité', null, 'Pâte'), i('Lait', 0.75, 'tasse', null, 'Pâte'), i('Sel', null, null, 'une petite pincée', 'Pâte')],
    steps: [{ text: 'Préchauffer le four à 180 °C (350 °F). Porter le sirop d’érable et la crème à ébullition, puis verser dans un plat carré de 20 cm.', section: 'Sirop' }, { text: 'Battre le beurre et le sucre, puis ajouter l’œuf.', section: 'Pâte' }, { text: 'Incorporer les ingrédients secs en alternant avec le lait.', section: 'Pâte' }, { text: 'Déposer la pâte à la cuillère sur le sirop chaud et cuire 40 minutes.', section: 'Cuisson' }],
    notes: 'Servir tiède, avec une cuillerée de yogourt nature.', variants: ['Ajouter une demi-tasse de noix à la pâte.'], source: { type: 'handwritten', name: 'Carnet familial (fictif)' } },
  { id: 'demo-lentilles', title: 'Mijoté de lentilles au paprika', category: 'meal', tags: ['Protéiné', 'Mijoteuse', 'Santé'], description: 'Un repas de semaine sans viande, encore meilleur le lendemain.', servings: 6, prepMinutes: 15, cookMinutes: 45,
    ingredients: [i('Huile d’olive', 1, 'c. à soupe'), { ...i('Ail', 2, 'gousse', 'haché'), quantityMax: 3 }, i('Paprika fumé', 1, 'c. à soupe'), i('Lentilles vertes sèches', 400, 'g', 'rincées'), i('Tomates en dés', 1, 'boîte', '796 ml'), i('Eau', 1, 'l'), i('Sel et poivre', null, null, 'au goût')],
    steps: s('Chauffer l’huile et y faire revenir l’ail et le paprika une minute.', 'Ajouter les lentilles, les tomates et l’eau.', 'Mijoter 45 minutes à couvert. Saler à la fin.'), notes: 'Ajouter un peu d’eau en réchauffant.', variants: ['Remplacer le paprika par du cari.'], storage: '4 jours au réfrigérateur ; se congèle.', source: { type: 'personal' },
    nutrition: { kcal: 290, proteinG: 18, carbsG: 46, fatG: 3, fiberG: null, source: 'ai_estimate', precision: 'approximate' } },
  { id: 'demo-crepes', title: 'Crêpes du samedi matin', category: 'breakfast', tags: ['Rapide', 'Recette de maman'], servings: 4, yield: { quantity: 10, unit: 'crêpes' }, prepMinutes: 10, cookMinutes: 20,
    ingredients: [i('Farine tout usage', 1.5, 'tasse'), i('Œufs', 3, 'unité'), i('Lait', 2, 'tasse'), i('Beurre fondu', 2, 'c. à soupe'), i('Sel', 1, 'pincée')], steps: s('Mélanger la farine et le sel. Creuser un puits et y casser les œufs.', 'Verser le lait peu à peu en fouettant, puis ajouter le beurre.', 'Cuire dans une poêle bien chaude, environ une minute de chaque côté.'), notes: 'La pâte se garde une nuit au réfrigérateur.', source: { type: 'personal' } },
  { id: 'demo-poulet', title: 'Poulet rôti au citron et au thym', category: 'meal', tags: ['Protéiné', 'Temps des fêtes'], servings: 5, prepMinutes: 20, cookMinutes: 90,
    ingredients: [i('Poulet entier', 1, 'unité', 'environ 1,8 kg'), i('Citron', 1, 'unité', 'coupé en deux'), i('Thym frais', 6, 'branche'), i('Beurre', 3, 'c. à soupe', 'ramolli'), i('Oignons', 2, 'unité', 'en quartiers'), i('Sel et poivre', null, null, 'au goût')], steps: t([5, 10, 90, 10], 'Préchauffer le four à 190 °C (375 °F).', 'Glisser le beurre et la moitié du thym sous la peau. Déposer le citron et le reste du thym à l’intérieur.', 'Placer sur les oignons et rôtir environ 1 h 30, jusqu’à 82 °C (180 °F) au centre de la cuisse.', 'Laisser reposer 10 minutes avant de découper.') },
  { id: 'demo-biscuits', title: 'Biscuits croquants à l’avoine', category: 'snack', tags: ['Rapide'], yield: { quantity: 24, unit: 'biscuits' }, prepMinutes: 10, cookMinutes: 12,
    ingredients: [i('Flocons d’avoine', 2, 'tasse'), i('Farine tout usage', 0.5, 'tasse'), i('Cassonade', 0.75, 'tasse'), i('Beurre fondu', 0.5, 'tasse'), i('Œuf', 1, 'unité')], steps: s('Préchauffer le four à 180 °C (350 °F).', 'Mélanger tous les ingrédients et former 24 boules.', 'Aplatir et cuire 12 minutes.'), source: { type: 'cookbook', name: 'Livre fictif des petites douceurs', page: '42' } },
  { id: 'demo-legumes', title: 'Carottes rôties au miel', category: 'side', tags: ['Santé', 'Temps des fêtes'], servings: 4, prepMinutes: 10, cookMinutes: 30,
    ingredients: [i('Carottes', 700, 'g', 'en bâtonnets'), i('Miel', 1, 'c. à soupe'), i('Huile d’olive', 2, 'c. à soupe'), i('Cumin moulu', 0.5, 'c. à thé'), i('Persil', null, null, 'pour servir')], steps: t([5, 5, 30], 'Préchauffer le four à 200 °C (400 °F).', 'Enrober les carottes d’huile, de miel et de cumin.', 'Rôtir 30 minutes en remuant à mi-cuisson. Garnir de persil.') },
  { id: 'demo-chocolat', title: 'Chocolat chaud des jours de neige', category: 'drink', tags: ['Rapide', 'Temps des fêtes'], servings: 2, prepMinutes: 5, cookMinutes: 5,
    ingredients: [i('Lait', 2, 'tasse'), i('Chocolat noir', 60, 'g', 'haché'), i('Sirop d’érable', 1, 'c. à soupe'), i('Cannelle', 1, 'pincée')], steps: s('Chauffer le lait sans le faire bouillir.', 'Ajouter le chocolat et le sirop, puis fouetter jusqu’à ce que le mélange mousse.', 'Saupoudrer de cannelle.') },
  { id: 'demo-gruau', title: 'Gruau de nuit aux petits fruits', category: 'breakfast', tags: ['Santé', 'Protéiné', 'Rapide'], servings: 1, prepMinutes: 5, cookMinutes: 0,
    ingredients: [i('Flocons d’avoine', 0.5, 'tasse'), i('Yogourt grec nature', 0.5, 'tasse'), i('Lait', 0.5, 'tasse'), i('Petits fruits surgelés', 0.333, 'tasse')], steps: s('Mélanger l’avoine, le yogourt et le lait dans un pot.', 'Couvrir de petits fruits et réfrigérer toute la nuit.'), nutrition: { kcal: 340, proteinG: 21, carbsG: 50, fatG: 6, fiberG: 6, source: 'ai_estimate', precision: 'approximate' } },
  { id: 'demo-salade', title: 'Salade de pommes de terre tiède à la moutarde', category: 'side', tags: ['Recette de maman'], servings: 6, prepMinutes: 15, cookMinutes: 20,
    ingredients: [i('Petites pommes de terre', 1, 'kg'), i('Moutarde à l’ancienne', 2, 'c. à soupe'), i('Vinaigre de cidre', 2, 'c. à soupe'), i('Huile d’olive', 0.25, 'tasse'), i('Échalotes', 2, 'unité', 'hachées')], steps: s('Cuire les pommes de terre dans l’eau salée une vingtaine de minutes.', 'Fouetter la moutarde, le vinaigre et l’huile.', 'Trancher les pommes de terre tièdes et mélanger avec la vinaigrette et les échalotes.') },
  { id: 'demo-tisane', title: 'Tisane glacée de tante Rose', category: 'drink', tags: [], ingredients: [i('Tisane aux petits fruits'), i('Miel', 1, 'c. à soupe')], steps: [], source: { type: 'handwritten', name: 'Carte de tante Rose (fictive)' } },
  { id: 'demo-sauce', title: 'Sauce au yogourt et à l’aneth', category: 'side', servings: 4, prepMinutes: 5, cookMinutes: 0,
    ingredients: [i('Yogourt grec nature', 0.5, 'tasse'), i('Aneth frais', 2, 'c. à soupe', 'haché'), i('Jus de citron', 1, 'c. à soupe')], steps: t([5, 10], 'Mélanger tous les ingrédients.', 'Réfrigérer jusqu’au service.') },
];

export const demoMeals: MealFile = { proteines: [
  { recette: 'demo-poulet', sauces: ['demo-sauce'], accompagnements: ['demo-legumes', 'demo-salade'] },
  { recette: 'demo-lentilles', sauces: [], accompagnements: ['demo-salade'] },
], complets: ['demo-lentilles', 'demo-poulet'] };

export const demoRecipes = (): StoredRecipe[] => SEEDS.map((r) => ({ revision: 1, tags: [], createdAt: '2026-12-26T12:00:00.000Z', updatedAt: '2026-12-26T12:00:00.000Z', ...structuredClone(r) }));
