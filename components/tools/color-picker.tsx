"use client"

import { useState } from "react"
import { Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"

export function ColorPicker() {
  const [color, setColor] = useState("#3b82f6") // Default blue

  const handleCopy = async (val: string) => {
    await navigator.clipboard.writeText(val)
    toast("Copied to clipboard")
  }

  // Basic hex to rgb
  const hexToRgb = (hex: string) => {
    let r = 0, g = 0, b = 0;
    // 3 digits
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    }
    // 6 digits
    else if (hex.length === 7) {
      r = parseInt(hex.substring(1, 3), 16);
      g = parseInt(hex.substring(3, 5), 16);
      b = parseInt(hex.substring(5, 7), 16);
    }
    return `rgb(${r}, ${g}, ${b})`;
  }

  const rgbString = hexToRgb(color);

  return (
    <div className="flex flex-col h-full min-h-[500px] p-6 lg:p-10 bg-muted/10 items-center justify-center">
      <div className="max-w-xl w-full bg-background border rounded-xl shadow-sm overflow-hidden">
        
        {/* Color Preview */}
        <div 
          className="h-48 w-full relative transition-colors"
          style={{ backgroundColor: color }}
        />

        <div className="p-8 space-y-8">
          <div className="flex items-center gap-4">
            <Input 
              type="color" 
              value={color} 
              onChange={(e) => setColor(e.target.value)}
              className="w-16 h-16 p-1 cursor-pointer"
            />
            <div className="flex-1">
              <label className="text-sm font-medium text-muted-foreground block mb-1">Pick a color</label>
              <p className="text-sm text-muted-foreground">Click the swatch to open the color picker.</p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center gap-4">
              <div className="w-16 font-semibold text-sm">HEX</div>
              <Input value={color.toUpperCase()} readOnly className="font-mono bg-muted/50" />
              <Button variant="secondary" size="icon" onClick={() => handleCopy(color.toUpperCase())}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="w-16 font-semibold text-sm">RGB</div>
              <Input value={rgbString} readOnly className="font-mono bg-muted/50" />
              <Button variant="secondary" size="icon" onClick={() => handleCopy(rgbString)}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
