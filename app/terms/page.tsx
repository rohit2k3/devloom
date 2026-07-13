import { Metadata } from "next"

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms of Service - DevLoom Free Developer Tools",
  description: "Read DevLoom's Terms and Conditions. Free developer tools with no logins required. Learn about acceptable use, disclaimer, and your rights.",
  keywords: ["terms and conditions", "devloom terms", "terms of service", "acceptable use policy"],
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Terms of Service - DevLoom Free Developer Tools" }],
    url: "https://devloom.xyz/terms",
    title: "Terms of Service - DevLoom Free Developer Tools",
    description: "DevLoom's terms of service for using our free online developer tools.",
  }
}

export default function TermsAndConditionsPage() {
  return (
    <div className="container max-w-4xl py-12 md:py-24 px-4 mx-auto">
      <div className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Terms & Conditions</h1>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none space-y-6">
          <section className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">1. Acceptance of Terms</h2>
            <p>
              By accessing and using DevTools, you accept and agree to be bound by the terms and provision of this agreement. 
              If you do not agree to abide by the above, please do not use this service.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">2. Use License</h2>
            <p>
              Permission is granted to temporarily use the tools provided on DevTools for personal, non-commercial, 
              or commercial exploratory purposes. This is the grant of a license, not a transfer of title.
            </p>
            <p>
              Under this license you may not:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Attempt to decompile or reverse engineer any software contained on the website;</li>
              <li>Remove any copyright or other proprietary notations from the materials;</li>
              <li>Transfer the materials to another person or "mirror" the materials on any other server.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">3. Disclaimer</h2>
            <p>
              The materials on DevTools are provided on an 'as is' basis. We make no warranties, expressed or implied, 
              and hereby disclaim and negate all other warranties including, without limitation, implied warranties or 
              conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual 
              property or other violation of rights.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">4. Limitations</h2>
            <p>
              In no event shall DevTools or its suppliers be liable for any damages (including, without limitation, 
              damages for loss of data or profit, or due to business interruption) arising out of the use or inability 
              to use the materials on our website, even if we have been notified orally or in writing of the 
              possibility of such damage.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">5. Accuracy of Materials</h2>
            <p>
              The materials appearing on DevTools could include technical, typographical, or photographic errors. 
              We do not warrant that any of the materials on its website are accurate, complete or current. We may make 
              changes to the materials contained on its website at any time without notice.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
