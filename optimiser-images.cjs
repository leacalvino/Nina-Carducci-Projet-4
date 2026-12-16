const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const dossierSource = "./assets/images";
const dossierDestination = "./assets/images-optimisees";

async function optimiserImages(dossier) {
  const elements = fs.readdirSync(dossier);

  for (const element of elements) {
    const chemin = path.join(dossier, element);
    const informations = fs.statSync(chemin);

    if (informations.isDirectory()) {
      await optimiserImages(chemin);
      continue;
    }

    if (!/\.(jpg|jpeg|png)$/i.test(element)) continue;

    const cheminRelatif = path.relative(dossierSource, chemin);
    const destination = path.join(
      dossierDestination,
      cheminRelatif.replace(/\.(jpg|jpeg|png)$/i, ".webp"),
    );

    fs.mkdirSync(path.dirname(destination), { recursive: true });

    await sharp(chemin)
      .resize({
        width: 800,
        height: 800,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toFile(destination);

    console.log("Image optimisée :", destination);
  }
}

optimiserImages(dossierSource)
  .then(() => console.log("Optimisation terminée !"))
  .catch(console.error);
