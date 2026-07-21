import Link from "next/link"
import { Mail } from "lucide-react"

export function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="border-t bg-muted/10 pt-16 pb-8 mt-auto">
      <div className="container px-4 md:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-12">
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="font-bold text-2xl tracking-tight text-primary">DevLoom</Link>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              Fast, simple, and powerful online tools for developers. Free utilities for JSON, encoding, text manipulation, code generation, and more. 100% free and privacy-focused.
            </p>
            <div className="flex items-center space-x-4 pt-4">
              <a href="https://github.com/" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition-colors" aria-label="GitHub">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.24c3-.34 6-1.53 6-6.76a5.2 5.2 0 0 0-1.36-3.7 5.2 5.2 0 0 0-.1-3.6s-1.13-.36-3.7 1.36a12.8 12.8 0 0 0-6.8 0C6.13 2.36 5 2.72 5 2.72a5.2 5.2 0 0 0-.1 3.6A5.2 5.2 0 0 0 3.54 10c0 5.2 3 6.42 6 6.76a4.8 4.8 0 0 0-1 3.24v4"></path></svg>
              </a>
              <a href="https://x.com/" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Twitter">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
              </a>
              <a href="mailto:support@devloom.xyz" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Email Support">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Company</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
              <li><a href="mailto:support@devloom.xyz" className="hover:text-primary transition-colors">Support</a></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Legal & Trust</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-border/40 text-sm text-muted-foreground">
          <p>© {currentYear} DevLoom. All rights reserved.</p>
          <p>
            Developed with dedication by{" "}
            <a href="https://devloom.xyz" target="_blank" rel="noreferrer" className="font-medium text-foreground hover:text-primary transition-colors">
              Rohit Sharma
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
