import type { Metadata } from "next"
import { Bodoni_Moda, Commissioner } from "next/font/google"

import "./globals.css"

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-display",
})

const commissioner = Commissioner({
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
    <html lang="en" className={`${bodoni.variable} ${commissioner.variable}`}>
      <body className="pilotdeck-site">
        <div className="pilotdeck-site-main">{children}</div>
        <footer className="pilotdeck-footer-wrap">
          <div className="pilotdeck-footer">
            <div>
              <p className="pilotdeck-label">PilotDeck identity</p>
              <h2 className="pilotdeck-footer-title">
                A strategy-room brand for deciding what deserves to become the first AI pilot.
              </h2>
            </div>
            <a
              href="https://omartrkzi.com"
              target="_blank"
              rel="noreferrer"
              className="pilotdeck-footer-link"
            >
              omartrkzi.com
            </a>
          </div>
        </footer>
      </body>
    </html>
  )
}
