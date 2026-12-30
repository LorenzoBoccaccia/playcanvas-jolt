import initJolt from 'jolt-physics/wasm';

const hasJolt = () => true;
const loadJolt = () => initJolt();

export { hasJolt, loadJolt };
