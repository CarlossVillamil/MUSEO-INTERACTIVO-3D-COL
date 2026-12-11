import { Text, useTexture } from '@react-three/drei';
import displayFontUrl from '@fontsource/newsreader/files/newsreader-latin-400-italic.woff?url';
import bodyFontUrl from '@fontsource/newsreader/files/newsreader-latin-400-normal.woff?url';
import { CONTACT_LINKS, PORTFOLIO } from '../../data/portfolio';
import { COMMON_AREAS } from '../../data/rooms';
import { getContactStands } from '../../scene/layout';
import { PALETTE, mixColors } from '../../scene/palette';
import ContactIcon from './ContactIcon';

const VESTIBULE = COMMON_AREAS.find((area) => area.id === 'vestibulo');
// Las placas se apoyan sobre la cara del muro (0,1 m de espesor), por
// encima del zócalo
const WALL_FACE = 0.1 + 0.02;
const BOARD_DEPTH = 0.04;
const BOARD_COLOR = mixColors(PALETTE.zocalo, '#000000', 0.45);
const GOLD = '#a8843f';
const FRONT = BOARD_DEPTH / 2 + 0.002;

/** Tablero oscuro con filete dorado, como las placas de las salas. */
function Board({ width, height, children, ...props }) {
  return (
    <group {...props}>
      <mesh position={[0, 0, -0.004]}>
        <boxGeometry
          args={[width + 0.06, height + 0.06, BOARD_DEPTH - 0.008]}
        />
        <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh receiveShadow>
        <boxGeometry args={[width, height, BOARD_DEPTH]} />
        <meshStandardMaterial
          color={BOARD_COLOR}
          emissive={BOARD_COLOR}
          emissiveIntensity={0.4}
          roughness={0.85}
        />
      </mesh>
      {children}
    </group>
  );
}

function Logo({ url, size, ...props }) {
  const texture = useTexture(url);
  return (
    <mesh {...props}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  );
}

/** Placa del muro oeste: el proyecto, su autor y la universidad. */
function ProjectBoard() {
  const width = 4.4;
  const height = 2.3;
  const left = -width / 2 + 0.3;
  const { minX, minZ, maxZ } = VESTIBULE.bounds;
  return (
    <Board
      width={width}
      height={height}
      position={[minX + WALL_FACE, 2.15, (minZ + maxZ) / 2]}
      rotation={[0, Math.PI / 2, 0]}
    >
      <Logo
        url={PORTFOLIO.logo}
        size={0.78}
        position={[width / 2 - 0.62, height / 2 - 0.58, FRONT]}
      />
      <Text
        font={bodyFontUrl}
        position={[left, height / 2 - 0.26, FRONT]}
        fontSize={0.085}
        letterSpacing={0.08}
        color={GOLD}
        anchorX="left"
        anchorY="top"
      >
        PROYECTO
      </Text>
      <Text
        font={displayFontUrl}
        position={[left, height / 2 - 0.42, FRONT]}
        fontSize={0.25}
        maxWidth={width - 1.4}
        lineHeight={1.05}
        color={PALETTE.cal}
        anchorX="left"
        anchorY="top"
      >
        {PORTFOLIO.project}
      </Text>
      <Text
        font={bodyFontUrl}
        position={[left, height / 2 - 1.02, FRONT]}
        fontSize={0.095}
        lineHeight={1.45}
        color={PALETTE.cal}
        anchorX="left"
        anchorY="top"
      >
        {`Un proyecto de ${PORTFOLIO.author}\n${PORTFOLIO.program} · ${PORTFOLIO.university}\n${PORTFOLIO.course}`}
      </Text>
      <Text
        font={bodyFontUrl}
        position={[left, -height / 2 + 0.68, FRONT]}
        fontSize={0.078}
        maxWidth={width - 0.6}
        lineHeight={1.5}
        color={PALETTE.cal}
        fillOpacity={0.8}
        anchorX="left"
        anchorY="top"
      >
        {PORTFOLIO.summary}
      </Text>
    </Board>
  );
}

/** Placa del muro este: las habilidades del proyecto, en dos columnas. */
function SkillsBoard() {
  const width = 3.2;
  const height = 2.3;
  const { maxX, minZ, maxZ } = VESTIBULE.bounds;
  const half = Math.ceil(PORTFOLIO.skills.length / 2);
  const columns = [
    PORTFOLIO.skills.slice(0, half),
    PORTFOLIO.skills.slice(half),
  ];
  return (
    <Board
      width={width}
      height={height}
      position={[maxX - WALL_FACE, 2.15, (minZ + maxZ) / 2]}
      rotation={[0, -Math.PI / 2, 0]}
    >
      <Text
        font={bodyFontUrl}
        position={[-width / 2 + 0.3, height / 2 - 0.26, FRONT]}
        fontSize={0.085}
        letterSpacing={0.08}
        color={GOLD}
        anchorX="left"
        anchorY="top"
      >
        HABILIDADES
      </Text>
      <Text
        font={displayFontUrl}
        position={[-width / 2 + 0.3, height / 2 - 0.42, FRONT]}
        fontSize={0.2}
        color={PALETTE.cal}
        anchorX="left"
        anchorY="top"
      >
        Con qué está hecho
      </Text>
      {columns.map((skills, c) => (
        <Text
          key={c}
          font={bodyFontUrl}
          position={[-width / 2 + 0.3 + c * 1.45, height / 2 - 0.82, FRONT]}
          fontSize={0.085}
          lineHeight={1.75}
          maxWidth={1.4}
          color={PALETTE.cal}
          anchorX="left"
          anchorY="top"
        >
          {skills.map((skill) => `·  ${skill}`).join('\n')}
        </Text>
      ))}
      <Text
        font={bodyFontUrl}
        position={[0, -height / 2 + 0.18, FRONT]}
        fontSize={0.06}
        color={PALETTE.cal}
        fillOpacity={0.7}
        anchorX="center"
        anchorY="bottom"
      >
        Contacto: apunta a un logo y haz clic
      </Text>
    </Board>
  );
}

/**
 * Vestíbulo como sala de presentación: el museo es también un portafolio.
 * A la izquierda, el proyecto y su autor; a la derecha, las habilidades y
 * los enlaces de contacto como piezas flotantes.
 */
export default function PortfolioHall() {
  const stands = getContactStands(CONTACT_LINKS.length);
  return (
    <group name="vestibulo">
      <ProjectBoard />
      <SkillsBoard />
      {CONTACT_LINKS.map((link, i) => (
        <ContactIcon key={link.id} link={link} stand={stands[i]} />
      ))}
    </group>
  );
}
