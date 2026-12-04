// A very small state store. The UI re-renders whenever state changes.
let state = {
  categories: [],      // [{ id, label }]
  photos: [],          // [{ id, name, category, type, thumbUrl, viewUrl }]
  activeFilter: "all",
};

const listeners = new Set();

export const store = {
  get: () => state,
  set(changes) {
    state = { ...state, ...changes };
    listeners.forEach((listener) => listener(state));
  },
  addPhoto(photo) {
    this.set({ photos: [photo, ...state.photos] });
  },
  subscribe(listener) {
    listeners.add(listener);
  },
};
