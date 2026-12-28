import hat from "../assets/mock/hat.jpeg";
import shirt from "../assets/mock/shirt.jpeg";
import pants from "../assets/mock/pants.jpeg";
import shoes from "../assets/mock/shoes.jpeg";

export interface ClothingItem {
  id: number;
  category: string;
  colour: string;
  size: string;
  fabric: string;
  image_path: string;         // immer vorhanden im Mock
}

export const clothingMock: ClothingItem[] = [
  { id: 1, category: "Hut", colour: "Schwarz", size: "L", fabric: "Wolle", image_path: hat },
  { id: 2, category: "Oberteil", colour: "Weiß", size: "M", fabric: "Baumwolle", image_path: shirt },
  { id: 3, category: "Hose", colour: "Blau", size: "32", fabric: "Denim", image_path: pants },
  { id: 4, category: "Schuhe", colour: "Braun", size: "43", fabric: "Leder", image_path: shoes },
];
