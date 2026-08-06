import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Task, TASK_STATUS_NEXT, TASK_STATUS_LABELS } from '../../../../core/models/task.model';

@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.css'],
})
export class TaskCardComponent {
  @Input() task!: Task;

  @Output() view   = new EventEmitter<Task>();
  @Output() edit   = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<Task>();
  @Output() advance = new EventEmitter<Task>();

  get canAdvance(): boolean {
    return this.task.status !== 'done';
  }

  get nextStatusLabel(): string {
    const next = TASK_STATUS_NEXT[this.task.status];
    return next ? TASK_STATUS_LABELS[next] : '';
  }

  get formattedDate(): string {
    return new Date(this.task.createdAt).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  onView(): void    { this.view.emit(this.task); }
  onEdit(): void    { this.edit.emit(this.task); }
  onDelete(): void  { this.delete.emit(this.task); }
  onAdvance(): void { this.advance.emit(this.task); }
}
