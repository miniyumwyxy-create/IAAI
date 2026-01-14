import { Link } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { Mail, MapPin } from 'lucide-react';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="relative bg-gray-900/50 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="md:col-span-2">
            <Link href="/">
              <div className="flex items-center gap-3 mb-4 cursor-pointer">
                <img 
                  src="/logo.png" 
                  alt="IAAI Logo" 
                  className="h-12 w-auto object-contain"
                />
                <span className="text-white font-bold text-xl">IAAI</span>
              </div>
            </Link>
            <p className="text-white/60 text-sm leading-relaxed max-w-md">
              {t.hero.description}
            </p>
            <div className="flex items-center gap-2 mt-4 text-white/60 text-sm">
              <MapPin className="w-4 h-4" />
              <span>{t.footer.location}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t.nav.home}</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-white/60 hover:text-white transition-colors text-sm">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/works" className="text-white/60 hover:text-white transition-colors text-sm">
                  {t.nav.works}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-white/60 hover:text-white transition-colors text-sm">
                  {t.nav.about}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t.footer.contact}</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/client" className="text-white/60 hover:text-white transition-colors text-sm">
                  {t.nav.client}
                </Link>
              </li>
              <li>
                <Link href="/join" className="text-white/60 hover:text-white transition-colors text-sm">
                  {t.nav.join}
                </Link>
              </li>
              <li>
                <a 
                  href="mailto:contact@iaai.academy" 
                  className="text-white/60 hover:text-white transition-colors text-sm flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  contact@iaai.academy
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <p className="text-white/40 text-sm text-center">
            {t.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
