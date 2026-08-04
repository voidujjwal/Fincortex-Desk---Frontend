'use client';

import { memo, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { cn } from '@/lib/utils';

function MarkdownImpl({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  const processed = useMemo(() => content || '', [content]);

  return (
    <div className={cn('markdown-body', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
}

export const Markdown = memo(MarkdownImpl);
