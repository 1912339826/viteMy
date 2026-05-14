document.addEventListener('DOMContentLoaded', () => {
  const game = new GameEngine();
  game.init();
  game.gameLoop();
});