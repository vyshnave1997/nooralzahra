'use client';

import { useState } from 'react';

interface ExpandableBioProps {
  bio: string;
}

export default function ExpandableBio({ bio }: ExpandableBioProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const paragraphs = bio.split('\n\n');
  
  if (paragraphs.length <= 1) {
    return <p style={{ whiteSpace: 'pre-line' }}>{bio}</p>;
  }

  const visibleText = paragraphs.slice(0, 1).join('\n\n');
  const hiddenText = paragraphs.slice(1).join('\n\n');

  return (
    <div>
      <p style={{ whiteSpace: 'pre-line', marginBottom: 0 }}>
        {isExpanded ? bio : visibleText}
      </p>
      {!isExpanded && (
        <button 
          onClick={() => setIsExpanded(true)}
          className="btn-link id-color fw-bold mt-2 border-0 bg-transparent p-0"
          style={{ cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}
        >
          See more...
        </button>
      )}
      {isExpanded && (
        <button 
          onClick={() => setIsExpanded(false)}
          className="btn-link id-color fw-bold mt-2 border-0 bg-transparent p-0"
          style={{ cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}
        >
          See less
        </button>
      )}
    </div>
  );
}
