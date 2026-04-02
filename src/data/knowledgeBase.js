export const cropData = [
  { id: 1, name: "Maize", scientific_name: "Zea mays", description: "Staple cereal vulnerable to Fall Armyworm, MLN, Stalk Borer. Use tolerant varieties.", type: "crop", tags: ["Maize"] },
  { id: 2, name: "Common Bean", scientific_name: "Phaseolus vulgaris", description: "Bean fly, Angular Leaf Spot, Aphids. Intercropping reduces pest pressure.", type: "crop", tags: ["Common Bean", "Bean"] },
  { id: 3, name: "Tomato", scientific_name: "Solanum lycopersicum", description: "Tuta absoluta, Late Blight, Bacterial Wilt. Regular scouting advised.", type: "crop", tags: ["Tomato"] },
  { id: 4, name: "Cassava", scientific_name: "Manihot esculenta", description: "Cassava Mosaic Disease & mealybug. Plant certified disease-free cuttings.", type: "crop", tags: ["Cassava"] },
  { id: 5, name: "Potato", scientific_name: "Solanum tuberosum", description: "Late blight, bacterial wilt. Use certified seed tubers.", type: "crop", tags: ["Potato"] },
  { id: 6, name: "Sorghum", scientific_name: "Sorghum bicolor", description: "Shoot fly, stem borer. Resistant varieties available.", type: "crop", tags: ["Sorghum"] },
  { id: 7, name: "Coffee", scientific_name: "Coffea arabica", description: "Coffee berry borer, leaf rust. Shade management reduces pest incidence.", type: "crop", tags: ["Coffee"] }
];

export const pestData = [
  { id: 101, name: "Fall Armyworm", scientific_name: "Spodoptera frugiperda", description: "Attacks maize, sorghum. Early detection crucial. Use neem, push-pull technology.", type: "pest", tags: ["Fall Armyworm", "Maize"] },
  { id: 102, name: "Tuta absoluta", scientific_name: "Tuta absoluta", description: "Tomato leaf miner; causes yield loss up to 80%. Use pheromone traps.", type: "pest", tags: ["Tuta absoluta", "Tomato"] },
  { id: 103, name: "Bean Fly", scientific_name: "Ophiomyia phaseoli", description: "Seedling damage in beans. Seed dressing with approved insecticides.", type: "pest", tags: ["Bean Fly", "Common Bean", "Bean"] },
  { id: 104, name: "Aphids", scientific_name: "Aphis fabae", description: "Virus vector. Control with neem oil or natural predators like ladybirds.", type: "pest", tags: ["Aphids"] },
  { id: 105, name: "Stalk Borer", scientific_name: "Busseola fusca", description: "Maize stem borer causing deadheart. Early planting reduces damage.", type: "pest", tags: ["Stalk Borer", "Maize"] }
];

export const diseaseData = [
  { id: 201, name: "Maize Lethal Necrosis", scientific_name: "MLN complex", description: "Viral disease causing severe yield loss. Use MLN-tolerant hybrids.", type: "disease", tags: ["Maize Lethal Necrosis", "MLN", "Maize"] },
  { id: 202, name: "Late Blight", scientific_name: "Phytophthora infestans", description: "Tomato/potato; rapid spread. Fungicide application at early symptoms.", type: "disease", tags: ["Late Blight", "Tomato", "Potato"] },
  { id: 203, name: "Cassava Mosaic", scientific_name: "Begomovirus", description: "Leaf distortion & stunting. Use resistant varieties.", type: "disease", tags: ["Cassava Mosaic", "Cassava"] },
  { id: 204, name: "Angular Leaf Spot", scientific_name: "Pseudocercospora griseola", description: "Beans, angular necrotic spots. Crop rotation and resistant varieties.", type: "disease", tags: ["Angular Leaf Spot", "Common Bean", "Bean"] },
  { id: 205, name: "Bacterial Wilt", scientific_name: "Ralstonia solanacearum", description: "Tomato, potato sudden wilting. Soil solarization and rotation.", type: "disease", tags: ["Bacterial Wilt", "Tomato", "Potato"] }
];

export const allItems = [...cropData, ...pestData, ...diseaseData];