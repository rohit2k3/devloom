"use client"

import { useState, useRef } from "react"
import {
  Play, RotateCcw, Copy, Terminal,
  Clock, CheckCircle2, XCircle, Loader2, Camera
} from "lucide-react"
import { toast } from "sonner"
import { toPng } from "html-to-image"

// ─── Language Definitions ────────────────────────────────────────────────────

export interface Language {
  id: string
  name: string
  pistonLanguage: string
  pistonVersion: string
  extension: string
  color: string
  defaultCode: string
}

export const LANGUAGES: Language[] = [
  // ── Web / Scripting ──────────────────────────────────────────────────────
  {
    id: "javascript",
    name: "JavaScript",
    pistonLanguage: "javascript",
    pistonVersion: "20.11.1",
    extension: "js",
    color: "#f7df1e",
    defaultCode: `// JavaScript Playground
const greet = (name) => \`Hello, \${name}! 👋\`;
console.log(greet("World"));

const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(n => n * 2);
console.log("Doubled:", doubled);
console.log("Sum:", numbers.reduce((a, b) => a + b, 0));`,
  },
  {
    id: "typescript",
    name: "TypeScript",
    pistonLanguage: "typescript",
    pistonVersion: "5.0.3",
    extension: "ts",
    color: "#3178c6",
    defaultCode: `// TypeScript Playground
interface User {
  name: string;
  age: number;
  role: "admin" | "user";
}

function greetUser(user: User): string {
  return \`Hello, \${user.name}! You are \${user.age} years old.\`;
}

const user: User = { name: "Alice", age: 30, role: "admin" };
console.log(greetUser(user));

function first<T>(arr: T[]): T | undefined { return arr[0]; }
console.log(first([10, 20, 30]));`,
  },
  {
    id: "python",
    name: "Python",
    pistonLanguage: "python",
    pistonVersion: "3.12.0",
    extension: "py",
    color: "#3572A5",
    defaultCode: `# Python Playground
def greet(name: str) -> str:
    return f"Hello, {name}! 👋"

print(greet("World"))

numbers = [1, 2, 3, 4, 5]
squares = [n ** 2 for n in numbers]
print("Squares:", squares)

class Counter:
    def __init__(self): self.count = 0
    def increment(self): self.count += 1; return self
    def value(self): return self.count

c = Counter().increment().increment().increment()
print("Counter:", c.value())`,
  },
  {
    id: "php",
    name: "PHP",
    pistonLanguage: "php",
    pistonVersion: "8.2.3",
    extension: "php",
    color: "#4F5D95",
    defaultCode: `<?php
function greet(string $name): string { return "Hello, $name! 👋"; }
function factorial(int $n): int { return $n <= 1 ? 1 : $n * factorial($n - 1); }

echo greet("World") . "\\n";

$numbers = [1, 2, 3, 4, 5];
echo "Sum: " . array_sum($numbers) . "\\n";
echo "Doubled: " . implode(", ", array_map(fn($n) => $n * 2, $numbers)) . "\\n";
echo "5! = " . factorial(5) . "\\n";`,
  },
  {
    id: "ruby",
    name: "Ruby",
    pistonLanguage: "ruby",
    pistonVersion: "3.0.1",
    extension: "rb",
    color: "#701516",
    defaultCode: `# Ruby Playground
def greet(name) = "Hello, #{name}! 👋"
def factorial(n) = n <= 1 ? 1 : n * factorial(n - 1)

puts greet("World")

numbers = [1, 2, 3, 4, 5]
puts "Sum: #{numbers.sum}"
puts "Doubled: #{numbers.map { |n| n * 2 }.inspect}"
puts "5! = #{factorial(5)}"`,
  },
  {
    id: "perl",
    name: "Perl",
    pistonLanguage: "perl",
    pistonVersion: "5.36.0",
    extension: "pl",
    color: "#0298c3",
    defaultCode: `#!/usr/bin/perl
use strict;
use warnings;

sub greet { my ($name) = @_; return "Hello, $name! 👋"; }

print greet("World") . "\\n";

my @numbers = (1, 2, 3, 4, 5);
my $sum = 0;
$sum += $_ for @numbers;
print "Sum: $sum\\n";

my @doubled = map { $_ * 2 } @numbers;
print "Doubled: @doubled\\n";`,
  },
  {
    id: "bash",
    name: "Bash",
    pistonLanguage: "bash",
    pistonVersion: "5.2.0",
    extension: "sh",
    color: "#89e051",
    defaultCode: `#!/bin/bash
echo "Hello, World! 👋"

NUMBERS=(1 2 3 4 5)
SUM=0
for N in "\${NUMBERS[@]}"; do SUM=$((SUM + N)); done
echo "Sum: $SUM"

for i in {1..5}; do echo "  $i"; done

GREETING="Hello World"
echo "Uppercase: \${GREETING^^}"`,
  },

  // ── JVM / Compiled ───────────────────────────────────────────────────────
  {
    id: "java",
    name: "Java",
    pistonLanguage: "java",
    pistonVersion: "15.0.2",
    extension: "java",
    color: "#b07219",
    defaultCode: `public class Main {
    static String greet(String name) { return "Hello, " + name + "! 👋"; }
    static int factorial(int n) { return n <= 1 ? 1 : n * factorial(n - 1); }

    public static void main(String[] args) {
        System.out.println(greet("World"));
        int[] numbers = {1, 2, 3, 4, 5};
        int sum = 0;
        for (int n : numbers) sum += n;
        System.out.println("Sum: " + sum);
        System.out.println("5! = " + factorial(5));
    }
}`,
  },
  {
    id: "kotlin",
    name: "Kotlin",
    pistonLanguage: "kotlin",
    pistonVersion: "1.8.20",
    extension: "kt",
    color: "#A97BFF",
    defaultCode: `fun greet(name: String) = "Hello, \$name! 👋"
fun factorial(n: Int): Int = if (n <= 1) 1 else n * factorial(n - 1)

data class Person(val name: String, val age: Int)

fun main() {
    println(greet("World"))
    val numbers = listOf(1, 2, 3, 4, 5)
    println("Sum: \${numbers.sum()}")
    println("Doubled: \${numbers.map { it * 2 }}")
    println("5! = \${factorial(5)}")
    println(Person("Alice", 30))
}`,
  },
  {
    id: "scala",
    name: "Scala",
    pistonLanguage: "scala",
    pistonVersion: "3.2.2",
    extension: "sc",
    color: "#c22d40",
    defaultCode: `object Main extends App {
  def greet(name: String) = s"Hello, $name! 👋"
  def factorial(n: Int): Int = if (n <= 1) 1 else n * factorial(n - 1)

  println(greet("World"))
  val numbers = List(1, 2, 3, 4, 5)
  println(s"Sum: \${numbers.sum}")
  println(s"Doubled: \${numbers.map(_ * 2)}")
  println(s"5! = \${factorial(5)}")
}`,
  },

  // ── Systems Languages ─────────────────────────────────────────────────────
  {
    id: "cpp",
    name: "C++",
    pistonLanguage: "c++",
    pistonVersion: "10.2.0",
    extension: "cpp",
    color: "#f34b7d",
    defaultCode: `#include <iostream>
#include <vector>
#include <numeric>
#include <string>

std::string greet(const std::string& name) { return "Hello, " + name + "! 👋"; }
int factorial(int n) { return n <= 1 ? 1 : n * factorial(n - 1); }

int main() {
    std::cout << greet("World") << std::endl;
    std::vector<int> numbers = {1, 2, 3, 4, 5};
    int sum = std::accumulate(numbers.begin(), numbers.end(), 0);
    std::cout << "Sum: " << sum << std::endl;
    std::cout << "5! = " << factorial(5) << std::endl;
    return 0;
}`,
  },
  {
    id: "c",
    name: "C",
    pistonLanguage: "c",
    pistonVersion: "10.2.0",
    extension: "c",
    color: "#555555",
    defaultCode: `#include <stdio.h>

int factorial(int n) { return n <= 1 ? 1 : n * factorial(n - 1); }

int main() {
    printf("Hello, World! 👋\\n");
    int numbers[] = {1, 2, 3, 4, 5};
    int sum = 0, len = sizeof(numbers) / sizeof(numbers[0]);
    for (int i = 0; i < len; i++) sum += numbers[i];
    printf("Sum: %d\\n", sum);
    printf("5! = %d\\n", factorial(5));
    return 0;
}`,
  },
  {
    id: "rust",
    name: "Rust",
    pistonLanguage: "rust",
    pistonVersion: "1.68.2",
    extension: "rs",
    color: "#dea584",
    defaultCode: `fn greet(name: &str) -> String { format!("Hello, {}! 👋", name) }
fn factorial(n: u64) -> u64 { if n <= 1 { 1 } else { n * factorial(n - 1) } }

fn main() {
    println!("{}", greet("World"));
    let numbers: Vec<i32> = vec![1, 2, 3, 4, 5];
    let sum: i32 = numbers.iter().sum();
    println!("Sum: {}", sum);
    let doubled: Vec<i32> = numbers.iter().map(|&x| x * 2).collect();
    println!("Doubled: {:?}", doubled);
    println!("5! = {}", factorial(5));
}`,
  },
  {
    id: "go",
    name: "Go",
    pistonLanguage: "go",
    pistonVersion: "1.16.2",
    extension: "go",
    color: "#00ADD8",
    defaultCode: `package main

import ("fmt"; "strings")

func greet(name string) string { return fmt.Sprintf("Hello, %s! 👋", name) }
func factorial(n int) int { if n <= 1 { return 1 }; return n * factorial(n-1) }

func main() {
    fmt.Println(greet("World"))
    numbers := []int{1, 2, 3, 4, 5}
    sum := 0
    for _, n := range numbers { sum += n }
    fmt.Printf("Sum: %d\\n", sum)
    fmt.Printf("5! = %d\\n", factorial(5))
    fmt.Println(strings.Join([]string{"go", "is", "awesome"}, " "))
}`,
  },
  {
    id: "swift",
    name: "Swift",
    pistonLanguage: "swift",
    pistonVersion: "5.3.3",
    extension: "swift",
    color: "#F05138",
    defaultCode: `func greet(_ name: String) -> String { "Hello, \\(name)! 👋" }
func factorial(_ n: Int) -> Int { n <= 1 ? 1 : n * factorial(n - 1) }

print(greet("World"))

let numbers = [1, 2, 3, 4, 5]
print("Sum: \\(numbers.reduce(0, +))")
print("Doubled: \\(numbers.map { $0 * 2 })")
print("5! = \\(factorial(5))")`,
  },
  {
    id: "dart",
    name: "Dart",
    pistonLanguage: "dart",
    pistonVersion: "3.0.1",
    extension: "dart",
    color: "#00B4AB",
    defaultCode: `String greet(String name) => 'Hello, \$name! 👋';
int factorial(int n) => n <= 1 ? 1 : n * factorial(n - 1);

void main() {
  print(greet('World'));
  final numbers = [1, 2, 3, 4, 5];
  print('Sum: \${numbers.reduce((a, b) => a + b)}');
  print('Doubled: \${numbers.map((n) => n * 2).toList()}');
  print('5! = \${factorial(5)}');
}`,
  },

  // ── Scientific / Academic ─────────────────────────────────────────────────
  {
    id: "julia",
    name: "Julia",
    pistonLanguage: "julia",
    pistonVersion: "1.8.5",
    extension: "jl",
    color: "#a270ba",
    defaultCode: `greet(name) = "Hello, $name! 👋"
factorial(n) = n <= 1 ? 1 : n * factorial(n - 1)

println(greet("World"))
numbers = [1, 2, 3, 4, 5]
println("Sum: ", sum(numbers))
println("Doubled: ", map(x -> x * 2, numbers))
println("5! = ", factorial(5))
println("Squares: ", [x^2 for x in 1:5])`,
  },
  {
    id: "rscript",
    name: "R",
    pistonLanguage: "rscript",
    pistonVersion: "4.1.1",
    extension: "r",
    color: "#198CE7",
    defaultCode: `greet <- function(name) paste0("Hello, ", name, "! 👋")
factorial_r <- function(n) if (n <= 1) 1 else n * factorial_r(n - 1)

cat(greet("World"), "\\n")
numbers <- c(1, 2, 3, 4, 5)
cat("Sum:", sum(numbers), "\\n")
cat("Doubled:", numbers * 2, "\\n")
cat("5! =", factorial_r(5), "\\n")
cat("Squares:", numbers^2, "\\n")`,
  },
  {
    id: "fortran",
    name: "Fortran",
    pistonLanguage: "fortran",
    pistonVersion: "10.2.0",
    extension: "f90",
    color: "#4d41b1",
    defaultCode: `program main
    implicit none
    integer :: i, sum_val
    integer, dimension(5) :: numbers = [1, 2, 3, 4, 5]

    print *, "Hello, World! 👋"
    sum_val = 0
    do i = 1, 5
        sum_val = sum_val + numbers(i)
    end do
    print *, "Sum:", sum_val
    print *, "5! =", factorial(5)

contains
    recursive function factorial(n) result(res)
        integer, intent(in) :: n
        integer :: res
        if (n <= 1) then; res = 1
        else; res = n * factorial(n - 1); end if
    end function
end program main`,
  },

  // ── Other ─────────────────────────────────────────────────────────────────
  {
    id: "lua",
    name: "Lua",
    pistonLanguage: "lua",
    pistonVersion: "5.4.4",
    extension: "lua",
    color: "#000080",
    defaultCode: `function greet(name) return "Hello, " .. name .. "! 👋" end
function factorial(n) return n <= 1 and 1 or n * factorial(n - 1) end

print(greet("World"))

local numbers = {1, 2, 3, 4, 5}
local sum = 0
for _, n in ipairs(numbers) do sum = sum + n end
print("Sum: " .. sum)
print("5! = " .. factorial(5))`,
  },
  {
    id: "d",
    name: "D",
    pistonLanguage: "d",
    pistonVersion: "10.2.0",
    extension: "d",
    color: "#ba595e",
    defaultCode: `import std.stdio;
import std.algorithm;
import std.range;
import std.format;

string greet(string name) { return format("Hello, %s! 👋", name); }
int factorial(int n) { return n <= 1 ? 1 : n * factorial(n - 1); }

void main() {
    writeln(greet("World"));
    auto numbers = [1, 2, 3, 4, 5];
    writeln("Sum: ", numbers.sum);
    writeln("Doubled: ", numbers.map!(n => n * 2).array);
    writeln("5! = ", factorial(5));
}`,
  },
]

