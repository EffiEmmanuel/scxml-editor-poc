# SCXML Editor Demo Instructions

## Testing the Editable SCXML Feature

### 1. Start with the Sample File

1. Click "Import SCXML"
2. Select the `public/sample.scxml` file
3. You'll see the visual representation with 4 states: idle, active, completed, and error

### 2. Try Editing the Code

1. Click "Edit Code" button in the toolbar
2. The SCXML panel at the bottom will become editable
3. Try making these changes:

**Add a new state:**

```xml
<state id="processing">
  <onentry>console.log('Processing...');</onentry>
  <transition event="done" target="completed" />
  <transition event="fail" target="error" />
</state>
```

**Add a transition from active to processing:**

```xml
<transition event="process" target="processing" />
```

### 3. Sync Your Changes

1. Click "Sync from Code" to apply your changes to the visual editor
2. You should see the new state appear in the visual canvas
3. If there are syntax errors, they'll be shown in red

### 4. Keyboard Shortcuts

- **Ctrl/Cmd + E**: Toggle edit/view mode
- **Ctrl/Cmd + S**: Sync changes (when editing) or Export (when viewing)

### 5. Try Invalid XML

1. Enter invalid XML syntax like:

```xml
<state id="broken">
  <onentry>console.log('This is broken
</state>
```

2. Click "Sync from Code"
3. You'll see an error message explaining the issue

### 6. Visual to Code Sync

1. Add a new state using the "Add State" button
2. Configure its properties in the right panel
3. Switch to "Edit Code" mode
4. You'll see the updated SCXML code reflecting your visual changes

## Features Demonstrated

✅ **Bidirectional Editing**: Edit visually or in code
✅ **Real-time Validation**: XML syntax checking
✅ **Error Handling**: Clear error messages
✅ **Auto-sync**: Visual changes update code automatically
✅ **Keyboard Shortcuts**: Quick access to common actions
✅ **Import/Export**: Load and save SCXML files

The editor now provides a complete dual-editing experience where you can work both visually and with code!
