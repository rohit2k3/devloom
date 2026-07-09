"use client"

import { useState, useEffect } from "react"
import { Copy, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function PasswordGenerator() {
  const [password, setPassword] = useState("")
  const [length, setLength] = useState(16)
  const [includeUppercase, setIncludeUppercase] = useState(true)
  const [includeNumbers, setIncludeNumbers] = useState(true)
  const [includeSymbols, setIncludeSymbols] = useState(true)

  const generatePassword = () => {
    const lowercase = "abcdefghijklmnopqrstuvwxyz"
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    const numbers = "0123456789"
    const symbols = "!@#$%^&*()_+~`|}{[]:;?><,./-="
    
    let chars = lowercase
    if (includeUppercase) chars += uppercase
    if (includeNumbers) chars += numbers
    if (includeSymbols) chars += symbols

    let newPassword = ""
    for (let i = 0; i < length; i++) {
      newPassword += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setPassword(newPassword)
  }

  useEffect(() => {
    generatePassword()
  }, [length, includeUppercase, includeNumbers, includeSymbols])

  const handleCopy = async () => {
    if (!password) return
    await navigator.clipboard.writeText(password)
    toast("Copied to clipboard")
  }

  return (
    <div className="flex flex-col h-full min-h-[400px] p-6 lg:p-10 bg-muted/10">
      <div className="max-w-2xl mx-auto w-full space-y-8">
        
        {/* Output */}
        <div className="bg-background border rounded-xl p-6 shadow-sm flex items-center justify-between">
          <div className="font-mono text-xl md:text-3xl select-all break-all">
            {password}
          </div>
          <Button variant="ghost" size="icon" onClick={handleCopy} className="ml-4 shrink-0">
            <Copy className="h-5 w-5" />
          </Button>
        </div>

        {/* Controls */}
        <div className="bg-background border rounded-xl p-6 shadow-sm space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between">
              <label className="font-medium text-sm">Password Length: {length}</label>
            </div>
            <input 
              type="range" 
              min="8" max="64" 
              value={length} 
              onChange={(e) => setLength(parseInt(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={includeUppercase} onChange={() => setIncludeUppercase(!includeUppercase)} className="rounded text-primary focus:ring-primary h-4 w-4" />
              <span className="text-sm font-medium">Uppercase (A-Z)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={includeNumbers} onChange={() => setIncludeNumbers(!includeNumbers)} className="rounded text-primary focus:ring-primary h-4 w-4" />
              <span className="text-sm font-medium">Numbers (0-9)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={includeSymbols} onChange={() => setIncludeSymbols(!includeSymbols)} className="rounded text-primary focus:ring-primary h-4 w-4" />
              <span className="text-sm font-medium">Symbols (!@#)</span>
            </label>
          </div>
        </div>

        <div className="flex justify-center">
          <Button size="lg" onClick={generatePassword} className="w-full sm:w-auto">
            <RefreshCw className="h-5 w-5 mr-2" />
            Generate New Password
          </Button>
        </div>

      </div>
    </div>
  )
}
