import { Suspense } from 'react';
import { Text, useTexture } from '@react-three/drei';
import { SRGBColorSpace } from 'three';
import labelFontUrl from '@fontsource/newsreader/files/newsreader-latin-400-normal.woff?url';
import { PAINTINGS_BASE_URL } from '../../data/paintings';
import { PALETTE } from '../../scene/palette';

// Tamaño máximo del lienzo (m): los verticales se limitan por el alto
const MAX_WIDTH = 1.3;
const MAX_HEIGHT = 1.15;
const FRAME_WIDTH = 0.07;
const FRAME_DEPTH = 0.05;
const FRAME_COLOR = '#8a6a32';
// Brillo propio del lienzo: lo deja legible sin un foco por cuadro (las
// luces con sombra están reservadas a las vitrinas)
const CANVAS_GLOW = 0.28;

/** La imagen es sRGB y se ve en ángulo: filtrado anisotrópico. */
function configure(texture) {
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
}

/** Ancho y alto del lienzo según la proporción de la imagen. */
const canvasSize = (aspect) =>
  aspect >= MAX_WIDTH / MAX_HEIGHT
    ? [MAX_WIDTH, MAX_WIDTH / aspect]
    : [MAX_HEIGHT * aspect, MAX_HEIGHT];

function Canvas({ painting, width, height }) {
  const texture = useTexture(PAINTINGS_BASE_URL + painting.file, configure);

  return (
    <mesh position={[0, 0, FRAME_DEPTH / 2 + 0.002]}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        map={texture}
        emissiveMap={texture}
        emissive="#ffffff"
        emissiveIntensity={CANVAS_GLOW}
        roughness={0.85}
      />
    </mesh>
  );
}

/**
 * Cuadro colgado en el muro: marco de madera dorada, el lienzo con la
 * imagen (se carga aparte, sin demorar la entrada) y una cartela con el
 * título, el autor y la fecha.
 */
export default function Painting({ painting, placement }) {
  const [width, height] = canvasSize(painting.aspect);
  const outerWidth = width + FRAME_WIDTH * 2;
  const outerHeight = height + FRAME_WIDTH * 2;

  return (
    <group
      name={painting.id}
      position={[placement.x, placement.y, placement.z]}
      rotation={[0, placement.rotationY, 0]}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[outerWidth, outerHeight, FRAME_DEPTH]} />
        <meshStandardMaterial
          color={FRAME_COLOR}
          metalness={0.5}
          roughness={0.45}
        />
      </mesh>
      <Suspense fallback={null}>
        <Canvas painting={painting} width={width} height={height} />
      </Suspense>
      <Text
        font={labelFontUrl}
        position={[-outerWidth / 2, -outerHeight / 2 - 0.06, 0]}
        fontSize={0.045}
        maxWidth={outerWidth}
        lineHeight={1.3}
        color={PALETTE.cal}
        fillOpacity={0.85}
        anchorX="left"
        anchorY="top"
      >
        {`${painting.title}\n${painting.author}, ${painting.date}`}
      </Text>
    </group>
  );
}
