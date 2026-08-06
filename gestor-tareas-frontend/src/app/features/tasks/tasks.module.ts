import { NgModule } from '@angular/core';

import { SharedModule } from '../../shared/shared.module';
import { TasksRoutingModule } from './tasks-routing.module';

import { TaskListPageComponent } from './pages/task-list-page/task-list-page.component';
import { TaskDetailPageComponent } from './pages/task-detail-page/task-detail-page.component';
import { TaskCardComponent } from './components/task-card/task-card.component';
import { TaskFormComponent } from './components/task-form/task-form.component';

@NgModule({
  declarations: [
    TaskListPageComponent,
    TaskDetailPageComponent,
    TaskCardComponent,
    TaskFormComponent,
  ],
  imports: [SharedModule, TasksRoutingModule],
})
export class TasksModule {}
