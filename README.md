# Task Manager Chrome Extension

A modern, beautiful Chrome extension for task management with priority levels and due dates.

## Features

- ✅ **Add new tasks** with description, priority, and due date
- ✏️ **Edit existing tasks** (description, priority, due date)
- ✅ **Mark tasks as complete/incomplete**
- 🗑️ **Delete tasks**
- 📅 **Due date tracking** with overdue indicators
- 🎯 **Priority levels** (High, Medium, Low) with color coding
- 🔍 **Filter tasks** by status (All, Pending, Completed)
- 💾 **Persistent storage** using Chrome Storage API
- 🎨 **Modern, responsive UI** with smooth animations

## Installation

### Method 1: Load as Unpacked Extension (Developer Mode)

1. **Open Chrome Extensions Page**
   - Open Google Chrome
   - Go to `chrome://extensions/`
   - Or click the menu (⋮) → More tools → Extensions

2. **Enable Developer Mode**
   - Toggle "Developer mode" switch in the top-right corner

3. **Load the Extension**
   - Click "Load unpacked" button
   - Navigate to the folder containing this extension
   - Select the folder and click "Select Folder"

4. **Pin the Extension** (Optional)
   - Click the puzzle piece icon (🧩) in the Chrome toolbar
   - Find "Task Manager" in the list
   - Click the pin icon to keep it visible in the toolbar

### Method 2: Pack and Install

1. **Pack the Extension**
   - Go to `chrome://extensions/`
   - Enable Developer mode
   - Click "Pack extension"
   - Select the extension folder
   - Click "Pack Extension" (this creates a .crx file)

2. **Install the Packed Extension**
   - Drag and drop the generated .crx file onto the extensions page
   - Click "Add extension" when prompted

## Usage

### Adding a New Task

1. Click the Task Manager icon in your Chrome toolbar
2. Enter your task description in the text field
3. Select a priority level (Low, Medium, High)
4. Optional: Set a due date using the date picker
5. Click "Add Task" or press Enter

### Managing Tasks

- **Complete a task**: Click the ✓ button
- **Edit a task**: Click the ✎ button to open the edit modal
- **Delete a task**: Click the ✕ button (requires confirmation)
- **Mark as pending**: Click the ↺ button on completed tasks

### Filtering Tasks

Use the filter buttons at the top of the task list:
- **All**: Show all tasks
- **Pending**: Show only incomplete tasks
- **Completed**: Show only completed tasks

### Priority Indicators

Tasks are color-coded by priority:
- 🔴 **High Priority**: Red badge
- 🟡 **Medium Priority**: Yellow badge
- 🟢 **Low Priority**: Green badge

### Due Date Features

- **Today**: Shows "Today" for tasks due today
- **Tomorrow**: Shows "Tomorrow" for tasks due tomorrow
- **Overdue**: Red text for past due dates
- **Future dates**: Shows formatted date (e.g., "Dec 25")

## File Structure

```
task-manager-extension/
├── manifest.json          # Extension configuration
├── popup.html             # Main UI structure
├── popup.css              # Styling and animations
├── popup.js               # Core functionality and logic
├── icons/                 # Extension icons
│   ├── icon16.svg         # 16x16 icon
│   ├── icon48.svg         # 48x48 icon
│   └── icon128.svg        # 128x128 icon
└── README.md              # This file
```

## Technical Details

### Storage
- Uses Chrome Storage API (`chrome.storage.local`)
- Data persists across browser sessions
- No external server required

### Permissions
- `storage`: Required for saving tasks locally

### Browser Compatibility
- Chrome (Manifest V3)
- Other Chromium-based browsers (Edge, Brave, etc.)

## Development

### Making Changes

1. Edit the source files as needed
2. Go to `chrome://extensions/`
3. Click the refresh button (🔄) on the Task Manager extension
4. Test your changes by opening the extension popup

### Key Classes and Functions

- `TaskManager`: Main class handling all functionality
- `addTask()`: Creates new tasks
- `editTask()`: Opens edit modal for existing tasks
- `toggleTask()`: Marks tasks as complete/incomplete
- `deleteTask()`: Removes tasks
- `renderTasks()`: Updates the UI with current tasks
- `setFilter()`: Changes task visibility filter

### Customization

You can customize the extension by modifying:
- **Colors**: Edit CSS variables and gradient values in `popup.css`
- **Layout**: Modify HTML structure in `popup.html`
- **Functionality**: Add new features in `popup.js`

## Troubleshooting

### Extension Not Loading
- Make sure all files are in the same folder
- Check that Developer mode is enabled
- Try refreshing the extension page

### Tasks Not Saving
- Check if the extension has storage permissions
- Look for errors in the browser console (F12)

### UI Issues
- Try refreshing the extension
- Check if popup.css is properly linked

## Version History

**v1.0** - Initial release
- Basic task CRUD operations
- Priority and due date support
- Modern UI with filtering
- Chrome storage integration

## License

This project is open source and available under the MIT License.
