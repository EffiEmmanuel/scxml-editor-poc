# Visual SCXML Editor

A modern web-based visual editor for State Chart XML (SCXML) state machines, built with Next.js 15, React Flow, and TypeScript.

## Features

- **Visual State Machine Editor**: Drag-and-drop interface for creating and editing state machines
- **SCXML Import/Export**: Import existing SCXML files and export your visual designs as standard SCXML
- **Editable Code Panel**: Direct XML editing with real-time synchronization between visual and code views
- **Properties Panel**: Edit state properties, transitions, entry/exit actions, and more
- **Keyboard Shortcuts**:
  - `Ctrl/Cmd + S`: Save/Export SCXML
  - `Ctrl/Cmd + E`: Toggle code editing mode
- **Complex XML Support**: Handles nested XML elements like `<send>`, `<assign>`, `<cancel>`, etc.
- **Visual Data Preservation**: All visual layout data (positions, properties) is embedded in the SCXML file

## Getting Started

1. **Install dependencies**:

   ```bash
   yarn install
   ```

2. **Start the development server**:

   ```bash
   yarn dev
   ```

3. **Open your browser** and navigate to `http://localhost:3000`

## Usage

### Creating a State Machine

1. **Add States**: Click the "Add State" button to create new states
2. **Edit Properties**: Select a state to edit its properties in the right panel
3. **Add Transitions**: Use "Add Transition" to create connections between states
4. **Edit Code**: Toggle "Edit Code" to directly edit the SCXML XML

### Importing Files

The editor supports importing:

- **SCXML files** (`.scxml`, `.xml`): Standard SCXML format
- **JSON files** (`.json`): Visual data format (for backward compatibility)

### Exporting

The editor exports **standard SCXML files** with visual data embedded:

- **Visual positions** are stored as `visual-x` and `visual-y` attributes on state elements
- **Complete visual data** is embedded as a base64-encoded comment
- **All state properties** (transitions, entry/exit actions, initial/final status) are preserved
- **Standard SCXML compatibility**: Files can be used with any SCXML-compatible system

### Example Exported SCXML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" initial="idle">
  <!-- Visual Editor Data: eyJub2RlcyI6W3siaWQiOiJpZGxlIiwicG9zaXRpb24iOnsieCI6MTAwLCJ5Ijo1MH0sImRhdGEiOnsibGFiZWwiOiJpZGxlIiwiaXNJbml0aWFsIjp0cnVlfX1dLCJlZGdlcyI6W119 -->
  <state id="idle" visual-x="100" visual-y="50">
    <onentry>
      <send event="StateA_timeEvent_0" delay="1s"/>
    </onentry>
    <transition event="start" target="active" />
  </state>
</scxml>
```

## Technical Details

### Architecture

- **Frontend**: Next.js 15 with React 18
- **Visual Editor**: React Flow for node-based editing
- **XML Processing**: xml2js for SCXML parsing and generation
- **Styling**: Tailwind CSS for modern UI
- **Type Safety**: TypeScript throughout

### Data Flow

1. **Visual Editor** ↔ **SCXML Parser**: Bidirectional conversion between visual nodes and SCXML
2. **Properties Panel** ↔ **Node Data**: Real-time updates of state properties
3. **Code Panel** ↔ **Visual Editor**: Synchronized editing between XML and visual representation
4. **Export**: Embeds visual data in standard SCXML format

### File Formats

#### SCXML with Visual Data

- **Primary format**: Standard SCXML with embedded visual information
- **Visual positions**: Stored as XML attributes (`visual-x`, `visual-y`)
- **Complete data**: Base64-encoded JSON in XML comment
- **Compatibility**: Works with any SCXML-compatible system

#### JSON Visual Data (Legacy)

- **Backward compatibility**: Still supported for import
- **Complete visual state**: All React Flow data preserved
- **Not recommended**: Use SCXML format for new projects

## Development

### Project Structure

```
app/
├── components/
│   ├── SCXMLEditor.tsx    # Main editor component
│   └── StateNode.tsx      # Custom state node component
├── utils/
│   ├── scxmlParser.ts     # SCXML parsing utilities
│   └── scxmlExporter.ts   # SCXML export utilities
└── page.tsx               # Main page
```

### Key Components

- **SCXMLEditor**: Main orchestrator component
- **StateNode**: Custom React Flow node for states
- **SCXMLParser**: Handles import and parsing of SCXML files
- **SCXMLExporter**: Generates SCXML with embedded visual data

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
