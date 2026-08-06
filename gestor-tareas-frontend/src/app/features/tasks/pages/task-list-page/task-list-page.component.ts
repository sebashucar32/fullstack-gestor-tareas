import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';

import {
  Task,
  CreateTaskPayload,
  UpdateTaskPayload,
  ApiError,
} from '../../../../core/models/task.model';
import { TaskService } from '../../../../core/services/task.service';
import { ToastType } from '../../../../shared/components/toast-notification/toast-notification.component';

interface ToastMessage {
  message: string;
  type: ToastType;
  id: number;
}

@Component({
  selector: 'app-task-list-page',
  templateUrl: './task-list-page.component.html',
  styleUrls: ['./task-list-page.component.css'],
})
export class TaskListPageComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  isLoading = false;
  isFormLoading = false;
  loadError: string | null = null;

  // Estado del modal de formulario
  showForm = false;
  selectedTask: Task | null = null;
  formError: string | null = null;

  // Estado del modal de confirmación de eliminación
  showDeleteModal = false;
  taskToDelete: Task | null = null;

  // Notificaciones toast
  toasts: ToastMessage[] = [];
  private toastCounter = 0;

  private destroy$ = new Subject<void>();

  constructor(private taskService: TaskService, private router: Router) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ─── Carga ────────────────────────────────────────────────────────────────

  loadTasks(): void {
    this.isLoading = true;
    this.loadError = null;

    this.taskService
      .getTasks()
      .pipe(takeUntil(this.destroy$), finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (tasks) => (this.tasks = tasks),
        error: (err: ApiError) => (this.loadError = err.message),
      });
  }

  // ─── Navegación ────────────────────────────────────────────────────────────

  onViewTask(task: Task): void {
    this.router.navigate([task.id]);
  }

  // ─── Formulario crear/editar ──────────────────────────────────────────────

  openCreateForm(): void {
    this.selectedTask = null;
    this.formError = null;
    this.showForm = true;
  }

  openEditForm(task: Task): void {
    this.selectedTask = task;
    this.formError = null;
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.selectedTask = null;
    this.formError = null;
  }

  onFormSubmit(payload: CreateTaskPayload | UpdateTaskPayload): void {
    if (this.selectedTask) {
      this.updateTask(this.selectedTask.id, payload as UpdateTaskPayload);
    } else {
      this.createTask(payload as CreateTaskPayload);
    }
  }

  private createTask(payload: CreateTaskPayload): void {
    this.isFormLoading = true;
    this.taskService
      .createTask(payload)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.isFormLoading = false)))
      .subscribe({
        next: (newTask) => {
          this.tasks = [newTask, ...this.tasks];
          this.closeForm();
          this.showToast('Tarea creada correctamente.', 'success');
        },
        error: (err: ApiError) => {
          this.formError = err.message;
        },
      });
  }

  private updateTask(id: string, payload: UpdateTaskPayload): void {
    this.isFormLoading = true;
    this.taskService
      .updateTask(id, payload)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.isFormLoading = false)))
      .subscribe({
        next: (updated) => {
          this.tasks = this.tasks.map((t) => (t.id === id ? updated : t));
          this.closeForm();
          this.showToast('Tarea actualizada correctamente.', 'success');
        },
        error: (err: ApiError) => {
          this.formError = err.message;
        },
      });
  }

  // ─── Eliminar ─────────────────────────────────────────────────────────────

  onDeleteTask(task: Task): void {
    this.taskToDelete = task;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.taskToDelete) return;
    const id = this.taskToDelete.id;
    this.showDeleteModal = false;

    this.taskService
      .deleteTask(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.tasks = this.tasks.filter((t) => t.id !== id);
          this.taskToDelete = null;
          this.showToast('Tarea eliminada correctamente.', 'success');
        },
        error: (err: ApiError) => {
          this.taskToDelete = null;
          this.showToast(err.message, 'error');
        },
      });
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.taskToDelete = null;
  }

  // ─── Avanzar estado ───────────────────────────────────────────────────────

  onAdvanceTask(task: Task): void {
    this.taskService
      .advanceStatus(task)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updated) => {
          this.tasks = this.tasks.map((t) => (t.id === task.id ? updated : t));
          this.showToast(`Estado actualizado a "${this.getStatusLabel(updated.status)}".`, 'info');
        },
        error: (err: ApiError) => {
          this.showToast(err.message, 'error');
        },
      });
  }

  private getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      pending: 'Pendiente',
      in_progress: 'En progreso',
      done: 'Completada',
    };
    return map[status] ?? status;
  }

  // ─── Toasts ───────────────────────────────────────────────────────────────

  private showToast(message: string, type: ToastType): void {
    const id = ++this.toastCounter;
    this.toasts.push({ message, type, id });
  }

  removeToast(id: number): void {
    this.toasts = this.toasts.filter((t) => t.id !== id);
  }

  // ─── Helpers de template ──────────────────────────────────────────────────

  trackByTaskId(_index: number, task: Task): string {
    return task.id;
  }

  get pendingCount(): number {
    return this.tasks.filter((t) => t.status === 'pending').length;
  }

  get inProgressCount(): number {
    return this.tasks.filter((t) => t.status === 'in_progress').length;
  }

  get doneCount(): number {
    return this.tasks.filter((t) => t.status === 'done').length;
  }
}
