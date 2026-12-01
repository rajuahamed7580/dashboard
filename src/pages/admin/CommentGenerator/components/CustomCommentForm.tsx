import { useId, useRef, useState } from 'react';
import { MessageSquarePlus, RotateCcw, Info, AlertCircle, Star } from 'lucide-react';
import { commentService } from '../../../../services/commentService';
import { useToast } from '../../../../context/ToastContext';
import type { CommentItem, Post } from '../../../../types';

interface CustomCommentFormProps {
  posts: Post[];
  selectedPostId: string;
  onSelectPostId: (postId: string) => void;
  onCreated: (comment: CommentItem) => void;
}

interface FormErrors {
  postId?: string;
  reviewerName?: string;
  comment?: string;
  rating?: string;
}

const RATINGS = [1, 2, 3, 4, 5] as const;

export default function CustomCommentForm({
  posts,
  selectedPostId,
  onSelectPostId,
  onCreated
}: CustomCommentFormProps) {
  const { showToast } = useToast();
  const baseId = useId();

  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [reviewerStats, setReviewerStats] = useState('');
  const [approveImmediately, setApproveImmediately] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const postRef = useRef<HTMLSelectElement>(null);
  const reviewerNameRef = useRef<HTMLInputElement>(null);
  const commentRef = useRef<HTMLTextAreaElement>(null);

  const validateField = (
    field: keyof FormErrors,
    value: string | number
  ): string | undefined => {
    if (field === 'postId') {
      return String(value).trim() ? undefined : 'Please select a target post.';
    }
    if (field === 'reviewerName') {
      const trimmed = String(value).trim();
      if (!trimmed) return 'Reviewer name is required.';
      if (trimmed.length < 2) return 'Reviewer name must be at least 2 characters.';
      if (trimmed.length > 100) return 'Reviewer name must be 100 characters or fewer.';
      return undefined;
    }
    if (field === 'comment') {
      const trimmed = String(value).trim();
      if (!trimmed) return 'Comment text is required.';
      if (trimmed.length < 3) return 'Comment must be at least 3 characters.';
      if (trimmed.length > 2000) return 'Comment must be 2000 characters or fewer.';
      return undefined;
    }
    if (field === 'rating') {
      const num = Number(value);
      if (!Number.isFinite(num) || num < 1 || num > 5) {
        return 'Rating must be between 1 and 5.';
      }
      return undefined;
    }
    return undefined;
  };

  const validateAll = (): FormErrors => {
    const next: FormErrors = {};
    const postErr = validateField('postId', selectedPostId);
    if (postErr) next.postId = postErr;

    const nameErr = validateField('reviewerName', reviewerName);
    if (nameErr) next.reviewerName = nameErr;

    const ratingErr = validateField('rating', rating);
    if (ratingErr) next.rating = ratingErr;

    const commentErr = validateField('comment', comment);
    if (commentErr) next.comment = commentErr;

    return next;
  };

  const handleReset = () => {
    setReviewerName('');
    setRating(5);
    setComment('');
    setVisitDate('');
    setReviewerStats('');
    setApproveImmediately(false);
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateAll();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      if (validationErrors.postId) {
        postRef.current?.focus();
      } else if (validationErrors.reviewerName) {
        reviewerNameRef.current?.focus();
      } else if (validationErrors.comment) {
        commentRef.current?.focus();
      }
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        postId: selectedPostId,
        reviewerName: reviewerName.trim(),
        comment: comment.trim(),
        rating: Number(rating),
        ...(visitDate.trim() ? { visitDate: visitDate.trim() } : {}),
        ...(reviewerStats.trim() ? { reviewerStats: reviewerStats.trim() } : {})
      };

      const createRes = await commentService.createComment(payload);
      let createdComment = createRes.data;

      if (approveImmediately && createdComment?._id) {
        try {
          const approveRes = await commentService.approveComment(createdComment._id);
          createdComment = approveRes.data || { ...createdComment, isApproved: true };
          showToast('Custom comment created and published.');
        } catch (approveErr) {
          showToast(
            approveErr instanceof Error
              ? `Comment created as pending, but auto-approval failed: ${approveErr.message}`
              : 'Comment created as pending, but auto-approval failed.',
            'error'
          );
        }
      } else {
        showToast(createRes.message || 'Custom comment created as pending moderation.');
      }

      if (createdComment) {
        onCreated(createdComment);
      }
      handleReset();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create custom comment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const headingId = `${baseId}-heading`;
  const postId = `${baseId}-post`;
  const postErrId = `${baseId}-post-err`;
  const nameId = `${baseId}-reviewer-name`;
  const nameHelpId = `${baseId}-reviewer-name-help`;
  const nameErrId = `${baseId}-reviewer-name-err`;
  const commentId = `${baseId}-comment`;
  const commentHelpId = `${baseId}-comment-help`;
  const commentErrId = `${baseId}-comment-err`;
  const visitDateId = `${baseId}-visit-date`;
  const visitDateHelpId = `${baseId}-visit-date-help`;
  const statsId = `${baseId}-reviewer-stats`;
  const statsHelpId = `${baseId}-reviewer-stats-help`;
  const approveId = `${baseId}-approve`;

  const inputBaseClass =
    'w-full px-4 py-2.5 rounded-xl bg-slate-950 border text-sm text-white placeholder-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors';

  return (
    <form
      aria-labelledby={headingId}
      noValidate
      onSubmit={handleSubmit}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl"
    >
      <div className="space-y-1">
        <h3 id={headingId} className="text-base font-bold text-white">
          Create Custom Comment
        </h3>
        <p className="text-xs text-slate-400">
          Write and submit your own review for any post instead of generating from random templates.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Target Post */}
        <div>
          <label
            htmlFor={postId}
            className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2"
          >
            Select Target Post{' '}
            <span className="text-rose-400" aria-hidden="true">
              *
            </span>
          </label>
          <select
            ref={postRef}
            id={postId}
            name="postId"
            value={selectedPostId}
            required
            aria-invalid={Boolean(errors.postId)}
            aria-describedby={errors.postId ? postErrId : undefined}
            onChange={(e) => {
              const val = e.target.value;
              onSelectPostId(val);
              if (errors.postId) {
                setErrors((prev) => ({ ...prev, postId: validateField('postId', val) }));
              }
            }}
            onBlur={(e) => {
              const err = validateField('postId', e.target.value);
              if (err) setErrors((prev) => ({ ...prev, postId: err }));
            }}
            className={`${inputBaseClass} ${
              errors.postId ? 'border-rose-500' : 'border-slate-800 focus:border-blue-500'
            }`}
          >
            {posts.length === 0 ? (
              <option value="">No posts available</option>
            ) : (
              posts.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} (@{p.displayName})
                </option>
              ))
            )}
          </select>
          {errors.postId && (
            <p
              id={postErrId}
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-400"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.postId}</span>
            </p>
          )}
        </div>

        {/* Reviewer Name */}
        <div>
          <label
            htmlFor={nameId}
            className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2"
          >
            Reviewer Name{' '}
            <span className="text-rose-400" aria-hidden="true">
              *
            </span>
          </label>
          <input
            ref={reviewerNameRef}
            id={nameId}
            name="reviewerName"
            type="text"
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
            enterKeyHint="next"
            value={reviewerName}
            placeholder="e.g. Alex M. or metro_traveler"
            aria-invalid={Boolean(errors.reviewerName)}
            aria-describedby={errors.reviewerName ? `${nameHelpId} ${nameErrId}` : nameHelpId}
            onChange={(e) => {
              const val = e.target.value;
              setReviewerName(val);
              if (errors.reviewerName) {
                setErrors((prev) => ({
                  ...prev,
                  reviewerName: validateField('reviewerName', val)
                }));
              }
            }}
            onBlur={(e) => {
              if (e.target.value.length > 0 || errors.reviewerName) {
                setErrors((prev) => ({
                  ...prev,
                  reviewerName: validateField('reviewerName', e.target.value)
                }));
              }
            }}
            className={`${inputBaseClass} ${
              errors.reviewerName ? 'border-rose-500' : 'border-slate-800 focus:border-blue-500'
            }`}
          />
          <p id={nameHelpId} className="mt-1.5 text-xs text-slate-500">
            2–100 characters displayed as the review author.
          </p>
          {errors.reviewerName && (
            <p
              id={nameErrId}
              role="alert"
              className="mt-1 flex items-center gap-1.5 text-xs text-rose-400"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.reviewerName}</span>
            </p>
          )}
        </div>
      </div>

      {/* Rating Radio Group */}
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
          Rating (1 – 5){' '}
          <span className="text-rose-400" aria-hidden="true">
            *
          </span>
        </legend>
        <div className="flex flex-wrap gap-2.5">
          {RATINGS.map((value) => {
            const checked = rating === value;
            const radioId = `${baseId}-rating-${value}`;
            return (
              <div key={value} className="relative">
                <input
                  id={radioId}
                  type="radio"
                  name="rating"
                  value={value}
                  checked={checked}
                  onChange={() => {
                    setRating(value);
                    if (errors.rating) {
                      setErrors((prev) => ({ ...prev, rating: undefined }));
                    }
                  }}
                  className="peer sr-only"
                />
                <label
                  htmlFor={radioId}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer select-none transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-slate-900 ${
                    checked
                      ? 'bg-amber-500/15 border-amber-500/70 text-amber-300'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${
                      checked ? 'fill-amber-400 text-amber-400' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {value} {value === 1 ? 'Star' : 'Stars'}
                  </span>
                </label>
              </div>
            );
          })}
        </div>
      </fieldset>

      {/* Comment Content */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label
            htmlFor={commentId}
            className="block text-xs font-semibold text-slate-300 uppercase tracking-wider"
          >
            Comment / Review Content{' '}
            <span className="text-rose-400" aria-hidden="true">
              *
            </span>
          </label>
          <span className="text-[11px] text-slate-500 tabular-nums">
            {comment.length} / 2000
          </span>
        </div>
        <textarea
          ref={commentRef}
          id={commentId}
          name="comment"
          rows={4}
          required
          minLength={3}
          maxLength={2000}
          value={comment}
          placeholder="Write the custom review text..."
          aria-invalid={Boolean(errors.comment)}
          aria-describedby={errors.comment ? `${commentHelpId} ${commentErrId}` : commentHelpId}
          onChange={(e) => {
            const val = e.target.value;
            setComment(val);
            if (errors.comment) {
              setErrors((prev) => ({ ...prev, comment: validateField('comment', val) }));
            }
          }}
          onBlur={(e) => {
            if (e.target.value.length > 0 || errors.comment) {
              setErrors((prev) => ({
                ...prev,
                comment: validateField('comment', e.target.value)
              }));
            }
          }}
          className={`${inputBaseClass} resize-y min-h-[108px] ${
            errors.comment ? 'border-rose-500' : 'border-slate-800 focus:border-blue-500'
          }`}
        />
        <p id={commentHelpId} className="mt-1.5 text-xs text-slate-500">
          Minimum 3 characters. Written exactly as entered without template modification.
        </p>
        {errors.comment && (
          <p
            id={commentErrId}
            role="alert"
            className="mt-1 flex items-center gap-1.5 text-xs text-rose-400"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.comment}</span>
          </p>
        )}
      </div>

      {/* Optional Metadata */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor={visitDateId}
            className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2"
          >
            Visit Date <span className="text-slate-500 normal-case font-normal">(optional)</span>
          </label>
          <input
            id={visitDateId}
            name="visitDate"
            type="text"
            maxLength={100}
            enterKeyHint="next"
            value={visitDate}
            placeholder="e.g. Visit Date: April 2025"
            aria-describedby={visitDateHelpId}
            onChange={(e) => setVisitDate(e.target.value)}
            className={`${inputBaseClass} border-slate-800 focus:border-blue-500`}
          />
          <p id={visitDateHelpId} className="mt-1.5 text-xs text-slate-500">
            Leave blank to automatically use the current month and year.
          </p>
        </div>

        <div>
          <label
            htmlFor={statsId}
            className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2"
          >
            Reviewer Stats{' '}
            <span className="text-slate-500 normal-case font-normal">(optional)</span>
          </label>
          <input
            id={statsId}
            name="reviewerStats"
            type="text"
            maxLength={120}
            enterKeyHint="done"
            value={reviewerStats}
            placeholder="e.g. 12 Reviews • Joined: Oct 2024"
            aria-describedby={statsHelpId}
            onChange={(e) => setReviewerStats(e.target.value)}
            className={`${inputBaseClass} border-slate-800 focus:border-blue-500`}
          />
          <p id={statsHelpId} className="mt-1.5 text-xs text-slate-500">
            Leave blank to use default reviewer stats.
          </p>
        </div>
      </div>

      {/* Approve Immediately Toggle */}
      <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
        <input
          id={approveId}
          name="approveImmediately"
          type="checkbox"
          checked={approveImmediately}
          onChange={(e) => setApproveImmediately(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-900 accent-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />
        <label htmlFor={approveId} className="text-xs text-slate-300 cursor-pointer select-none">
          <span className="font-semibold text-white">Approve and publish immediately</span>
          <span className="block text-slate-400 mt-0.5">
            When unchecked, the custom comment stays unpublished until you approve it below or in
            the Comments queue.
          </span>
        </label>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-800">
        <div className="flex items-start gap-2 text-xs text-slate-400">
          <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Custom comments are saved with <code className="text-blue-300">isGenerated: false</code>{' '}
            and{' '}
            <code className={approveImmediately ? 'text-emerald-300' : 'text-amber-300'}>
              isApproved: {approveImmediately ? 'true' : 'false'}
            </code>
            .
          </span>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleReset}
            disabled={submitting}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Reset
          </button>

          <button
            type="submit"
            disabled={submitting || posts.length === 0}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
            {submitting ? 'Creating...' : 'Create Custom Comment'}
          </button>
        </div>
      </div>
    </form>
  );
}
