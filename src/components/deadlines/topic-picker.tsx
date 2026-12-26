'use client';

import { useDeferredValue, useMemo, useState } from 'react';
import { Search } from '@/components/ui/icons';
import { chosenOf, toggleSubtopic, toggleTopics, type Chosen, type Selection } from '@/lib/deadline-selection';
import type { Chapter, Subject, Subtopic, Topic } from '@/types';
import { TreeRow } from './tree-row';

const checkedFrom = (chosen: Chosen) => (chosen === 'some' ? 'mixed' as const : chosen === 'all');
const topicsOf = (subject: Subject) => subject.chapters.flatMap((chapter) => chapter.topics);
const isFinished = (topic: Topic) => topic.status === 'completed' || topic.status === 'revised';
const counted = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;

/** Enough results to choose from without filling the dialog. */
const MAX_RESULTS = 80;

/** The chapters and topics whose names match, with the subjects they are in. A matching chapter keeps all its topics. */
function search(subjects: Subject[], query: string) {
  const matches = (name: string) => name.toLocaleLowerCase().includes(query);
  let found = 0;
  const results = subjects.flatMap((subject) => {
    const chapters = subject.chapters.flatMap((chapter) => {
      if (found >= MAX_RESULTS) return [];
      const topics = matches(chapter.name) ? chapter.topics : chapter.topics.filter((topic) => matches(topic.name) || topic.subtopics?.some((sub: Subtopic) => matches(sub.name)));
      found += topics.length;
      return topics.length ? [{ ...chapter, topics }] : [];
    });
    return chapters.length ? [{ ...subject, chapters }] : [];
  });
  return { results, isCut: found >= MAX_RESULTS };
}

interface TopicPickerProps {
  subjects: Subject[];
  selection: Selection;
  onChange: (selection: Selection) => void;
}

/** Subjects that open to chapters, topics and subtopics, any of which can be chosen. */
export function TopicPicker({ subjects, selection, onChange }: TopicPickerProps) {
  const [text, setText] = useState('');
  const query = useDeferredValue(text.trim().toLocaleLowerCase());
  const isSearching = query.length >= 2;
  const { results, isCut } = useMemo(() => (isSearching ? search(subjects, query) : { results: subjects, isCut: false }), [subjects, query, isSearching]);

  const summary = (topics: Topic[]) => {
    const chosen = topics.filter((topic) => selection.has(topic.id)).length;
    return chosen ? `${chosen} of ${counted(topics.length, 'topic')} chosen` : counted(topics.length, 'topic');
  };

  const topicRow = (topic: Topic) => {
    const chosen = selection.get(topic.id);
    const subtopics: Subtopic[] = topic.subtopics ?? [];
    return (
      <li key={topic.id}>
        <TreeRow
          name={topic.name}
          checked={chosen === null || (chosen !== undefined && 'mixed')}
          onCheck={() => onChange(toggleTopics(selection, [topic]))}
          note={isFinished(topic) ? 'Already finished' : subtopics.length > 0 && counted(subtopics.length, 'subtopic')}
        >
          {subtopics.length > 0 && (
            <ul>
              {subtopics.map((sub) => (
                <li key={sub.id}>
                  <TreeRow
                    name={sub.name}
                    checked={chosen === null || Boolean(chosen?.has(sub.id))}
                    onCheck={() => onChange(toggleSubtopic(selection, topic, sub.id))}
                  />
                </li>
              ))}
            </ul>
          )}
        </TreeRow>
      </li>
    );
  };

  const chapterRow = (chapter: Chapter) => (
    <li key={chapter.id}>
      <TreeRow
        name={chapter.name}
        checked={checkedFrom(chosenOf(selection, chapter.topics))}
        onCheck={() => onChange(toggleTopics(selection, chapter.topics))}
        note={summary(chapter.topics)}
        isStartingOpen={isSearching}
      >
        <ul>{chapter.topics.map(topicRow)}</ul>
      </TreeRow>
    </li>
  );

  return (
    <div>
      <label className="search block">
        <Search aria-hidden="true" />
        <span className="sr-only">Search chapters and topics to add</span>
        <input type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder="Search chapters & topics" className="field" />
      </label>
      {results.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-soft">
          {isSearching ? `Nothing matches “${text.trim()}”.` : 'This year has no subjects yet. Add them on the Subjects page first.'}
        </p>
      ) : (
        // A new key per search, so its results start open.
        <ul key={isSearching ? query : 'all'} className="mt-2 divide-y divide-line">
          {results.map((subject) => (
            <li key={subject.id}>
              <TreeRow
                subject={subject}
                name={subject.name}
                checked={checkedFrom(chosenOf(selection, topicsOf(subject)))}
                onCheck={() => onChange(toggleTopics(selection, topicsOf(subject)))}
                note={summary(topicsOf(subject))}
                isStartingOpen={isSearching}
              >
                <ul>{subject.chapters.filter((chapter) => chapter.topics.length > 0).map(chapterRow)}</ul>
              </TreeRow>
            </li>
          ))}
        </ul>
      )}
      {isCut && <p className="field-hint">Only the first matches are shown. Keep typing to narrow them down.</p>}
    </div>
  );
}
