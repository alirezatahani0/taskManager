import React, { useState, useCallback } from 'react';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Card,
  CardContent,
  CardActions,
  Checkbox,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  IconButton,
  LinearProgress,
  alpha,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useReducer } from 'react';

// Task Type Definition
interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: number;
}

// Action Types
type TaskAction =
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'TOGGLE_TASK'; payload: string }
  | { type: 'REORDER_TASKS'; payload: Task[] };

// Initial State
const initialState: Task[] = [
  {
    id: '1',
    title: 'Design system review',
    description: 'Review Material-UI components and create custom theme',
    completed: false,
    createdAt: Date.now() - 86400000,
  },
  {
    id: '2',
    title: 'Implement drag-and-drop',
    description: 'Add dnd-kit library for task reordering',
    completed: false,
    createdAt: Date.now() - 43200000,
  },
  {
    id: '3',
    title: 'Setup Redux Toolkit',
    description: 'Configure Redux store with slices',
    completed: true,
    createdAt: Date.now() - 3600000,
  },
];

// Reducer
const taskReducer = (state: Task[], action: TaskAction): Task[] => {
  switch (action.type) {
    case 'ADD_TASK':
      return [action.payload, ...state];
    case 'UPDATE_TASK':
      return state.map((task) =>
        task.id === action.payload.id ? action.payload : task
      );
    case 'DELETE_TASK':
      return state.filter((task) => task.id !== action.payload);
    case 'TOGGLE_TASK':
      return state.map((task) =>
        task.id === action.payload
          ? { ...task, completed: !task.completed }
          : task
      );
    case 'REORDER_TASKS':
      return action.payload;
    default:
      return state;
  }
};

// Draggable Task Card Component
const DraggableTaskCard = ({
  task,
  onEdit,
  onDelete,
  onToggle,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      sx={{
        mb: 2,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isSortableDragging ? 'scale(1.02)' : 'scale(1)',
        boxShadow: isSortableDragging
          ? '0 12px 24px rgba(0, 0, 0, 0.25)'
          : '0 2px 8px rgba(0, 0, 0, 0.08)',
        border: `1px solid ${task.completed ? '#e0e0e0' : '#f0f0f0'}`,
        backgroundColor: task.completed ? '#fafafa' : '#fff',
        cursor: isSortableDragging ? 'grabbing' : 'grab',
        opacity: isSortableDragging ? 0.8 : 1,
        touchAction: 'none',
      }}
    >
      <CardContent sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <Checkbox
            checked={task.completed}
            onChange={() => onToggle(task.id)}
            sx={{
              mt: 0.5,
              '& .MuiSvgIcon-root': {
                fontSize: 24,
              },
            }}
          />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="h6"
              sx={{
                textDecoration: task.completed ? 'line-through' : 'none',
                color: task.completed ? '#999' : '#1a1a1a',
                transition: 'all 0.3s ease',
                mb: 0.5,
                fontWeight: 600,
              }}
            >
              {task.title}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: task.completed ? '#bbb' : '#666',
                textDecoration: task.completed ? 'line-through' : 'none',
                transition: 'all 0.3s ease',
                lineHeight: 1.5,
              }}
            >
              {task.description}
            </Typography>
            <Box sx={{ mt: 1 }}>
              <Chip
                label={task.completed ? 'Completed' : 'Pending'}
                size="small"
                color={task.completed ? 'success' : 'warning'}
                variant="outlined"
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  fontWeight: 600,
                }}
              />
            </Box>
          </Box>
        </Box>
      </CardContent>
      <CardActions sx={{ pt: 0, justifyContent: 'flex-end', gap: 1 }}>
        <IconButton
          size="small"
          onClick={() => onEdit(task)}
          sx={{
            color: '#666',
            '&:hover': { color: '#1a1a1a', bgcolor: '#f5f5f5' },
          }}
        >
          <EditIcon fontSize="small" />
        </IconButton>
        <IconButton
          size="small"
          onClick={() => onDelete(task.id)}
          sx={{
            color: '#999',
            '&:hover': { color: '#d32f2f', bgcolor: '#ffebee' },
          }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </CardActions>
    </Card>
  );
};

