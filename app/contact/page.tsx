import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with DevLoom to suggest new tools, report bugs, or just say hello.",
  keywords: ["contact devloom", "developer tools contact", "suggest a tool", "report a bug"],
  openGraph: {
    title: "Contact - DevLoom",
    description: "Get in touch with DevLoom to suggest new tools, report bugs, or just say hello.",
    url: "https://devloom.xyz/contact",
  },
  alternates: {
    canonical: '/contact',
  },
}

export default function ContactPage() {
  return (
    <div className="flex-1 py-12 px-4 md:px-8">
      <div className="container max-w-3xl mx-auto space-y-8 prose prose-slate dark:prose-invert">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Contact Us</h1>
        <p className="text-xl text-muted-foreground">
          We'd love to hear from you.
        </p>
        <p>
          Whether you have a suggestion for a new tool, found a bug, or just want to say hello, 
          you can reach out to us at:
        </p>
        <p>
          <strong>Email:</strong> <a href="mailto:support@devtools.xyz">support@devtools.xyz</a>
        </p>
        <p>
          Or connect with us on GitHub and X (Twitter). We are always looking for contributors to help 
          expand our collection of open-source developer tools.
        </p>
      </div>
    </div>
  )
}
