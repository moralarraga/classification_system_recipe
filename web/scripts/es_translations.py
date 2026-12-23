"""Helpers for the Spanish recipe text in public/es/recipes.json.

  python3 scripts/es_translations.py export START COUNT   # print English text of recipes to translate
  python3 scripts/es_translations.py merge BATCH.json       # add a translated batch
  python3 scripts/es_translations.py status                 # which recipes are still English only

A batch is a JSON list of {id, title, description, ingredients, steps, reasoning}, where
ingredients lists the Spanish text of each distinct ingredient line in the order export prints them.
public/es/recipes.json maps id -> {title, description, ingredients: {english line: spanish line}, steps, reasoning}.
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, '..', 'public')
OUT = os.path.join(PUB, 'es', 'recipes.json')


def recipes():
    rs = json.load(open(os.path.join(PUB, 'recipes.json'), encoding='utf-8'))
    rs += json.load(open(os.path.join(PUB, 'test_recipes.json'), encoding='utf-8'))
    return rs


def lines(r):
    seen = []
    for i in r.get('ingredients') or []:
        if i['raw'] not in seen:
            seen.append(i['raw'])
    return seen


def load():
    return json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}


def save(d):
    order = {r['id']: n for n, r in enumerate(recipes())}
    d = dict(sorted(d.items(), key=lambda kv: order.get(kv[0], 1e9)))
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':'))


def export(start, count):
    done = load()
    todo = [r for r in recipes() if r['id'] not in done][start:start + count]
    for r in todo:
        cr = r.get('cultural relevance') or {}
        print(json.dumps({'id': r['id'], 'title': r['title'], 'description': r.get('description'),
                          'ingredients': lines(r), 'steps': r.get('steps') or [],
                          'reasoning': cr.get('reasoning') if isinstance(cr, dict) else None}, ensure_ascii=False))


def merge(path):
    by_id = {r['id']: r for r in recipes()}
    d = load()
    for x in json.load(open(path, encoding='utf-8')):
        r = by_id[x['id']]
        en = lines(r)
        assert len(x['ingredients']) == len(en), (x['id'], 'ingredients', len(x['ingredients']), len(en))
        assert len(x['steps']) == len(r.get('steps') or []), (x['id'], 'steps')
        e = {'title': x['title'], 'ingredients': dict(zip(en, x['ingredients'])), 'steps': x['steps']}
        if x.get('description'): e['description'] = x['description']
        if x.get('reasoning'): e['reasoning'] = x['reasoning']
        d[x['id']] = e
    save(d)
    print(len(d), 'of', len(by_id), 'recipes translated')


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'export': export(int(sys.argv[2]), int(sys.argv[3]))
    elif cmd == 'merge': merge(sys.argv[2])
    else:
        d = load(); print(len(d), 'translated;', [r['id'] for r in recipes() if r['id'] not in d][:20], '...')
