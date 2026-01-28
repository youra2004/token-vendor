"use client"

import React, { useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { hardhat } from "viem/chains"
import { Menu, X, Coins, Activity } from "lucide-react"
import { FaucetButton, RainbowKitCustomConnectButton } from "~~/components/scaffold-eth"
import { useOutsideClick, useTargetNetwork } from "~~/hooks/scaffold-eth"

type HeaderMenuLink = {
  label: string
  href: string
  icon?: React.ReactNode
}

export const menuLinks: HeaderMenuLink[] = [
  {
    label: "Token Vendor",
    href: "/token-vendor",
    icon: <Coins className="h-4 w-4" />,
  },
  {
    label: "Events",
    href: "/events",
    icon: <Activity className="h-4 w-4" />,
  },
]

export const HeaderMenuLinks = () => {
  const pathname = usePathname()

  return (
    <>
      {menuLinks.map(({ label, href, icon }) => {
        const isActive = pathname === href
        return (
          <li key={href}>
            <Link
              href={href}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                isActive
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/30"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              {icon}
              <span>{label}</span>
            </Link>
          </li>
        )
      })}
    </>
  )
}

export const Header = () => {
  const { targetNetwork } = useTargetNetwork()
  const isLocalNetwork = targetNetwork.id === hardhat.id

  const burgerMenuRef = useRef<HTMLDetailsElement>(null)
  useOutsideClick(burgerMenuRef, () => {
    burgerMenuRef?.current?.removeAttribute("open")
  })

  const [isMenuOpen, setIsMenuOpen] = React.useState(false)

  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative p-2 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl">
                <Coins className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">
                Token Vendor
              </span>
              <span className="text-xs text-slate-500">DeFi Exchange</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:block">
            <ul className="flex items-center gap-2">
              <HeaderMenuLinks />
            </ul>
          </nav>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            <RainbowKitCustomConnectButton />
            {isLocalNetwork && <FaucetButton />}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-all"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="lg:hidden pb-4 border-t border-slate-800/50 mt-2 pt-4">
            <ul className="flex flex-col gap-2">
              <HeaderMenuLinks />
            </ul>
          </nav>
        )}
      </div>
    </header>
  )
}
