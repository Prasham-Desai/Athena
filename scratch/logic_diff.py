"""
Behaviour-preservation check for the redesign.

For every changed source file, compares the committed version (HEAD) with the
working tree and reports logic that disappeared:
  * calls to functions/methods that were called before and are no longer called
  * JSX event handler props (onClick, onChange, onSubmit, ...) whose count dropped
  * hooks (useEffect, useMemo, useCallback, useState, useRef) whose count dropped

Presentation-only identifiers (cn, motion helpers, icon components) are ignored.
Run from the repo root:  python scratch/logic_diff.py [path-prefix ...]
"""
import os
import re
import subprocess
import sys
from collections import Counter

IGNORE_CALLS = {
    'cn', 'clsx', 'twMerge', 'map', 'filter', 'slice', 'join', 'String', 'Number', 'Math', 'round', 'min', 'max',
    'floor', 'ceil', 'abs', 'padStart', 'toFixed', 'toString', 'trim', 'includes', 'startsWith', 'endsWith',
    'replace', 'split', 'concat', 'push', 'from', 'keys', 'values', 'entries', 'forEach', 'some', 'every', 'find',
    'findIndex', 'reduce', 'sort', 'localeCompare', 'toLowerCase', 'toUpperCase', 'toLocaleDateString',
    'toLocaleTimeString', 'toLocaleString', 'format', 'if', 'for', 'while', 'switch', 'return', 'function', 'catch',
    'typeof', 'await', 'new', 'Boolean', 'Array', 'Object', 'Date', 'parseInt', 'parseFloat', 'isNaN', 'Set', 'Map',
    'rgba', 'hsl', 'var', 'calc', 'rotate', 'translate', 'scale', 'url', 'linear', 'radial', 'gradient',
}
HOOKS = ['useEffect', 'useMemo', 'useCallback', 'useState', 'useRef', 'useLayoutEffect']
HANDLERS = re.compile(r'\b(on[A-Z][A-Za-z]+)=')
CALLS = re.compile(r'\b([A-Za-z_$][\w$]*)\s*\(')
STRINGS = re.compile(r'"(?:[^"\\\n]|\\.)*"|\'(?:[^\'\\\n]|\\.)*\'|`(?:[^`\\]|\\.)*`', re.S)


def strip_strings(src: str) -> str:
    # class names and copy live in strings; drop them so only code is compared
    return STRINGS.sub('""', src)


def analyse(src: str):
    code = strip_strings(src)
    calls = Counter(m.group(1) for m in CALLS.finditer(code) if m.group(1) not in IGNORE_CALLS)
    handlers = Counter(m.group(1) for m in HANDLERS.finditer(code))
    hooks = Counter({h: len(re.findall(r'\b' + h + r'\s*\(', code)) for h in HOOKS})
    return calls, handlers, hooks


def git(*args: str) -> str:
    return subprocess.run(['git', *args], capture_output=True, text=True, encoding='utf-8', errors='replace').stdout


def main():
    prefixes = sys.argv[1:] or ['src/']
    # LOGIC_DIFF_BASE=<commit> compares against that commit instead of HEAD
    # (the redesign itself is committed now; its baseline is the commit before it).
    base = os.environ.get('LOGIC_DIFF_BASE', 'HEAD')
    if base == 'HEAD':
        changed = [line[3:].strip().strip('"') for line in git('status', '--short').splitlines() if line[:2].strip() in ('M', 'MM', 'AM')]
    else:
        changed = [line.strip().strip('"') for line in git('-c', 'core.quotepath=off', 'diff', '--name-only', '--diff-filter=M', base).splitlines()]
    changed = [p for p in changed if p.endswith(('.tsx', '.ts')) and any(p.startswith(pre) for pre in prefixes)]
    total = 0
    for path in sorted(changed):
        before = git('show', f'{base}:{path}')
        if not before:
            continue
        try:
            after = open(path, encoding='utf-8').read()
        except OSError:
            continue
        b_calls, b_handlers, b_hooks = analyse(before)
        a_calls, a_handlers, a_hooks = analyse(after)

        findings = []
        for name, count in sorted(b_calls.items()):
            # only report lower-case-initial names (functions / actions), not components or constructors
            if name[0].isupper():
                continue
            if a_calls.get(name, 0) == 0:
                findings.append(f'call removed: {name}() (was {count})')
        for name, count in sorted(b_handlers.items()):
            if a_handlers.get(name, 0) < count:
                findings.append(f'handler prop {name}: {count} -> {a_handlers.get(name, 0)}')
        for name in HOOKS:
            if a_hooks[name] < b_hooks[name]:
                findings.append(f'hook {name}: {b_hooks[name]} -> {a_hooks[name]}')
        if findings:
            total += len(findings)
            print(f'\n{path}')
            for item in findings:
                print('   ', item)
    print(f'\n{len(changed)} files compared, {total} findings')


if __name__ == '__main__':
    main()
