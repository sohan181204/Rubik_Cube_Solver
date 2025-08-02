# Rubik's Cube Solver
https://rubik-cube-solver-zeta.vercel.app/
An interactive web-based Rubik's Cube solver with visualization, algorithms, and solving capabilities.

![Rubik's Cube Solver Demo](demo.gif)

## Features

- **Interactive 3D Cube Visualization**: Rotate and manipulate a virtual Rubik's Cube in 3D space
- **Multiple Solving Algorithms**: Choose from beginner to advanced solving methods
- **Manual Control**: Execute moves manually or via keyboard shortcuts
- **Scramble & Solve**: Automatically scramble the cube or watch it solve itself
- **Move History**: Track all moves made during solving
- **Algorithm Information**: Learn about different solving methods
- **Responsive Design**: Works on desktop and mobile devices
- **Dark/Light Mode**: Automatic theme switching based on system preferences

## Algorithms

### 1. Layer-by-Layer (Beginner)
- **Description**: Solve the cube layer by layer starting with the bottom cross
- **Average Moves**: 55
- **Time Complexity**: O(1)
- **Steps**: Bottom Cross → Bottom Corners → Middle Edges → Top Cross → Top Face → Final Layer

### 2. CFOP (Fridrich)
- **Description**: Cross, F2L, OLL, PLL - the most popular speedcubing method
- **Average Moves**: 35
- **Time Complexity**: O(1)
- **Steps**: Cross → First Two Layers → Orient Last Layer → Permute Last Layer

### 3. Optimal Solver
- **Description**: Find the shortest possible solution using IDA* search
- **Average Moves**: 20
- **Time Complexity**: O(b^d)
- **Steps**: Heuristic Search → Pattern Database → Iterative Deepening

## Controls

### Mouse Controls
- **Drag**: Click and drag to rotate the cube view
- **Face Click**: Click on any face to rotate it clockwise
- **Shift + Face Click**: Rotate face counter-clockwise
- **View Controls**: Use the arrow buttons to rotate the cube view

### Keyboard Shortcuts
- **F/f**: Front face clockwise/counter-clockwise
- **B/b**: Back face clockwise/counter-clockwise
- **R/r**: Right face clockwise/counter-clockwise
- **L/l**: Left face clockwise/counter-clockwise
- **U/u**: Upper face clockwise/counter-clockwise
- **D/d**: Down face clockwise/counter-clockwise

### Manual Input
Enter move sequences in the "Manual Input" section:
- Standard notation: `R U R' U'`
- Prime moves: `R'`, `U'`, etc.
- Double moves: `R2`, `U2`, etc.

## Installation

1. Clone or download this repository
2. Open `index.html` in a web browser
3. Start solving!

No additional dependencies or build steps required.

## Usage

1. **Scramble**: Click the "Scramble" button to randomize the cube
2. **Solve**: Select an algorithm and click "Solve" to watch the cube solve itself
3. **Manual Moves**: Use mouse clicks or keyboard shortcuts to make moves manually
4. **Execute Algorithm**: Enter a sequence of moves in the manual input field
5. **Reset**: Click "Reset" to return to the solved state

## File Structure

```
cube-solver-demo/
├── index.html          # Main HTML file
├── style.css           # Styling and design
├── app.js              # JavaScript application logic
└── README.md           # This file
```

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Technical Details

### Color Scheme
- **White**: #ffffff
- **Yellow**: #ffd700
- **Red**: #ff0101
- **Orange**: #ff8800
- **Green**: #00aa00
- **Blue**: #0066cc

### CSS Features
- CSS Variables for theming
- Responsive design with media queries
- CSS Grid and Flexbox layout
- CSS Animations and Transitions
- Dark mode support with `prefers-color-scheme`

### JavaScript Features
- ES6 Classes
- Event-driven architecture
- DOM manipulation
- Keyboard and mouse event handling
- Animation timing functions

## Development

To modify the application:

1. Edit `index.html` to change the structure
2. Modify `style.css` to change the appearance
3. Update `app.js` to change functionality

All code is organized in a modular fashion for easy maintenance.

## Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Author

Created with ❤️ for cube enthusiasts everywhere.

## Support

If you encounter any issues or have questions:

1. Check the browser console for error messages
2. Ensure all files are in the same directory
3. Try refreshing the page
4. Verify your browser supports CSS variables and modern JavaScript features

For additional help, please open an issue on the repository.
