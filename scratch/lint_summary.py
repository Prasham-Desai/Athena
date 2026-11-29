"""Summarises `eslint -f json` output: totals per area, and rule counts per UI file.

Usage (from the repo root):
    npx eslint src -f json > lint.json
    python scratch/lint_summary.py lint.json
"""
import collections
import json
import sys

BACKEND_PREFIXES = (
    'src/app/api', 'src/store', 'src/db', 'src/services', 'src/kv', 'src/api', 'src/types',
    'src/lib/analytics', 'src/lib/study', 'src/lib/curriculum', 'src/hooks',
)


def main() -> None:
    data = json.load(open(sys.argv[1], encoding='utf-8'))
    by_area = collections.Counter()
    ui = collections.defaultdict(collections.Counter)
    for entry in data:
        path = entry['filePath'].replace('\\', '/')
        rel = path[path.lower().index('/src/') + 1:]
        area = 'src/app/api' if rel.startswith('src/app/api') else '/'.join(rel.split('/')[:2])
        for message in entry['messages']:
            by_area[(area, 'error' if message['severity'] == 2 else 'warning')] += 1
            if not rel.startswith(BACKEND_PREFIXES):
                ui[rel][message['ruleId']] += 1

    for key, count in sorted(by_area.items()):
        print(f'{key[0]:28} {key[1]:8} {count}')
    print('\nUI files:')
    for rel, counts in sorted(ui.items()):
        print(f'  {rel}: {dict(counts)}')


if __name__ == '__main__':
    main()
