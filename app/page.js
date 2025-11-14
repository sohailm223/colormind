"use client";
import Image from "next/image";

export default function Home() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-black">
   
        <Image
          src="/logo.png"
          alt="ColorMind Logo"
          width={800}
          height={500}
          className="w-full max-w-[800px] mx-auto select-none"
        />
   
    </main>
  );
}
