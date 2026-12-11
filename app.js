
(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);

  const artboard = $("artboard");
  const composition = $("composition");
  const boardBackground = $("boardBackground");

  let collection = "shadow";
  let category = "all";
  let selectedId = null;
  let nextId = 1;
  let layers = [];
  let drag = null;
  let toastTimer;

  const palettes = {
    shadow: {
      bg: "#f1dfd0",
      ink: "#34213b",
      pink: "#d88caf",
      gold: "#c69b4e",
      mint: "#8ab69b",
      lilac: "#9a7bc4",
      cream: "#fff0d9"
    },
    sugar: {
      bg: "#fff0f5",
      ink: "#65415e",
      pink: "#ed9fc9",
      gold: "#e2bd70",
      mint: "#a4d7c1",
      lilac: "#c6a8e8",
      cream: "#fff9e8"
    }
  };

  const svg = (inner, viewBox = "0 0 100 100") =>
    `<svg xmlns="${NS}" viewBox="${viewBox}" width="100" height="100">${inner}</svg>`;

  const assets = [
    {
      id: "moon-bunny",
      name: "Moon Bunny",
      cat: "creatures",
      glyph: "☾",
      art: svg(`<path d="M25 40 Q10 4 33 23 L43 38 M57 38 Q78 3 76 30 L63 44" fill="#f4d9cf" stroke="#4b344e" stroke-width="4" stroke-linejoin="round"/><ellipse cx="50" cy="57" rx="31" ry="27" fill="#f5e6d9" stroke="#4b344e" stroke-width="4"/><circle cx="39" cy="55" r="2.8" fill="#4b344e"/><circle cx="61" cy="55" r="2.8" fill="#4b344e"/><path d="M45 65 Q50 70 55 65" fill="none" stroke="#9b5f7e" stroke-width="3" stroke-linecap="round"/><path d="M66 32 Q82 16 86 33 Q89 48 72 49" fill="#d6b8eb" stroke="#4b344e" stroke-width="3"/><path d="M28 70 Q18 78 27 84 M72 70 Q82 78 73 84" fill="none" stroke="#d88caf" stroke-width="4" stroke-linecap="round"/><path d="M49 25 l4 -7 4 7 7 2 -7 4 -4 7 -4 -7 -7 -4z" fill="#d6b35e"/>`)
    },
    {
      id: "skull-bloom",
      name: "Bloom Skull",
      cat: "creatures",
      glyph: "☠",
      art: svg(`<path d="M50 12 C24 12 17 34 22 54 Q24 67 37 72 L37 86 L63 86 L63 72 Q77 66 79 51 C83 28 68 12 50 12Z" fill="#f0e3cf" stroke="#49334d" stroke-width="4"/><ellipse cx="38" cy="48" rx="9" ry="11" fill="#38263d"/><ellipse cx="62" cy="48" rx="9" ry="11" fill="#38263d"/><path d="M50 57 l-5 9 h10z" fill="#38263d"/><path d="M39 78 v9 M48 78 v9 M57 78 v9 M66 78 v9" stroke="#49334d" stroke-width="3"/><path d="M25 24 Q13 12 24 8 Q34 4 39 18 M67 18 Q78 3 86 13 Q91 23 77 29" fill="#d88caf" stroke="#49334d" stroke-width="3"/><circle cx="79" cy="36" r="5" fill="#d5b15e"/>`)
    },
    {
      id: "bat-familiar",
      name: "Velvet Bat",
      cat: "creatures",
      glyph: "🦇",
      art: svg(`<path d="M48 42 Q24 10 8 25 L17 49 Q4 56 14 76 Q29 73 42 61 L58 61 Q71 73 86 76 Q96 55 83 49 L92 25 Q75 10 52 42Z" fill="#5b3a70" stroke="#2d2038" stroke-width="4" stroke-linejoin="round"/><ellipse cx="50" cy="54" rx="19" ry="22" fill="#d9b8d6" stroke="#2d2038" stroke-width="3"/><path d="M38 52 l-7 -11 -2 18 M62 52 l7 -11 2 18" fill="#d9b8d6" stroke="#2d2038" stroke-width="3"/><circle cx="43" cy="55" r="2.5" fill="#2d2038"/><circle cx="57" cy="55" r="2.5" fill="#2d2038"/><path d="M46 65 Q50 69 54 65" fill="none" stroke="#a75e83" stroke-width="2.5"/><path d="M50 29 l4 -8 4 8 8 3 -8 4 -4 8 -4 -8 -8 -4z" fill="#e6c777"/>`)
    },
    {
      id: "black-cat",
      name: "Tiny Familiar",
      cat: "creatures",
      glyph: "♠",
      art: svg(`<path d="M22 40 L18 12 L42 27 Q50 23 58 27 L82 12 L78 42 Q88 66 67 80 Q50 92 33 80 Q12 65 22 40Z" fill="#44304f" stroke="#241b2d" stroke-width="4" stroke-linejoin="round"/><path d="M27 24 L39 32 M73 24 L61 32" stroke="#d5b0dd" stroke-width="3"/><ellipse cx="40" cy="55" rx="4" ry="6" fill="#d8c477"/><ellipse cx="60" cy="55" rx="4" ry="6" fill="#d8c477"/><path d="M46 67 Q50 72 54 67" fill="none" stroke="#e8a4c2" stroke-width="3"/><path d="M50 61 l-4 4 h8z" fill="#e8a4c2"/><path d="M26 70 Q6 83 16 91" fill="none" stroke="#44304f" stroke-width="6" stroke-linecap="round"/>`)
    },
    {
      id: "rose",
      name: "Velvet Rose",
      cat: "floral",
      glyph: "🥀",
      art: svg(`<path d="M50 43 C15 39 25 5 47 22 C51 0 83 10 62 36 C86 21 92 52 61 54Z" fill="#a94d70" stroke="#4b2b4a" stroke-width="3"/><path d="M50 42 C34 31 44 19 53 28 C64 16 75 31 61 42 C70 47 59 57 50 42Z" fill="#e18aab" stroke="#4b2b4a" stroke-width="2"/><path d="M51 54 Q53 75 45 93 M49 70 Q28 56 24 69 Q36 84 49 77 M50 79 Q70 62 79 75 Q67 91 50 85" fill="#71966e" stroke="#385b49" stroke-width="3" stroke-linejoin="round"/>`)
    },
    {
      id: "flower",
      name: "Sugar Flower",
      cat: "floral",
      glyph: "✿",
      art: svg(`<g transform="translate(50 50)"><g fill="#e9a7c7" stroke="#8e547e" stroke-width="2.5"><ellipse cy="-23" rx="13" ry="21"/><ellipse cy="-23" rx="13" ry="21" transform="rotate(60)"/><ellipse cy="-23" rx="13" ry="21" transform="rotate(120)"/><ellipse cy="-23" rx="13" ry="21" transform="rotate(180)"/><ellipse cy="-23" rx="13" ry="21" transform="rotate(240)"/><ellipse cy="-23" rx="13" ry="21" transform="rotate(300)"/></g><circle r="12" fill="#e8c76e" stroke="#8e547e" stroke-width="3"/><circle r="4" fill="#fff0c7"/></g>`)
    },
    {
      id: "thorn-vine",
      name: "Thorn Vine",
      cat: "floral",
      glyph: "❧",
      art: svg(`<path d="M12 82 Q31 61 40 42 Q50 20 87 17" fill="none" stroke="#557b61" stroke-width="5" stroke-linecap="round"/><path d="M29 63 Q8 42 15 34 Q35 37 35 56 M50 38 Q49 14 64 11 Q72 29 55 43 M67 25 Q77 42 91 34 Q90 19 74 20" fill="#8fb18c" stroke="#45624e" stroke-width="3"/><path d="M38 49 l-9 -11 13 5 M59 31 l-2 -13 10 10" fill="none" stroke="#d7b3ce" stroke-width="3"/>`)
    },
    {
      id: "crescent",
      name: "Moon Charm",
      cat: "occult",
      glyph: "☾",
      art: svg(`<path d="M68 12 C35 19 28 66 58 82 C26 84 9 58 19 34 C28 11 51 2 68 12Z" fill="#d7b8e7" stroke="#57416c" stroke-width="4"/><path d="M69 23 l4 9 10 2 -8 7 2 10 -8 -5 -9 5 2 -10 -7 -7 10 -2z" fill="#e6c778"/><circle cx="30" cy="24" r="3" fill="#e6c778"/><circle cx="82" cy="68" r="3" fill="#e6c778"/>`)
    },
    {
      id: "key",
      name: "Skeleton Key",
      cat: "occult",
      glyph: "⚿",
      art: svg(`<circle cx="34" cy="32" r="19" fill="none" stroke="#d7b66d" stroke-width="8"/><circle cx="34" cy="32" r="8" fill="none" stroke="#745b36" stroke-width="3"/><path d="M49 46 L83 80 L74 89 L64 78 L70 72 L61 63 L55 69 L45 59" fill="none" stroke="#d7b66d" stroke-width="8" stroke-linejoin="round"/><path d="M34 9 V1 M15 32 H5" stroke="#e9d49e" stroke-width="3"/>`)
    },
    {
      id: "moth",
      name: "Moon Moth",
      cat: "occult",
      glyph: "✧",
      art: svg(`<path d="M48 48 Q20 7 8 24 Q9 51 42 59 Q15 71 24 89 Q45 87 50 61 Q56 87 77 89 Q86 70 58 59 Q91 51 92 24 Q78 7 52 48Z" fill="#a28abb" stroke="#45344e" stroke-width="3"/><path d="M50 39 Q42 14 31 17 M50 39 Q58 14 69 17" fill="none" stroke="#e7c982" stroke-width="3"/><ellipse cx="50" cy="57" rx="5" ry="22" fill="#e7d8c8" stroke="#45344e" stroke-width="2"/><circle cx="27" cy="39" r="5" fill="#e7c982"/><circle cx="73" cy="39" r="5" fill="#e7c982"/>`)
    },
    {
      id: "mask",
      name: "Masquerade",
      cat: "deco",
      glyph: "🎭",
      art: svg(`<path d="M9 34 Q50 2 91 34 Q88 69 59 76 L50 65 L41 76 Q12 69 9 34Z" fill="#5e3b78" stroke="#d5b66e" stroke-width="4"/><path d="M14 38 Q30 23 45 42 Q31 57 14 38 M55 42 Q70 23 86 38 Q69 57 55 42" fill="#17121f" stroke="#e8c87c" stroke-width="2"/><path d="M50 33 l-7 23 7 8 7 -8z" fill="#d88caf"/><path d="M20 25 l-7 -9 13 4 M78 25 l7 -9 -13 4" stroke="#e8c87c" stroke-width="3" fill="none"/>`)
    },
    {
      id: "ribbon",
      name: "Ribbon Bow",
      cat: "deco",
      glyph: "୨୧",
      art: svg(`<path d="M49 48 Q19 8 10 28 Q4 51 44 58 Q8 83 25 91 Q43 91 50 60 Q57 91 75 91 Q92 82 56 58 Q96 51 90 28 Q81 8 51 48Z" fill="#c77ea9" stroke="#633e68" stroke-width="4"/><circle cx="50" cy="53" r="10" fill="#e9c77a" stroke="#633e68" stroke-width="3"/><path d="M45 53 Q28 43 21 33 M55 53 Q72 43 79 33" fill="none" stroke="#f2c6dc" stroke-width="3"/>`)
    },
    {
      id: "star",
      name: "Gilded Star",
      cat: "deco",
      glyph: "✦",
      art: svg(`<path d="M50 5 L61 36 L94 37 L68 57 L77 90 L50 70 L23 90 L32 57 L6 37 L39 36Z" fill="#e5c36f" stroke="#8a653b" stroke-width="4" stroke-linejoin="round"/><path d="M50 17 L56 40 L80 42 L61 55 L67 77 L50 64 L33 77 L39 55 L20 42 L44 40Z" fill="#f8e5a8"/>`)
    }
  ];

  function currentPalette() {
    return palettes[collection];
  }

  function getCanvasCenter() {
    const vb = artboard.viewBox.baseVal;
    return {
      x: vb.x + vb.width / 2,
      y: vb.y + vb.height / 2
    };
  }

  function applyCollection() {
    document.body.classList.toggle("light", collection === "sugar");

    document.querySelectorAll(".collection").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.collection === collection
      );
    });

    const palette = currentPalette();
    const transparent = $("transparentToggle").checked;

    boardBackground.setAttribute(
      "fill",
      transparent ? "url(#checker)" : palette.bg
    );

    renderAssets();
    renderLayers();
    renderSelection();
  }

  function renderAssets() {
    const list = assets.filter(asset =>
      category === "all" || asset.cat === category
    );

    $("assetCount").textContent = `${list.length} SPRITES`;

    $("assetGrid").innerHTML = list.map(asset => `
      <button
        class="asset-card"
        type="button"
        data-add="${asset.id}"
        aria-label="Add ${asset.name}"
      >
        ${asset.art}
        <span>${asset.name}</span>
      </button>
    `).join("");

    $("assetGrid").querySelectorAll("[data-add]").forEach(button => {
      button.addEventListener("click", () => {
        addLayer(button.dataset.add);
      });
    });
  }

  function createSvgNode(markup) {
    const wrap = document.createElement("div");
    wrap.innerHTML = markup.trim();

    const source = wrap.firstElementChild;

    if (!source || source.namespaceURI !== NS) {
      throw new Error("Invalid SVG sprite artwork.");
    }

    return document.importNode(source, true);
  }

  function addLayer(assetId, offsetX = 0, offsetY = 0) {
    const asset = assets.find(item => item.id === assetId);
    if (!asset) return;

    const id = nextId++;
    const node = createSvgNode(asset.art);
    const center = getCanvasCenter();

    node.setAttribute("x", "-42");
    node.setAttribute("y", "-42");
    node.setAttribute("width", "84");
    node.setAttribute("height", "84");

    const layer = {
      id,
      assetId,
      name: asset.name,
      glyph: asset.glyph,
      x: center.x + offsetX,
      y: center.y + offsetY,
      scale: 1,
      rotation: 0,
      node
    };

    layers.push(layer);
    composition.appendChild(node);

    selectedId = id;

    updateLayerTransform(layer);
    renderLayers();
    renderSelection();

    toast(`${asset.name} added ✧`);

    return layer;
  }

  function updateLayerTransform(layer) {
    layer.node.setAttribute(
      "transform",
      `translate(${layer.x} ${layer.y}) rotate(${layer.rotation}) scale(${layer.scale})`
    );

    layer.node.style.cursor = "grab";
    layer.node.style.filter =
      selectedId === layer.id
        ? "drop-shadow(0 0 5px #d78ecb)"
        : "none";
  }

  function selectLayer(id) {
    selectedId = id;

    renderSelection();
    renderLayers();

    layers.forEach(updateLayerTransform);
  }

  function renderSelection() {
    const layer = layers.find(item => item.id === selectedId);

    $("emptyInspector").classList.toggle("hidden", !!layer);
    $("controls").classList.toggle("hidden", !layer);

    $("selectionCaption").textContent = layer
      ? `SELECTED: ${layer.name.toUpperCase()}`
      : "NO LAYER SELECTED";

    if (!layer) return;

    $("selectedIcon").textContent = layer.glyph;
    $("selectedName").textContent = layer.name;

    $("scaleRange").value = Math.round(layer.scale * 100);
    $("scaleOutput").textContent =
      `${Math.round(layer.scale * 100)}%`;

    $("rotateRange").value = layer.rotation;
    $("rotateOutput").textContent = `${layer.rotation}°`;

    $("xPosition").value = Math.round(layer.x);
    $("yPosition").value = Math.round(layer.y);
  }

  function renderLayers() {
    $("layerCount").textContent = layers.length;

    $("layerList").innerHTML = layers.length
      ? layers.slice().reverse().map((layer, index) => `
          <li
            class="layer-item ${layer.id === selectedId ? "selected" : ""}"
            data-layer="${layer.id}"
          >
            <span class="layer-glyph">${layer.glyph}</span>
            <span>${layer.name}</span>
            <span class="layer-index">#${layers.length - index}</span>
          </li>
        `).join("")
      : `<li class="layer-empty">Your layers will appear here.</li>`;

    $("layerList").querySelectorAll("[data-layer]").forEach(element => {
      element.addEventListener("click", () => {
        selectLayer(Number(element.dataset.layer));
      });
    });
  }

  function mutateSelected(key, value) {
    const layer = layers.find(item => item.id === selectedId);
    if (!layer || !Number.isFinite(value)) return;

    layer[key] = value;

    updateLayerTransform(layer);
    renderSelection();
  }

  $("scaleRange").addEventListener("input", event => {
    mutateSelected("scale", Number(event.target.value) / 100);
  });

  $("rotateRange").addEventListener("input", event => {
    mutateSelected("rotation", Number(event.target.value));
  });

  $("xPosition").addEventListener("input", event => {
    const value = Number(event.target.value);

    if (Number.isFinite(value)) {
      mutateSelected("x", value);
    }
  });

  $("yPosition").addEventListener("input", event => {
    const value = Number(event.target.value);

    if (Number.isFinite(value)) {
      mutateSelected("y", value);
    }
  });

  $("deleteLayer").addEventListener("click", () => {
    const index = layers.findIndex(item => item.id === selectedId);
    if (index < 0) return;

    layers[index].node.remove();
    layers.splice(index, 1);

    selectedId = null;

    renderLayers();
    renderSelection();
  });

  $("bringFront").addEventListener("click", () => {
    const layer = layers.find(item => item.id === selectedId);
    if (!layer) return;

    composition.appendChild(layer.node);

    layers = layers.filter(item => item !== layer);
    layers.push(layer);

    renderLayers();
  });

  $("sendBack").addEventListener("click", () => {
    const layer = layers.find(item => item.id === selectedId);
    if (!layer) return;

    composition.insertBefore(
      layer.node,
      composition.firstChild
    );

    layers = layers.filter(item => item !== layer);
    layers.unshift(layer);

    renderLayers();
  });

  $("clearCanvas").addEventListener("click", () => {
    layers.forEach(layer => layer.node.remove());

    layers = [];
    selectedId = null;

    renderLayers();
    renderSelection();

    toast("Canvas cleared");
  });

  document.querySelectorAll(".category").forEach(button => {
    button.addEventListener("click", () => {
      category = button.dataset.category;

      document.querySelectorAll(".category").forEach(item => {
        item.classList.toggle("active", item === button);
      });

      renderAssets();
    });
  });

  document.querySelectorAll(".collection").forEach(button => {
    button.addEventListener("click", () => {
      collection = button.dataset.collection;
      applyCollection();
    });
  });

  $("themeToggle").addEventListener("click", () => {
    collection = collection === "shadow" ? "sugar" : "shadow";
    applyCollection();
  });

  $("transparentToggle").addEventListener("change", event => {
    boardBackground.setAttribute(
      "fill",
      event.target.checked
        ? "url(#checker)"
        : currentPalette().bg
    );
  });

  $("canvasSize").addEventListener("change", event => {
    const [width, height] = event.target.value
      .split(",")
      .map(Number);

    if (!width || !height) return;

    artboard.setAttribute(
      "viewBox",
      `0 0 ${width} ${height}`
    );

    boardBackground.setAttribute("width", width);
    boardBackground.setAttribute("height", height);

    $("selectionCaption").textContent =
      `CANVAS ${width} × ${height}`;
  });

  function cloneForExport() {
    const clone = artboard.cloneNode(true);

    clone.setAttribute("xmlns", NS);

    if ($("transparentToggle").checked) {
      clone.querySelector("#boardBackground")?.remove();
    }

    clone.querySelectorAll("*").forEach(node => {
      node.style.filter = "none";
    });

    return clone;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1200);
  }

  $("exportSvg").addEventListener("click", () => {
    const xml = new XMLSerializer().serializeToString(
      cloneForExport()
    );

    const blob = new Blob(
      [xml],
      { type: "image/svg+xml;charset=utf-8" }
    );

    downloadBlob(blob, "pixel-bloom-composition.svg");

    toast("SVG exported ✧");
  });

  $("downloadPng").addEventListener("click", () => {
    const xml = new XMLSerializer().serializeToString(
      cloneForExport()
    );

    const blob = new Blob(
      [xml],
      { type: "image/svg+xml;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const img = new Image();

    img.onload = () => {
      const vb = artboard.viewBox.baseVal;

      const canvas = document.createElement("canvas");

      canvas.width = vb.width * 2;
      canvas.height = vb.height * 2;

      const context = canvas.getContext("2d");

      context.drawImage(
        img,
        0,
        0,
        canvas.width,
        canvas.height
      );

      canvas.toBlob(png => {
        if (png) {
          downloadBlob(
            png,
            "pixel-bloom-composition.png"
          );
        } else {
          toast("PNG export failed. Try SVG.");
        }

        URL.revokeObjectURL(url);
      }, "image/png");
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      toast("PNG export failed. Try SVG.");
    };

    img.src = url;
  });

  artboard.addEventListener("pointerdown", event => {
    const target = event.target.closest("#composition > svg");

    if (!target) return;

    const layer = layers.find(item => item.node === target);
    if (!layer) return;

    selectLayer(layer.id);

    const point = artboard.createSVGPoint();

    point.x = event.clientX;
    point.y = event.clientY;

    const transformed = point.matrixTransform(
      artboard.getScreenCTM().inverse()
    );

    drag = {
      id: layer.id,
      dx: transformed.x - layer.x,
      dy: transformed.y - layer.y
    };

    artboard.setPointerCapture(event.pointerId);

    target.style.cursor = "grabbing";

    event.preventDefault();
  });

  artboard.addEventListener("pointermove", event => {
    if (!drag) return;

    const layer = layers.find(item => item.id === drag.id);
    if (!layer) return;

    const point = artboard.createSVGPoint();

    point.x = event.clientX;
    point.y = event.clientY;

    const transformed = point.matrixTransform(
      artboard.getScreenCTM().inverse()
    );

    const vb = artboard.viewBox.baseVal;

    layer.x = Math.max(
      vb.x,
      Math.min(vb.x + vb.width, transformed.x - drag.dx)
    );

    layer.y = Math.max(
      vb.y,
      Math.min(vb.y + vb.height, transformed.y - drag.dy)
    );

    updateLayerTransform(layer);

    $("xPosition").value = Math.round(layer.x);
    $("yPosition").value = Math.round(layer.y);
  });

  function endDrag() {
    if (!drag) return;

    drag = null;

    renderSelection();
    renderLayers();
  }

  artboard.addEventListener("pointerup", endDrag);
  artboard.addEventListener("pointercancel", endDrag);

  function toast(message) {
    const element = $("toast");

    element.textContent = message;
    element.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      element.classList.remove("show");
    }, 1800);
  }

  // INITIAL COMPOSITION
  // All three sprites use the active canvas center as their reference.
  // Small offsets keep the opening composition visually separated.

  renderAssets();
  renderLayers();
  renderSelection();

  addLayer("moon-bunny", -100, -5);
  addLayer("rose", 0, 45);
  addLayer("crescent", 100, -5);

})();
