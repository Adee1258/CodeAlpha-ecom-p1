/**
 * components/common/StarRating.js — Display or interactive star rating
 */

import React, { useState } from 'react';

const StarRating = ({ rating = 0, max = 5, count, interactive = false, onRate, size = 'md' }) => {
  const [hovered, setHovered] = useState(0);

  const fontSize = size === 'sm' ? '14px' : size === 'lg' ? '22px' : '18px';

  return (
    <div className="stars" style={{ fontSize }} aria-label={`Rating: ${rating} out of ${max}`}>
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => {
        const filled = interactive
          ? star <= (hovered || rating)
          : star <= Math.round(rating);

        return (
          <span
            key={star}
            className={`star ${filled ? '' : 'empty'}`}
            style={{
              cursor: interactive ? 'pointer' : 'default',
              transition: 'transform 0.1s',
            }}
            onClick={() => interactive && onRate && onRate(star)}
            onMouseEnter={() => interactive && setHovered(star)}
            onMouseLeave={() => interactive && setHovered(0)}
            role={interactive ? 'button' : undefined}
            aria-label={interactive ? `Rate ${star} star${star > 1 ? 's' : ''}` : undefined}
          >
            ★
          </span>
        );
      })}
      {count !== undefined && (
        <span style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginLeft: '4px' }}>
          ({count})
        </span>
      )}
    </div>
  );
};

export default StarRating;
