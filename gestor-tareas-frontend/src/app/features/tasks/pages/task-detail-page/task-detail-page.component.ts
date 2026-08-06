import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';

import { Task, UpdateTaskPayload, ApiError, TASK_STATUS_LABELS } from '../../../../core/models/task.model';
import { TaskService } from '../../../../core/services/task.service';
import { ToastType } from '../../../../shared/components/toast-notification/toast-notification.component';

interface ToastMessage {
  message: string;
  type: ToastType;
  id: number;
}

@Component({
  selector: 'app-task-detail-page',
  templateUrl: './task-detail-page.component.html',
  styleUrls: ['./task-detail-page.component.css'],
})
export class TaskDetailPageComponent implements OnInit, OnDestroy {
  task: Task | null = null;
  isLoading = false;
  isFormLoading = false;
  error: string | null = null;

  showForm = false;
  showDeleteModal = false;

  toasts: ToastMessage[] = [];
  private toastCounter = 0;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private taskService: TaskService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadTask(id);
    } else {
      this.router.navigate(['/']);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTask(id: string): void {
    this.isLoading = true;
    this.error = null;

    this.taskService
      .getTaskById(id)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (task) => (this.task = task),
        error: (err: ApiError) => (this.error = err.message),
      });
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  // ─── Editar ──────────────────────────────────────────────────────────────

  openEditForm(): void {
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
  }

  onFormSubmit(payload: UpdateTaskPayload): void {
    if (!this.task) return;
    this.isFormLoading = true;

    this.taskService
      .updateTask(this.task.id, payload)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.isFormLoading = false)))
      .subscribe({
        next: (updated) => {
          this.task = updated;
          this.closeForm();
          this.showToast('Tarea actualizada correctamente.', 'success');
        },
        error: (err: ApiError) => {
          this.showToast(err.message, 'error');
        },
      });
  }

  // ─── Avanzar estado ───────────────────────────────────────────────────────

  onAdvanceStatus(): void {
    if (!this.task || this.task.status === 'done') return;

    this.taskService
      .advanceStatus(this.task)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updated) => {
          this.task = updated;
          this.showToast(
            `Estado actualizado a "${TASK_STATUS_LABELS[updated.status]}".`,
            'info'
          );
        },
        error: (err: ApiError) => this.showToast(err.message, 'error'),
      });
  }

  // ─── Eliminar ─────────────────────────────────────────────────────────────

  onDeleteTask(): void {
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.task) return;
    const id = this.task.id;
    this.showDeleteModal = false;

    this.taskService
      .deleteTask(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.showToast('Tarea eliminada.', 'success');
          setTimeout(() => this.router.navigate(['/']), 1200);
        },
        error: (err: ApiError) => this.showToast(err.message, 'error'),
      });
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
  }

  // ─── Toasts ───────────────────────────────────────────────────────────────

  private showToast(message: string, type: ToastType): void {
    const id = ++this.toastCounter;
    this.toasts.push({ message, type, id });
  }

  removeToast(id: number): void {
    this.toasts = this.toasts.filter((t) => t.id !== id);
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  get canAdvance(): boolean {
    return !!this.task && this.task.status !== 'done';
  }
}
