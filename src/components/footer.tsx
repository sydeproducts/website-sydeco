"use client";

import { Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 dark:bg-black text-white py-12">
      <div className="container mx-auto px-8 lg:px-16 xl:px-24">
        {/* Social Media Icons */}
        <div className="flex justify-center space-x-6 mb-8">
          <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all duration-300 group">
            <Facebook className="h-5 w-5 text-gray-300 group-hover:text-white" />
          </button>
          <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all duration-300 group">
            <Twitter className="h-5 w-5 text-gray-300 group-hover:text-white" />
          </button>
          <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all duration-300 group">
            <Instagram className="h-5 w-5 text-gray-300 group-hover:text-white" />
          </button>
          <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all duration-300 group">
            <Linkedin className="h-5 w-5 text-gray-300 group-hover:text-white" />
          </button>
        </div>

        {/* Footer Links */}
        <div className="flex flex-wrap justify-center items-center space-x-8 mb-8 text-sm text-gray-400">
          <span className="hover:text-white transition-colors cursor-pointer">
            © Copyright 2024. All Rights Reserved
          </span>
          <span className="text-gray-600">•</span>
          <span className="hover:text-white transition-colors cursor-pointer">
            Privacy Policy
          </span>
          <span className="text-gray-600">•</span>
          <span className="hover:text-white transition-colors cursor-pointer">
            Terms & Conditions
          </span>
          <span className="text-gray-600">•</span>
          <span className="hover:text-white transition-colors cursor-pointer">
            Support
          </span>
        </div>

        {/* Company Info */}
        <div className="text-center">
          <div className="text-2xl font-bold mb-2">PT. Sydeco</div>
          <div className="text-gray-400 text-sm">
            Excellence in Manufacturing Solutions
          </div>
        </div>
      </div>
    </footer>
  );
}
