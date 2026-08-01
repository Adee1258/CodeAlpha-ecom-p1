/**
 * services/reviewService.js — Dummy reviews for demo mode.
 */

const DUMMY_REVIEWS = {
  'p-001': [
    { _id: 'r1', user: { name: 'Alex Johnson', avatar: { url: '' } }, rating: 5, title: 'Best headphones I have owned!', comment: 'The noise cancellation is absolutely incredible. Battery lasts all day. Worth every single penny.', createdAt: '2024-11-15', isVerifiedPurchase: true },
    { _id: 'r2', user: { name: 'Sarah M.',     avatar: { url: '' } }, rating: 4, title: 'Great sound quality',           comment: 'Really impressed with the audio quality and comfort. The case is a bit bulky but overall excellent.', createdAt: '2024-11-10', isVerifiedPurchase: true },
  ],
  'p-002': [
    { _id: 'r3', user: { name: 'Mike T.',      avatar: { url: '' } }, rating: 5, title: 'Flagship phone — worth it',    comment: 'Camera quality is unreal, titanium build feels premium. Best phone I have ever used.', createdAt: '2024-11-20', isVerifiedPurchase: true },
  ],
  'p-013': [
    { _id: 'r4', user: { name: 'Priya K.',     avatar: { url: '' } }, rating: 5, title: 'Life-changing book!',          comment: 'Applied the 1% rule to my gym routine and saw results in 3 weeks. Clear and actionable.', createdAt: '2024-10-05', isVerifiedPurchase: true },
    { _id: 'r5', user: { name: 'Tom R.',        avatar: { url: '' } }, rating: 5, title: 'Everyone should read this',   comment: 'The best book on habits I have read. Changed how I think about self-improvement.', createdAt: '2024-09-18', isVerifiedPurchase: false },
  ],
  'p-028': [
    { _id: 'r6', user: { name: 'Emma L.',      avatar: { url: '' } }, rating: 5, title: 'Visibly brighter skin!',       comment: 'After 6 weeks my dark spots are noticeably lighter. Best serum I have tried.', createdAt: '2024-11-01', isVerifiedPurchase: true },
  ],
  'p-038': [
    { _id: 'r7', user: { name: 'David C.',     avatar: { url: '' } }, rating: 5, title: 'Back pain is gone!',           comment: 'After 3 months of using this chair my back pain has completely disappeared. Lumbar support is perfect.', createdAt: '2024-10-22', isVerifiedPurchase: true },
    { _id: 'r8', user: { name: 'Lisa N.',      avatar: { url: '' } }, rating: 4, title: 'Very comfortable',             comment: 'Great ergonomics and build quality. Assembly was straightforward. Highly recommend.', createdAt: '2024-10-15', isVerifiedPurchase: true },
  ],
};

const ok = (data) => Promise.resolve({ data });

const reviewService = {
  getByProduct: (productId) => {
    const reviews = DUMMY_REVIEWS[productId] || [];
    return ok({ reviews });
  },
  create:         (productId, data) => {
    const review = { _id: `r-new-${Date.now()}`, user: { name: 'You', avatar: { url: '' } }, ...data, createdAt: new Date().toISOString(), isVerifiedPurchase: false };
    return ok({ review });
  },
  update:         () => ok({}),
  remove:         () => ok({}),
  helpful:        () => ok({}),
  getAll:         () => ok({ reviews: Object.values(DUMMY_REVIEWS).flat() }),
  toggleApproval: () => ok({}),
};

export default reviewService;
