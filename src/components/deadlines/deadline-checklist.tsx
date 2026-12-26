'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { subjectStyle } from '@/lib/subject-display';
import type { DeadlineNode } from '@/lib/deadline-progress';
import type { DeadlineView } from '@/lib/deadlines';
import { useDeadlinesStore } from '@/store/deadlines-store';
import { cn } from '@/lib/utils';
import { TreeRow } from './tree-row';

/** Long enough to see the tick land before the row moves away. */
const SETTLE_MS = 500;
/** In a small space, a longer list waits to be opened. */
const COMPACT_ROWS = 8;

/** The rows with the finished ones last, each moving a moment after it is ticked. */
function useDoneLast(nodes: DeadlineNode[]) {
  const doneIds = nodes.filter((node) => node.isDone).map((node) => node.id).join(' ');
  const [settledIds, setSettledIds] = useState(doneIds);
  useEffect(() => {
    const timer = setTimeout(() => setSettledIds(doneIds), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [doneIds]);

  const settled = new Set(settledIds.split(' '));
  const ordered = [...nodes].sort((a, b) => Number(settled.has(a.id)) - Number(settled.has(b.id)));
  return { ordered, order: settledIds };
}

interface LevelProps {
  nodes: DeadlineNode[];
  onToggle: (nodeId: string) => void;
  isCompact: boolean;
  label?: string;
}

function Level({ nodes, onToggle, isCompact, label }: LevelProps) {
  const { ordered, order } = useDoneLast(nodes);
  return (
    <ul aria-label={label} className={cn(nodes[0]?.kind === 'subject' && 'divide-y divide-line')}>
      {ordered.map((node) => {
        const { children } = node;
        const isOnlyOne = nodes.length === 1 && (!isCompact || children.length <= COMPACT_ROWS);
        return (
          <motion.li key={node.id} layout="position" layoutDependency={order} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <TreeRow
              name={node.name}
              checked={node.isDone || (node.isPartial && 'mixed')}
              onCheck={() => onToggle(node.id)}
              subject={node.kind === 'subject' ? node.subject : undefined}
              isDulled={node.isDone}
              isStartingOpen={isOnlyOne}
              note={children.length > 0 && (node.kind === 'topic'
                ? `${children.filter((child) => child.isDone).length} of ${children.length} subtopics done`
                : `${node.done} of ${node.total} done`)}
              extra={node.kind === 'subject' && (
                <span className="meter mt-2 block" style={subjectStyle(node.subject.color)} aria-hidden="true">
                  <span className="meter-fill meter-fill-subject block" style={{ width: `${(node.done / node.total) * 100}%` }} />
                </span>
              )}
            >
              {children.length > 0 && <Level nodes={children} onToggle={onToggle} isCompact={isCompact} />}
            </TreeRow>
          </motion.li>
        );
      })}
    </ul>
  );
}

/**
 * Everything a deadline covers, with a checkbox at every step. What is left comes first; what is
 * done gets its green tick, dulls, and moves to the bottom of its list.
 */
export function DeadlineChecklist({ view, isCompact = false }: { view: DeadlineView; isCompact?: boolean }) {
  const toggle = useDeadlinesStore((state) => state.toggle);
  if (view.total === 0) {
    return <p className="py-3 text-sm text-ink-soft">The topics in this deadline are no longer in your syllabus. Edit it to choose others.</p>;
  }
  return <Level nodes={view.tree} onToggle={(nodeId) => void toggle(view.deadline.id, nodeId)} isCompact={isCompact} label={`What is due for ${view.title}`} />;
}
