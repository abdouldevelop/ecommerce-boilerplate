import Link from 'next/link';
import { SITE_NAME } from '@/lib/constants';

export function Footer(): React.ReactElement {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-[var(--color-primary-600)] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <span className="font-bold text-xl text-white">{SITE_NAME}</span>
            </div>
            <p className="text-sm text-gray-400">
              Votre boutique en ligne de confiance. Livraison rapide partout en Cote d&apos;Ivoire.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-semibold text-white mb-4">Navigation</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/boutique" className="text-sm hover:text-white transition-colors">
                  Boutique
                </Link>
              </li>
              <li>
                <Link href="/panier" className="text-sm hover:text-white transition-colors">
                  Panier
                </Link>
              </li>
              <li>
                <Link href="/compte" className="text-sm hover:text-white transition-colors">
                  Mon compte
                </Link>
              </li>
            </ul>
          </div>

          {/* Information */}
          <div>
            <h3 className="font-semibold text-white mb-4">Information</h3>
            <ul className="space-y-2">
              <li>
                <span className="text-sm">Livraison et retours</span>
              </li>
              <li>
                <span className="text-sm">Conditions generales</span>
              </li>
              <li>
                <span className="text-sm">Politique de confidentialite</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-2">
              <li className="text-sm">Abidjan, Cote d&apos;Ivoire</li>
              <li className="text-sm">+225 07 00 00 00 00</li>
              <li className="text-sm">contact@eshop.ci</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} {SITE_NAME}. Tous droits reserves.
          </p>
        </div>
      </div>
    </footer>
  );
}
