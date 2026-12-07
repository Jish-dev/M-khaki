import ReactMarkdown from "react-markdown";

import remarkGfm from "remark-gfm";

import {
  BookOpen,
  FileText,
} from "lucide-react";

// ========================================
// LESSON CONTENT
// ========================================

export default function LessonContent({
  content,
}: {
  content: string;
}) {

  if (!content.trim()) {

    return (

      <div className="py-12 text-center">

        <BookOpen
          size={40}
          strokeWidth={1.2}
          className="mx-auto mb-4 text-khaki/60"
        />

        <h3 className="font-semibold">
          Lesson Content Unavailable
        </h3>

        <p className="mt-3 font-malayalam text-xs leading-relaxed text-muted">
          ഈ പാഠത്തിന്റെ പഠനവിവരങ്ങൾ
          ഇതുവരെ ചേർത്തിട്ടില്ല.
        </p>

      </div>

    );

  }

  return (

    <article className="break-words font-malayalam text-sm leading-[2.1] text-cream/90 md:text-[15px]">

      <ReactMarkdown

        remarkPlugins={[remarkGfm]}

        skipHtml

        components={{

          h1: ({ children }) => (

            <h1 className="mb-5 mt-8 border-b border-khaki/10 pb-3 text-2xl font-bold leading-relaxed text-khaki first:mt-0">

              {children}

            </h1>

          ),

          h2: ({ children }) => (

            <h2 className="mb-4 mt-8 text-xl font-bold leading-relaxed text-khaki first:mt-0">

              {children}

            </h2>

          ),

          h3: ({ children }) => (

            <h3 className="mb-3 mt-6 text-base font-semibold leading-relaxed text-cream">

              {children}

            </h3>

          ),

          h4: ({ children }) => (

            <h4 className="mb-3 mt-5 text-sm font-semibold text-khaki">

              {children}

            </h4>

          ),

          p: ({ children }) => (

            <p className="mb-5 leading-[2.1]">

              {children}

            </p>

          ),

          strong: ({ children }) => (

            <strong className="font-bold text-khaki">

              {children}

            </strong>

          ),

          ul: ({ children }) => (

            <ul className="mb-6 list-disc space-y-3 pl-6 marker:text-khaki">

              {children}

            </ul>

          ),

          ol: ({ children }) => (

            <ol className="mb-6 list-decimal space-y-3 pl-6 marker:text-khaki">

              {children}

            </ol>

          ),

          li: ({ children }) => (

            <li className="pl-1 leading-relaxed">

              {children}

            </li>

          ),

          blockquote: ({ children }) => (

            <blockquote className="my-6 rounded-r-xl border-l-4 border-khaki bg-military/60 p-4 text-cream/90">

              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-khaki">

                <FileText size={15} />

                IMPORTANT NOTE

              </div>

              {children}

            </blockquote>

          ),

          table: ({ children }) => (

            <div className="my-6 overflow-x-auto rounded-xl border border-white/10">

              <table className="w-full border-collapse text-left text-xs">

                {children}

              </table>

            </div>

          ),

          thead: ({ children }) => (

            <thead className="bg-military text-khaki">

              {children}

            </thead>

          ),

          th: ({ children }) => (

            <th className="min-w-[100px] border border-white/5 p-3 font-semibold">

              {children}

            </th>

          ),

          td: ({ children }) => (

            <td className="border border-white/5 p-3 leading-relaxed">

              {children}

            </td>

          ),

          hr: () => (

            <hr className="my-8 border-white/10" />

          ),

          a: ({ href, children }) => (

            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-khaki underline underline-offset-4"
            >

              {children}

            </a>

          ),

          code: ({ children }) => (

            <code className="break-all rounded bg-military px-1.5 py-1 text-xs text-khaki">

              {children}

            </code>

          ),

          img: ({ alt }) => (

            <span className="block rounded-lg border border-white/5 bg-military/40 p-3 text-xs text-muted">

              {alt || "Lesson illustration"}

            </span>

          ),

        }}

      >

        {content}

      </ReactMarkdown>

    </article>

  );

}