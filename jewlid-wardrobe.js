(() => {
  const menu = document.getElementById("ContextMenu");
  if (!menu) return;

  const key = "meet-jewlid-outfit";
  let outfit = "uniform";
  try {
    if (localStorage.getItem(key) === "original") outfit = "original";
  } catch {
    // The switch still works for this tab when browser storage is disabled.
  }

  const button = document.createElement("button");
  button.id = "JewlidOutfit";
  button.type = "button";
  button.style.cssText = "display:block;box-sizing:border-box;width:250px;height:50px;margin:5px 5px 5px auto;padding:0 8px;border-radius:5px;border:1px solid #d3d3d3;background:#444;color:#d3d3d3;font:inherit;cursor:pointer";

  function showOutfit() {
    window.jewlidOutfit = outfit;
    button.textContent = outfit === "original" ? "Jewlid Outfit · Original" : "Jewlid Outfit · Club Uniform";
  }

  button.addEventListener("click", event => {
    event.stopPropagation();
    outfit = outfit === "original" ? "uniform" : "original";
    try {
      localStorage.setItem(key, outfit);
    } catch {
      // Session-only choice.
    }
    showOutfit();
  });

  menu.prepend(button);
  showOutfit();
})();
