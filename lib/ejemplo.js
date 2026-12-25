// Made-up answers, to rehearse without phones: pantalla.html without a key.
const N = ['Lu', 'Fede', 'Mica', 'Juli', 'Santi', 'Vale', 'Marcos', 'Pau', 'Gime', 'Ro', 'Agus', 'Sofi', 'Dani', 'Leo', 'Caro', 'Nico', 'Tincho', 'Belu', 'Ale', 'Mati', 'Naty', 'Seba', 'Flor', 'Gonza', 'Tomi']
const G = [130, 174, 199, 202, 213, 242, 251, 255, 266, 305, 305, 315, 341, 401, 423, 423, 407, 439, 444, 457, 462, 501, 551, 698, 916]
const W = ['Que los escuchen', 'Jugar más', 'Un campamento largo', 'Sentirse parte', 'Amigos de verdad', 'Confianza', 'Un lugar tranquilo', 'Probar cosas nuevas', 'Menos pantalla', 'Que les demos responsabilidades', 'Tiempo', 'Que los escuchen de verdad']
export default { real: 312, answers: N.map((name, i) => ({ id: 'e' + i, name, guess: G[i], word: W[i] ?? null })) }
