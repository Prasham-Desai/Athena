'use client';

import { useEffect, useState, useMemo } from 'react';
import { Moon, Plus, Sparkles } from '@/components/ui/icons';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { useStoriesStore } from '@/store/stories-store';
import { StoryCard } from '@/components/stories/story-card';
import { StoryModal } from '@/components/stories/story-modal';
import { StoryPlayerBar } from '@/components/stories/story-player-bar';
import { Story } from '@/types';
import { useHydration } from '@/hooks/use-hydration';
import { CardGridLoader, PageLoader } from '@/components/ui/loading';
import { UnderlineTabs } from '@/components/ui/segmented-control';
import { Reveal } from '@/components/ui/reveal';

export default function StoriesPage() {
  const hydrated = useHydration();
  const { stories, fetchStories, loadingStories } = useStoriesStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStory, setEditingStory] = useState<Story | null>(null);

  const [activeTab, setActiveTab] = useState<'story' | 'imagination'>('story');

  const [playerActive, setPlayerActive] = useState(false);
  const [playingIndex, setPlayingIndex] = useState(0);
  const [playingAudioIndex, setPlayingAudioIndex] = useState(0);

  useEffect(() => {
    fetchStories();
  }, [fetchStories]);

  const displayedStories = useMemo(() => {
    return stories.filter(s => s.type === activeTab || (!s.type && activeTab === 'story'));
  }, [stories, activeTab]);

  // Playlist is just the displayed items that have audio
  const playlist = useMemo(() => displayedStories.filter(s => s.audios && s.audios.length > 0), [displayedStories]);

  const handleEdit = (story: Story) => {
    setEditingStory(story);
    setIsModalOpen(true);
  };

  const handlePlay = (story: Story, audioIndex: number = 0) => {
    const index = playlist.findIndex(s => s.id === story.id);
    if (index !== -1) {
      setPlayingIndex(index);
      setPlayingAudioIndex(audioIndex);
      setPlayerActive(true);
    }
  };

  const openNewModal = () => {
    setEditingStory(null);
    setIsModalOpen(true);
  };

  if (!hydrated) return <PageLoader label="Loading stories" variant="cards" />;

  // Counts for the tab labels, using the same rule as the list (untyped entries are stories).
  const hasStories = stories.length > 0;
  const imaginationCount = stories.filter(s => s.type === 'imagination').length;
  const storyCount = stories.filter(s => s.type === 'story' || !s.type).length;

  return (
    <>
      {/* Cards reveal once and are keyed by story id, so a recorder running
          inside one is never remounted; the player bar sits outside any animation. */}
      <div className="space-y-6 sm:space-y-8">
        <PageHeader
          art="stories"
          title={activeTab === 'story' ? "Sleep Stories" : "Imaginations"}
          description={
            activeTab === 'story'
              ? "Relax and drift off with audio stories tailored for winding down after studying."
              : "Let your mind wander with creative visualizations and guided imaginations."
          }
        >
          <button type="button" onClick={openNewModal} className="btn btn-primary">
            <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
            {activeTab === 'story' ? 'Add Story' : 'Add Imagination'}
          </button>
        </PageHeader>

        {/* Tabs */}
        <UnderlineTabs
          value={activeTab}
          onChange={setActiveTab}
          layoutId="stories-active-tab"
          ariaLabel="Story type"
          options={[
            { value: 'story', label: 'Stories', icon: Moon, count: hasStories ? storyCount : undefined },
            { value: 'imagination', label: 'Imaginations', icon: Sparkles, count: hasStories ? imaginationCount : undefined },
          ]}
        />

        {/* Stories Grid */}
        {loadingStories && stories.length === 0 ? (
          <CardGridLoader cards={3} className="lg:grid-cols-2 xl:grid-cols-3" />
        ) : displayedStories.length === 0 ? (
          <EmptyState
            icon={Moon}
            title={activeTab === 'story' ? 'No stories yet' : 'No imaginations yet'}
            description={
              activeTab === 'story'
                ? 'Create your first sleep story by recording your own voice or uploading an audio file.'
                : 'Create your first imagination exercise to help you relax and visualize.'
            }
            actionLabel={activeTab === 'story' ? 'Create Story' : 'Create Imagination'}
            onAction={openNewModal}
          />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {displayedStories.map((story, index) => (
              <Reveal as="li" key={story.id} delay={Math.min(index, 5) * 0.08} className="min-w-0">
                <StoryCard
                  story={story}
                  onEdit={handleEdit}
                  onPlay={handlePlay}
                  isActive={playerActive && playlist[playingIndex]?.id === story.id}
                />
              </Reveal>
            ))}
          </ul>
        )}

        {/* Stats/Info Card: a closing note under the shelf */}
        <Reveal>
          <aside className="card group flex items-start gap-4 p-5 sm:p-7" aria-labelledby="stories-rest-heading">
            <span className="orb tone-iris" aria-hidden="true">
              <Moon weight="fill" />
            </span>
            <div className="min-w-0">
              <h2 id="stories-rest-heading" className="display text-xl text-ink">Rest Your Mind</h2>
              <p className="mt-1.5 max-w-3xl text-sm text-ink-soft">
                Listening to stories can help lower your heart rate and prepare your brain for deep, restorative sleep after a long study session.
              </p>
            </div>
          </aside>
        </Reveal>
      </div>

      {/* Modals & Player */}
      <StoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingStory={editingStory}
        defaultType={activeTab}
      />

      <StoryPlayerBar
        playlist={playlist}
        isActive={playerActive}
        onClose={() => setPlayerActive(false)}
        startIndex={playingIndex}
        startAudioIndex={playingAudioIndex}
      />
    </>
  );
}
