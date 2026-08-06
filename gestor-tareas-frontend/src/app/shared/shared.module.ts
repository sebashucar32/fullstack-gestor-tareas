import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

import { StatusBadgeComponent } from './components/status-badge/status-badge.component';
import { ConfirmModalComponent } from './components/confirm-modal/confirm-modal.component';
import { ToastNotificationComponent } from './components/toast-notification/toast-notification.component';

@NgModule({
  declarations: [
    StatusBadgeComponent,
    ConfirmModalComponent,
    ToastNotificationComponent,
  ],
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  exports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    StatusBadgeComponent,
    ConfirmModalComponent,
    ToastNotificationComponent,
  ],
})
export class SharedModule {}
