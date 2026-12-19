import coffee from '../assets/experiences/coffee.jpg';
import nature from '../assets/experiences/nature.jpg';
import food from '../assets/experiences/food.jpg';
import games from '../assets/experiences/games.jpg';
import craft from '../assets/experiences/craft.jpg';
import music from '../assets/experiences/music.jpg';

const photos = {
  coffee: { src: coffee, alt: 'Foto de ambiente: café con arte latte' },
  nature: { src: nature, alt: 'Foto de ambiente: un sendero entre árboles' },
  food: { src: food, alt: 'Foto de ambiente: una comida servida a la mesa' },
  games: { src: games, alt: 'Foto de ambiente: personas compartiendo un juego de mesa' },
  craft: { src: craft, alt: 'Foto de ambiente: manos trabajando con cerámica' },
  music: { src: music, alt: 'Foto de ambiente: luces de un concierto' },
};
const categoryPhotos: Record<string, keyof typeof photos> = {
  cafe: 'coffee', lectura: 'coffee', alojamiento: 'coffee', gastronomia: 'food', cocina: 'food',
  paseo: 'nature', naturaleza: 'nature', fotografia: 'nature', movimiento: 'nature',
  taller: 'craft', juegos: 'games', baile: 'music', musica: 'music', social: 'games',
};
export const experiencePhoto = (category: string) => photos[categoryPhotos[category] ?? 'nature'];
