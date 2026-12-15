// On crée une fonction qui reçoit jQuery en paramètre.
// Cela permet d'utiliser le symbole $ dans tout le plugin.
(function ($) {
  // Déclaration du plugin mauGallery.
  // Il sera utilisable sur les éléments HTML sélectionnés avec jQuery.
  $.fn.mauGallery = function (options) {
    // Fusionne les options par défaut avec celles transmises
    // depuis scripts.js.
    var options = $.extend($.fn.mauGallery.defaults, options);

    // Tableau qui servira à stocker les différentes catégories
    // présentes dans les images de la galerie.
    var tagsCollection = [];

    // Applique le fonctionnement du plugin à chaque galerie sélectionnée.
    return this.each(function () {
      // Crée un conteneur Bootstrap de type "row" pour organiser les images.
      $.fn.mauGallery.methods.createRowWrapper($(this));

      // Si la lightbox est activée, crée la fenêtre modale.
      if (options.lightBox) {
        $.fn.mauGallery.methods.createLightBox(
          $(this),
          options.lightboxId,
          options.navigation,
        );
      }

      // Active les événements : clic sur les images,
      // clic sur les filtres et navigation dans la modale.
      $.fn.mauGallery.listeners(options);

      // Parcourt toutes les images directement présentes dans la galerie.
      $(this)
        .children(".gallery-item")
        .each(function (index) {
          // Ajoute la classe img-fluid aux images
          // pour les rendre adaptatives à la taille de l'écran.
          $.fn.mauGallery.methods.responsiveImageItem($(this));

          // Déplace l'image dans le conteneur de la galerie.
          $.fn.mauGallery.methods.moveItemInRowWrapper($(this));

          // Place chaque image dans une colonne Bootstrap.
          $.fn.mauGallery.methods.wrapItemInColumn($(this), options.columns);

          // Récupère la catégorie associée à l'image.
          var theTag = $(this).data("gallery-tag");

          // Vérifie que l'affichage des filtres est activé,
          // que l'image possède une catégorie et que celle-ci
          // n'est pas déjà présente dans le tableau.
          if (
            options.showTags &&
            theTag !== undefined &&
            tagsCollection.indexOf(theTag) === -1
          ) {
            // Ajoute la catégorie au tableau.
            tagsCollection.push(theTag);
          }
        });

      // Si les filtres sont activés, les affiche sur la page.
      if (options.showTags) {
        $.fn.mauGallery.methods.showItemTags(
          $(this),
          options.tagsPosition,
          tagsCollection,
        );
      }

      // Affiche progressivement la galerie après son initialisation.
      $(this).fadeIn(500);
    });
  };

  // OPTIONS PAR DÉFAUT DU PLUGIN
  // Ces valeurs sont utilisées si aucune option différente
  // n'est fournie dans scripts.js.
  $.fn.mauGallery.defaults = {
    columns: 3, // Nombre de colonnes par défaut.
    lightBox: true, // Active la fenêtre modale.
    lightboxId: null, // Identifiant par défaut de la modale.
    showTags: true, // Affiche les filtres.
    tagsPosition: "bottom", // Position des filtres par défaut.
    navigation: true, // Active les flèches précédent/suivant.
  };

  // GESTION DES ÉVÉNEMENTS
  // Définit ce qui se passe lorsque l'utilisateur clique
  // sur les différents éléments de la galerie.
  $.fn.mauGallery.listeners = function (options) {
    // Au clic sur une image de la galerie :
    $(".gallery-item").on("click", function () {
      // Vérifie que la lightbox est activée
      // et que l'élément cliqué est bien une image.
      if (options.lightBox && $(this).prop("tagName") === "IMG") {
        // Ouvre la modale avec l'image sélectionnée.
        $.fn.mauGallery.methods.openLightBox($(this), options.lightboxId);
      } else {
        return;
      }
    });

    // Au clic sur un filtre, appelle la fonction de filtrage.
    $(".gallery").on("click", ".nav-link", $.fn.mauGallery.methods.filterByTag);

    // Au clic sur la flèche précédente, appelle prevImage().
    $(".gallery").on("click", ".mg-prev", () =>
      $.fn.mauGallery.methods.prevImage(options.lightboxId),
    );

    // Au clic sur la flèche suivante, appelle nextImage().
    $(".gallery").on("click", ".mg-next", () =>
      $.fn.mauGallery.methods.nextImage(options.lightboxId),
    );
  };

  // FONCTIONS QUI FONT FONCTIONNER LA GALERIE
  $.fn.mauGallery.methods = {
    // CRÉATION DU CONTENEUR DES IMAGES
    createRowWrapper(element) {
      // Vérifie si le premier enfant de la galerie possède déjà la classe "row".
      // Si ce n'est pas le cas, crée un nouveau conteneur.
      if (!element.children().first().hasClass("row")) {
        element.append('<div class="gallery-items-row row"></div>');
      }
    },

    // PLACEMENT DES IMAGES DANS LES COLONNES
    wrapItemInColumn(element, columns) {
      // Si le nombre de colonnes est un nombre simple,
      // calcule la largeur de chaque colonne et enveloppe l'image.
      if (columns.constructor === Number) {
        element.wrap(
          `<div class='item-column mb-4 col-${Math.ceil(12 / columns)}'></div>`,
        );

        // Si les colonnes sont définies par taille d'écran,
        // construit les classes Bootstrap correspondantes.
      } else if (columns.constructor === Object) {
        var columnClasses = "";

        if (columns.xs) {
          columnClasses += ` col-${Math.ceil(12 / columns.xs)}`;
        }
        if (columns.sm) {
          columnClasses += ` col-sm-${Math.ceil(12 / columns.sm)}`;
        }
        if (columns.md) {
          columnClasses += ` col-md-${Math.ceil(12 / columns.md)}`;
        }
        if (columns.lg) {
          columnClasses += ` col-lg-${Math.ceil(12 / columns.lg)}`;
        }
        if (columns.xl) {
          columnClasses += ` col-xl-${Math.ceil(12 / columns.xl)}`;
        }

        // Ajoute les classes calculées autour de l'image.
        element.wrap(`<div class='item-column mb-4${columnClasses}'></div>`);
      } else {
        // Affiche une erreur dans la console si le format des colonnes
        // n'est ni un nombre ni un objet.
        console.error(
          `Columns should be defined as numbers or objects. ${typeof columns} is not supported.`,
        );
      }
    },

    // DÉPLACEMENT DES IMAGES DANS LE CONTENEUR PRINCIPAL
    moveItemInRowWrapper(element) {
      // Déplace l'image dans l'élément ayant la classe gallery-items-row.
      element.appendTo(".gallery-items-row");
    },

    // ADAPTATION DES IMAGES AUX ÉCRANS
    responsiveImageItem(element) {
      // Vérifie que l'élément est une image.
      if (element.prop("tagName") === "IMG") {
        // Ajoute la classe Bootstrap qui adapte l'image à son conteneur.
        element.addClass("img-fluid");
      }
    },

    // OUVERTURE DE LA FENÊTRE MODALE
    openLightBox(element, lightboxId) {
      // Récupère l'image cliquée et utilise son URL
      // comme source de l'image affichée dans la modale.
      $(`#${lightboxId}`)
        .find(".lightboxImage")
        .attr("src", element.attr("src"));

      // Ouvre ou ferme la fenêtre modale.
      $(`#${lightboxId}`).modal("toggle");
    },

    // AFFICHAGE DE L'IMAGE PRÉCÉDENTE DANS LA MODALE
    prevImage() {
      // Variable destinée à stocker l'image actuellement affichée.
      let activeImage = null;

      // Parcourt les images de la galerie.
      $("img.gallery-item").each(function () {
        // Compare leur URL avec celle de l'image affichée dans la modale.
        if ($(this).attr("src") === $(".lightboxImage").attr("src")) {
          // Si les URL correspondent, mémorise cette image.
          activeImage = $(this);
        }
      });

      // Récupère la catégorie actuellement sélectionnée.
      let activeTag = $(".tags-bar span.active-tag").data("images-toggle");

      // Tableau qui contiendra les images disponibles pour la navigation.
      let imagesCollection = [];

      // Si le filtre "Tous" est sélectionné :
      if (activeTag === "all") {
        // Parcourt toutes les colonnes de la galerie.
        $(".item-column").each(function () {
          // Vérifie qu'une image est directement présente dans la colonne.
          if ($(this).children("img").length) {
            // Ajoute cette image au tableau.
            imagesCollection.push($(this).children("img"));
          }
        });
      } else {
        // Si une catégorie précise est sélectionnée,
        // ne récupère que les images correspondant à cette catégorie.
        $(".item-column").each(function () {
          if ($(this).children("img").data("gallery-tag") === activeTag) {
            // Ajoute l'image correspondante au tableau.
            imagesCollection.push($(this).children("img"));
          }
        });
      }

      // Initialise l'index de l'image actuelle à 0.
      // La variable next servira à stocker l'image à afficher.
      let index = 0,
        next = null;

      // Parcourt le tableau pour retrouver la position
      // de l'image actuellement affichée.
      $(imagesCollection).each(function (i) {
        if ($(activeImage).attr("src") === $(this).attr("src")) {
          index = i;
        }
      });

      // Récupère l'image à la position précédente
      // ou, si elle n'existe pas, la dernière image du tableau.
      next =
        imagesCollection[index - 1] ||
        imagesCollection[imagesCollection.length - 1];

      // Met à jour la source de l'image affichée dans la modale.
      $(".lightboxImage").attr("src", $(next).attr("src"));
    },

    // AFFICHAGE DE L'IMAGE SUIVANTE DANS LA MODALE
    nextImage() {
      // Variable destinée à stocker l'image actuellement affichée.
      let activeImage = null;

      // Parcourt les images de la galerie.
      $("img.gallery-item").each(function () {
        // Compare leur URL avec celle de l'image affichée dans la modale.
        if ($(this).attr("src") === $(".lightboxImage").attr("src")) {
          // Si les URL correspondent, mémorise cette image.
          activeImage = $(this);
        }
      });

      // Récupère la catégorie actuellement sélectionnée.
      let activeTag = $(".tags-bar span.active-tag").data("images-toggle");

      // Tableau qui contiendra les images disponibles pour la navigation.
      let imagesCollection = [];

      // Si le filtre "Tous" est sélectionné :
      if (activeTag === "all") {
        // Parcourt toutes les colonnes de la galerie.
        $(".item-column").each(function () {
          // Vérifie qu'une image est directement présente dans la colonne.
          if ($(this).children("img").length) {
            // Ajoute cette image au tableau.
            imagesCollection.push($(this).children("img"));
          }
        });
      } else {
        // Si une catégorie précise est sélectionnée,
        // ne récupère que les images correspondant à cette catégorie.
        $(".item-column").each(function () {
          if ($(this).children("img").data("gallery-tag") === activeTag) {
            // Ajoute l'image correspondante au tableau.
            imagesCollection.push($(this).children("img"));
          }
        });
      }

      // Initialise l'index de l'image actuelle à 0.
      // La variable next servira à stocker l'image à afficher.
      let index = 0,
        next = null;

      // Parcourt le tableau pour retrouver la position
      // de l'image actuellement affichée.
      $(imagesCollection).each(function (i) {
        if ($(activeImage).attr("src") === $(this).attr("src")) {
          index = i;
        }
      });

      // Récupère l'image à la position suivante
      // ou, si elle n'existe pas, la première image du tableau.
      next = imagesCollection[index + 1] || imagesCollection[0];

      // Met à jour la source de l'image affichée dans la modale.
      $(".lightboxImage").attr("src", $(next).attr("src"));
    },

    // CRÉATION DE LA FENÊTRE MODALE
    createLightBox(gallery, lightboxId, navigation) {
      // Ajoute le HTML de la modale à la galerie.
      // Crée également les deux flèches si la navigation est activée.
      gallery.append(`<div class="modal fade" id="${
        lightboxId ? lightboxId : "galleryLightbox"
      }" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog" role="document">
                    <div class="modal-content">
                        <div class="modal-body">

                            ${
                              navigation
                                ? '<div class="mg-prev" style="cursor:pointer;position:absolute;top:50%;left:-15px;background:white;"><</div>'
                                : '<span style="display:none;" />'
                            }

                            <img class="lightboxImage img-fluid" alt="Contenu de l'image affichée dans la modale au clique"/>

                            ${
                              navigation
                                ? '<div class="mg-next" style="cursor:pointer;position:absolute;top:50%;right:-15px;background:white;}">></div>'
                                : '<span style="display:none;" />'
                            }

                        </div>
                    </div>
                </div>
            </div>`);
    },

    // AFFICHAGE DES FILTRES PAR CATÉGORIE
    showItemTags(gallery, position, tags) {
      // Crée le filtre "Tous", sélectionné par défaut.
      var tagItems =
        '<li class="nav-item"><span class="nav-link active active-tag"  data-images-toggle="all">Tous</span></li>';

      // Parcourt les catégories récupérées dans tagsCollection.
      $.each(tags, function (index, value) {
        // Crée un filtre HTML pour chaque catégorie.
        tagItems += `<li class="nav-item active">
                <span class="nav-link"  data-images-toggle="${value}">${value}</span></li>`;
      });

      // Regroupe tous les filtres dans une liste HTML.
      var tagsRow = `<ul class="my-4 tags-bar nav nav-pills">${tagItems}</ul>`;

      // Place les filtres en bas de la galerie si demandé.
      if (position === "bottom") {
        gallery.append(tagsRow);

        // Sinon, les place en haut de la galerie.
      } else if (position === "top") {
        gallery.prepend(tagsRow);
      } else {
        // Affiche une erreur si la position n'est pas reconnue.
        console.error(`Unknown tags position: ${position}`);
      }
    },

    // FILTRAGE DES IMAGES PAR CATÉGORIE
    filterByTag() {
      // Si le filtre cliqué est déjà sélectionné,
      // on arrête la fonction.
      if ($(this).hasClass("active-tag")) {
        return;
      }

      // Retire les classes de sélection de l'ancien filtre.
      $(".active-tag").removeClass("active active-tag");

      // Ajoute la classe active-tag au nouveau filtre sélectionné.
      $(this).addClass("active active-tag");

      // Récupère la catégorie correspondant au filtre cliqué.
      var tag = $(this).data("images-toggle");

      // Parcourt toutes les images de la galerie.
      $(".gallery-item").each(function () {
        // Masque la colonne contenant l'image.
        $(this).parents(".item-column").hide();

        // Si le filtre "Tous" est sélectionné,
        // affiche toutes les images.
        if (tag === "all") {
          $(this).parents(".item-column").show(300);

          // Sinon, affiche uniquement les images de la catégorie choisie.
        } else if ($(this).data("gallery-tag") === tag) {
          $(this).parents(".item-column").show(300);
        }
      });
    },
  };

  // Termine le plugin et lui transmet jQuery.
})(jQuery);
