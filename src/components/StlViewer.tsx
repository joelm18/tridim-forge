import { Suspense } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, Stage, Center } from '@react-three/drei';
import { STLLoader } from 'three-stdlib';
import { Loader2, Cuboid } from 'lucide-react';

interface StlViewerProps {
  url: string;
}

const Model = ({ url }: { url: string }) => {
  const geometry = useLoader(STLLoader, url);
  
  // Rotação para corrigir o eixo Z-up
  return (
    <mesh 
      geometry={geometry} 
      rotation={[-Math.PI / 2, 0, 0]} 
      castShadow 
      receiveShadow
    >
      {/* Ajustei ligeiramente o material para ficar mais bonito no escuro */}
      <meshStandardMaterial 
        color="#f97316" // Laranja
        roughness={0.3} // Mais liso (reflete mais a luz)
        metalness={0.2} // Um pouco metálico
      />
    </mesh>
  );
};

export const StlViewer = ({ url }: StlViewerProps) => {
  return (
    // O container externo já tem bg-secondary/30, mas o Canvas precisa da sua própria cor interna
    <div className="w-full h-full min-h-[300px] bg-secondary/30 rounded-xl overflow-hidden relative border border-border">
      
      {/* Badge 3D */}
      <div className="absolute top-4 left-4 z-10 bg-background/80 backdrop-blur px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 border border-border shadow-sm text-foreground">
        <Cuboid className="w-4 h-4 text-primary" />
        Visualização 3D
      </div>
      
      {/* Instruções */}
      <div className="absolute bottom-4 left-0 right-0 z-10 text-center pointer-events-none">
         <span className="text-[10px] text-muted-foreground bg-background/80 px-3 py-1 rounded-full border border-border backdrop-blur">
            Gire e aproxime com o mouse/dedo
         </span>
      </div>

      <Canvas shadows camera={{ position: [0, 0, 150], fov: 50 }}>
        {/* --- A MÁGICA ACONTECE AQUI --- */}
        {/* Definimos a cor de fundo interna da cena 3D */}
        {/* Usei um cinza quase preto que combina com temas dark modernos */}
        <color attach="background" args={['#09090b']} /> 

        <Suspense fallback={null}>
          {/* Stage cria a iluminação de estúdio */}
          <Stage environment="city" intensity={0.5} adjustCamera>
             <Center>
                <Model url={url} />
             </Center>
          </Stage>
        </Suspense>
        
        <OrbitControls autoRotate autoRotateSpeed={1} makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 1.5} />
      </Canvas>

      {/* Loading Overlay */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 has-[+canvas:empty]:opacity-100 transition-opacity bg-background/50 z-20">
         <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    </div>
  );
};