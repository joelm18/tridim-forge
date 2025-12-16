import { Helmet } from 'react-helmet-async';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { FeaturedProducts } from '@/components/FeaturedProducts';
import { Features } from '@/components/Features';
import { CTA } from '@/components/CTA';
import { Footer } from '@/components/Footer';

const Index = () => {
  return (
    <>
      <Helmet>
        <title>Tridim - Impressão 3D Sob Medida para Suas Ideias</title>
        <meta name="description" content="Loja virtual de impressão 3D sob demanda. Produtos personalizados com alta qualidade em PLA, ABS, PETG e Resina. Transforme suas ideias em realidade." />
      </Helmet>
      
      {/* Adicionado flex-col para organizar o layout verticalmente */}
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        
        {/* AQUI ESTÁ A MÁGICA: 
            pt-32 = Adiciona o espaço no topo para o Navbar não cobrir o Hero 
            flex-1 = Faz o conteúdo ocupar todo o espaço disponível, empurrando o footer pra baixo
        */}
        <main className="flex-1 pt-20">
          <Hero />
          <FeaturedProducts />
          <Features />
          <CTA />
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default Index;