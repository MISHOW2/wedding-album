import { $ } from "../utils/dom.js";

export const progress = {
  show(label, fraction) {
    $("#progress").hidden = false;
    $("#progressLabel").textContent = label;
    $("#progressBar").value = Math.round(fraction * 100);
  },
  hide() {
    $("#progress").hidden = true;
  },
};
