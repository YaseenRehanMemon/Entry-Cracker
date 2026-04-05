import Link from "next/link";
import Logo from "@/components/ui/Logo";

const currentYear = new Date().getFullYear();

export default function PublicFooter() {
  return (
    <footer className="py-12 border-t border-border-default">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Logo variant="icon" size="sm" />
            <span className="text-text-tertiary text-sm">&copy; {currentYear} MCQ360</span>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-text-tertiary justify-center">
            <Link href="/mdcat" className="hover:text-text-primary transition-colors">MDCAT</Link>
            <Link href="/ecat" className="hover:text-text-primary transition-colors">ECAT</Link>
            <Link href="/guides" className="hover:text-text-primary transition-colors">Guides</Link>
            <Link href="/about" className="hover:text-text-primary transition-colors">About</Link>
            <Link href="/contact" className="hover:text-text-primary transition-colors">Contact</Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-text-tertiary">
          <Link href="/subjects/biology" className="hover:text-text-primary transition-colors">Biology</Link>
          <Link href="/subjects/chemistry" className="hover:text-text-primary transition-colors">Chemistry</Link>
          <Link href="/subjects/physics" className="hover:text-text-primary transition-colors">Physics</Link>
          <Link href="/subjects/mathematics" className="hover:text-text-primary transition-colors">Mathematics</Link>
          <Link href="/subjects/english" className="hover:text-text-primary transition-colors">English</Link>
          <span className="text-border-default">•</span>
          <Link href="/privacy-policy" className="hover:text-text-primary transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-text-primary transition-colors">Terms</Link>
          <Link href="/library" className="hover:text-text-primary transition-colors">Library</Link>
        </div>
      </div>
    </footer>
  );
}
