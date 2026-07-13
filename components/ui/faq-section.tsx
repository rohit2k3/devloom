import { HelpCircle } from "lucide-react"
import React from "react"

export interface FAQItem {
  question: string
  answer: React.ReactNode
}

export function FAQSection({ items }: { items: FAQItem[] }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-6 pt-12 border-t mt-12 w-full">
      <div className="flex items-center gap-2">
        <HelpCircle className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
      </div>
      <div className="space-y-4">
        {items.map((item, index) => (
          <details key={index} className="group border border-border/40 rounded-xl bg-card/30 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between cursor-pointer p-4 font-medium text-foreground hover:bg-muted/30 transition-colors rounded-xl">
              <span>{item.question}</span>
              <span className="relative flex-shrink-0 ml-1.5 w-5 h-5">
                <svg
                  className="absolute inset-0 w-5 h-5 opacity-100 group-open:opacity-0 transition-opacity text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                <svg
                  className="absolute inset-0 w-5 h-5 opacity-0 group-open:opacity-100 transition-opacity text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                </svg>
              </span>
            </summary>
            <div className="p-4 pt-4 text-muted-foreground text-sm leading-relaxed border-t border-border/40">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </div>
  )
}
