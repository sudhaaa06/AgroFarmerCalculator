import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  HelpCircle,
  Mail,
  MessageSquareHeart,
  Send,
  Share2,
  Star,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateDisplay } from '../../utils/format';
import { submitFeedbackToCloud } from '../../utils/firebaseSync';
import { createId } from '../../utils/storage';
import { BrandLogo } from '../ui/BrandLogo';

interface SavedRating {
  stars: number;
  comment: string;
  updatedAt: string;
}

interface FeedbackItem {
  id: string;
  category: 'Feature Request' | 'Bug Report' | 'Land / Village Request' | 'General Feedback';
  message: string;
  contact: string;
  createdAt: string;
}

const RATING_KEY = 'fc_user_rating_v1';
const FEEDBACK_KEY = 'fc_feedback_history_v1';

const RATING_LABELS: Record<number, string> = {
  1: 'Needs Improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent!',
};

function loadRating(): SavedRating | null {
  try {
    const raw = window.localStorage.getItem(RATING_KEY);
    return raw ? (JSON.parse(raw) as SavedRating) : null;
  } catch {
    return null;
  }
}

function loadFeedbackHistory(): FeedbackItem[] {
  try {
    const raw = window.localStorage.getItem(FEEDBACK_KEY);
    return raw ? (JSON.parse(raw) as FeedbackItem[]) : [];
  } catch {
    return [];
  }
}

