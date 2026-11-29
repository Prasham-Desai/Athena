"""Compares two `eslint -f json` reports (before, after) and lists files that got worse.

Usage:  python scratch/lint_compare.py before.json after.json
"""
import json
import sys


def load(path: str) -> dict:
    data = json.load(open(path, encoding='utf-8'))
    out = {}
    for entry in data:
        file_path = entry['filePath'].replace('\\', '/')
        rel = file_path[file_path.lower().rindex('/src/') + 1:]
        errors = sum(1 for m in entry['messages'] if m['severity'] == 2)
        warnings = sum(1 for m in entry['messages'] if m['severity'] == 1)
        out[rel] = (errors, warnings)
    return out


def main() -> None:
    before, after = load(sys.argv[1]), load(sys.argv[2])
    total = lambda report: (sum(v[0] for v in report.values()), sum(v[1] for v in report.values()))
    print('before  errors/warnings:', total(before))
    print('after   errors/warnings:', total(after))
    worse = [
        (name, before.get(name, (0, 0)), counts)
        for name, counts in sorted(after.items())
        if counts[0] > before.get(name, (0, 0))[0] or counts[1] > before.get(name, (0, 0))[1]
    ]
    print('files that got worse:', len(worse))
    for name, was, now in worse:
        print(f'   {name}: {was} -> {now}')


if __name__ == '__main__':
    main()
