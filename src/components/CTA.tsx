import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CTA() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background" />
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <h2 className="font-display text-3xl md:text-5xl font-bold">
            Tem um projeto <span className="text-gradient">personalizado</span>?
          </h2>
          <p className="text-lg text-muted-foreground">
            Envie seu arquivo 3D ou descreva sua ideia. Nossa equipe está pronta para 
            transformar seu projeto em realidade com a melhor qualidade.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/contato">
              <Button variant="hero" size="xl">
                <MessageSquare className="w-5 h-5" />
                Solicitar Orçamento
              </Button>
            </Link>
            <Link to="/produtos">
              <Button variant="outline" size="xl">
                Ver Catálogo
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
