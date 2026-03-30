"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface WhatsAppHelpLinkProps {
  message?: string;
  label?: string;
  description?: string;
  className?: string;
}

export default function WhatsAppHelpLink({
  message = "Hi, I need help with MCQ360.",
  label = "Need help on WhatsApp?",
  description = WHATSAPP_DISPLAY,
  className,
}: WhatsAppHelpLinkProps) {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-3 rounded-xl border border-[#25D366]/20 bg-[#25D366]/10 px-4 py-3 text-left transition-colors hover:bg-[#25D366]/15",
        className
      )}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white">
        <MessageCircle className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-body-sm font-semibold text-text-primary">{label}</span>
        <span className="block text-caption text-text-secondary">{description}</span>
      </span>
    </Link>
  );
}
