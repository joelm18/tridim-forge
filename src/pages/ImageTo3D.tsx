import { useState, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Upload, Wand2, Download, RotateCcw, Loader2, ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

export default function ImageTo3D() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isConverted, setIsConverted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Por favor, selecione apenas arquivos de imagem.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setIsConverted(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setIsConverted(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleConvert = async () => {
    if (!selectedImage) return;
    
    setIsProcessing(true);
    
    // Simulating conversion process
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    setIsProcessing(false);
    setIsConverted(true);
    toast.success('Modelo 3D gerado com sucesso!');
  };

  const handleReset = () => {
    setSelectedImage(null);
    setIsConverted(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownload = () => {
    toast.info('Funcionalidade de download será habilitada com a integração completa.');
  };

  return (
    <>
      <Helmet>
        <title>Imagem para 3D - Tridim</title>
        <meta name="description" content="Transforme qualquer imagem em um modelo 3D imprimível com nossa tecnologia de IA avançada." />
      </Helmet>

      <Navbar />

      <main className="min-h-screen bg-background pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-6">
              <Wand2 className="w-4 h-4" />
              <span className="text-sm font-medium">Tecnologia IA</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Transforme Imagens em{' '}
              <span className="text-gradient">Modelos 3D</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Faça upload de qualquer imagem e nossa inteligência artificial irá transformá-la 
              em um modelo 3D pronto para impressão.
            </p>
          </div>

          {/* Main Content */}
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Upload Area */}
              <div className="space-y-4">
                <h2 className="font-display text-xl font-semibold text-foreground">
                  1. Selecione sua imagem
                </h2>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  className={`
                    relative aspect-square rounded-2xl border-2 border-dashed 
                    transition-all duration-300 cursor-pointer overflow-hidden
                    ${selectedImage 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-primary/50 bg-card hover:bg-card/80'
                    }
                  `}
                >
                  {selectedImage ? (
                    <img 
                      src={selectedImage} 
                      alt="Imagem selecionada" 
                      className="w-full h-full object-contain p-4"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8">
                      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                        <Upload className="w-10 h-10 text-muted-foreground" />
                      </div>
                      <div className="text-center">
                        <p className="text-foreground font-medium mb-1">
                          Arraste uma imagem aqui
                        </p>
                        <p className="text-muted-foreground text-sm">
                          ou clique para selecionar
                        </p>
                      </div>
                      <p className="text-muted-foreground text-xs">
                        PNG, JPG, WEBP até 10MB
                      </p>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>

                {selectedImage && (
                  <Button variant="outline" onClick={handleReset} className="w-full">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Selecionar outra imagem
                  </Button>
                )}
              </div>

              {/* Preview/Result Area */}
              <div className="space-y-4">
                <h2 className="font-display text-xl font-semibold text-foreground">
                  2. Resultado 3D
                </h2>
                <div className="aspect-square rounded-2xl border border-border bg-card overflow-hidden relative">
                  {isConverted ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-primary/10 to-transparent">
                      <div className="relative w-full h-full flex items-center justify-center">
                        {/* Simulated 3D preview with rotation effect */}
                        <div className="relative animate-float">
                          <img 
                            src={selectedImage!} 
                            alt="Modelo 3D" 
                            className="w-48 h-48 object-contain drop-shadow-2xl"
                            style={{
                              transform: 'perspective(500px) rotateY(-15deg) rotateX(5deg)',
                              filter: 'drop-shadow(0 25px 50px rgba(255, 102, 0, 0.3))'
                            }}
                          />
                          <div 
                            className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent rounded-lg"
                            style={{
                              transform: 'perspective(500px) rotateY(-15deg) rotateX(5deg)',
                            }}
                          />
                        </div>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-4 bg-primary/20 rounded-full blur-xl" />
                      </div>
                    </div>
                  ) : isProcessing ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                      <div className="relative">
                        <div className="w-24 h-24 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                        <Wand2 className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                      </div>
                      <p className="text-muted-foreground text-center">
                        Processando sua imagem...<br />
                        <span className="text-sm">Isso pode levar alguns segundos</span>
                      </p>
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-8">
                      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                        <ImageIcon className="w-10 h-10 text-muted-foreground" />
                      </div>
                      <p className="text-muted-foreground text-center">
                        O modelo 3D aparecerá aqui<br />
                        após a conversão
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  {!isConverted ? (
                    <Button 
                      variant="neon" 
                      className="w-full" 
                      size="lg"
                      disabled={!selectedImage || isProcessing}
                      onClick={handleConvert}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Convertendo...
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-5 h-5 mr-2" />
                          Converter para 3D
                        </>
                      )}
                    </Button>
                  ) : (
                    <>
                      <Button 
                        variant="neon" 
                        className="w-full" 
                        size="lg"
                        onClick={handleDownload}
                      >
                        <Download className="w-5 h-5 mr-2" />
                        Baixar Modelo 3D (.STL)
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => toast.info('Adicione ao carrinho para impressão sob demanda!')}
                      >
                        Solicitar Impressão
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="mt-16 grid md:grid-cols-3 gap-6">
              {[
                {
                  title: 'Upload Simples',
                  description: 'Arraste e solte qualquer imagem PNG, JPG ou WEBP para começar.'
                },
                {
                  title: 'IA Avançada',
                  description: 'Nossa tecnologia de ponta analisa e converte sua imagem em modelo 3D.'
                },
                {
                  title: 'Pronto para Imprimir',
                  description: 'Baixe o arquivo STL ou solicite a impressão diretamente conosco.'
                }
              ].map((item, index) => (
                <div 
                  key={index}
                  className="p-6 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-primary font-display font-bold">{index + 1}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
