"use client";

import React from "react";
import { Github, Heart, MessageCircle } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-slate-950/50 backdrop-blur-xl border-t border-slate-800/50 mt-auto">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          {/* Left: Links */}
          <div className="flex items-center gap-6">
            <a
              href="https://github.com/scaffold-eth/se-2"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 hover:text-violet-400 transition-colors"
            >
              <Github className="w-4 h-4" />
              <span>Fork on GitHub</span>
            </a>
            <a
              href="https://t.me/joinchat/KByvmRe5wkR-8F_zz6AjpA"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 hover:text-violet-400 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Support</span>
            </a>
          </div>

          {/* Center: Built with love */}
          <div className="flex items-center gap-2">
            <span>Built with</span>
            <Heart className="w-4 h-4 text-red-400 fill-red-400" />
            <span>using</span>
            <a
              href="https://scaffoldeth.io"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400 hover:from-violet-300 hover:to-indigo-300 transition-all"
            >
              Scaffold-ETH 2
            </a>
          </div>

          {/* Right: Copyright */}
          <div className="text-slate-500">
            <span>© 2026 Token Vendor</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
