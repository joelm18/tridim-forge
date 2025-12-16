import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-grid-pattern">
      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-3xl" />
      
      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-20 h-20 border border-primary/30 rounded-lg rotate-12 animate-float" />
      <div className="absolute bottom-32 right-20 w-32 h-32 border border-primary/20 rounded-full animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute top-40 right-32 w-16 h-16 bg-primary/10 rounded-lg -rotate-12 animate-float" style={{ animationDelay: '1s' }} />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 animate-fade-in">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">Tecnologia de ponta em impressão 3D</span>
          </div>

          {/* Title */}
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold leading-tight animate-slide-up">
            <span className="text-foreground">Impressão 3D</span>
            <br />
            <span className="text-gradient">Sob Medida Para</span>
            <br />
            <span className="text-foreground">Suas Ideias</span>
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Transforme seus projetos em realidade com nossa tecnologia de impressão 3D de alta precisão. 
            Produtos únicos, personalizados e feitos especialmente para você.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <Link to="/produtos">
              <Button variant="hero" size="xl">
                Ver Produtos
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/orcamento">
              <Button variant="outline" size="xl">
                Solicitar Orçamento
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 pt-12 border-t border-border mt-12 animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <div>
              <div className="font-display text-3xl md:text-4xl font-bold text-gradient">500+</div>
              <div className="text-sm text-muted-foreground mt-1">Projetos Entregues</div>
            </div>
            <div>
              <div className="font-display text-3xl md:text-4xl font-bold text-gradient">98%</div>
              <div className="text-sm text-muted-foreground mt-1">Clientes Satisfeitos</div>
            </div>
            <div>
              <div className="font-display text-3xl md:text-4xl font-bold text-gradient">5+</div>
              <div className="text-sm text-muted-foreground mt-1">Materiais Disponíveis</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
