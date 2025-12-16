import { useState, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea'; // Se não tiver, use <textarea> normal
import { Upload, Send, FileCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

const RequestQuote = () => {
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    whatsapp: '',
    description: ''
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append('name', formData.name);
    data.append('email', formData.email);
    data.append('whatsapp', formData.whatsapp);
    data.append('description', formData.description);

    if (fileInputRef.current?.files?.[0]) {
      data.append('file', fileInputRef.current.files[0]);
    }

    try {
      // Ajuste para usar fetch direto se sua api helper não suportar FormData automático
      // Mas geralmente o api helper (axios ou fetch wrapper) funciona. 
      // Vou usar fetch direto para garantir o boundary do multipart/form-data
      const token = localStorage.getItem('@Tridim:token'); 
      
      // MUDAR PARA SEU IP OU LOCALHOST
      const baseUrl = 'http://192.168.32.7:3000'; 
      
      const response = await fetch(`${baseUrl}/quotes`, {
        method: 'POST',
        body: data
        // headers: não coloque Content-Type aqui!
      });

      if (!response.ok) throw new Error();

      toast.success("Solicitação enviada! Entraremos em contato em breve.");
      
      // Limpar form
      setFormData({ name: '', email: '', whatsapp: '', description: '' });
      setFileName('');
      if (fileInputRef.current) fileInputRef.current.value = '';

    } catch (error) {
      console.error(error);
      toast.error("Erro ao enviar solicitação.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Solicitar Orçamento - Tridim</title>
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />

        <main className="flex-1 pt-32 pb-20 container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-10">
              <h1 className="font-display font-bold text-4xl mb-4">Projeto Personalizado</h1>
              <p className="text-muted-foreground text-lg">
                Tem um arquivo STL ou uma ideia única? Mande para a gente que analisamos a viabilidade e te passamos um orçamento.
              </p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-8 shadow-lg">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Seu Nome</label>
                    <Input 
                      placeholder="Como podemos te chamar?" 
                      required
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">WhatsApp</label>
                    <Input 
                      placeholder="(00) 00000-0000" 
                      required
                      value={formData.whatsapp}
                      onChange={e => setFormData({...formData, whatsapp: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email para Contato</label>
                  <Input 
                    type="email" 
                    placeholder="seu@email.com" 
                    required
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Descrição do Projeto</label>
                  <textarea 
                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Descreva detalhes como: tamanho desejado, cor, material (PLA/Resina), finalidade da peça..."
                    required
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium block">Arquivo 3D (Opcional)</label>
                  <div 
                    className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:bg-secondary/30 transition-colors cursor-pointer relative"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input 
                      type="file" 
                      className="hidden" 
                      ref={fileInputRef}
                      accept=".stl,.obj,.3mf,.step,.zip"
                      onChange={handleFileChange}
                    />
                    
                    {fileName ? (
                      <div className="flex flex-col items-center text-primary animate-in zoom-in">
                        <FileCheck className="w-10 h-10 mb-2" />
                        <span className="font-bold">{fileName}</span>
                        <span className="text-xs text-muted-foreground mt-1">Clique para trocar</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center text-muted-foreground">
                        <Upload className="w-10 h-10 mb-2" />
                        <span className="font-medium">Clique para selecionar arquivo</span>
                        <span className="text-xs mt-1">Suporta .STL, .OBJ, .ZIP (Max 50MB)</span>
                      </div>
                    )}
                  </div>
                </div>

                <Button 
                  type="submit" 
                  variant="hero" 
                  className="w-full h-12 text-lg font-bold"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <><Send className="w-5 h-5 mr-2" /> Enviar Solicitação</>}
                </Button>

              </form>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default RequestQuote;