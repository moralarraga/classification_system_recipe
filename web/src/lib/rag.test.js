import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recipeDocument, splitPassages, searchVectors, rankRecipes, normalize} from './rag.js';

const recipe = (id, words, extra = {}) => ({
  id, title: 'Toast', description: null,
  ingredients: [{raw: '1 slice bread'}, {raw: 'butter'}],
  steps: [Array(words).fill('w').join(' ')],
  time: {prep_min: 5, cook_min: null, total_min: 5}, servings: 1,
  'cultural relevance': {score: 0, reasoning: null}, ...extra,
});

test('recipe text matches the notebook', () => {
  assert.equal(recipeDocument(recipe('r1', 2)),
    'Toast. Ingredients: 1 slice bread; butter Steps: w w Prep time: 5 min. Total time: 5 min. Servings: 1. Cultural relevance score: 0.');
  const t = recipe('t1', 1, {'cultural relevance': {score: null, reasoning: null}});
  assert.ok(!recipeDocument(t).includes('Cultural relevance'));
});

test('passages are at most 200 words', () => {
  const rows = splitPassages([recipe('r1', 2), recipe('r2', 400)]);
  assert.deepEqual(rows.map((r) => [r.recipe_id, r.part, r.n_parts]), [['r1', 1, 1], ['r2', 1, 3], ['r2', 2, 3], ['r2', 3, 3]]);
  assert.ok(rows.every((r) => r.text.split(' ').length <= 200));
});

test('exact dot-product search ranks recipes by their best passage', () => {
  const emb = Float32Array.from([1, 0, 0, 1, 0.6, 0.8]);
  const hits = searchVectors(emb, 2, normalize([1, 0]), 3);
  assert.deepEqual(hits.map((h) => h[1]), [0, 2, 1]);
  const scores = rankRecipes(hits, [{recipe_id: 'a'}, {recipe_id: 'b'}, {recipe_id: 'a'}], 20);
  assert.deepEqual([...scores.keys()], ['a', 'b']);
});