// Main App Component
export default function TaskManager() {
  const [tasks, dispatch] = useReducer(taskReducer, initialState);
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'pending'>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({ title: '', description: '' });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      distance: 8,
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (filterStatus === 'completed') return task.completed;
    if (filterStatus === 'pending') return !task.completed;
    return true;
  });

  // Calculate statistics
  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.completed).length,
    pending: tasks.filter((t) => !t.completed).length,
  };

  const completionPercentage =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  // Handle Add/Edit Task
  const handleOpenDialog = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setFormData({ title: task.title, description: task.description });
    } else {
      setEditingTask(null);
      setFormData({ title: '', description: '' });
    }
    setOpenDialog(true);
  };

  const handleSaveTask = () => {
    if (!formData.title.trim()) {
      alert('Task title is required');
      return;
    }

    if (editingTask) {
      dispatch({
        type: 'UPDATE_TASK',
        payload: {
          ...editingTask,
          title: formData.title,
          description: formData.description,
        },
      });
    } else {
      const newTask: Task = {
        id: Date.now().toString(),
        title: formData.title,
        description: formData.description,
        completed: false,
        createdAt: Date.now(),
      };
      dispatch({ type: 'ADD_TASK', payload: newTask });
    }

    setOpenDialog(false);
    setFormData({ title: '', description: '' });
  };

  // Handle Drag End
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const activeIndex = filteredTasks.findIndex((t) => t.id === active.id);
    const overIndex = filteredTasks.findIndex((t) => t.id === over.id);

    const newOrder = arrayMove(filteredTasks, activeIndex, overIndex);
    dispatch({ type: 'REORDER_TASKS', payload: newOrder });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 4,
      }}
    >
      <Container maxWidth="md">
        {/* Header */}
        <Box sx={{ mb: 4, color: 'white' }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              mb: 1,
              letterSpacing: '-0.02em',
              textShadow: '0 2px 8px rgba(0,0,0,0.2)',
            }}
          >
            Task Manager
          </Typography>
          <Typography
            variant="body1"
            sx={{
              opacity: 0.9,
              fontSize: '1.05rem',
            }}
          >
            Stay organized and track your progress
          </Typography>
        </Box>

        {/* Stats Card */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 3,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 2,
          }}
        >
          <Box sx={{ mb: 2 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 1,
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#666' }}>
                Overall Progress
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#667eea' }}>
                {completionPercentage}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={completionPercentage}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: '#e0e0e0',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                },
              }}
            />
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 2,
              mt: 2,
            }}
          >
            {[
              { label: 'Total', value: stats.total, color: '#667eea' },
              { label: 'Completed', value: stats.completed, color: '#4caf50' },
              { label: 'Pending', value: stats.pending, color: '#ff9800' },
            ].map((stat) => (
              <Box key={stat.label} sx={{ textAlign: 'center' }}>
                <Typography
                  variant="h5"
                  sx={{
                    color: stat.color,
                    fontWeight: 700,
                    mb: 0.5,
                  }}
                >
                  {stat.value}
                </Typography>
                <Typography variant="caption" sx={{ color: '#999' }}>
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>

        {/* Controls */}
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            mb: 3,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <Button
            variant="contained"
            size="large"
            onClick={() => handleOpenDialog()}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              fontWeight: 600,
              textTransform: 'none',
              fontSize: '1rem',
              px: 3,
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
              '&:hover': {
                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.6)',
              },
            }}
          >
            + New Task
          </Button>

          <ToggleButtonGroup
            value={filterStatus}
            exclusive
            onChange={(e, newStatus) => {
              if (newStatus !== null) setFilterStatus(newStatus);
            }}
            sx={{
              ml: 'auto',
              bgcolor: 'white',
              border: '1px solid #e0e0e0',
              borderRadius: 1,
            }}
          >
            <ToggleButton
              value="all"
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                '&.Mui-selected': {
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                },
              }}
            >
              All Tasks
            </ToggleButton>
            <ToggleButton
              value="pending"
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                '&.Mui-selected': {
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                },
              }}
            >
              Pending
            </ToggleButton>
            <ToggleButton
              value="completed"
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                '&.Mui-selected': {
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                },
              }}
            >
              Completed
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Task List */}
        <Box
          sx={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: 2,
            p: 3,
            border: '1px solid rgba(255, 255, 255, 0.2)',
            minHeight: 300,
          }}
        >
          {filteredTasks.length > 0 ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={filteredTasks.map((t) => t.id)}
                strategy={verticalListSortingStrategy}
              >
                {filteredTasks.map((task) => (
                  <DraggableTaskCard
                    key={task.id}
                    task={task}
                    onEdit={() => handleOpenDialog(task)}
                    onDelete={(id) =>
                      dispatch({ type: 'DELETE_TASK', payload: id })
                    }
                    onToggle={(id) =>
                      dispatch({ type: 'TOGGLE_TASK', payload: id })
                    }
                  />
                ))}
              </SortableContext>
            </DndContext>
          ) : (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 300,
                color: '#999',
              }}
            >
              <Typography variant="h6" sx={{ mb: 1 }}>
                No tasks found
              </Typography>
              <Typography variant="body2">
                {filterStatus === 'all'
                  ? 'Create a new task to get started'
                  : `No ${filterStatus} tasks`}
              </Typography>
            </Box>
          )}
        </Box>
      </Container>

      {/* Add/Edit Task Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            background: 'rgba(255, 255, 255, 0.98)',
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.3rem', pb: 1 }}>
          {editingTask ? 'Edit Task' : 'Create New Task'}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            autoFocus
            label="Task Title"
            fullWidth
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            margin="normal"
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1,
              },
            }}
          />
          <TextField
            label="Description"
            fullWidth
            multiline
            rows={4}
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            margin="normal"
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1,
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 1 }}>
          <Button
            onClick={() => setOpenDialog(false)}
            sx={{ color: '#999', textTransform: 'none' }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveTask}
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            {editingTask ? 'Update Task' : 'Create Task'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
