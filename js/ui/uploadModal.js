// "Which part of the wedding?" popup. Options are built from the category list.
import { el } from "../utils/dom.js";

export function createUploadModal(dialog) {
  const form = dialog.querySelector("form");
  const options = dialog.querySelector("#categoryOptions");
  let confirmHandler = () => {};

  dialog.querySelectorAll("[data-cancel]").forEach((button) =>
    button.addEventListener("click", () => dialog.close()));

  // Clicking the dimmed background closes the popup.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const categoryId = new FormData(form).get("category");
    dialog.close();
    confirmHandler(categoryId);
  });

  function buildOption({ id, label }, checked) {
    const input = el("input", { type: "radio", name: "category", value: id, required: true, checked });
    return el("label", { className: "option" }, input, el("span"), label);
  }

  return {
    open(categories, preferredId) {
      const selected = categories.some((c) => c.id === preferredId) ? preferredId : categories[0].id;
      options.replaceChildren(...categories.map((c) => buildOption(c, c.id === selected)));
      dialog.showModal();
    },
    onConfirm(handler) {
      confirmHandler = handler;
    },
  };
}
