import { Text } from '@react-three/drei';
import displayFontUrl from '@fontsource/newsreader/files/newsreader-latin-400-italic.woff?url';
import bodyFontUrl from '@fontsource/newsreader/files/newsreader-latin-400-normal.woff?url';
import { getRoomNumber } from '../../data/rooms';
import { CENTRAL_WALL, getCentralWall } from '../../scene/layout';
import { PALETTE, mixColors } from '../../scene/palette';

const { width, height, depth } = CENTRAL_WALL;
// Margen del texto respecto de los bordes del muro (m)
const MARGIN = 0.32;
// Borde superior del texto: a la altura de la vista, no del techo (m)
const TEXT_TOP = 2.25;
const FACE_Z = depth / 2 + 0.003;

/**
 * Muro exento al centro de la sala, de frente a la entrada: recibe al
 * visitante con el número y nombre de la sala, su periodo en grande y el
 * texto de sala. Su cara posterior lleva un cuadro (ver Room).
 */
export default function CentralWall({ room, children }) {
  const { x, z, rotationY } = getCentralWall(room);
  const left = -width / 2 + MARGIN;
  const top = TEXT_TOP;

  return (
    <group position={[x, 0, z]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={mixColors(room.color, PALETTE.cal, 0.16)}
          roughness={0.9}
        />
      </mesh>
      {/* Zócalo oscuro: separa el muro del piso */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[width + 0.02, 0.12, depth + 0.02]} />
        <meshStandardMaterial
          color={mixColors(room.color, '#000000', 0.45)}
          roughness={0.8}
        />
      </mesh>
      <Text
        font={bodyFontUrl}
        position={[left, top, FACE_Z]}
        fontSize={0.11}
        letterSpacing={0.02}
        color={PALETTE.cal}
        fillOpacity={0.75}
        anchorX="left"
        anchorY="top"
      >
        {`${getRoomNumber(room.id)}   ${room.name}`}
      </Text>
      <Text
        font={displayFontUrl}
        position={[left, top - 0.24, FACE_Z]}
        fontSize={0.38}
        maxWidth={width - MARGIN * 2}
        lineHeight={1}
        letterSpacing={-0.02}
        color={PALETTE.cal}
        anchorX="left"
        anchorY="top"
      >
        {room.period}
      </Text>
      <Text
        font={bodyFontUrl}
        position={[left, top - 0.98, FACE_Z]}
        fontSize={0.092}
        maxWidth={width - MARGIN * 2}
        lineHeight={1.5}
        color={PALETTE.cal}
        fillOpacity={0.88}
        anchorX="left"
        anchorY="top"
      >
        {room.intro}
      </Text>
      {/* Cara posterior: lo que reciba como hijo (un cuadro), girado */}
      <group position={[0, 0, -depth / 2]} rotation={[0, Math.PI, 0]}>
        {children}
      </group>
    </group>
  );
}
