import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
} from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

@Component({
  selector: 'app-toast-notification',
  templateUrl: './toast-notification.component.html',
  styleUrls: ['./toast-notification.component.css'],
})
export class ToastNotificationComponent implements OnInit, OnDestroy {
  @Input() message = '';
  @Input() type: ToastType = 'info';
  @Input() duration = 4000;

  @Output() closed = new EventEmitter<void>();

  visible = false;
  private timer: any;

  ngOnInit(): void {
    setTimeout(() => (this.visible = true), 10);
    this.timer = setTimeout(() => this.close(), this.duration);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }

  close(): void {
    this.visible = false;
    setTimeout(() => this.closed.emit(), 300);
  }

  get iconPath(): string {
    switch (this.type) {
      case 'success':
        return 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z';
      case 'error':
        return 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z';
      case 'warning':
        return 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z';
      default:
        return 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
    }
  }
}
