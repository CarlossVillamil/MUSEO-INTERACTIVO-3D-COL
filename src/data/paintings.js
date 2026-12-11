/**
 * Cuadros colgados en las salas: pinturas, grabados y fotografías del
 * periodo, de Wikimedia Commons. Datos puros.
 *
 * - `file`: imagen en `public/media/cuadros/` (JPEG de hasta 1024 px).
 * - `aspect`: ancho / alto de la imagen, para el tamaño del marco.
 *
 * El orden dentro de cada sala define su lugar en los muros libres (ver
 * `getPaintingPlacements` en scene/layout.js).
 */
export const PAINTINGS_BASE_URL = '/media/cuadros/';

export const PAINTINGS = [
  {
    id: 'cuadro-hombre-dorado',
    roomId: 'sala-precolombina',
    title: 'El Hombre Dorado',
    author: 'Theodor de Bry',
    date: '1590',
    file: 'hombre-dorado.jpg',
    aspect: 970 / 751,
    license: 'Dominio público',
    url: "https://commons.wikimedia.org/wiki/File:Theodor_de_Bry's_Golden_Man.png",
  },
  {
    id: 'cuadro-laguna-guatavita',
    roomId: 'sala-precolombina',
    title: 'Laguna de Guatavita',
    author: 'Burkhard Mücke',
    date: '2020',
    file: 'laguna-guatavita.jpg',
    aspect: 1024 / 577,
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Laguna_Guatavita_06.jpg',
  },
  {
    id: 'cuadro-anunciacion',
    roomId: 'sala-colonia',
    title: 'Anunciación',
    author: 'Gregorio Vásquez de Arce y Ceballos',
    date: 'Siglo XVII',
    file: 'anunciacion.jpg',
    aspect: 796 / 1024,
    license: 'Dominio público',
    url: 'https://commons.wikimedia.org/wiki/File:Gregorio_V%C3%A1squez_de_Arce_y_Ceballos_-_Annunciation_-sXVII_-Museo_de_Arte_Colonial_Bogota.jpg',
  },
  {
    id: 'cuadro-santa-rosa',
    roomId: 'sala-colonia',
    title: 'Santa Rosa de Lima',
    author: 'Gregorio Vásquez de Arce y Ceballos',
    date: 'Siglo XVII',
    file: 'santa-rosa.jpg',
    aspect: 743 / 1024,
    license: 'Dominio público',
    url: 'https://commons.wikimedia.org/wiki/File:Gregorio_V%C3%A1squez_de_Arce_y_Ceballos_-_Saint_Rose_of_Lima_-sXVII_-Museo_de_Arte_Colonial_Bogota.jpg',
  },
  {
    id: 'cuadro-bolivar',
    roomId: 'sala-independencia',
    title: 'Simón Bolívar',
    author: 'José Gil de Castro',
    date: '1825',
    file: 'bolivar.jpg',
    aspect: 710 / 1024,
    license: 'Dominio público',
    url: 'https://commons.wikimedia.org/wiki/File:Sim%C3%B3n_Bol%C3%ADvar,_1825_(cropped).jpg',
  },
  {
    id: 'cuadro-santander',
    roomId: 'sala-independencia',
    title: 'Francisco de Paula Santander',
    author: 'Pintor no identificado',
    date: 'Antes de 1841',
    file: 'santander.jpg',
    aspect: 809 / 1024,
    license: 'Dominio público',
    url: 'https://commons.wikimedia.org/wiki/File:Francisco_de_Paula_Santander_-_Museo_Nacional_de_Colombia.jpg',
  },
  {
    id: 'cuadro-nunez',
    roomId: 'sala-republica',
    title: 'Rafael Núñez',
    author: 'Epifanio Garay',
    date: 'Siglo XIX',
    file: 'nunez.jpg',
    aspect: 548 / 572,
    license: 'Dominio público',
    url: 'https://commons.wikimedia.org/wiki/File:Nu%C3%B1ez.png',
  },
  {
    id: 'cuadro-congreso-cucuta',
    roomId: 'sala-republica',
    title: 'El Congreso de Cúcuta',
    author: 'Ricardo Acevedo Bernal',
    date: '1926',
    file: 'congreso-cucuta.jpg',
    aspect: 390 / 561,
    license: 'Dominio público',
    url: 'https://commons.wikimedia.org/wiki/File:Congreso_de_C%C3%BAcuta.jpg',
  },
];

export const getPaintingsByRoom = (roomId) =>
  PAINTINGS.filter((painting) => painting.roomId === roomId);
