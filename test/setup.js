// jsdom has no ResizeObserver; antd's popup observes its size with one.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
