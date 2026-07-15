"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { 
  MonitorSmartphone, 
  UploadCloud, 
  Image as ImageIcon, 
  X, 
  Download,
  Smartphone,
  Laptop,
  Tablet,
  Monitor,
  Watch
} from "lucide-react";
import { toPng } from "html-to-image";
import { toast } from "sonner";

type DeviceType = "phone" | "laptop" | "tablet" | "monitor" | "watch";

interface Device {
  id: string;
  name: string;
  type: DeviceType;
  width: number;
  height: number;
  aspectRatio: string;
  frameClasses: string;
  screenClasses: string;
  innerClasses?: string;
  icon: React.ReactNode;
}

const devices: Device[] = [
  // --- PHONES ---
  {
    id: "iphone-17-pro-max",
    name: "iPhone 17 Pro Max",
    type: "phone",
    width: 320,
    height: 650,
    aspectRatio: "9/19.5",
    frameClasses: "rounded-[3.5rem] border-[10px] border-zinc-800 bg-zinc-900 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-[2.8rem] overflow-hidden relative",
    innerClasses: "absolute top-2 inset-x-0 h-7 bg-zinc-800 rounded-full w-1/3 mx-auto z-10", // Dynamic island
    icon: <Smartphone className="w-4 h-4" />
  },
  {
    id: "iphone-17-pro",
    name: "iPhone 17 Pro",
    type: "phone",
    width: 300,
    height: 600,
    aspectRatio: "9/19.5",
    frameClasses: "rounded-[3rem] border-[8px] border-zinc-800 bg-zinc-900 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-[2.5rem] overflow-hidden relative",
    innerClasses: "absolute top-2 inset-x-0 h-6 bg-zinc-800 rounded-full w-1/3 mx-auto z-10", 
    icon: <Smartphone className="w-4 h-4" />
  },
  {
    id: "iphone-16",
    name: "iPhone 16",
    type: "phone",
    width: 290,
    height: 590,
    aspectRatio: "9/19.5",
    frameClasses: "rounded-[3rem] border-[8px] border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-900 rounded-[2.5rem] overflow-hidden relative",
    innerClasses: "absolute top-2 inset-x-0 h-6 bg-zinc-800 rounded-full w-1/3 mx-auto z-10", 
    icon: <Smartphone className="w-4 h-4" />
  },
  {
    id: "galaxy-s26-ultra",
    name: "Galaxy S26 Ultra",
    type: "phone",
    width: 310,
    height: 640,
    aspectRatio: "9/19.3",
    frameClasses: "rounded-md border-[6px] border-zinc-800 bg-zinc-900 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-sm overflow-hidden relative",
    innerClasses: "absolute top-2 left-1/2 -translate-x-1/2 h-4 w-4 bg-zinc-950 rounded-full z-10", // Hole punch
    icon: <Smartphone className="w-4 h-4" />
  },
  {
    id: "galaxy-s25",
    name: "Galaxy S25",
    type: "phone",
    width: 290,
    height: 610,
    aspectRatio: "9/19.5",
    frameClasses: "rounded-3xl border-[6px] border-zinc-800 bg-zinc-900 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-[1.25rem] overflow-hidden relative",
    innerClasses: "absolute top-2 left-1/2 -translate-x-1/2 h-4 w-4 bg-zinc-950 rounded-full z-10",
    icon: <Smartphone className="w-4 h-4" />
  },
  {
    id: "pixel-9-pro",
    name: "Pixel 9 Pro",
    type: "phone",
    width: 300,
    height: 620,
    aspectRatio: "9/19.5",
    frameClasses: "rounded-[2.5rem] border-[8px] border-zinc-400 dark:border-zinc-600 bg-zinc-300 dark:bg-zinc-700 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-900 rounded-[2rem] overflow-hidden relative",
    innerClasses: "absolute top-3 left-1/2 -translate-x-1/2 h-4 w-4 bg-zinc-950 rounded-full z-10",
    icon: <Smartphone className="w-4 h-4" />
  },
  {
    id: "oneplus-13",
    name: "OnePlus 13",
    type: "phone",
    width: 305,
    height: 635,
    aspectRatio: "9/20",
    frameClasses: "rounded-3xl border-[6px] border-zinc-900 bg-zinc-950 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-2xl overflow-hidden relative",
    innerClasses: "absolute top-2 left-4 h-4 w-4 bg-zinc-950 rounded-full z-10", // Corner punch
    icon: <Smartphone className="w-4 h-4" />
  },
  {
    id: "nothing-phone-3",
    name: "Nothing Phone (3)",
    type: "phone",
    width: 300,
    height: 620,
    aspectRatio: "9/19.5",
    frameClasses: "rounded-[2.5rem] border-[8px] border-zinc-200 bg-zinc-100 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-900 rounded-[2rem] overflow-hidden relative",
    innerClasses: "absolute top-3 left-1/2 -translate-x-1/2 h-4 w-4 bg-zinc-950 rounded-full z-10",
    icon: <Smartphone className="w-4 h-4" />
  },

  // --- TABLETS ---
  {
    id: "ipad-pro-13",
    name: "iPad Pro 13\"",
    type: "tablet",
    width: 700,
    height: 525,
    aspectRatio: "4/3",
    frameClasses: "rounded-3xl border-[12px] border-zinc-800 bg-zinc-900 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-[1.2rem] overflow-hidden relative",
    innerClasses: "absolute top-2 left-1/2 -translate-x-1/2 h-2 w-2 bg-zinc-950 rounded-full z-10",
    icon: <Tablet className="w-4 h-4" />
  },
  {
    id: "ipad-air",
    name: "iPad Air",
    type: "tablet",
    width: 600,
    height: 420,
    aspectRatio: "4/3",
    frameClasses: "rounded-2xl border-[16px] border-zinc-300 dark:border-zinc-700 bg-zinc-400 dark:bg-zinc-600 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-900 rounded-lg overflow-hidden relative",
    icon: <Tablet className="w-4 h-4" />
  },
  {
    id: "ipad-mini",
    name: "iPad mini",
    type: "tablet",
    width: 400,
    height: 600,
    aspectRatio: "3/4",
    frameClasses: "rounded-2xl border-[14px] border-zinc-800 bg-zinc-900 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-lg overflow-hidden relative",
    icon: <Tablet className="w-4 h-4" />
  },
  {
    id: "galaxy-tab-s10",
    name: "Galaxy Tab S10 Ultra",
    type: "tablet",
    width: 750,
    height: 450,
    aspectRatio: "16/10",
    frameClasses: "rounded-xl border-[10px] border-zinc-800 bg-zinc-900 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-sm overflow-hidden relative",
    innerClasses: "absolute top-0 left-1/2 -translate-x-1/2 h-4 w-12 bg-zinc-800 rounded-b-lg z-10", // Notch
    icon: <Tablet className="w-4 h-4" />
  },
  {
    id: "pixel-tablet",
    name: "Pixel Tablet",
    type: "tablet",
    width: 550,
    height: 350,
    aspectRatio: "16/10",
    frameClasses: "rounded-3xl border-[16px] border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 shadow-xl overflow-hidden relative",
    screenClasses: "w-full h-full bg-zinc-50 dark:bg-zinc-900 rounded-[1rem] overflow-hidden relative",
    icon: <Tablet className="w-4 h-4" />
  },

  // --- LAPTOPS ---
  {
    id: "macbook-pro-16",
    name: "MacBook Pro 16\"",
    type: "laptop",
    width: 900,
    height: 580,
    aspectRatio: "16/10",
    frameClasses: "rounded-t-2xl border-[8px] border-b-0 border-zinc-800 bg-zinc-900 shadow-xl overflow-visible relative before:content-[''] before:absolute before:top-0 before:left-1/2 before:-translate-x-1/2 before:w-32 before:h-4 before:bg-zinc-800 before:rounded-b-lg before:z-30",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-t-xl overflow-hidden relative",
    innerClasses: "absolute -bottom-4 -inset-x-8 h-4 bg-zinc-300 dark:bg-zinc-700 rounded-b-xl shadow-2xl z-10 flex justify-center after:content-[''] after:w-32 after:h-1 after:bg-zinc-400 after:dark:bg-zinc-600 after:rounded-b-md", // Base
    icon: <Laptop className="w-4 h-4" />
  },
  {
    id: "macbook-air-15",
    name: "MacBook Air 15\"",
    type: "laptop",
    width: 850,
    height: 550,
    aspectRatio: "16/10",
    frameClasses: "rounded-t-xl border-[6px] border-b-0 border-zinc-800 bg-zinc-900 shadow-xl overflow-visible relative before:content-[''] before:absolute before:top-0 before:left-1/2 before:-translate-x-1/2 before:w-24 before:h-3 before:bg-zinc-800 before:rounded-b-md before:z-30",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-t-lg overflow-hidden relative",
    innerClasses: "absolute -bottom-3 -inset-x-6 h-3 bg-zinc-300 dark:bg-zinc-700 rounded-b-lg shadow-2xl z-10 flex justify-center after:content-[''] after:w-24 after:h-1 after:bg-zinc-400 after:dark:bg-zinc-600 after:rounded-b-sm", // Base
    icon: <Laptop className="w-4 h-4" />
  },
  {
    id: "dell-xps-16",
    name: "Dell XPS 16",
    type: "laptop",
    width: 880,
    height: 550,
    aspectRatio: "16/10",
    frameClasses: "rounded-t-md border-[4px] border-b-0 border-zinc-800 bg-zinc-900 shadow-xl overflow-visible relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-t-sm overflow-hidden relative",
    innerClasses: "absolute -bottom-3 -inset-x-4 h-3 bg-zinc-400 dark:bg-zinc-600 rounded-b-md shadow-2xl z-10 flex justify-center before:content-[''] before:w-full before:h-0.5 before:bg-zinc-300 before:dark:bg-zinc-500",
    icon: <Laptop className="w-4 h-4" />
  },
  {
    id: "surface-laptop-6",
    name: "Surface Laptop 6",
    type: "laptop",
    width: 800,
    height: 533,
    aspectRatio: "3/2",
    frameClasses: "rounded-t-xl border-[10px] border-b-0 border-zinc-300 dark:border-zinc-700 bg-zinc-400 dark:bg-zinc-600 shadow-xl overflow-visible relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-900 rounded-t-lg overflow-hidden relative",
    innerClasses: "absolute -bottom-4 -inset-x-4 h-4 bg-zinc-200 dark:bg-zinc-500 rounded-b-xl shadow-2xl z-10 flex justify-center",
    icon: <Laptop className="w-4 h-4" />
  },

  // --- MONITORS ---
  {
    id: "studio-display",
    name: "Apple Studio Display",
    type: "monitor",
    width: 950,
    height: 535,
    aspectRatio: "16/9",
    frameClasses: "rounded-2xl border-[12px] border-zinc-800 bg-zinc-900 shadow-2xl overflow-visible relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-xl overflow-hidden",
    innerClasses: "absolute -bottom-24 left-1/2 -translate-x-1/2 w-32 h-24 bg-zinc-300 dark:bg-zinc-700 z-[-1] after:content-[''] after:absolute after:bottom-0 after:-inset-x-12 after:h-2 after:bg-zinc-400 after:dark:bg-zinc-600 after:rounded-t-md",
    icon: <Monitor className="w-4 h-4" />
  },
  {
    id: "lg-ultrafine",
    name: "LG UltraFine 5K",
    type: "monitor",
    width: 900,
    height: 500,
    aspectRatio: "16/9",
    frameClasses: "rounded-sm border-[16px] border-zinc-900 bg-zinc-950 shadow-2xl overflow-visible relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden",
    innerClasses: "absolute -bottom-28 left-1/2 -translate-x-1/2 w-16 h-28 bg-zinc-800 z-[-1] after:content-[''] after:absolute after:bottom-0 after:-inset-x-24 after:h-4 after:bg-zinc-900 after:rounded-sm",
    icon: <Monitor className="w-4 h-4" />
  },
  {
    id: "odyssey-g9",
    name: "Odyssey G9 (Ultrawide)",
    type: "monitor",
    width: 1200,
    height: 340,
    aspectRatio: "32/9",
    frameClasses: "rounded-lg border-[8px] border-zinc-800 bg-zinc-900 shadow-2xl overflow-visible relative",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-800 rounded-sm overflow-hidden",
    innerClasses: "absolute -bottom-20 left-1/2 -translate-x-1/2 w-48 h-20 bg-zinc-700 z-[-1] after:content-[''] after:absolute after:bottom-0 after:-inset-x-10 after:h-4 after:bg-zinc-600 after:rounded-t-[50%]",
    icon: <Monitor className="w-4 h-4" />
  },

  // --- WATCHES ---
  {
    id: "apple-watch-ultra",
    name: "Apple Watch Ultra",
    type: "watch",
    width: 250,
    height: 310,
    aspectRatio: "4/5",
    frameClasses: "rounded-[3rem] border-[12px] border-zinc-300 bg-zinc-400 shadow-xl overflow-visible relative z-10 before:content-[''] before:absolute before:-right-[12px] before:top-16 before:w-3 before:h-12 before:bg-orange-500 before:rounded-l-sm before:z-30 after:content-[''] after:absolute after:-right-[12px] after:top-36 after:w-1 after:h-20 after:bg-zinc-300 after:rounded-l-sm after:z-30",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-900 rounded-[2.2rem] overflow-hidden relative border-4 border-black",
    innerClasses: "absolute -top-16 -bottom-16 left-[15%] right-[15%] z-[-1] before:content-[''] before:absolute before:top-0 before:inset-x-0 before:h-24 before:bg-orange-600 before:rounded-t-xl before:border-x-4 before:border-orange-700 after:content-[''] after:absolute after:bottom-0 after:inset-x-0 after:h-24 after:bg-orange-600 after:rounded-b-xl after:border-x-4 after:border-orange-700",
    icon: <Watch className="w-4 h-4" />
  },
  {
    id: "galaxy-watch-6",
    name: "Galaxy Watch 6 Classic",
    type: "watch",
    width: 300,
    height: 300,
    aspectRatio: "1/1",
    frameClasses: "rounded-full border-[16px] border-zinc-800 bg-zinc-900 shadow-xl overflow-visible relative z-10 before:content-[''] before:absolute before:-right-[16px] before:top-16 before:w-4 before:h-12 before:bg-zinc-700 before:rounded-l-sm before:z-30 after:content-[''] after:absolute after:-right-[16px] after:bottom-16 after:w-4 after:h-12 after:bg-zinc-700 after:rounded-l-sm after:z-30",
    screenClasses: "w-full h-full bg-zinc-100 dark:bg-zinc-900 rounded-full overflow-hidden relative border-8 border-black",
    innerClasses: "absolute -top-16 -bottom-16 left-[22%] right-[22%] z-[-1] before:content-[''] before:absolute before:top-0 before:inset-x-0 before:h-24 before:bg-zinc-800 before:rounded-t-lg before:border-x-2 before:border-zinc-900 after:content-[''] after:absolute after:bottom-0 after:inset-x-0 after:h-24 after:bg-zinc-800 after:rounded-b-lg after:border-x-2 after:border-zinc-900",
    icon: <Watch className="w-4 h-4" />
  }
];

