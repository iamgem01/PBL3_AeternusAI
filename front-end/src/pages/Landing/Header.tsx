import  { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Menu, X, ChevronDown } from "@/components/icons";
import  { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';


export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Security', href: '#security' },
    { name: 'Document', href: '#document' },
    { name: 'Integration', href: '#integration' },
    { name: 'Features', href: '#features' },
    { name: 'Pricing', href: '#pricing' },
      { name: 'Review', href: '#review' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-[100] pt-6 px-4 pointer-events-none font-sans">
      <nav className={cn(
        "max-w-5xl mx-auto pointer-events-auto bg-white/80 backdrop-blur-xl border border-white/40 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all duration-300 ease-in-out",
        isScrolled ? 'py-2 px-6' : 'py-3 px-8'
      )}>
        <div className="flex justify-between items-center h-14">
            <div className="flex items-center gap-2.5 flex-shrink-0 group cursor-pointer">
            <div className="bg-zinc-950 p-2 rounded-xl transition-transform group-hover:rotate-12">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
              <span className="text-2xl font-bold text-gray-900">Aeternus</span>
          </div>

          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="px-4 py-2 text-[14px] font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50/50 rounded-full transition-all flex items-center gap-1"
              >
                {link.name}
                {['Security', 'Document', 'Integration'].includes(link.name) && (
                  <ChevronDown className="h-3.5 w-3.5 opacity-40" />
                )}
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-2">
            <Link to="/login" className="block">
                <Button variant="ghost" className="font-semibold text-gray-600">
              Log in
            </Button>
            </Link>
            <Link to="/signup">
              <Button variant="default" className="rounded-full px-6  transition-transform group-hover:rotate-12">
              Sign up
            </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu Content */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 py-4 bg-white/95 rounded-2xl border border-gray-100 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="space-y-1 px-4 pb-4">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="flex items-center justify-between w-full px-4 py-3 text-base font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                  <ChevronDown className="h-4 w-4 -rotate-90 opacity-30" />
                </a>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-4 px-6 flex flex-col gap-3">
              <Button variant="outline" className="w-full rounded-xl">Log in</Button>
              <Button className="w-full rounded-xl">Sign up</Button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};


