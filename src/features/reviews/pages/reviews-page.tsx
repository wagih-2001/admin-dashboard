import { useMemo, useState } from 'react';
import {
  Star,
  Search,
  MessageSquare,
  TrendingUp,
  Award,
  Loader2,
  AlertCircle,
  Package
} from 'lucide-react';

import { useReviews } from '../hooks/use-reviews';

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date(date));
}

function getInitials(firstName: string, lastName: string) {
  return `${firstName?.charAt(0) ?? ''}${lastName?.charAt(0) ?? ''}`.toUpperCase();
}

function ReviewsPage() {
  const { data: reviews = [], isLoading, isError, refetch } = useReviews();

  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');

  const filteredReviews = useMemo(() => {
    return reviews.filter(review => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        review.user?.firstName?.toLowerCase().includes(searchValue) ||
        review.user?.lastName?.toLowerCase().includes(searchValue) ||
        review.user?.email?.toLowerCase().includes(searchValue) ||
        review.product?.name?.toLowerCase().includes(searchValue) ||
        review.comment?.toLowerCase().includes(searchValue);

      const matchesRating =
        ratingFilter === 'all' || review.rating === Number(ratingFilter);

      return matchesSearch && matchesRating;
    });
  }, [reviews, search, ratingFilter]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return 0;

    return (
      reviews.reduce((total, review) => total + review.rating, 0) /
      reviews.length
    );
  }, [reviews]);

  const fiveStarReviews = reviews.filter(review => review.rating === 5).length;

  const stats = [
    {
      title: 'Total Reviews',
      value: reviews.length,
      icon: MessageSquare,
      description: 'All customer reviews'
    },
    {
      title: 'Average Rating',
      value: averageRating.toFixed(1),
      icon: Star,
      description: 'Out of 5 stars'
    },
    {
      title: '5 Star Reviews',
      value: fiveStarReviews,
      icon: Award,
      description: 'Excellent feedback'
    },
    {
      title: 'Positive Reviews',
      value: reviews.filter(review => review.rating >= 4).length,
      icon: TrendingUp,
      description: '4 and 5 star reviews'
    }
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-10 w-10 text-red-500" />
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Failed to load reviews.
        </p>
        <button
          onClick={() => refetch()}
          className="cursor-pointer rounded-lg bg-[#171C2C] px-5 py-2 text-sm text-white hover:bg-[#252d43]"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#171C2C] dark:text-slate-100">
          Reviews
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
          Monitor customer feedback and product ratings.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    {stat.title}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-[#171C2C] dark:text-slate-100">
                    {stat.value}
                  </h2>
                </div>

                <div className="rounded-lg bg-[#C49A5A]/10 p-3">
                  <Icon className="h-5 w-5 text-[#C49A5A]" />
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-400 dark:text-slate-500">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Rating Summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="font-semibold text-[#171C2C] dark:text-slate-100">
          Rating Overview
        </h2>

        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="min-w-[150px]">
            <div className="flex items-center gap-2">
              <span className="text-4xl font-bold text-[#171C2C] dark:text-slate-100">
                {averageRating.toFixed(1)}
              </span>
              <Star className="h-6 w-6 fill-[#C49A5A] text-[#C49A5A]" />
            </div>

            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
              Based on {reviews.length} reviews
            </p>
          </div>

          <div className="flex-1 space-y-2">
            {[5, 4, 3, 2, 1].map(star => {
              const count = reviews.filter(
                review => review.rating === star
              ).length;

              const percentage = reviews.length
                ? (count / reviews.length) * 100
                : 0;

              return (
                <div key={star} className="flex items-center gap-3 text-sm">
                  <span className="w-3 text-gray-600 dark:text-slate-300">
                    {star}
                  </span>

                  <Star className="h-4 w-4 fill-[#C49A5A] text-[#C49A5A]" />

                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-[#C49A5A]"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <span className="w-8 text-right text-gray-500 dark:text-slate-400">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-700">
          <div>
            <h2 className="font-semibold text-[#171C2C] dark:text-slate-100">
              Customer Reviews
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
              {filteredReviews.length} reviews found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />

              <input
                type="text"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search reviews..."
                className="h-10 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-sm outline-none transition focus:border-[#C49A5A] sm:w-64 dark:border-slate-700"
              />
            </div>

            <select
              value={ratingFilter}
              onChange={event => setRatingFilter(event.target.value)}
              className="h-10 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#C49A5A] dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="all">All Ratings</option>
              {[5, 4, 3, 2, 1].map(rating => (
                <option key={rating} value={rating}>
                  {rating} Stars
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 dark:bg-slate-800/60">
              <tr className="text-xs uppercase tracking-wider text-gray-500 dark:text-slate-400">
                <th className="px-5 py-4 font-medium">Customer</th>
                <th className="px-5 py-4 font-medium">Product</th>
                <th className="px-5 py-4 font-medium">Rating</th>
                <th className="px-5 py-4 font-medium">Comment</th>
                <th className="px-5 py-4 font-medium">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {filteredReviews.map(review => (
                <tr
                  key={review._id}
                  className="transition hover:bg-gray-50 dark:hover:bg-slate-800"
                >
                  {/* Customer */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#171C2C] text-sm font-semibold text-white">
                        {getInitials(
                          review.user.firstName,
                          review.user.lastName
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-medium text-[#171C2C] dark:text-slate-100">
                          {review.user.firstName} {review.user.lastName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                          {review.user.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Product */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {review.product.images?.[0]?.secure_url ? (
                        <img
                          src={review.product.images[0].secure_url}
                          alt={review.product.name}
                          className="h-10 w-10 rounded-lg border border-gray-100 object-cover dark:border-slate-800"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-slate-800">
                          <Package className="h-5 w-5 text-gray-400 dark:text-slate-500" />
                        </div>
                      )}

                      <div>
                        <p className="text-sm font-medium text-[#171C2C] dark:text-slate-100">
                          {review.product.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                          ${review.product.price.toLocaleString('en-US')}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Rating */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          className={`h-4 w-4 ${
                            index < review.rating
                              ? 'fill-[#C49A5A] text-[#C49A5A]'
                              : 'text-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                  </td>

                  {/* Comment */}
                  <td className="max-w-[220px] px-5 py-4">
                    <p className="truncate text-sm text-gray-600 dark:text-slate-300">
                      {review.comment}
                    </p>
                  </td>

                  {/* Date */}
                  <td className="px-5 py-4 text-sm text-gray-500 dark:text-slate-400">
                    {formatDate(review.createdAt)}
                  </td>
                </tr>
              ))}

              {filteredReviews.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center">
                    <MessageSquare className="mx-auto h-8 w-8 text-gray-300" />
                    <p className="mt-3 text-sm font-medium text-gray-600 dark:text-slate-300">
                      No reviews found
                    </p>
                    <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                      Try changing your search or rating filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ReviewsPage;
