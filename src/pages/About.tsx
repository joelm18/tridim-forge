import { Helmet } from 'react-helmet-async';
import { Printer, Target, Users, Lightbulb, Award } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const About = () => {
  return (
    <>
      <Helmet>
        <title>Sobre a Tridim - Nossa História</title>
        <meta name="description" content="Conheça a Tridim, empresa especializada em impressão 3D sob demanda. Nossa missão é transformar ideias em produtos reais com qualidade e inovação." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="pt-24 pb-16">
          {/* Hero */}
          <section className="container mx-auto px-4 py-16">
            <div className="max-w-4xl mx-auto text-center">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-8 glow-orange">
                <Printer className="w-10 h-10 text-primary" />
              </div>
              <h1 className="font-display text-4xl md:text-5xl font-bold mb-6">
                Sobre a <span className="text-gradient">Tridim</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Somos uma empresa apaixonada por tecnologia e inovação, especializada em impressão 3D sob demanda. 
                Nossa missão é transformar ideias em produtos únicos, combinando criatividade, qualidade e 
                sustentabilidade em cada projeto.
              </p>
            </div>
          </section>

          {/* Values */}
          <section className="bg-card py-16">
            <div className="container mx-auto px-4">
              <h2 className="font-display text-3xl font-bold text-center mb-12">
                Nossos <span className="text-gradient">Valores</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="p-6 rounded-xl bg-background border border-border hover:border-primary/50 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Target className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2">Qualidade</h3>
                  <p className="text-muted-foreground text-sm">
                    Cada peça passa por rigoroso controle de qualidade para garantir a perfeição.
                  </p>
                </div>

                <div className="p-6 rounded-xl bg-background border border-border hover:border-primary/50 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Lightbulb className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2">Inovação</h3>
                  <p className="text-muted-foreground text-sm">
                    Utilizamos as mais avançadas tecnologias de impressão 3D do mercado.
                  </p>
                </div>

                <div className="p-6 rounded-xl bg-background border border-border hover:border-primary/50 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2">Atendimento</h3>
                  <p className="text-muted-foreground text-sm">
                    Suporte dedicado em todas as etapas do seu projeto.
                  </p>
                </div>

                <div className="p-6 rounded-xl bg-background border border-border hover:border-primary/50 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Award className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2">Compromisso</h3>
                  <p className="text-muted-foreground text-sm">
                    Prazos respeitados e transparência em toda a operação.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Story */}
          <section className="container mx-auto px-4 py-16">
            <div className="max-w-4xl mx-auto">
              <h2 className="font-display text-3xl font-bold text-center mb-8">
                Nossa <span className="text-gradient">História</span>
              </h2>

              <div className="space-y-6 text-muted-foreground">
                <p>
                  A Tridim nasceu da paixão por transformar o impossível em realidade. Fundada por 
                  entusiastas de tecnologia e design, nossa jornada começou com uma simples impressora 
                  3D e um sonho: democratizar o acesso à fabricação digital de alta qualidade.
                </p>
                <p>
                  Hoje, contamos com equipamentos de última geração e uma equipe especializada que 
                  trabalha incansavelmente para entregar produtos que superam as expectativas de 
                  nossos clientes. Seja um protótipo único, uma peça decorativa ou um item funcional, 
                  cada projeto é tratado com dedicação e cuidado.
                </p>
                <p>
                  Acreditamos que a impressão 3D é mais do que uma tecnologia — é uma forma de dar 
                  vida às ideias. Por isso, investimos constantemente em novos materiais, técnicas 
                  e processos para oferecer sempre o melhor resultado possível.
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 pt-12 border-t border-border">
                <div className="text-center">
                  <div className="font-display text-4xl font-bold text-gradient">500+</div>
                  <div className="text-sm text-muted-foreground mt-1">Projetos Entregues</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-4xl font-bold text-gradient">98%</div>
                  <div className="text-sm text-muted-foreground mt-1">Clientes Satisfeitos</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-4xl font-bold text-gradient">5+</div>
                  <div className="text-sm text-muted-foreground mt-1">Anos de Experiência</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-4xl font-bold text-gradient">24h</div>
                  <div className="text-sm text-muted-foreground mt-1">Suporte Ativo</div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default About;
