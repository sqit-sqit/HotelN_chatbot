import ReactMarkdown from 'react-markdown';

export default function ChatBubble({ role = "user", title, children, isSummary = false, hasActionChips = false, onActionChipClick }) {
  if (role === "assistant") {
    return (
      <div className="w-full flex justify-start">
        <div className={`w-[902px] min-h-[24px] flex flex-col gap-2 text-left ${isSummary ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6' : ''}`}>
          {/* Nagłówek AI */}
          {title && (
            <p className="font-montserrat font-bold text-[16px] leading-[120%] text-gray-900">
              {title}
            </p>
          )}
          {/* Download PDF Chip - na górze */}
          {hasActionChips && (
            <div className="flex flex-wrap gap-2 mb-4">
              <button
                onClick={() => onActionChipClick?.('download-pdf')}
                className="px-4 py-2 rounded-full border border-[var(--Primary-7-main)] bg-[var(--Chip-Active)] text-gray-900 cursor-pointer hover:scale-105 transition-transform"
              >
                Download Summary as PDF
              </button>
            </div>
          )}

          {/* Tekst AI z renderowaniem Markdown */}
          <div className={`font-montserrat font-medium text-[15px] leading-[160%] tracking-[0.004em] ${isSummary ? 'text-gray-900' : 'text-gray-800'}`}>
            {typeof children === 'string' ? (
              <ReactMarkdown
                components={{
                  // Nagłówki
                  h1: ({node, ...props}) => <h1 className="text-2xl font-bold mb-3 mt-4 text-gray-900" {...props} />,
                  h2: ({node, ...props}) => <h2 className="text-xl font-bold mb-2 mt-3 text-gray-900" {...props} />,
                  h3: ({node, ...props}) => <h3 className="text-lg font-bold mb-2 mt-3 text-gray-900" {...props} />,
                  // Paragrafy
                  p: ({node, ...props}) => <p className="mb-3 leading-relaxed" {...props} />,
                  // Listy
                  ul: ({node, ...props}) => <ul className="list-disc list-inside mb-3 space-y-1 ml-2" {...props} />,
                  ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-3 space-y-1 ml-2" {...props} />,
                  li: ({node, ...props}) => <li className="ml-2" {...props} />,
                  // Pogrubienie
                  strong: ({node, ...props}) => <strong className="font-bold text-gray-900" {...props} />,
                  // Kursywa
                  em: ({node, ...props}) => <em className="italic" {...props} />,
                  // Linki
                  a: ({node, ...props}) => <a className="text-blue-600 hover:text-blue-800 underline" {...props} />,
                  // Kod inline
                  code: ({node, inline, ...props}) => 
                    inline ? (
                      <code className="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono" {...props} />
                    ) : (
                      <code className="block bg-gray-100 p-2 rounded text-sm font-mono mb-3 overflow-x-auto" {...props} />
                    ),
                  // Bloki kodu
                  pre: ({node, ...props}) => <pre className="bg-gray-100 p-3 rounded mb-3 overflow-x-auto" {...props} />,
                  // Separatory
                  hr: ({node, ...props}) => <hr className="my-4 border-gray-300" {...props} />,
                  // Cytaty
                  blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-gray-300 pl-4 italic my-3" {...props} />,
                }}
              >
                {children}
              </ReactMarkdown>
            ) : isSummary ? (
              <div className="whitespace-pre-line">
                {children}
              </div>
            ) : (
              children
            )}
          </div>

          {/* Pozostałe Chipsy - pod napisem */}
          {hasActionChips && (
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                onClick={() => onActionChipClick?.('retry-session')}
                className="px-4 py-2 rounded-full border border-[var(--Primary-7-main)] bg-[var(--Chip-Active)] text-gray-900 cursor-pointer hover:scale-105 transition-transform"
              >
                Take the Session One More Time
              </button>
              <button
                onClick={() => onActionChipClick?.('finish-session')}
                className="px-4 py-2 rounded-full border border-[var(--Primary-7-main)] bg-[var(--Chip-Active)] text-gray-900 cursor-pointer hover:scale-105 transition-transform"
              >
                Finish for Today
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // user bubble → wyrównany do prawej
  return (
    <div className="w-full flex justify-end">
      <div
        className="max-w-[550px] min-h-[64px] 
                   flex items-start gap-[10px] 
                   bg-[#FFFBEC] border border-[#FDE590] 
                   rounded-[24px] px-5 py-5 text-gray-800 text-right"
      >
        {children}
      </div>
    </div>
  );
}

