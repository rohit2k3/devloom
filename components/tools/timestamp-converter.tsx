"use client"

import { useState } from "react"
import { Copy, Trash2, ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"

export function TimestampConverter() {
  const [timestamp, setTimestamp] = useState<string>("")
  const [dateResult, setDateResult] = useState<string>("")
  
  const [dateInput, setDateInput] = useState<string>("")
  const [timestampResult, setTimestampResult] = useState<string>("")

  // Convert timestamp to date
  const convertToDate = () => {
    if (!timestamp) return
    const ts = parseInt(timestamp)
    if (isNaN(ts)) {
      setDateResult("Invalid timestamp")
      return
    }
    // Handle both seconds and milliseconds
    const date = new Date(ts > 9999999999 ? ts : ts * 1000)
    setDateResult(date.toUTCString() + "\n" + date.toString())
  }

  // Convert date to timestamp
  const convertToTimestamp = () => {
    if (!dateInput) return
    const date = new Date(dateInput)
    if (isNaN(date.getTime())) {
      setTimestampResult("Invalid date string")
      return
    }
    setTimestampResult(`Seconds: ${Math.floor(date.getTime() / 1000)}\nMilliseconds: ${date.getTime()}`)
  }

  const handleCopy = async (text: string) => {
    if (!text || text.startsWith("Invalid")) return
    await navigator.clipboard.writeText(text)
    toast("Copied to clipboard")
  }

  return (
    <div className="flex flex-col h-full min-h-[500px] p-6 lg:p-10 space-y-8 bg-muted/10">
      <div className="max-w-3xl mx-auto w-full space-y-12">
        
        {/* Timestamp -> Date */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Timestamp to Date</h3>
          <div className="flex flex-col md:flex-row gap-4">
            <Input 
              value={timestamp}
              onChange={(e) => setTimestamp(e.target.value)}
              placeholder="Enter epoch timestamp (e.g. 1718292812)"
              className="flex-1"
            />
            <Button onClick={convertToDate}>
              Convert <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
          {dateResult && (
            <div className="bg-background border rounded-md p-4 relative font-mono text-sm whitespace-pre-wrap">
              {dateResult}
              <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => handleCopy(dateResult)}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Date -> Timestamp */}
        <div className="space-y-4 pt-8 border-t">
          <h3 className="text-lg font-medium">Date to Timestamp</h3>
          <div className="flex flex-col md:flex-row gap-4">
            <Input 
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              placeholder="Enter date string (e.g. 2024-06-13T12:00:00Z)"
              className="flex-1"
            />
            <Button onClick={convertToTimestamp}>
              Convert <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
          {timestampResult && (
            <div className="bg-background border rounded-md p-4 relative font-mono text-sm whitespace-pre-wrap">
              {timestampResult}
              <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => handleCopy(timestampResult)}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