export const CommunitySupportSection: React.FC = () => {
  const { showToast, settings, cloudUid } = useApp();

  // Share state
  const [sharing, setSharing] = useState(false);

  // Rate Us state
  const [savedRating, setSavedRating] = useState<SavedRating | null>(() =>
    loadRating()
  );
  const [stars, setStars] = useState<number>(savedRating?.stars ?? 0);
  const [hoverStars, setHoverStars] = useState<number>(0);
  const [ratingComment, setRatingComment] = useState<string>(
    savedRating?.comment ?? ''
  );

  // Support & Feedback state
  const [feedbackCategory, setFeedbackCategory] =
    useState<FeedbackItem['category']>('General Feedback');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [feedbackContact, setFeedbackContact] = useState('');
  const [feedbackHistory, setFeedbackHistory] = useState<FeedbackItem[]>(() =>
    loadFeedbackHistory()
  );

  const shareUrl =
    typeof window !== 'undefined' ? window.location.origin : '';
  const shareText = `Try Farmer Calculator — All-in-One Indian Agriculture & Farm Finance App (Tractor, JCB, Tamil Nadu Satellite Land Measure, Crop Profit, EMI & SIP). Open here: ${shareUrl}`;

  const handleShareWithLogo = async () => {
    setSharing(true);
    try {
      let logoFile: File | null = null;
      try {
        const res = await fetch('/logo.jpg');
        if (res.ok) {
          const blob = await res.blob();
          logoFile = new File([blob], 'farmer-calculator-logo.jpg', {
            type: 'image/jpeg',
          });
        }
      } catch {
        logoFile = null;
      }

      if (typeof navigator !== 'undefined' && navigator.share) {
        const navWithFiles = navigator as Navigator & {
          canShare?: (data?: ShareData) => boolean;
        };

        if (logoFile && navWithFiles.canShare?.({ files: [logoFile] })) {
          await navigator.share({
            title: 'Farmer Calculator',
            text: shareText,
            url: shareUrl,
            files: [logoFile],
          });
          showToast('Shared Farmer Calculator with logo!');
          return;
        }

        await navigator.share({
          title: 'Farmer Calculator',
          text: shareText,
          url: shareUrl,
        });
        showToast('Shared Farmer Calculator!');
        return;
      }

      await navigator.clipboard.writeText(shareText);
      showToast('App invite link copied to clipboard!');
    } catch {
      try {
        await navigator.clipboard.writeText(shareText);
        showToast('App invite link copied to clipboard!');
      } catch {
        showToast('Unable to share on this browser', 'error');
      }
    } finally {
      setSharing(false);
    }
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Share message & link copied!');
    } catch {
      showToast('Copy failed', 'error');
    }
  };

  const handleSaveRating = (e: React.FormEvent) => {
    e.preventDefault();
    if (stars < 1) {
      showToast('Please tap 1 to 5 stars to rate us.', 'error');
      return;
    }
    const next: SavedRating = {
      stars,
      comment: ratingComment.trim(),
      updatedAt: new Date().toISOString(),
    };
    setSavedRating(next);
    try {
      window.localStorage.setItem(RATING_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    showToast(`Thank you for rating us ${stars}/5 stars!`);
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedMsg = feedbackMsg.trim();
    if (cleanedMsg.length < 4) {
      showToast('Please write a short feedback or support message.', 'error');
      return;
    }

    const item: FeedbackItem = {
      id: createId('fb'),
      category: feedbackCategory,
      message: cleanedMsg,
      contact: feedbackContact.trim(),
      createdAt: new Date().toISOString(),
    };

    const next = [item, ...feedbackHistory].slice(0, 15);
    setFeedbackHistory(next);
    try {
      window.localStorage.setItem(FEEDBACK_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setFeedbackMsg('');
    if (cloudUid) {
      submitFeedbackToCloud({
        ...item,
        stars: savedRating?.stars,
        uid: cloudUid,
      });
    }
    showToast('Feedback saved! Thank you for helping improve Farmer Calculator.');
  };

  const activeStars = hoverStars || stars;

  return (
    <div className="space-y-6">
      {/* 1. Share App with Logo */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <BrandLogo sizeClass="w-13 h-13" />
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span>Share App with Logo</span>
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Invite fellow farmers to use Farmer Calculator via WhatsApp, SMS, or
                other apps along with the official logo.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleShareWithLogo}
            disabled={sharing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] disabled:opacity-60 text-white text-xs sm:text-sm font-bold transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>{sharing ? 'Preparing...' : 'Share App + Logo'}</span>
          </button>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DCFCE7] hover:bg-emerald-200/80 text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs sm:text-sm font-bold transition-colors"
          >
            <span>Share on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 text-xs sm:text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <Copy className="w-4 h-4" />
            <span>Copy Link</span>
          </button>
        </div>
      </section>

      {/* 2. Rate Us */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 fill-[#EAB308] text-[#EAB308]" />
              <span>Rate Us</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              How helpful is Farmer Calculator in your daily farming work?
            </p>
          </div>
          {savedRating && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Rated {savedRating.stars}/5
            </span>
          )}
        </div>

        <form onSubmit={handleSaveRating} className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStars(value)}
                  onMouseEnter={() => setHoverStars(value)}
                  onMouseLeave={() => setHoverStars(0)}
                  className="p-1.5 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-transform active:scale-95"
                  aria-label={`Rate ${value} star${value > 1 ? 's' : ''}`}
                >
                  <Star
                    className={`w-7 h-7 ${
                      value <= activeStars
                        ? 'fill-[#EAB308] text-[#EAB308]'
                        : 'text-gray-300 dark:text-gray-600'
                    }`}
                  />
                </button>
              ))}
            </div>
            {activeStars > 0 && (
              <span className="text-sm font-bold text-amber-700 dark:text-amber-300">
                {RATING_LABELS[activeStars]}
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              placeholder="Optional: Write what you liked or want improved..."
              className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-bold shrink-0"
            >
              {savedRating ? 'Update Rating' : 'Submit Rating'}
            </button>
          </div>
        </form>
      </section>

      {/* 3. Support & Feedback */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
            <span>Support & Feedback</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Need help with a calculator, satellite village search, or want a new
            feature? Send us your feedback below.
          </p>
        </div>

        {/* Quick Support Help Box */}
        <div className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/60 border border-gray-200/80 dark:border-gray-800 p-3.5 space-y-2 text-xs text-gray-600 dark:text-gray-300">
          <p className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-[#15803D]" />
            <span>Quick Support Tips</span>
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>
              <strong>Language:</strong> Switch anytime among 10 Indian languages
              using the globe icon or Settings above.
            </li>
            <li>
              <strong>Satellite Village Search:</strong> Enter your Village Panchayat
              name or 6-digit Tamil Nadu PIN code (e.g., 613001).
            </li>
            <li>
              <strong>Data Safety:</strong> Use &ldquo;Download JSON Backup&rdquo; below
              before clearing browser data.
            </li>
          </ul>
        </div>

        <form onSubmit={handleSubmitFeedback} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Topic
              </label>
              <select
                value={feedbackCategory}
                onChange={(e) =>
                  setFeedbackCategory(
                    e.target.value as FeedbackItem['category']
                  )
                }
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
              >
                <option value="General Feedback">General Feedback</option>
                <option value="Feature Request">Feature Request</option>
                <option value="Land / Village Request">
                  Land Unit / Village Request
                </option>
                <option value="Bug Report">Support / Issue Report</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Phone or Email (Optional)
              </label>
              <input
                type="text"
                value={feedbackContact}
                onChange={(e) => setFeedbackContact(e.target.value)}
                placeholder="e.g., +91 9876543210"
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Your Feedback or Support Message *
            </label>
            <textarea
              rows={3}
              value={feedbackMsg}
              onChange={(e) => setFeedbackMsg(e.target.value)}
              placeholder="Tell us what crop, village, or feature you would like..."
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
              required
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold"
            >
              <Send className="w-4 h-4" />
              <span>Submit Feedback</span>
            </button>

            <a
              href={`mailto:support@farmercalculator.in?subject=${encodeURIComponent(
                `[Farmer Calculator] ${feedbackCategory}`
              )}&body=${encodeURIComponent(
                `${feedbackMsg || 'Hello Farmer Calculator Support,'}\n\nLanguage: ${settings.language}\nLocation: ${settings.location || 'India'}`
              )}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs sm:text-sm font-semibold"
            >
              <Mail className="w-4 h-4" />
              <span>Email Support</span>
            </a>
          </div>
        </form>

        {feedbackHistory.length > 0 && (
          <div className="pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Your Submitted Feedback ({feedbackHistory.length})
            </p>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {feedbackHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#14532D] dark:text-emerald-300">
                      {item.category}
                    </span>
                    <span className="text-gray-400">
                      {formatDateDisplay(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-200 mt-1">
                    {item.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
