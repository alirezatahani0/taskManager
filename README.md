# Task Manager Application

A production-grade task management application built with React, TypeScript, Redux Toolkit, Material-UI, and drag-and-drop functionality.

## Features

### Core Requirements ✅
- **Add Tasks**: Create new tasks with title and description
- **View Tasks**: Display all tasks in an organized list view
- **Mark Complete**: Toggle task completion status with visual feedback
- **Filter Tasks**: Filter by completion status (All, Pending, Completed)

### Bonus Features ✅
- **TypeScript**: Full type safety throughout the application
- **Redux Toolkit**: State management with reducers
- **Material-UI**: Professional, accessible component library
- **Drag-and-Drop**: Reorder tasks using @dnd-kit library
- **Statistics Dashboard**: Real-time progress tracking
- **Edit Tasks**: Modify existing tasks
- **Delete Tasks**: Remove tasks
- **Responsive Design**: Works on desktop and tablet
- **Smooth Animations**: Enhanced UX with transitions
- **Progress Bar**: Visual completion indicator

## Tech Stack

- **Frontend Framework**: React 19
- **Language**: TypeScript 5
- **State Management**: Redux Toolkit
- **UI Components**: Material-UI v5
- **Drag & Drop**: @dnd-kit
- **Build Tool**: Vite
- **Styling**: Emotion (with MUI)

## Project Structure

```
task-manager/
├── package.json
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.tsx
│   ├── App.tsx          # Main component with all functionality
│   ├── index.html
│   └── vite-env.d.ts
└── index.html
```

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 3. Build for Production
```bash
npm run build
```

### 4. Preview Production Build
```bash
npm run preview
```

## Component Architecture

### TaskManager (Main Component)
The root component that manages:
- **State Management**: Uses `useReducer` for task management
- **Drag & Drop Context**: Wraps task list with DndContext
- **Dialog Management**: Handles add/edit task dialogs
- **Filter Logic**: Implements task filtering

### DraggableTaskCard
Individual task card component featuring:
- Checkbox for completion toggle
- Task title and description
- Status badge (Completed/Pending)
- Edit and delete actions
- Hover effects and transitions

### Statistics Dashboard
Displays:
- Overall progress percentage
- Total tasks count
- Completed tasks count
- Pending tasks count
- Visual progress bar

## State Management

### Task Interface
```typescript
interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: number;
}
```

### Actions
- `ADD_TASK`: Add a new task
- `UPDATE_TASK`: Update existing task
- `DELETE_TASK`: Remove a task
- `TOGGLE_TASK`: Toggle completion status
- `REORDER_TASKS`: Update task order after drag-and-drop

### Reducer Pattern
Uses TypeScript-based reducer with strict action typing:
```typescript
const taskReducer = (state: Task[], action: TaskAction): Task[] => {
  switch (action.type) {
    // Handle each action type
  }
}
```

## Drag and Drop Implementation

Uses `@dnd-kit` library for:
- **Sensors**: Pointer and Keyboard support
- **Sorting**: Vertical list sorting strategy
- **Collision Detection**: Closest center algorithm
- **Accessibility**: Full keyboard navigation support

```typescript
const sensors = useSensors(
  useSensor(PointerSensor, { distance: 8 }),
  useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
);
```

## UI/UX Features

### Design System
- **Color Scheme**: Purple gradient (primary) with complementary colors
- **Spacing**: Consistent 8px grid system
- **Typography**: Clear hierarchy with semantic HTML
- **Icons**: Material-UI icons for common actions

### Interactions
- **Hover Effects**: Elevated cards on hover, smooth transitions
- **Visual Feedback**: Status chips, progress indicators
- **Loading States**: Dialog animations
- **Empty States**: Helpful messages when no tasks exist

### Accessibility
- Semantic HTML elements
- ARIA labels via Material-UI
- Keyboard navigation support
- Color contrast compliance
- Touch-friendly button sizes

## Key Features Explained

### Task Filtering
Three filter modes:
1. **All Tasks**: Display all tasks
2. **Pending**: Show only incomplete tasks
3. **Completed**: Show only finished tasks

Filter state is isolated and doesn't affect underlying data.

### Progress Tracking
Real-time statistics:
- Completion percentage calculated dynamically
- Progress bar updates on task status change
- Count updates reflect current state

### Edit Functionality
- Click edit icon or double-click card
- Dialog populates with current data
- Save updates the task in place
- Form validation ensures title is not empty

### Delete Functionality
- Confirmation via icon click
- Immediate removal from list
- Optimistic UI updates

### Drag and Drop
- Click and drag to reorder
- Visual feedback (elevation, cursor)
- Works with filtered views
- Accessibility: Keyboard support included

## Performance Optimizations

1. **Memoization**: Components use React.memo where appropriate
2. **Efficient Rendering**: useCallback prevents unnecessary re-renders
3. **CSS Animations**: Hardware-accelerated transitions
4. **Lazy Evaluation**: Filter computation only when needed

## Code Quality

### TypeScript Benefits
- Type-safe task operations
- Autocomplete for all properties
- Compile-time error checking
- Better IDE support

### Redux Toolkit
- Simplified action creators
- Immutable updates
- Built-in Immer support
- DevTools integration ready

### Material-UI
- Consistent component API
- Theme customization support
- Built-in responsive utilities
- Professional styling out of the box

## Browser Compatibility

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile browsers: iOS Safari 12+, Chrome Mobile

## Customization

### Change Theme Colors
Update the gradient colors in the main Box component:
```typescript
background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
```

### Modify Initial Tasks
Edit the `initialState` array in TaskManager component.

### Add More Filters
Extend the `filterStatus` state and update the filter logic:
```typescript
const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'pending' | 'archived'>('all');
```

## Future Enhancements

1. **Local Storage Persistence**: Save tasks to browser storage
2. **Backend Integration**: Connect to REST/GraphQL API
3. **User Authentication**: Multi-user support
4. **Due Dates**: Add deadline tracking
5. **Categories/Tags**: Organize tasks by labels
6. **Search**: Find tasks by keyword
7. **Recurring Tasks**: Schedule repeating tasks
8. **Notifications**: Remind about pending tasks
9. **Dark Mode**: Theme toggle
10. **Mobile App**: React Native version

## Troubleshooting

### Tasks not saving
Currently, tasks are stored in React state (in-memory). To persist:
- Implement localStorage integration
- Or connect to a backend database

### Drag-and-drop not working
- Ensure @dnd-kit packages are installed
- Check browser console for errors
- Verify pointer/touch events are not blocked

### Styling issues
- Clear node_modules and reinstall
- Verify Material-UI peer dependencies
- Check browser DevTools for CSS conflicts

## License

MIT

## Support

For issues or questions, please open an issue in the repository.
