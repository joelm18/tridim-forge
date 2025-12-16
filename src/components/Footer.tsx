import { Link } from 'react-router-dom';
import { Printer, Instagram, Facebook, Twitter, Mail, MapPin, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center glow-orange">
                <img src='./threedim_logo.png' className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-display text-xl font-bold text-gradient">
                Tridim
              </span>
            </Link>
            <p className="text-muted-foreground text-sm">
              Transformando suas ideias em realidade através da impressão 3D de alta qualidade.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-display font-semibold mb-4">Links Rápidos</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/produtos" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  Produtos
                </Link>
              </li>
              <li>
                <Link to="/sobre" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link to="/contato" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  Contato
                </Link>
              </li>
              <li>
                <Link to="/auth" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  Minha Conta
                </Link>
              </li>
            </ul>
          </div>

          {/* Materials */}
          <div>
            <h4 className="font-display font-semibold mb-4">Materiais</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>PLA - Biodegradável</li>
              <li>ABS - Alta Resistência</li>
              <li>PETG - Flexível</li>
              <li>TPU - Ultra Flexível</li>
              <li>Resina - Alta Definição</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-semibold mb-4">Contato</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="w-4 h-4 text-primary" />
                contato@Tridim.com.br
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="w-4 h-4 text-primary" />
                (11) 99999-9999
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 text-primary" />
                São Paulo, SP
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Tridim. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
