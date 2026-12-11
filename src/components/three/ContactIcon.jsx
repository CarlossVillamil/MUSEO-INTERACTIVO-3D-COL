import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { ExtrudeGeometry } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import bodyFontUrl from '@fontsource/newsreader/files/newsreader-latin-400-normal.woff?url';
import { PEDESTAL_HEIGHT } from '../../scene/layout';
import { PALETTE } from '../../scene/palette';

// Tamaño del ícono (m) y altura a la que flota sobre el pedestal
const ICON_SIZE = 0.42;
const FLOAT_HEIGHT = 0.55;

/**
 * Extruye un trazado SVG de 24 × 24 y lo centra. El SVG tiene la y hacia
 * abajo: se refleja y se invierte el orden de los triángulos para que las
 * caras sigan mirando hacia afuera.
 */
function createIconGeometry(path) {
  const { paths } = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${path}"/></svg>`
  );
  const shapes = paths.flatMap((p) => SVGLoader.createShapes(p));
  const geometry = new ExtrudeGeometry(shapes, {
    depth: 2.4,
    bevelEnabled: true,
    bevelThickness: 0.3,
    bevelSize: 0.2,
    bevelSegments: 2,
  });
  geometry.center();
  geometry.scale(ICON_SIZE / 24, -ICON_SIZE / 24, ICON_SIZE / 24);
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < position.count; i += 3) {
    [position, normal, uv].forEach((attribute) => {
      const { itemSize, array } = attribute;
      for (let k = 0; k < itemSize; k++) {
        const a = (i + 1) * itemSize + k;
        const b = (i + 2) * itemSize + k;
        [array[a], array[b]] = [array[b], array[a]];
      }
    });
  }
  return geometry;
}

/**
 * Enlace de contacto exhibido como pieza: el logo de la marca se mece y flota
 * sobre un pedestal. Con la mira encima crece y avisa; con un clic abre el
 * perfil en una pestaña nueva.
 */
export default function ContactIcon({ link, stand }) {
  const geometry = useMemo(() => createIconGeometry(link.icon), [link.icon]);
  const iconRef = useRef(null);
  const [aimed, setAimed] = useState(false);

  useFrame(({ clock }) => {
    const icon = iconRef.current;
    if (!icon) return;
    // Se mece de frente a la sala: si girara completo se leería al revés
    icon.rotation.y = Math.sin(clock.elapsedTime * 0.8) * 0.45;
    icon.position.y =
      PEDESTAL_HEIGHT + FLOAT_HEIGHT + Math.sin(clock.elapsedTime * 1.4) * 0.04;
    const scale = aimed ? 1.18 : 1;
    icon.scale.setScalar(icon.scale.x + (scale - icon.scale.x) * 0.2);
  });

  const open = (event) => {
    event.stopPropagation();
    window.open(link.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <group position={[stand.x, 0, stand.z]} rotation={[0, stand.rotationY, 0]}>
      <mesh position={[0, PEDESTAL_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.6, PEDESTAL_HEIGHT, 0.6]} />
        <meshStandardMaterial color={PALETTE.zocalo} roughness={0.7} />
      </mesh>
      <mesh
        ref={iconRef}
        geometry={geometry}
        position={[0, PEDESTAL_HEIGHT + FLOAT_HEIGHT, 0]}
        castShadow
        onClick={open}
        onPointerOver={(event) => {
          event.stopPropagation();
          setAimed(true);
        }}
        onPointerOut={() => setAimed(false)}
      >
        <meshStandardMaterial
          color={link.color}
          emissive={link.color}
          emissiveIntensity={aimed ? 0.45 : 0.15}
          metalness={0.3}
          roughness={0.35}
        />
      </mesh>
      {/* Cartela en la cara frontal del pedestal */}
      <Text
        font={bodyFontUrl}
        position={[0, PEDESTAL_HEIGHT - 0.17, 0.302]}
        fontSize={0.1}
        color={PALETTE.cal}
        anchorX="center"
        anchorY="middle"
      >
        {link.label}
      </Text>
      <Text
        font={bodyFontUrl}
        position={[0, PEDESTAL_HEIGHT - 0.34, 0.302]}
        fontSize={0.045}
        maxWidth={0.54}
        textAlign="center"
        color={PALETTE.cal}
        fillOpacity={0.75}
        anchorX="center"
        anchorY="middle"
      >
        {aimed ? 'Clic para abrir' : link.handle}
      </Text>
    </group>
  );
}
