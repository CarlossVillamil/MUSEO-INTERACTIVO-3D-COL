/**
 * Paneles informativos de las salas: un texto breve con una imagen o un
 * video sobre un momento o hallazgo del periodo. Datos puros.
 *
 * - `image` / `video`: archivos en `public/media/` (`MEDIA_BASE_URL`).
 * - `credit`: autor y licencia del medio, tomados de Wikimedia Commons.
 *
 * El orden dentro de cada sala define el lugar del panel en el muro frente
 * a la entrada (ver `getPanelPlacements` en scene/layout.js).
 */
export const MEDIA_BASE_URL = '/media/';

export const PANELS = [
  {
    id: 'panel-balsa-muisca',
    roomId: 'sala-precolombina',
    title: 'La balsa de El Dorado',
    text: 'Hallada en 1969 en una cueva de Pasca, Cundinamarca, la Balsa Muisca representa la ceremonia de la laguna de Guatavita: el nuevo cacique, cubierto de polvo de oro, entraba al agua en una balsa y ofrendaba oro a los dioses. Ese rito dio origen a la leyenda de El Dorado.',
    image: {
      file: 'balsa-muisca.jpg',
      alt: 'Balsa Muisca de oro exhibida en el Museo del Oro de Bogotá',
    },
    credit: {
      author: 'Mario Roberto Durán Ortiz (Mariordo)',
      license: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Muisca_Raft_Gold_Museum_BOG_03_2018_8514.jpg',
    },
  },
  {
    id: 'panel-arte-colonial',
    roomId: 'sala-colonia',
    title: 'El arte de la fe',
    text: 'Gregorio Vásquez de Arce y Ceballos (1638 – 1711), pintor nacido en Santa Fe, fue el gran artista de la Nueva Granada. Sus obras religiosas, como esta Sagrada Familia, llenaron templos y conventos: el arte fue una herramienta de evangelización.',
    image: {
      file: 'sagrada-familia.jpg',
      alt: 'Pintura de la Sagrada Familia de Gregorio Vásquez de Arce y Ceballos',
    },
    credit: {
      author: 'Gregorio Vásquez de Arce y Ceballos',
      license: 'CC0',
      url: 'https://commons.wikimedia.org/wiki/File:Sagrada_Familia_siglo_XVII.jpg',
    },
  },
  {
    id: 'panel-batalla-boyaca',
    roomId: 'sala-independencia',
    title: 'La Batalla de Boyacá',
    text: 'El 7 de agosto de 1819, el ejército de Simón Bolívar y Francisco de Paula Santander derrotó a las tropas realistas junto al puente sobre el río Teatinos. La victoria abrió el camino a Santa Fe y selló la independencia de la Nueva Granada.',
    image: {
      file: 'batalla-de-boyaca.jpg',
      alt: 'Pintura de la Batalla de Boyacá de Martín Tovar y Tovar',
    },
    credit: {
      author: 'Martín Tovar y Tovar',
      license: 'Dominio público',
      url: 'https://commons.wikimedia.org/wiki/File:Batalla_de_Boyaca_de_Martin_Tovar_y_Tovar.jpg',
    },
  },
  {
    id: 'panel-constitucion-1886',
    roomId: 'sala-republica',
    title: 'La Constitución de 1886',
    text: 'Redactada durante la Regeneración de Rafael Núñez, convirtió a los Estados Unidos de Colombia en la República de Colombia, con un gobierno central fuerte. Rigió más de un siglo, hasta la Constitución de 1991.',
    image: {
      file: 'constitucion-1886.jpg',
      alt: 'Primera página de la Constitución Política de Colombia de 1886',
    },
    credit: {
      author: 'Congreso de la República de Colombia',
      license: 'Dominio público',
      url: 'https://commons.wikimedia.org/wiki/File:Constituci%C3%B3n_pol%C3%ADtica_de_Colombia_de_1886.jpg',
    },
  },
  {
    id: 'panel-cafe',
    roomId: 'sala-republica',
    title: 'Del grano a la taza',
    text: 'En el siglo XX el café fue el principal producto de exportación de Colombia y transformó regiones enteras. El video muestra el proceso del café, del cultivo a la taza.',
    video: {
      file: 'cafe.webm',
      alt: 'Video sobre el cultivo y la producción del café',
    },
    credit: {
      author: 'CteachC',
      license: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Cafewiki.ogv',
    },
  },
];

export const getPanelsByRoom = (roomId) =>
  PANELS.filter((panel) => panel.roomId === roomId);