export function DeviceMockupGenerator() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<Device>(devices[0]);
  const [isExporting, setIsExporting] = useState(false);
  const [bgStyle, setBgStyle] = useState<string>("transparent");
  const [customColor, setCustomColor] = useState<string>("#444cf7");
  const [objectFit, setObjectFit] = useState<"cover" | "contain" | "fill">("cover");
  const [objectPosition, setObjectPosition] = useState<"top" | "center" | "bottom">("top");
  const [outerRatio, setOuterRatio] = useState<string>("auto");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const previewRef = useRef<HTMLDivElement>(null);

  const bgOptions = [
    { id: "transparent", name: "Transparent", class: "bg-transparent" },
    { id: "gradient-1", name: "Purple Dream", class: "bg-gradient-to-br from-purple-500 to-indigo-600" },
    { id: "gradient-2", name: "Sunset", class: "bg-gradient-to-br from-orange-400 to-rose-500" },
    { id: "gradient-3", name: "Ocean", class: "bg-gradient-to-br from-cyan-400 to-blue-500" },
    { id: "solid-1", name: "Dark", class: "bg-zinc-900" },
    { id: "solid-2", name: "Light", class: "bg-zinc-100" },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload a valid image file");
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExport = useCallback(async () => {
    if (!previewRef.current || !uploadedImage) return;

    try {
      setIsExporting(true);
      
      // We need to wait for images to load, but since we are using local blob URL, it's usually fast.
      // Small timeout to ensure DOM is settled
      await new Promise(r => setTimeout(r, 100));

      const dataUrl = await toPng(previewRef.current, {
        quality: 1,
        pixelRatio: 2,
        cacheBust: true,
        style: {
          transform: "scale(1)",
          transformOrigin: "top left",
        }
      });

      const link = document.createElement("a");
      link.download = `mockup-${selectedDevice.id}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Mockup exported successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to export mockup");
    } finally {
      setIsExporting(false);
    }
  }, [uploadedImage, selectedDevice]);

  if (!uploadedImage) {
    return (
      <div className="p-8">
        <label className="flex flex-col items-center justify-center w-full h-96 border-2 border-dashed rounded-xl cursor-pointer hover:bg-muted/50 transition-colors border-muted-foreground/25">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <UploadCloud className="w-12 h-12 mb-4 text-muted-foreground" />
            <p className="mb-2 text-xl font-semibold">Upload an image</p>
            <p className="text-sm text-muted-foreground">PNG, JPG, or WebP (max. 10MB)</p>
          </div>
          <input 
            type="file" 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileUpload}
          />
        </label>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 min-h-[600px] border-t relative">
      {/* Sidebar */}
      <div className="p-4 border-b lg:border-b-0 lg:border-r bg-muted/20 space-y-6 max-h-[800px] overflow-y-auto">
        <div className="space-y-3">
          <div className="flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur py-2 z-10">
            <h3 className="text-sm font-medium">Selected Device</h3>
            <button 
              onClick={() => setUploadedImage(null)}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Clear Image
            </button>
          </div>
          
          <div className="flex gap-2 flex-wrap  pb-2 scrollbar-hide text-xs">
            {["all", "phone", "tablet", "laptop", "monitor", "watch"].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full capitalize whitespace-nowrap transition-colors ${
                  activeCategory === cat ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80 text-muted-foreground"
                }`}
              >
                {cat === "all" ? "All" : `${cat}${cat === "watch" ? "es" : "s"}`}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {(["phone", "tablet", "laptop", "monitor", "watch"] as const).map(type => {
              if (activeCategory !== "all" && activeCategory !== type) return null;

              const categoryDevices = devices.filter(d => d.type === type);
              if (categoryDevices.length === 0) return null;
              
              return (
                <div key={type} className="space-y-2">
                  {activeCategory === "all" && (
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider pl-1">{type}s</h4>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    {categoryDevices.map((device) => (
                      <button
                        key={device.id}
                        onClick={() => setSelectedDevice(device)}
                        className={`flex flex-col items-center gap-2 p-3 text-xs rounded-lg border transition-all ${
                          selectedDevice.id === device.id 
                            ? "bg-primary text-primary-foreground border-primary" 
                            : "bg-card hover:bg-muted"
                        }`}
                      >
                        {device.icon}
                        <span className="text-center">{device.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t">
          <h3 className="text-sm font-medium">Background</h3>
          <div className="grid grid-cols-4 gap-2">
            {bgOptions.map((bg) => (
              <button
                key={bg.id}
                onClick={() => setBgStyle(bg.id)}
                className={`h-8 rounded-md border-2 transition-all ${bg.class} ${
                  bgStyle === bg.id ? "border-primary scale-105" : "border-transparent hover:scale-105"
                }`}
                title={bg.name}
              />
            ))}
            <div 
              className={`h-8 rounded-md border-2 transition-all flex items-center justify-center relative overflow-hidden ${
                bgStyle === "custom" ? "border-primary scale-105" : "border-transparent hover:scale-105"
              }`}
              style={{ backgroundColor: customColor }}
              title="Custom Color"
            >
              <input 
                type="color" 
                value={customColor} 
                onChange={(e) => {
                  setCustomColor(e.target.value);
                  setBgStyle("custom");
                }}
                className="absolute inset-0 w-[200%] h-[200%] -translate-x-1/4 -translate-y-1/4 cursor-pointer opacity-0"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t">
          <h3 className="text-sm font-medium">Canvas Ratio</h3>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { id: "auto", label: "Auto" },
              { id: "1/1", label: "1:1 (Square)" },
              { id: "16/9", label: "16:9 (Wide)" },
              { id: "16/10", label: "16:10 (Mac)" },
              { id: "4/3", label: "4:3 (Standard)" },
              { id: "9/16", label: "9:16 (Story)" },
            ].map((ratio) => (
              <button
                key={ratio.id}
                onClick={() => setOuterRatio(ratio.id)}
                className={`py-1.5 px-1 rounded-md text-center transition-colors border ${
                  outerRatio === ratio.id ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-muted border-border"
                }`}
              >
                {ratio.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t">
          <h3 className="text-sm font-medium">Image Fit</h3>
          <div className="flex bg-card border rounded-lg p-1 text-xs">
            {(["cover", "contain", "fill"] as const).map((fit) => (
              <button
                key={fit}
                onClick={() => setObjectFit(fit)}
                className={`flex-1 py-1.5 rounded-md capitalize transition-colors ${
                  objectFit === fit ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                }`}
              >
                {fit}
              </button>
            ))}
          </div>
          
          <h3 className="text-sm font-medium pt-2">Image Position</h3>
          <div className="flex bg-card border rounded-lg p-1 text-xs">
            {(["top", "center", "bottom"] as const).map((pos) => (
              <button
                key={pos}
                onClick={() => setObjectPosition(pos)}
                className={`flex-1 py-1.5 rounded-md capitalize transition-colors ${
                  objectPosition === pos ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t">
          <h3 className="text-sm font-medium">Export</h3>
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-lg font-medium disabled:opacity-50 transition-opacity"
          >
            {isExporting ? (
              "Exporting..."
            ) : (
              <>
                <Download className="w-4 h-4" /> Export as PNG
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preview Area */}
      <div 
        className="col-span-1 lg:col-span-3 bg-[#e5e5f7] dark:bg-[#1a1a2e] relative overflow-hidden flex items-center justify-center p-8 lg:p-20" 
        style={{
          backgroundImage: "radial-gradient(#444cf7 0.5px, transparent 0.5px), radial-gradient(#444cf7 0.5px, #e5e5f7 0.5px)",
          backgroundSize: "20px 20px",
          backgroundPosition: "0 0,10px 10px",
          opacity: 0.8
        }}
      >
        <style dangerouslySetInnerHTML={{__html: `
          .dark .bg-\\[\\#e5e5f7\\] {
            background-image: radial-gradient(#3a3a5a 0.5px, transparent 0.5px), radial-gradient(#3a3a5a 0.5px, #1a1a2e 0.5px) !important;
          }
        `}} />
        
        {/* The exportable native-size wrapper */}
        <div 
          ref={previewRef} 
          className={`relative flex items-center justify-center p-12 transition-colors duration-500 ease-in-out ${
            bgStyle !== "custom" ? (bgOptions.find(b => b.id === bgStyle)?.class || "bg-transparent") : ""
          }`}
          style={{ 
            width: "100%", 
            ...(outerRatio !== "auto" ? { aspectRatio: outerRatio } : {}),
            maxWidth: "1200px",
            ...(bgStyle === "custom" ? { backgroundColor: customColor } : {})
          }}
        >
          {/* Device Frame */}
          <div 
            className={`${selectedDevice.frameClasses} transition-all duration-500`}
            style={{ 
              width: "100%",
              maxWidth: `${selectedDevice.width}px`,
              aspectRatio: selectedDevice.aspectRatio
            }}
          >
            {selectedDevice.innerClasses && (
              <div className={selectedDevice.innerClasses} />
            )}
            
            <div className={selectedDevice.screenClasses}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={uploadedImage} 
                alt="Mockup preview" 
                className="w-full h-full"
                style={{ objectFit, objectPosition }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
