import type { Metadata } from "next"
import { Fraunces, Source_Sans_3 } from "next/font/google"

import "./globals.css"

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
})

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body",
})

export const metadata: Metadata = {
  title: "PilotDeck",
  description:
    "PilotDeck turns customer discovery into a qualified GenAI backlog, a recommended pilot, and a rollout narrative.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${sourceSans.variable}`}>
      <body>{children}</body>
    </html>
  )
}
