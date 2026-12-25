// Each dish's own photograph, bundled with the app and keyed by the dish id the menu uses.
const dishImages: Record<string, number> = {
  "chicken-biryani": require("../assets/dishes/chicken-biryani.jpg"),
  "mutton-biryani": require("../assets/dishes/mutton-biryani.jpg"),
  "paneer-biryani": require("../assets/dishes/paneer-biryani.jpg"),
  "double-ka-meetha": require("../assets/dishes/double-ka-meetha.jpg"),
  "butter-chicken": require("../assets/dishes/butter-chicken.jpg"),
  "dal-makhani": require("../assets/dishes/dal-makhani.jpg"),
  "garlic-naan": require("../assets/dishes/garlic-naan.jpg"),
  "paneer-butter-masala": require("../assets/dishes/paneer-butter-masala.jpg"),
  "masala-dosa": require("../assets/dishes/masala-dosa.jpg"),
  "idli-sambar": require("../assets/dishes/idli-sambar.jpg"),
  "medu-vada": require("../assets/dishes/medu-vada.jpg"),
  "filter-coffee": require("../assets/dishes/filter-coffee.jpg"),
  margherita: require("../assets/dishes/margherita.jpg"),
  "peri-peri-chicken": require("../assets/dishes/peri-peri-chicken.jpg"),
  "garlic-bread": require("../assets/dishes/garlic-bread.jpg"),
  tiramisu: require("../assets/dishes/tiramisu.jpg"),
};

/** The dish's photo, or undefined for a dish added to the menu after this build. */
export function dishImage(dishId: string): number | undefined {
  return dishImages[dishId];
}
