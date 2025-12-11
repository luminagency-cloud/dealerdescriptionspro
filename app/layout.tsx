import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import DevErrorDisplay from '@/components/DevErrorDisplay'
import VersionDisplay from '@/components/VersionDisplay'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Dealer Descriptions Pro - AI Vehicle Descriptions for Dealers',
  description: 'Generate compelling vehicle descriptions using AI and your inventory data',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          {children}
          <DevErrorDisplay />
          <VersionDisplay />
        </body>
      </html>
    </ClerkProvider>
  )
}
