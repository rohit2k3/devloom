import { 
  SiJavascript, SiTypescript, SiPython, SiPhp, SiRuby, SiPerl, SiGnubash, 
  SiKotlin, SiScala, SiCplusplus, SiC, SiRust, SiGo, SiSwift, 
  SiDart, SiJulia, SiR, SiFortran, SiLua, SiD 
} from "react-icons/si"
import { FaJava } from "react-icons/fa"

export interface Language {
  id: string
  name: string
  pistonLanguage: string
  pistonVersion: string
  extension: string
  color: string
  defaultCode: string
  category: "Programming Languages" | "Web Languages" | "Scientific" | "Other"
  icon: React.ElementType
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
    category: "Web Languages",
    icon: SiJavascript,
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
    category: "Web Languages",
    icon: SiTypescript,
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
    category: "Programming Languages",
    icon: SiPython,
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
    category: "Web Languages",
    icon: SiPhp,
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
    category: "Programming Languages",
    icon: SiRuby,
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
    category: "Programming Languages",
    icon: SiPerl,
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
    category: "Other",
    icon: SiGnubash,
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
    category: "Programming Languages",
    icon: FaJava,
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
    category: "Programming Languages",
    icon: SiKotlin,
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
    category: "Programming Languages",
    icon: SiScala,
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
    category: "Programming Languages",
    icon: SiCplusplus,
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
    category: "Programming Languages",
    icon: SiC,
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
    category: "Programming Languages",
    icon: SiRust,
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
    category: "Programming Languages",
    icon: SiGo,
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
    category: "Programming Languages",
    icon: SiSwift,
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
    category: "Programming Languages",
    icon: SiDart,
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
    category: "Scientific",
    icon: SiJulia,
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
    category: "Scientific",
    icon: SiR,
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
    category: "Scientific",
    icon: SiFortran,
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
    category: "Other",
    icon: SiLua,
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
    category: "Programming Languages",
    icon: SiD,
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