// ─── Piston API (via internal Next.js proxy) ──────────────────────────────────

interface ExecutionResult {
  stdout: string
  stderr: string
  exitCode: number
  time: number
}

async function executeCode(language: Language, code: string, stdin: string): Promise<ExecutionResult> {
  const start = Date.now()

  const res = await fetch("/api/execute", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      language: language.pistonLanguage,
      version: language.pistonVersion,
      files: [{ name: `main.${language.extension}`, content: code }],
      stdin: stdin || "",
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error ?? `Request failed: ${res.status}`)
  }

  const data = await res.json()
  const elapsed = Date.now() - start

  return {
    stdout: data.stdout ?? "",
    stderr: data.stderr ?? "",
    exitCode: data.exitCode ?? -1,
    time: elapsed,
  }
}

// ─── Line Numbers ─────────────────────────────────────────────────────────────

function LineNumbers({ code }: { code: string }) {
  const lines = code.split("\n").length
  return (
    <div className="select-none text-right pr-4 pt-4 pb-4 font-mono text-xs leading-[1.625rem] text-muted-foreground/50 min-w-[3rem]">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i}>{i + 1}</div>
      ))}
    </div>
  )
}

// ─── Main Playground Component ───────────────────────────────────────────────

export default function PlaygroundClient() {
  const [selectedLang, setSelectedLang] = useState<Language>(LANGUAGES[0])
  const [code, setCode] = useState<string>(LANGUAGES[0].defaultCode)
  const [stdin, setStdin] = useState("")
  const [result, setResult] = useState<ExecutionResult | null>(null)
  const [running, setRunning] = useState(false)
  const [showStdin, setShowStdin] = useState(false)
  const [activeTab, setActiveTab] = useState<"output" | "error">("output")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleLanguageChange = (lang: Language) => {
    setSelectedLang(lang)
    setCode(lang.defaultCode)
    setResult(null)
  }

  const handleRun = async () => {
    if (!code.trim() || running) return
    setRunning(true)
    setResult(null)
    try {
      const res = await executeCode(selectedLang, code, stdin)
      setResult(res)
      setActiveTab(res.exitCode === 0 && !res.stderr ? "output" : "error")
    } catch (err: any) {
      setResult({ stdout: "", stderr: err.message, exitCode: -1, time: 0 })
      setActiveTab("error")
    } finally {
      setRunning(false)
    }
  }

  const handleReset = () => { setCode(selectedLang.defaultCode); setResult(null) }

  const handleCopyCode = async () => {
    try { await navigator.clipboard.writeText(code); toast.success("Code copied!") }
    catch { toast.error("Failed to copy.") }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault()
      handleRun()
    }
    if (e.key === "Tab") {
      e.preventDefault()
      const el = textareaRef.current!
      const start = el.selectionStart
      const end = el.selectionEnd
      const newCode = code.substring(0, start) + "  " + code.substring(end)
      setCode(newCode)
      requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + 2 })
    }
  }

  const handleSnapshot = async (ref: React.RefObject<HTMLDivElement | null>, name: string) => {
    if (!ref.current) return;
    try {
      const dataUrl = await toPng(ref.current, { cacheBust: true, backgroundColor: "#0d1117" });
      const link = document.createElement("a");
      link.download = `${name}-${selectedLang.name.toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();
      toast.success(`${name} snapshot saved!`);
    } catch (err) {
      toast.error("Failed to save snapshot.");
    }
  };

  const isSuccess = result && result.exitCode === 0

  const editorRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex flex-col h-full min-h-0">

      {/* ── Top Bar ── */}
      <div className="flex items-center gap-3 p-3 border-b bg-card shrink-0 flex-wrap">

        {/* Language tabs */}
        <div className="flex items-center gap-1 flex-wrap">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              onClick={() => handleLanguageChange(lang)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                selectedLang.id === lang.id
                  ? "text-black shadow-sm"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
              style={selectedLang.id === lang.id ? { backgroundColor: lang.color, borderColor: lang.color } : {}}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: selectedLang.id === lang.id ? "rgba(0,0,0,0.4)" : lang.color }}
              />
              {lang.name}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowStdin(!showStdin)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${showStdin ? "bg-muted border-border" : "border-transparent hover:bg-muted"}`}
          >
            <Terminal className="h-3.5 w-3.5" />
            Stdin
          </button>
          <button onClick={handleCopyCode} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-transparent hover:bg-muted transition-colors">
            <Copy className="h-3.5 w-3.5" />
            Copy
          </button>
          <button onClick={handleReset} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-transparent hover:bg-muted transition-colors">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            onClick={handleRun}
            disabled={running}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
          >
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {running ? "Running..." : "Run"}
            <span className="text-xs opacity-70 hidden sm:inline">⌘↵</span>
          </button>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden bg-background p-4 gap-4">

        {/* Editor Panel */}
        <div 
          ref={editorRef}
          className="flex flex-col flex-1 min-w-0 min-h-0 border rounded-xl overflow-hidden shadow-2xl bg-[#0d1117]"
        >
          <div className="flex items-center justify-between px-4 py-2 border-b bg-[#161b22] shrink-0">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5 mr-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <span className="text-xs font-medium text-[#8b949e]">main.{selectedLang.extension}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#8b949e]">{code.split("\n").length} lines</span>
              <button onClick={() => handleSnapshot(editorRef, "code")} className="text-[#8b949e] hover:text-white transition-colors" title="Snapshot Code">
                <Camera className="w-4 h-4" />
              </button>
            </div>
          </div>

          {showStdin && (
            <div className="border-b bg-muted/10 shrink-0">
              <div className="px-4 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b">Standard Input (stdin)</div>
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder="Enter program input here..."
                rows={3}
                className="w-full resize-none p-4 font-mono text-sm bg-transparent focus:outline-none"
              />
            </div>
          )}

          <div className="flex-1 overflow-auto relative bg-[#0d1117]">
            <div className="flex min-h-full">
              <LineNumbers code={code} />
              <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                className="flex-1 resize-none p-4 pl-0 font-mono text-sm bg-transparent focus:outline-none text-[#e6edf3] leading-[1.625rem] caret-white"
                style={{ minHeight: "100%" }}
              />
            </div>
          </div>
        </div>

        {/* Output Panel */}
        <div 
          ref={outputRef}
          className="flex flex-col w-full lg:w-[45%] shrink-0 min-h-[300px] lg:min-h-0 bg-[#0d1117] border rounded-xl overflow-hidden shadow-2xl"
        >
          <div className="flex items-center gap-1 p-2 border-b border-white/10 shrink-0 bg-[#161b22]">
            <div className="flex gap-1.5 px-3">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            <button
              onClick={() => setActiveTab("output")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === "output" ? "bg-muted/20 text-white" : "text-[#8b949e] hover:text-white"}`}
            >
              <Terminal className="h-3.5 w-3.5" />
              Output
              {result?.stdout && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
            </button>
            <button
              onClick={() => setActiveTab("error")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === "error" ? "bg-muted/20 text-white" : "text-[#8b949e] hover:text-white"}`}
            >
              <XCircle className="h-3.5 w-3.5" />
              Errors
              {result?.stderr && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
            </button>

            <div className="ml-auto flex items-center gap-3 pr-2">
              <button onClick={() => handleSnapshot(outputRef, "output")} className="text-[#8b949e] hover:text-white transition-colors mr-2" title="Snapshot Output">
                <Camera className="w-4 h-4" />
              </button>
              {result && (
                <>
                  {isSuccess ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-red-500" />}
                  <span className="flex items-center gap-1 text-xs text-[#8b949e]">
                    <Clock className="h-3 w-3" />
                    {result.time}ms
                  </span>
                  <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${isSuccess ? "bg-emerald-900/40 text-emerald-400" : "bg-red-900/40 text-red-400"}`}>
                    exit {result.exitCode}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4 font-mono text-sm leading-relaxed">
            {!result && !running && (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                  <Play className="h-5 w-5 text-[#8b949e]" />
                </div>
                <div className="text-[#8b949e] text-sm">
                  <p className="font-medium">Press Run to execute</p>
                  <p className="text-xs mt-1 opacity-60">Or use <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-xs">Ctrl+Enter</kbd></p>
                </div>
              </div>
            )}

            {running && (
              <div className="flex flex-col items-center justify-center h-full gap-3">
                <Loader2 className="h-8 w-8 text-emerald-500 animate-spin" />
                <p className="text-[#8b949e] text-sm">Running {selectedLang.name} code...</p>
              </div>
            )}

            {result && !running && (
              <div>
                {activeTab === "output" && (
                  <pre className="whitespace-pre-wrap text-[#e6edf3]">
                    {result.stdout || <span className="text-[#8b949e] italic">No output</span>}
                  </pre>
                )}
                {activeTab === "error" && (
                  <pre className={`whitespace-pre-wrap ${result.stderr ? "text-red-400" : "text-[#8b949e] italic"}`}>
                    {result.stderr || "No errors"}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
