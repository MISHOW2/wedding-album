import { el } from "../utils/dom.js";

export function renderFilters(container, categories, activeId, onSelect) {
  const all = [{ id: "all", label: "All" }, ...categories];

  container.replaceChildren(...all.map(({ id, label }) => {
    const button = el("button", { type: "button", className: "pill", textContent: label });
    button.setAttribute("aria-pressed", String(id === activeId));
    button.addEventListener("click", () => onSelect(id));
    return button;
  }));
}
