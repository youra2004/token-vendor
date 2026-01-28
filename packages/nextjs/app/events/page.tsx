"use client"

import type { NextPage } from "next"
import { formatEther } from "viem"
import { Activity, ArrowDownToLine, Loader2, Search } from "lucide-react"
import { Address } from "~~/components/scaffold-eth"
import { useScaffoldEventHistory } from "~~/hooks/scaffold-eth"

const Events: NextPage = () => {
  const { data: buyTokenEvents, isLoading: isBuyEventsLoading } = useScaffoldEventHistory({
    contractName: "Vendor",
    eventName: "BuyTokens",
  })

  const { data: sellTokenEvents, isLoading: isSellEventsLoading } = useScaffoldEventHistory({
    contractName: "Vendor",
    eventName: "SellTokens",
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="container mx-auto px-4 py-12">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-violet-500/10 rounded-2xl mb-4">
            <Activity className="w-10 h-10 text-violet-400" />
          </div>
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400 mb-4">
            Transaction Events
          </h1>
          <p className="text-slate-400 text-lg">Real-time token purchase and sale activity</p>
        </div>

        <div className="max-w-7xl mx-auto space-y-8">
          {/* Buy Events Section */}
          <div className="bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-500/10 rounded-xl">
                <ArrowDownToLine className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Token Purchases</h2>
                <p className="text-slate-400 text-sm">All buy transactions</p>
              </div>
            </div>

            {isBuyEventsLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="w-12 h-12 text-violet-400 animate-spin mb-4" />
                <p className="text-slate-400">Loading events...</p>
              </div>
            ) : !buyTokenEvents || buyTokenEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="p-4 bg-slate-800/50 rounded-2xl mb-4">
                  <Search className="w-12 h-12 text-slate-600" />
                </div>
                <p className="text-slate-400 text-lg mb-2">No purchase events yet</p>
                <p className="text-slate-500 text-sm">Buy some tokens to see transactions appear here</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left py-4 px-4 text-slate-400 font-semibold text-sm uppercase tracking-wider">
                        Buyer
                      </th>
                      <th className="text-right py-4 px-4 text-slate-400 font-semibold text-sm uppercase tracking-wider">
                        Tokens
                      </th>
                      <th className="text-right py-4 px-4 text-slate-400 font-semibold text-sm uppercase tracking-wider">
                        ETH Paid
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {buyTokenEvents?.map((event, index) => (
                      <tr key={index} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-4 px-4">
                          <Address address={event.args.buyer} />
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className="font-semibold text-green-400">
                            +{parseFloat(formatEther(event.args?.amountOfTokens || 0n)).toFixed(4)}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className="text-slate-300 font-medium">
                            {parseFloat(formatEther(event.args?.amountOfETH || 0n)).toFixed(6)} ETH
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Sell Events Section */}
          <div className="bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-red-500/10 rounded-xl">
                <ArrowDownToLine className="w-6 h-6 text-red-400 rotate-180" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Token Sales</h2>
                <p className="text-slate-400 text-sm">All sell transactions</p>
              </div>
            </div>

            {isSellEventsLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="w-12 h-12 text-violet-400 animate-spin mb-4" />
                <p className="text-slate-400">Loading events...</p>
              </div>
            ) : !sellTokenEvents || sellTokenEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="p-4 bg-slate-800/50 rounded-2xl mb-4">
                  <Search className="w-12 h-12 text-slate-600" />
                </div>
                <p className="text-slate-400 text-lg mb-2">No sale events yet</p>
                <p className="text-slate-500 text-sm">Sell some tokens to see transactions appear here</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left py-4 px-4 text-slate-400 font-semibold text-sm uppercase tracking-wider">
                        Seller
                      </th>
                      <th className="text-right py-4 px-4 text-slate-400 font-semibold text-sm uppercase tracking-wider">
                        Tokens
                      </th>
                      <th className="text-right py-4 px-4 text-slate-400 font-semibold text-sm uppercase tracking-wider">
                        ETH Received
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {sellTokenEvents?.map((event, index) => (
                      <tr key={index} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-4 px-4">
                          <Address address={event.args.seller} />
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className="font-semibold text-red-400">
                            -{parseFloat(formatEther(event.args?.amountOfTokens || 0n)).toFixed(4)}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className="text-slate-300 font-medium">
                            {parseFloat(formatEther(event.args?.amountOfETH || 0n)).toFixed(6)} ETH
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Events
