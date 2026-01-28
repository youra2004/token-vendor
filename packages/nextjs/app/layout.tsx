import { Space_Grotesk } from "next/font/google"
import "@rainbow-me/rainbowkit/styles.css"
import { ScaffoldEthAppWithProviders } from "~~/components/ScaffoldEthAppWithProviders"
import { ThemeProvider } from "~~/components/ThemeProvider"
import "~~/styles/globals.css"
import { getMetadata } from "~~/utils/scaffold-eth/getMetadata"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
})

export const metadata = getMetadata({
  title: "Token Vendor | Premium DeFi Exchange",
  description: "Buy, sell, and transfer tokens seamlessly on the blockchain",
})

const ScaffoldEthApp = ({ children }: { children: React.ReactNode }) => {
  return (
    <html suppressHydrationWarning className={`${spaceGrotesk.variable} font-space-grotesk dark`}>
      <body className="bg-slate-950">
        <ThemeProvider enableSystem forcedTheme="dark">
          <ScaffoldEthAppWithProviders>{children}</ScaffoldEthAppWithProviders>
        </ThemeProvider>
      </body>
    </html>
  )
}

export default ScaffoldEthApp
