import { Metadata } from "next"

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About DevLoom - The Free Online Developer Tools Directory",
  description: "Learn more about DevLoom, the ultimate free online developer tools directory.",
  keywords: ["about devloom", "developer tools about", "free developer tools"],
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "About DevLoom - The Free Online Developer Tools Directory" }],
    url: "https://devloom.xyz/about",
    title: "About DevLoom - The Free Online Developer Tools Directory",
    description: "Learn more about DevLoom, the ultimate free online developer tools directory.",
  }
}

export default function AboutPage() {
  return (
    <div className="flex-1 py-12 px-4 md:px-8">
      <div className="container max-w-3xl mx-auto space-y-8 prose prose-slate dark:prose-invert">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">About</h1>
        <p className="text-xl text-muted-foreground">
          Welcome to the Developer Tools Directory!
        </p>
        <p>
          Our mission is to provide a comprehensive, fast, and free suite of online tools for developers. 
          Whether you need to format JSON, encode strings, generate passwords, or test regular expressions, 
          we aim to have a tool that fits your needs.
        </p>
        <h2>Why we built this</h2>
        <p>
          As developers, we often find ourselves needing quick access to utilities. While there are many 
          options online, they are frequently bloated with ads, require logins, or are slow to load. We 
          built this directory to be fast, responsive, and completely free to use.
        </p>
        <h2>Privacy First</h2>
        <p>
          We believe in privacy. All our tools run entirely in your browser. We do not send your inputs 
          to any server, nor do we store any of your data.
        </p>
      </div>
    </div>
  )
}
