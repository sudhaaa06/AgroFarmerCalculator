import React, { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AGRI_NEWS_ARTICLES, NewsCategory } from '../../data/agriServicesData';
import { loadSavedNewsIds, saveSavedNewsIds } from '../../utils/agriStorage';

const NEWS_CATEGORIES: Array<'All' | 'Bookmarked' | NewsCategory> = [
  'All',
  'Bookmarked',
  'Schemes & Subsidies',
  'MSP & Market',
  'Tech & Machinery',
  'Crop & Monsoon',
];

export const AgriNewsView: React.FC = () => {
  const { showToast } = useApp();
  const [category, setCategory] = useState<'All' | 'Bookmarked' | NewsCategory>('All');
  const [query, setQuery] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedNewsIds());
  const [expandedId, setExpandedId] = useState<string | null>(AGRI_NEWS_ARTICLES[0].id);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      saveSavedNewsIds(next);
      showToast(exists ? 'Removed from bookmarks' : 'News bulletin bookmarked');
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AGRI_NEWS_ARTICLES.filter((a) => {
      if (category === 'Bookmarked' && !savedIds.includes(a.id)) return false;
      if (category !== 'All' && category !== 'Bookmarked' && a.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q)
      );
    });
  }, [category, query, savedIds]);

  return (
    <div className="space-y-5">
      {/* Search + Category Filter */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search schemes, PM-KISAN, subsidy, MSP, paddy..."
            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 pl-10 pr-8 py-2 text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {NEWS_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                category === c
                  ? 'bg-[#15803D] text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {c === 'Bookmarked' ? `Bookmarked (${savedIds.length})` : c}
            </button>
          ))}
        </div>
      </div>

      {/* Articles */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-8 text-center">
          <p className="font-bold text-gray-800 dark:text-gray-200">
            No matching news bulletins found
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((article) => {
            const isBookmarked = savedIds.includes(article.id);
            const isExpanded = expandedId === article.id;
            return (
              <article
                key={article.id}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full font-bold bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                        {article.category}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">
                        {article.source} • {article.dateLabel}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                      {article.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSave(article.id)}
                    className={`p-2 rounded-xl border transition-colors shrink-0 ${
                      isBookmarked
                        ? 'bg-[#DCFCE7] border-[#15803D]/30 text-[#15803D] dark:bg-emerald-950 dark:text-emerald-300'
                        : 'border-gray-200 dark:border-gray-700 text-gray-400 hover:text-gray-600'
                    }`}
                    title={isBookmarked ? 'Remove bookmark' : 'Bookmark bulletin'}
                  >
                    <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  {article.summary}
                </p>

                {isExpanded && (
                  <div className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/70 border border-gray-100 dark:border-gray-800 p-3.5 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#15803D] dark:text-emerald-400">
                      Action Checklist for Farmers
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-gray-700 dark:text-gray-200 list-disc pl-5">
                      {article.keyTakeaways.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : article.id)}
                    className="text-xs font-bold text-[#15803D] dark:text-emerald-400 hover:underline"
                  >
                    {isExpanded ? 'Hide checklist' : 'Read farmer checklist'}
                  </button>
                  <a
                    href={article.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400 hover:underline"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
