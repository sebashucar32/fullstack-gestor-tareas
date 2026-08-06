import { Component, Input } from '@angular/core';
import { TaskStatus, TASK_STATUS_LABELS } from '../../../core/models/task.model';

@Component({
  selector: 'app-status-badge',
  template: `
    <span
      class="status-badge"
      [ngClass]="statusClass"
      [attr.aria-label]="'Estado: ' + label"
    >
      <span class="status-badge__dot"></span>
      {{ label }}
    </span>
  `,
  styleUrls: ['./status-badge.component.css'],
})
export class StatusBadgeComponent {
  @Input() status: TaskStatus = 'pending';

  get label(): string {
    return TASK_STATUS_LABELS[this.status];
  }

  get statusClass(): string {
    const map: Record<TaskStatus, string> = {
      pending:     'status-badge--pending',
      in_progress: 'status-badge--in-progress',
      done:        'status-badge--done',
    };
    return map[this.status];
  }
}
