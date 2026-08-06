export type TaskStatus = 'pending' | 'in_progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  status: TaskStatus;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: TaskStatus;
}

export interface ApiError {
  message: string;
  statusCode?: number;
}

/** Envelope que envuelve todas las respuestas del backend */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  pending:     'Pendiente',
  in_progress: 'En progreso',
  done:        'Completada',
};

export const TASK_STATUS_NEXT: Record<TaskStatus, TaskStatus | null> = {
  pending:     'in_progress',
  in_progress: 'done',
  done:        null,
};

export const TASK_STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'pending',     label: 'Pendiente'   },
  { value: 'in_progress', label: 'En progreso' },
  { value: 'done',        label: 'Completada'  },
];
