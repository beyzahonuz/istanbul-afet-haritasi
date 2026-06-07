import coastImage from '../assets/category-coast.png'
import parkImage from '../assets/category-park.png'
import schoolyardImage from '../assets/category-schoolyard.png'
import sportsImage from '../assets/category-sports.png'
import squareImage from '../assets/category-square.png'

export const estimatedCapacityByCategory = {
  Park: 300,
  Meydan: 500,
  'Açık Spor Alanı': 200,
  'Sahil Alanı': 700,
  'Yeşil Alan': 250,
  'Okul Bahçesi': 250,
}

export const categoryMedia = {
  Park: parkImage,
  Meydan: squareImage,
  'Açık Spor Alanı': sportsImage,
  'Sahil Alanı': coastImage,
  'Yeşil Alan': parkImage,
  'Okul Bahçesi': schoolyardImage,
}
