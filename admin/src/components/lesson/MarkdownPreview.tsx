import ReactMarkdown from "react-markdown";

import remarkGfm from "remark-gfm";

import {
  BookOpen,
} from "lucide-react";

interface MarkdownPreviewProps {
  content: string;
}

export default function MarkdownPreview({
  content,
}: MarkdownPreviewProps) {
  if (!content.trim()) {
    return (
      <div className="flex flex-col items-center justify-center min-h-80 p-8 text-center">

        <div className="w-16 h-16 rounded-2xl bg-military text-khaki flex items-center justify-center">

          <BookOpen size={28} />

        </div>

        <h3 className="font-heading text-2xl font-semibold mt-4">
          Nothing to preview
        </h3>

        <p className="text-xs text-muted mt-2 max-w-xs leading-relaxed">
          Start writing your Malayalam lesson
          to see the live preview here.
        </p>

      </div>
    );
  }

  return (
    <article className="lesson-markdown font-malayalam">

      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),

          img: ({ alt }) => (
            <span className="block p-4 border border-military rounded-xl text-muted text-xs">
              Image: {alt || "Lesson illustration"}
            </span>
          ),

          table: ({ children }) => (
            <div className="overflow-x-auto my-5">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>

    </article>
  );
}