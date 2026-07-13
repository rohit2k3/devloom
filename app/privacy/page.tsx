import { Metadata } from "next"

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy Policy - DevLoom Free Developer Tools",
  description: "Read DevLoom's Privacy Policy. All tools run entirely in your browser — zero data is sent to any server. Your privacy is our top priority.",
  keywords: ["privacy policy", "devloom privacy", "data policy", "browser tools privacy"],
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Privacy Policy - DevLoom Free Developer Tools" }],
    url: "https://devloom.xyz/privacy",
    title: "Privacy Policy - DevLoom Free Developer Tools",
    description: "All DevLoom tools run entirely in your browser. We do not collect or store your data.",
  }
}

export default function PrivacyPolicyPage() {
  return (
    <div className="container max-w-4xl py-12 md:py-24 px-4 mx-auto">
      <div className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Privacy Policy</h1>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none space-y-6">
          <section className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">1. Information We Collect</h2>
            <p>
              We prioritize your privacy. As a suite of developer tools designed for primarily client-side operation, 
              we minimize data collection. We do not require account creation, and most tools process data locally 
              within your browser without sending it to our servers.
            </p>
            <p>
              Any usage analytics we collect are anonymized and strictly used to improve our tools and user experience.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">2. Local Storage & Cookies</h2>
            <p>
              We may use local storage (such as `localStorage` or `sessionStorage` in your browser) to save your 
              preferences, settings, or incomplete work. This data remains on your device and is not transmitted 
              to our servers. We may use essential cookies necessary for the basic functioning of the website.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">3. Third-Party Services</h2>
            <p>
              Our website may contain links to external sites or use third-party APIs for specific tools. 
              We are not responsible for the content or privacy practices of these external services. 
              Please review their respective privacy policies when using them.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">4. Changes to This Policy</h2>
            <p>
              We may update our Privacy Policy from time to time. We will notify you of any changes by posting 
              the new Privacy Policy on this page. You are advised to review this Privacy Policy periodically 
              for any changes.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">5. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us through the links provided 
              in the footer.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
