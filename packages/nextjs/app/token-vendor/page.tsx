"use client"

import { useState } from "react"
import type { NextPage } from "next"
import { formatEther, parseEther } from "viem"
import { useAccount } from "wagmi"
import { Coins, ArrowDownUp, Send, Loader2, Wallet } from "lucide-react"
import toast from "react-hot-toast"
import { AddressInput } from "~~/components/scaffold-eth"
import { useDeployedContractInfo, useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth"
import { useWatchBalance } from "~~/hooks/scaffold-eth/useWatchBalance"
import { getTokenPrice, multiplyTo1e18 } from "~~/utils/scaffold-eth/priceInWei"

const TokenVendor: NextPage = () => {
  const [activeTab, setActiveTab] = useState<"buy" | "sell" | "transfer">("buy")
  const [toAddress, setToAddress] = useState("")
  const [tokensToSend, setTokensToSend] = useState("")
  const [tokensToBuy, setTokensToBuy] = useState<string>("")
  const [isApproved, setIsApproved] = useState(false)
  const [tokensToSell, setTokensToSell] = useState<string>("")
  const [isBuyPending, setIsBuyPending] = useState(false)
  const [isSellPending, setIsSellPending] = useState(false)
  const [isApprovePending, setIsApprovePending] = useState(false)
  const [isTransferPending, setIsTransferPending] = useState(false)

  const { address } = useAccount()

  const { data: yourTokenSymbol } = useScaffoldReadContract({
    contractName: "YourToken",
    functionName: "symbol",
  })

  const { data: yourTokenBalance } = useScaffoldReadContract({
    contractName: "YourToken",
    functionName: "balanceOf",
    args: [address],
  })

  const { data: userEthBalance } = useWatchBalance({ address })

  const { data: vendorContractData } = useDeployedContractInfo({ contractName: "Vendor" })
  const { writeContractAsync: writeVendorAsync } = useScaffoldWriteContract({ contractName: "Vendor" })
  const { writeContractAsync: writeYourTokenAsync } = useScaffoldWriteContract({ contractName: "YourToken" })

  const { data: vendorTokenBalance } = useScaffoldReadContract({
    contractName: "YourToken",
    functionName: "balanceOf",
    args: [vendorContractData?.address],
  })

  const { data: tokensPerEth } = useScaffoldReadContract({
    contractName: "Vendor",
    functionName: "tokensPerEth",
  })

  const userTokenBalanceNum = parseFloat(formatEther(yourTokenBalance || 0n))
  const userEthBalanceNum = parseFloat(formatEther(userEthBalance?.value || 0n))

  const handleBuyTokens = async () => {
    if (!tokensToBuy || parseFloat(tokensToBuy) <= 0) {
      toast.error("Please enter a valid amount")
      return
    }

    const ethRequired = parseFloat(tokensToBuy) / Number(tokensPerEth || 100n)
    if (ethRequired > userEthBalanceNum) {
      toast.error("Insufficient ETH balance")
      return
    }

    setIsBuyPending(true)
    const toastId = toast.loading("Buying tokens...")

    try {
      await writeVendorAsync({
        functionName: "buyTokens",
        value: getTokenPrice(tokensToBuy, tokensPerEth),
      })
      toast.success("Tokens purchased successfully!", { id: toastId })
      setTokensToBuy("")
    } catch (err) {
      console.error("Error buying tokens:", err)
      toast.error("Transaction failed", { id: toastId })
    } finally {
      setIsBuyPending(false)
    }
  }

  const handleApprove = async () => {
    if (!tokensToSell || parseFloat(tokensToSell) <= 0) {
      toast.error("Please enter a valid amount")
      return
    }

    if (parseFloat(tokensToSell) > userTokenBalanceNum) {
      toast.error("Insufficient token balance")
      return
    }

    setIsApprovePending(true)
    const toastId = toast.loading("Approving tokens...")

    try {
      await writeYourTokenAsync({
        functionName: "approve",
        args: [vendorContractData?.address, multiplyTo1e18(tokensToSell)],
      })
      toast.success("Tokens approved!", { id: toastId })
      setIsApproved(true)
    } catch (err) {
      console.error("Error approving tokens:", err)
      toast.error("Approval failed", { id: toastId })
    } finally {
      setIsApprovePending(false)
    }
  }

  const handleSellTokens = async () => {
    setIsSellPending(true)
    const toastId = toast.loading("Selling tokens...")

    try {
      await writeVendorAsync({
        functionName: "sellTokens",
        args: [multiplyTo1e18(tokensToSell)],
      })
      toast.success("Tokens sold successfully!", { id: toastId })
      setIsApproved(false)
      setTokensToSell("")
    } catch (err) {
      console.error("Error selling tokens:", err)
      toast.error("Transaction failed", { id: toastId })
    } finally {
      setIsSellPending(false)
    }
  }

  const handleTransfer = async () => {
    if (!toAddress || !tokensToSend || parseFloat(tokensToSend) <= 0) {
      toast.error("Please enter valid address and amount")
      return
    }

    if (parseFloat(tokensToSend) > userTokenBalanceNum) {
      toast.error("Insufficient token balance")
      return
    }

    setIsTransferPending(true)
    const toastId = toast.loading("Transferring tokens...")

    try {
      await writeYourTokenAsync({
        functionName: "transfer",
        args: [toAddress, multiplyTo1e18(tokensToSend)],
      })
      toast.success("Transfer successful!", { id: toastId })
      setToAddress("")
      setTokensToSend("")
    } catch (err) {
      console.error("Error transferring tokens:", err)
      toast.error("Transfer failed", { id: toastId })
    } finally {
      setIsTransferPending(false)
    }
  }

  const setMaxBuy = () => {
    const maxTokens = userEthBalanceNum * Number(tokensPerEth || 100n)
    setTokensToBuy(maxTokens.toString())
  }

  const setMaxSell = () => {
    setTokensToSell(userTokenBalanceNum.toString())
  }

  const setMaxTransfer = () => {
    setTokensToSend(userTokenBalanceNum.toString())
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="container mx-auto px-4 py-12">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400 mb-4">
            Token Vendor
          </h1>
          <p className="text-slate-400 text-lg">Buy, sell, and transfer {yourTokenSymbol || "YTK"} tokens</p>
        </div>

        {/* Balance Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8 max-w-4xl mx-auto">
          {/* User Balance Card */}
          <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 hover:border-violet-500/50 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-violet-500/10 rounded-xl">
                <Wallet className="w-6 h-6 text-violet-400" />
              </div>
              <h3 className="text-slate-300 font-semibold">Your Wallet</h3>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-slate-500 text-sm mb-1">Token Balance</p>
                <p className="text-3xl font-bold text-white">
                  {userTokenBalanceNum.toFixed(4)}{" "}
                  <span className="text-lg text-violet-400">{yourTokenSymbol || "YTK"}</span>
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-sm mb-1">ETH Balance</p>
                <p className="text-xl font-semibold text-slate-300">
                  {userEthBalanceNum.toFixed(6)} <span className="text-sm text-slate-500">ETH</span>
                </p>
              </div>
            </div>
          </div>

          {/* Vendor Balance Card */}
          <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 hover:border-indigo-500/50 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-indigo-500/10 rounded-xl">
                <Coins className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-slate-300 font-semibold">Vendor Liquidity</h3>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-slate-500 text-sm mb-1">Available Tokens</p>
                <p className="text-2xl font-bold text-white">
                  {Number(formatEther(vendorTokenBalance || 0n)).toFixed(2)}{" "}
                  <span className="text-base text-indigo-400">{yourTokenSymbol || "YTK"}</span>
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-sm mb-1">Exchange Rate</p>
                <p className="text-lg font-semibold text-slate-300">
                  {tokensPerEth?.toString() || "100"}{" "}
                  <span className="text-sm text-slate-500">{yourTokenSymbol || "YTK"}/ETH</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
            {/* Tabs */}
            <div className="flex gap-2 mb-8 bg-slate-950/50 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab("buy")}
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                  activeTab === "buy"
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <span className="flex items-center justify-center gap-2">
                  <Coins className="w-4 h-4" />
                  Buy
                </span>
              </button>
              <button
                onClick={() => setActiveTab("sell")}
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                  activeTab === "sell"
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <span className="flex items-center justify-center gap-2">
                  <ArrowDownUp className="w-4 h-4" />
                  Sell
                </span>
              </button>
              <button
                onClick={() => setActiveTab("transfer")}
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                  activeTab === "transfer"
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <span className="flex items-center justify-center gap-2">
                  <Send className="w-4 h-4" />
                  Transfer
                </span>
              </button>
            </div>

            {/* Buy Tab */}
            {activeTab === "buy" && (
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-slate-300 font-medium">Amount of Tokens</label>
                    <button
                      onClick={setMaxBuy}
                      className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors"
                    >
                      MAX
                    </button>
                  </div>
                  <input
                    type="number"
                    value={tokensToBuy}
                    onChange={e => setTokensToBuy(e.target.value)}
                    placeholder="0.0"
                    disabled={isBuyPending}
                    className="w-full bg-slate-950/50 border border-slate-700 rounded-xl px-6 py-4 text-2xl font-semibold text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors disabled:opacity-50"
                  />
                  {parseFloat(tokensToBuy) > 0 && (
                    <p className="text-slate-500 text-sm mt-2">
                      Cost: ~{(parseFloat(tokensToBuy) / Number(tokensPerEth || 100n)).toFixed(6)} ETH
                    </p>
                  )}
                  {parseFloat(tokensToBuy) > 0 &&
                    parseFloat(tokensToBuy) / Number(tokensPerEth || 100n) > userEthBalanceNum && (
                      <p className="text-red-400 text-sm mt-2">Insufficient ETH balance</p>
                    )}
                </div>

                <button
                  onClick={handleBuyTokens}
                  disabled={
                    isBuyPending ||
                    !tokensToBuy ||
                    parseFloat(tokensToBuy) <= 0 ||
                    parseFloat(tokensToBuy) / Number(tokensPerEth || 100n) > userEthBalanceNum
                  }
                  className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-violet-500/50"
                >
                  {isBuyPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    "Buy Tokens"
                  )}
                </button>
              </div>
            )}

            {/* Sell Tab */}
            {activeTab === "sell" && (
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-slate-300 font-medium">Amount of Tokens</label>
                    <button
                      onClick={setMaxSell}
                      className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors"
                    >
                      MAX
                    </button>
                  </div>
                  <input
                    type="number"
                    value={tokensToSell}
                    onChange={e => setTokensToSell(e.target.value)}
                    placeholder="0.0"
                    disabled={isApproved || isSellPending || isApprovePending}
                    className="w-full bg-slate-950/50 border border-slate-700 rounded-xl px-6 py-4 text-2xl font-semibold text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors disabled:opacity-50"
                  />
                  {parseFloat(tokensToSell) > 0 && (
                    <p className="text-slate-500 text-sm mt-2">
                      You will receive: ~{(parseFloat(tokensToSell) / Number(tokensPerEth || 100n)).toFixed(6)} ETH
                    </p>
                  )}
                  {parseFloat(tokensToSell) > userTokenBalanceNum && (
                    <p className="text-red-400 text-sm mt-2">Insufficient token balance</p>
                  )}
                </div>

                {!isApproved ? (
                  <button
                    onClick={handleApprove}
                    disabled={
                      isApprovePending ||
                      !tokensToSell ||
                      parseFloat(tokensToSell) <= 0 ||
                      parseFloat(tokensToSell) > userTokenBalanceNum
                    }
                    className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-violet-500/50"
                  >
                    {isApprovePending ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Approving...
                      </span>
                    ) : (
                      "Approve Tokens"
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleSellTokens}
                    disabled={isSellPending}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-green-500/50"
                  >
                    {isSellPending ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing...
                      </span>
                    ) : (
                      "Sell Tokens"
                    )}
                  </button>
                )}
              </div>
            )}

            {/* Transfer Tab */}
            {activeTab === "transfer" && (
              <div className="space-y-6">
                <div>
                  <label className="text-slate-300 font-medium mb-2 block">Recipient Address</label>
                  <AddressInput
                    placeholder="0x..."
                    value={toAddress}
                    onChange={setToAddress}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-slate-300 font-medium">Amount of Tokens</label>
                    <button
                      onClick={setMaxTransfer}
                      className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors"
                    >
                      MAX
                    </button>
                  </div>
                  <input
                    type="number"
                    value={tokensToSend}
                    onChange={e => setTokensToSend(e.target.value)}
                    placeholder="0.0"
                    disabled={isTransferPending}
                    className="w-full bg-slate-950/50 border border-slate-700 rounded-xl px-6 py-4 text-2xl font-semibold text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors disabled:opacity-50"
                  />
                  {parseFloat(tokensToSend) > userTokenBalanceNum && (
                    <p className="text-red-400 text-sm mt-2">Insufficient token balance</p>
                  )}
                </div>

                <button
                  onClick={handleTransfer}
                  disabled={
                    isTransferPending ||
                    !toAddress ||
                    !tokensToSend ||
                    parseFloat(tokensToSend) <= 0 ||
                    parseFloat(tokensToSend) > userTokenBalanceNum
                  }
                  className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-violet-500/50"
                >
                  {isTransferPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    "Transfer Tokens"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TokenVendor
