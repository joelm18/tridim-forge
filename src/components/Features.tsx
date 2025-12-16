import { Printer, Palette, Clock, Shield, Recycle, Headphones } from 'lucide-react';

const features = [
  {
    icon: Printer,
    title: 'Alta Precisão',
    description: 'Impressões com resolução de até 0.1mm para detalhes perfeitos.',
  },
  {
    icon: Palette,
    title: 'Personalização Total',
    description: 'Escolha cores, materiais e tamanhos conforme sua necessidade.',
  },
  {
    icon: Clock,
    title: 'Entrega Rápida',
    description: 'Produção ágil com prazos de 2 a 7 dias úteis.',
  },
  {
    icon: Shield,
    title: 'Garantia de Qualidade',
    description: 'Todos os produtos passam por controle de qualidade rigoroso.',
  },
  {
    icon: Recycle,
    title: 'Materiais Sustentáveis',
    description: 'Opções em PLA biodegradável e materiais recicláveis.',
  },
  {
    icon: Headphones,
    title: 'Suporte Dedicado',
    description: 'Equipe especializada para ajudar em todas as etapas.',
  },
];

export function Features() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold">
            Por que escolher a <span className="text-gradient">Tridim</span>?
          </h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
            Oferecemos a melhor experiência em impressão 3D com tecnologia de ponta e atendimento personalizado.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:glow-orange"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
